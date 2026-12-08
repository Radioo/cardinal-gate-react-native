import React from 'react';
import {render, screen} from '@testing-library/react-native';
import FullScreenLoader from '@/components/shared/feedback/FullScreenLoader';
import {TestRendererJSON} from '../../../helpers/types';
import {findAll} from '../../../helpers/tree-utils';

describe('FullScreenLoader', () => {
    it('renders an ActivityIndicator', async () => {
        await render(<FullScreenLoader />);
        const tree = screen.toJSON() as TestRendererJSON;
        expect(findAll(tree, n => n.type === 'ActivityIndicator')).toHaveLength(1);
    });

    it('forwards the style prop to the outer container', async () => {
        await render(<FullScreenLoader style={{backgroundColor: 'red'}} />);
        const tree = screen.toJSON() as TestRendererJSON;
        const outerStyle = Array.isArray(tree.props.style) ? tree.props.style : [tree.props.style];
        expect(outerStyle).toEqual(expect.arrayContaining([expect.objectContaining({backgroundColor: 'red'})]));
    });
});
