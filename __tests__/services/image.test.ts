import {downloadToLocalFile} from '@/services/image';
import {makeProfile, setProfiles} from '../helpers/profiles';

const mockFetchApiBlob = jest.fn();

jest.mock('@/services/api', () => ({
    fetchApiBlob: (...args: unknown[]) => mockFetchApiBlob(...args),
}));

const mockWrite = jest.fn();

jest.mock('expo-file-system', () => ({
    Paths: {
        cache: {uri: '/cache'},
    },
    File: jest.fn().mockImplementation((_dir: unknown, name: string) => ({
        uri: `/cache/${name}`,
        write: mockWrite,
    })),
}));

// Mock FileReader
class MockFileReader {
    result: string | null = null;
    onload: (() => void) | null = null;
    onerror: ((err: unknown) => void) | null = null;

    readAsDataURL(_blob: Blob) {
        this.result = 'data:image/png;base64,aW1hZ2VkYXRh';
        if (this.onload) this.onload();
    }
}

(global as Record<string, unknown>).FileReader = MockFileReader;

describe('downloadToLocalFile', () => {
    beforeEach(() => {
        setProfiles([makeProfile('dev', 1)]);
        mockFetchApiBlob.mockReset();
        mockWrite.mockReset();
    });

    it('fetches a same-origin blob with auth headers attached', async () => {
        const blob = new Blob(['test']);
        mockFetchApiBlob.mockResolvedValue(blob);

        await downloadToLocalFile('https://cgate.dev/api/old_api/scorecard.png', 'scorecard.png');

        expect(mockFetchApiBlob).toHaveBeenCalledWith(
            'https://cgate.dev/api/old_api/scorecard.png',
            undefined,
            {skipRootUrl: true, skipAuth: false},
        );
    });

    it('strips the auth header for third-party origins', async () => {
        const blob = new Blob(['test']);
        mockFetchApiBlob.mockResolvedValue(blob);

        await downloadToLocalFile('https://i.kym-cdn.com/some.png', 'meme.png');

        expect(mockFetchApiBlob).toHaveBeenCalledWith(
            'https://i.kym-cdn.com/some.png',
            undefined,
            {skipRootUrl: true, skipAuth: true},
        );
    });

    it('writes base64 data to a file in the cache directory', async () => {
        const blob = new Blob(['test']);
        mockFetchApiBlob.mockResolvedValue(blob);

        await downloadToLocalFile('https://example.com/photo.png', 'photo.png');

        expect(mockWrite).toHaveBeenCalledWith(
            'aW1hZ2VkYXRh',
            {encoding: 'base64'},
        );
    });

    it('returns the file URI in cache directory', async () => {
        const blob = new Blob(['test']);
        mockFetchApiBlob.mockResolvedValue(blob);

        const result = await downloadToLocalFile('https://example.com/img.png', 'img.png');
        expect(result).toBe('/cache/img.png');
    });

    it('propagates fetch errors', async () => {
        mockFetchApiBlob.mockRejectedValue(new Error('Network error'));

        await expect(
            downloadToLocalFile('https://example.com/fail.png', 'fail.png')
        ).rejects.toThrow('Network error');
    });
});
