jest.mock('@/services/secure-storage', () => ({
    getSecureValue: jest.fn(),
}));

import React from 'react';
import {render, cleanup, waitFor} from '@testing-library/react-native';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import useAuthHeaders from '@/hooks/queries/useAuthHeaders';
import {getSecureValue} from '@/services/secure-storage';
import {AUTH_HEADER_NAME} from '@/services/auth-headers';
import {makeProfile, setProfiles} from '../../helpers/profiles';

const mockGetSecureValue = getSecureValue as jest.MockedFunction<typeof getSecureValue>;

function TestComponent({onResult}: {onResult: (data: Record<string, string>) => void}) {
    const {data, isSuccess} = useAuthHeaders();
    React.useEffect(() => {
        if (isSuccess && data) {
            onResult(data);
        }
    }, [isSuccess, data, onResult]);
    return React.createElement('Text', null, isSuccess ? 'done' : 'loading');
}

async function renderTest(onResult: (d: Record<string, string>) => void) {
    const client = new QueryClient({defaultOptions: {queries: {retry: false, gcTime: 0}}});
    const utils = await render(
        React.createElement(QueryClientProvider, {client},
            React.createElement(TestComponent, {onResult})
        )
    );
    await waitFor(() => expect(utils.getByText('done')).toBeTruthy());
    return {client};
}

describe('useAuthHeaders', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        setProfiles([makeProfile('dev', 1)]);
    });

    it('returns headers with CG-Token when token exists', async () => {
        mockGetSecureValue.mockResolvedValue('test-token');
        let headers: Record<string, string> = {};
        const {client} = await renderTest((d) => { headers = d; });
        expect(headers).toEqual({[AUTH_HEADER_NAME]: 'test-token'});
        expect(mockGetSecureValue).toHaveBeenCalledWith('TOKEN_dev_1');
        cleanup();
        client.clear();
    });

    it('returns empty headers when token is null', async () => {
        mockGetSecureValue.mockResolvedValue(null);
        let headers: Record<string, string> = {};
        const {client} = await renderTest((d) => { headers = d; });
        expect(headers).toEqual({});
        cleanup();
        client.clear();
    });
});
