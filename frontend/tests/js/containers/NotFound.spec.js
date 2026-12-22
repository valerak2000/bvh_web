import { render, screen } from '@testing-library/react';

import NotFoundView from '../../../src/containers/NotFound';

describe('NotFound View Tests (Container):', () => {
    it('should render correctly', () => {
        render(<NotFoundView />);

        expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    });

    it('should render the NOT FOUND heading', () => {
        render(<NotFoundView />);

        expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('NOT FOUND');
    });
});
