import authReducer from '../../../src/reducers/auth';
import * as TYPES from '../../../src/constants';

describe('Auth Reducers Tests', () => {
    const initialState = {
        token: null,
        userName: null,
        isAuthenticated: false,
        isAuthenticating: false,
        statusText: null
    };

    it('should return the initial state when no state is present', () => {
        expect(authReducer(undefined, { type: '@@INIT' })).toEqual(initialState);
    });

    it('should handle AUTH_LOGIN_USER_REQUEST', () => {
        const reducerResponse = authReducer(initialState, {
            type: TYPES.AUTH_LOGIN_USER_REQUEST
        });

        expect(reducerResponse).toEqual({
            ...initialState,
            isAuthenticating: true
        });
    });

    it('should handle AUTH_LOGIN_USER_SUCCESS', () => {
        const reducerResponse = authReducer(initialState, {
            type: TYPES.AUTH_LOGIN_USER_SUCCESS,
            payload: {
                token: 'some-token',
                user: {
                    email: 'a@a.com'
                }
            }
        });

        expect(reducerResponse).toEqual({
            token: 'some-token',
            userName: 'a@a.com',
            isAuthenticated: true,
            isAuthenticating: false,
            statusText: 'You have been successfully logged in.'
        });
    });

    it('should handle AUTH_LOGIN_USER_FAILURE', () => {
        const reducerResponse = authReducer(initialState, {
            type: TYPES.AUTH_LOGIN_USER_FAILURE,
            payload: {
                status: 401,
                statusText: 'Something Happened'
            }
        });

        expect(reducerResponse).toEqual({
            ...initialState,
            statusText: 'Authentication Error: 401 - Something Happened'
        });
    });

    it('should handle AUTH_LOGOUT_USER', () => {
        const state = {
            token: 'some-token',
            userName: 'a@a.com',
            isAuthenticated: true,
            isAuthenticating: false,
            statusText: 'You have been successfully logged in.'
        };

        const reducerResponse = authReducer(state, {
            type: TYPES.AUTH_LOGOUT_USER
        });

        expect(reducerResponse).toEqual({
            ...state,
            isAuthenticated: false,
            token: null,
            userName: null,
            statusText: 'You have been successfully logged out.'
        });
    });

    it('should return the current state for an unknown action', () => {
        const state = { ...initialState, token: 'keep-me' };

        expect(authReducer(state, { type: 'UNKNOWN_ACTION' })).toBe(state);
    });
});
