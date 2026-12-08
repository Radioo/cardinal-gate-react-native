import React from 'react';
import {act, render, screen} from '@testing-library/react-native';

jest.mock('react-native-gesture-handler', () => {
    const {createElement} = require('react');
    return {GestureHandlerRootView: ({children}: {children: React.ReactNode}) => createElement('View', null, children)};
});

jest.mock('expo-router', () => {
    const {createElement} = require('react');
    return {
        Stack: (props: Record<string, unknown>) => createElement('View', {...props, testID: 'stack'}),
        ErrorBoundaryProps: {},
    };
});

jest.mock('expo-status-bar', () => {
    const {createElement} = require('react');
    return {StatusBar: () => createElement('View')};
});

jest.mock('@dev-plugins/react-query', () => ({useReactQueryDevTools: jest.fn()}));

jest.mock('@/services/query-client', () => {
    const {QueryClient} = require('@tanstack/react-query');
    return {queryClient: new QueryClient({defaultOptions: {queries: {gcTime: 0}}})};
});

jest.mock('react-native-safe-area-context', () => {
    const {createElement} = require('react');
    return {SafeAreaProvider: ({children}: {children: React.ReactNode}) => createElement('View', null, children)};
});

jest.mock('@react-navigation/native', () => {
    const {createElement} = require('react');
    return {
        ThemeProvider: ({children}: {children: React.ReactNode}) => createElement('View', null, children),
        DarkTheme: {},
        DefaultTheme: {},
    };
});

jest.mock('nativewind', () => ({
    vars: () => ({}),
}));

jest.mock('@rn-primitives/portal', () => {
    const {createElement} = require('react');
    return {PortalHost: () => createElement('View')};
});

jest.mock('@/hooks/useColorScheme', () => ({useColorScheme: () => 'dark'}));
jest.mock('@/components/shared/feedback/Toaster', () => ({__esModule: true, default: () => null}));

const mockInitProfiles = jest.fn();
jest.mock('@/services/profiles', () => ({initProfiles: () => mockInitProfiles()}));
jest.mock('@/components/shared/feedback/FullScreenLoader', () => {
    const {createElement} = require('react');
    return {__esModule: true, default: () => createElement('View', {testID: 'loader'})};
});

import Layout, {ErrorBoundary} from '@/app/_layout';

describe('Layout', () => {
    beforeEach(() => {
        mockInitProfiles.mockReset();
    });

    it('waits for saved profiles before rendering any route', async () => {
        mockInitProfiles.mockReturnValue(new Promise(() => {}));
        await render(<Layout />);
        expect(screen.getByTestId('loader')).toBeTruthy();
        expect(screen.queryByTestId('stack')).toBeNull();
    });

    it('renders the routes once profiles are loaded', async () => {
        let finishInit: () => void = () => {};
        mockInitProfiles.mockReturnValue(new Promise<void>((resolve) => { finishInit = resolve; }));
        await render(<Layout />);
        await act(async () => finishInit());
        expect(screen.getByTestId('stack')).toBeTruthy();
    });
});

describe('ErrorBoundary', () => {
    it('renders without crashing', async () => {
        await render(<ErrorBoundary error={new Error('test')} retry={jest.fn()} />);
        expect(screen.toJSON()).toBeTruthy();
    });
});
