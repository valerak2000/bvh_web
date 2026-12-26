jest.mock('isomorphic-fetch', () => jest.fn());

import fetch from 'isomorphic-fetch';
import configureStore from 'redux-mock-store';
import { thunk } from 'redux-thunk';

import * as TYPES from '../../../src/constants';
import * as ACTIONS_DATA from '../../../src/actions/data';
import { setNavigateFunction } from '../../../src/utils/navigate';

const mockStore = configureStore([thunk]);

const httpResponse = (body, status = 200) => ({
    status,
    statusText: status === 200 ? 'OK' : 'Error',
    json: () => Promise.resolve(body)
});

describe('Data Actions:', () => {
    let navigate;

    beforeEach(() => {
        navigate = jest.fn();
        setNavigateFunction(navigate);
        sessionStorage.clear();
    });

    afterEach(() => {
        jest.resetAllMocks();
    });

    it('dataReceiveProtectedData should create DATA_RECEIVE_PROTECTED_DATA action', () => {
        expect(ACTIONS_DATA.dataReceiveProtectedData('data')).toEqual({
            type: TYPES.DATA_RECEIVE_PROTECTED_DATA,
            payload: {
                data: 'data'
            }
        });
    });

    it('dataFetchProtectedDataRequest should create DATA_FETCH_PROTECTED_DATA_REQUEST action', () => {
        expect(ACTIONS_DATA.dataFetchProtectedDataRequest()).toEqual({
            type: TYPES.DATA_FETCH_PROTECTED_DATA_REQUEST
        });
    });

    it('dataFetchProtectedData should dispatch REQUEST and RECEIVE actions when API returns 200', async () => {
        fetch.mockResolvedValue(httpResponse({ data: 'data' }));

        const store = mockStore({});
        await store.dispatch(ACTIONS_DATA.dataFetchProtectedData('token'));

        expect(store.getActions()).toEqual([
            { type: TYPES.DATA_FETCH_PROTECTED_DATA_REQUEST },
            {
                type: TYPES.DATA_RECEIVE_PROTECTED_DATA,
                payload: { data: 'data' }
            }
        ]);
        expect(navigate).not.toHaveBeenCalled();
    });

    it('dataFetchProtectedData should dispatch FAILURE(401) and navigate to /login when API returns 401', async () => {
        fetch.mockResolvedValue(httpResponse({ non_field_errors: ['Unauthorized'] }, 401));

        const store = mockStore({});
        await store.dispatch(ACTIONS_DATA.dataFetchProtectedData('token'));

        expect(store.getActions()).toEqual([
            { type: TYPES.DATA_FETCH_PROTECTED_DATA_REQUEST },
            {
                type: TYPES.AUTH_LOGIN_USER_FAILURE,
                payload: { status: 401, statusText: 'Unauthorized' }
            }
        ]);
        expect(navigate).toHaveBeenCalledWith('/login');
    });

    it('dataFetchProtectedData should dispatch FAILURE(500) and navigate to /login when API returns 500', async () => {
        fetch.mockResolvedValue(httpResponse({}, 500));

        const store = mockStore({});
        await store.dispatch(ACTIONS_DATA.dataFetchProtectedData('token'));

        expect(store.getActions()).toEqual([
            { type: TYPES.DATA_FETCH_PROTECTED_DATA_REQUEST },
            {
                type: TYPES.AUTH_LOGIN_USER_FAILURE,
                payload: {
                    status: 500,
                    statusText: 'A server error occurred while sending your data!'
                }
            }
        ]);
        expect(navigate).toHaveBeenCalledWith('/login');
    });

    it('dataFetchProtectedData should dispatch FAILURE(Connection Error) and navigate to /login when fetch rejects', async () => {
        fetch.mockRejectedValue(new Error('network error'));

        const store = mockStore({});
        await store.dispatch(ACTIONS_DATA.dataFetchProtectedData('token'));

        expect(store.getActions()).toEqual([
            { type: TYPES.DATA_FETCH_PROTECTED_DATA_REQUEST },
            {
                type: TYPES.AUTH_LOGIN_USER_FAILURE,
                payload: {
                    status: 'Connection Error',
                    statusText: 'An error occurred while sending your data!'
                }
            }
        ]);
        expect(navigate).toHaveBeenCalledWith('/login');
    });
});
