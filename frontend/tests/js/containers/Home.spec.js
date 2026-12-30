import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';

jest.mock('react-slick', () => ({
    __esModule: true,
    default: ({ children }) => <div>{children}</div>
}));
jest.mock('react-medium-image-zoom', () => ({
    __esModule: true,
    default: ({ children }) => <div>{children}</div>
}));

import HomeView from '../../../src/containers/Home/Home/index.jsx';

const mockStore = configureStore([]);

const renderHome = (authState = {}) => {
    const store = mockStore({ auth: { userName: null, statusText: null, ...authState } });

    return render(
        <Provider store={store}>
            <HomeView isAuthenticated={false} />
        </Provider>
    );
};

describe('Home View Tests (Container):', () => {
    it('should render correctly', () => {
        const { container } = renderHome();

        expect(container.firstChild).not.toBeNull();
    });

    it('should render the company title', () => {
        renderHome();

        expect(screen.getByText('Брюховецкий водоканал')).toBeInTheDocument();
    });

    it('should render the current splash step label', () => {
        renderHome();

        expect(
            screen.getByAltText('Природа дарит воду – мы доставляем её Вам')
        ).toBeInTheDocument();
    });
});
