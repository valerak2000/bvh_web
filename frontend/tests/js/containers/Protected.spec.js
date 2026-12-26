import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';

jest.mock('../../../src/actions/data', () => ({
    __esModule: true,
    dataFetchProtectedData: jest.fn((token) => ({
        type: 'DATA_FETCH_PROTECTED_DATA_REQUEST',
        token
    })),
    dataFetchProtectedDataRequest: jest.fn(() => ({ type: 'DATA_FETCH_PROTECTED_DATA_REQUEST' })),
    dataReceiveProtectedData: jest.fn()
}));

import ProtectedView from '../../../src/containers/Protected';

const mockStore = configureStore([]);

describe('Protected View Tests (Container):', () => {
    it('should call the dataFetchProtectedData action on mount', () => {
        const store = mockStore({ data: { data: null, isFetching: true } });

        render(
            <Provider store={store}>
                <ProtectedView token="token" />
            </Provider>
        );

        expect(store.getActions()).toEqual([
            expect.objectContaining({
                type: 'DATA_FETCH_PROTECTED_DATA_REQUEST',
                token: 'token'
            })
        ]);
    });

    it('should render a loader while data is being fetched', () => {
        const store = mockStore({ data: { data: null, isFetching: true } });

        render(
            <Provider store={store}>
                <ProtectedView token="token" />
            </Provider>
        );

        expect(screen.getByText('Загрузка данных...')).toBeInTheDocument();
    });

    it('should render the UnderConstruct component when data is not being fetched', () => {
        const store = mockStore({ data: { data: 'some data', isFetching: false } });

        render(
            <Provider store={store}>
                <ProtectedView token="token" />
            </Provider>
        );

        expect(screen.getByText('Раздел находится в разработке')).toBeInTheDocument();
    });
});
