import React from 'react';
import {render, screen} from '@testing-library/react-native';
import IidxFullComboClearTypeItem from '@/components/iidx/IidxFullComboClearTypeItem';
import {IidxClearType} from '@/enums/iidx-clear-type';

jest.mock('react-native-reanimated', () => {
    const {createElement} = require('react');
    const {View, Text} = require('react-native');
    const AnimatedView = (props: Record<string, unknown>) => createElement(View, props);
    const AnimatedText = (props: Record<string, unknown>) => createElement(Text, props);
    return {
        __esModule: true,
        useSharedValue: (v: number) => ({value: v}),
        useAnimatedStyle: (fn: () => Record<string, unknown>) => fn(),
        withTiming: (v: number) => v,
        withRepeat: (v: number) => v,
        interpolateColor: () => '#000000',
        default: {View: AnimatedView, Text: AnimatedText},
    };
});

describe('IidxFullComboClearTypeItem', () => {
    it('renders without crashing', async () => {
        await render(<IidxFullComboClearTypeItem/>);
        expect(screen.toJSON()).toBeTruthy();
    });

    it('renders the FULL COMBO label', async () => {
        await render(<IidxFullComboClearTypeItem/>);
        expect(screen.getByText(IidxClearType.FULL_COMBO)).toBeTruthy();
    });

    it('accepts a style prop', async () => {
        await render(<IidxFullComboClearTypeItem style={{marginLeft: 12}}/>);
        expect(screen.toJSON()).toBeTruthy();
    });
});
