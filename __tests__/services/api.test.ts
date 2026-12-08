import {fetchApi, fetchApiBlob} from '@/services/api';
import {AUTH_HEADER_NAME} from '@/services/auth-headers';

jest.mock('@/services/auth-headers', () => ({
    AUTH_HEADER_NAME: 'CG-Token',
    buildAuthRequestInit: jest.fn(async (init?: RequestInit) => ({
        ...init,
        headers: {...(init?.headers || {}), 'CG-Token': 'test-token'},
    })),
}));

const mockRemoveProfile = jest.fn();
let mockActiveProfile: {id: string} | null = {id: 'dev_1'};

jest.mock('@/services/profiles', () => ({
    getActiveProfile: () => mockActiveProfile,
    requireActiveApiUrl: () => 'https://api.test.com/api/old_api',
    removeProfile: (...args: unknown[]) => mockRemoveProfile(...args),
}));

jest.mock('expo-router', () => ({
    router: {replace: jest.fn()},
}));

const mockFetch = jest.fn();
global.fetch = mockFetch;

beforeEach(() => {
    mockFetch.mockReset();
    mockRemoveProfile.mockReset();
    mockActiveProfile = {id: 'dev_1'};
});

describe('fetchApi', () => {
    it('returns JSON for successful response', async () => {
        const mockData = {name: 'Test'};
        mockFetch.mockResolvedValue({
            ok: true,
            status: 200,
            headers: {get: () => 'application/json'},
            json: () => Promise.resolve(mockData),
        });

        const result = await fetchApi('/api2/test');
        expect(result).toEqual(mockData);
        expect(mockFetch).toHaveBeenCalledWith(
            'https://api.test.com/api/old_api/api2/test',
            expect.objectContaining({headers: expect.objectContaining({[AUTH_HEADER_NAME]: 'test-token'})}),
        );
    });

    it('throws error for non-ok JSON response', async () => {
        mockFetch.mockResolvedValue({
            ok: false,
            status: 400,
            headers: {get: () => 'application/json'},
            json: () => Promise.resolve({error: 'Not found'}),
        });

        await expect(fetchApi('/api2/test')).rejects.toThrow('Not found');
    });

    it('throws generic error for non-ok non-JSON response', async () => {
        mockFetch.mockResolvedValue({
            ok: false,
            status: 500,
            headers: {get: () => 'text/plain'},
        });

        await expect(fetchApi('/api2/test')).rejects.toThrow('Failed to fetch /api2/test');
    });

    it('handles content-type with charset parameter', async () => {
        const mockData = {name: 'Test'};
        mockFetch.mockResolvedValue({
            ok: true,
            status: 200,
            headers: {get: () => 'application/json; charset=utf-8'},
            json: () => Promise.resolve(mockData),
        });

        const result = await fetchApi('/api2/test');
        expect(result).toEqual(mockData);
    });

    it('throws on 401 after removing the profile that sent the request', async () => {
        mockFetch.mockResolvedValue({
            ok: false,
            status: 401,
            headers: {get: () => 'application/json'},
        });

        await expect(fetchApi('/api2/test')).rejects.toThrow('Session expired');
        expect(mockRemoveProfile).toHaveBeenCalledWith('dev_1');
    });

    it('expires the requesting profile even if another became active mid-request', async () => {
        mockFetch.mockImplementation(async () => {
            mockActiveProfile = {id: 'nageki_2'};
            return {ok: false, status: 401, headers: {get: () => 'application/json'}};
        });

        await expect(fetchApi('/api2/test')).rejects.toThrow('Session expired');
        expect(mockRemoveProfile).toHaveBeenCalledWith('dev_1');
    });

    it('does not expire the session on 401 for unauthenticated requests', async () => {
        mockFetch.mockResolvedValue({
            ok: false,
            status: 401,
            headers: {get: () => 'application/json'},
            json: () => Promise.resolve({error: 'Wrong password'}),
        });

        await expect(fetchApi('/api2/authorize', undefined, {skipAuth: true})).rejects.toThrow('Wrong password');
        expect(mockRemoveProfile).not.toHaveBeenCalled();
    });

    it('uses raw URL when skipRootUrl is true', async () => {
        mockFetch.mockResolvedValue({
            ok: true,
            status: 200,
            headers: {get: () => 'application/json'},
            json: () => Promise.resolve({}),
        });

        await fetchApi('https://other.com/api', undefined, {skipRootUrl: true});
        expect(mockFetch).toHaveBeenCalledWith(
            'https://other.com/api',
            expect.any(Object),
        );
    });
});

describe('fetchApiBlob', () => {
    it('returns blob for image response', async () => {
        const mockBlob = new Blob();
        mockFetch.mockResolvedValue({
            ok: true,
            status: 200,
            headers: {get: () => 'image/png'},
            blob: () => Promise.resolve(mockBlob),
        });

        const result = await fetchApiBlob('/api2/image');
        expect(result).toBe(mockBlob);
    });
});
