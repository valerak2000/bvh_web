import configureStore from 'redux-mock-store';
import { thunk } from 'redux-thunk';

import * as TYPES from '../../../src/constants';
import * as ACTIONS_AUTH from '../../../src/actions/auth';
import { setNavigateFunction } from '../../../src/utils/navigate';

const mockStore = configureStore([thunk]);

const httpResponse = (body, status = 200) => ({
    status,
    statusText: status === 200 ? 'OK' : 'Error',
    json: () => Promise.resolve(body)
});

describe('Auth Actions:', () => {
    let navigate;

    beforeEach(() => {
        navigate = jest.fn();
        setNavigateFunction(navigate);
        sessionStorage.clear();
        global.fetch = jest.fn();
    });

    afterEach(() => {
        jest.resetAllMocks();
    });

    it('authLoginUserSuccess should create AUTH_LOGIN_USER_SUCCESS action and store token', () => {
        const action = ACTIONS_AUTH.authLoginUserSuccess('token', { email: 'a@a.com' });

        expect(action).toEqual({
            type: TYPES.AUTH_LOGIN_USER_SUCCESS,
            payload: {
                token: 'token',
                user: { email: 'a@a.com' }
            }
        });
        expect(sessionStorage.getItem('token')).toBe('token');
        expect(JSON.parse(sessionStorage.getItem('user'))).toEqual({ email: 'a@a.com' });
    });

    it('authLoginUserFailure should create AUTH_LOGIN_USER_FAILURE action and clear the token', () => {
        sessionStorage.setItem('token', 'token');

        const action = ACTIONS_AUTH.authLoginUserFailure(404, 'Not found');

        expect(action).toEqual({
            type: TYPES.AUTH_LOGIN_USER_FAILURE,
            payload: {
                status: 404,
                statusText: 'Not found'
            }
        });
        expect(sessionStorage.getItem('token')).toBeNull();
    });

    it('authLoginUserRequest should create AUTH_LOGIN_USER_REQUEST action', () => {
        expect(ACTIONS_AUTH.authLoginUserRequest()).toEqual({
            type: TYPES.AUTH_LOGIN_USER_REQUEST
        });
    });

    it('authLogout should create AUTH_LOGOUT_USER action and clear the storage', () => {
        sessionStorage.setItem('token', 'token');
        sessionStorage.setItem('user', '{}');

        expect(ACTIONS_AUTH.authLogout()).toEqual({
            type: TYPES.AUTH_LOGOUT_USER
        });
        expect(sessionStorage.getItem('token')).toBeNull();
        expect(sessionStorage.getItem('user')).toBeNull();
    });

    it('authLogoutAndRedirect should dispatch AUTH_LOGOUT_USER and navigate to /login', async () => {
        const store = mockStore({});

        await store.dispatch(ACTIONS_AUTH.authLogoutAndRedirect());

        expect(store.getActions()).toEqual([{ type: TYPES.AUTH_LOGOUT_USER }]);
        expect(navigate).toHaveBeenCalledWith('/login');
    });

    it('authLoginUser should dispatch REQUEST and SUCCESS actions when API returns 200', async () => {
        global.fetch.mockResolvedValue(
            httpResponse({ token: 'token', user: { email: 'a@a.com' } })
        );

        const store = mockStore({});
        await store.dispatch(ACTIONS_AUTH.authLoginUser('a@a.com', '123'));

        expect(store.getActions()).toEqual([
            { type: TYPES.AUTH_LOGIN_USER_REQUEST },
            {
                type: TYPES.AUTH_LOGIN_USER_SUCCESS,
                payload: { token: 'token', user: { email: 'a@a.com' } }
            }
        ]);
        expect(navigate).toHaveBeenCalledWith('/');
    });

    it('authLoginUser should dispatch REQUEST and FAILURE(401) actions when API returns 401', async () => {
        global.fetch.mockResolvedValue(httpResponse({ non_field_errors: ['Unauthorized'] }, 401));

        const store = mockStore({});
        await store.dispatch(ACTIONS_AUTH.authLoginUser('a@a.com', '123'));

        expect(store.getActions()).toEqual([
            { type: TYPES.AUTH_LOGIN_USER_REQUEST },
            {
                type: TYPES.AUTH_LOGIN_USER_FAILURE,
                payload: { status: 401, statusText: 'Unauthorized' }
            }
        ]);
        expect(navigate).not.toHaveBeenCalled();
    });

    it('authLoginUser should dispatch REQUEST and FAILURE(500) actions when API returns 500', async () => {
        global.fetch.mockResolvedValue(httpResponse({}, 500));

        const store = mockStore({});
        await store.dispatch(ACTIONS_AUTH.authLoginUser('a@a.com', '123'));

        expect(store.getActions()).toEqual([
            { type: TYPES.AUTH_LOGIN_USER_REQUEST },
            {
                type: TYPES.AUTH_LOGIN_USER_FAILURE,
                payload: {
                    status: 500,
                    statusText: 'A server error occurred while sending your data!'
                }
            }
        ]);
    });

    it('authLoginUser should dispatch REQUEST and FAILURE(Connection Error) actions when fetch rejects', async () => {
        global.fetch.mockRejectedValue(new Error('network error'));

        const store = mockStore({});
        await store.dispatch(ACTIONS_AUTH.authLoginUser('a@a.com', '123'));

        expect(store.getActions()).toEqual([
            { type: TYPES.AUTH_LOGIN_USER_REQUEST },
            {
                type: TYPES.AUTH_LOGIN_USER_FAILURE,
                payload: {
                    status: 'Connection Error',
                    statusText: 'An error occurred while sending your data!'
                }
            }
        ]);
    });
});
