import dataReducer from '../../../src/reducers/data';
import * as TYPES from '../../../src/constants';

describe('Data Reducers Tests', () => {
    const initialState = {
        data: null,
        isFetching: false
    };

    it('should return the initial state when no state is present', () => {
        expect(dataReducer(undefined, { type: '@@INIT' })).toEqual(initialState);
    });

    it('should handle DATA_RECEIVE_PROTECTED_DATA', () => {
        const reducerResponse = dataReducer(initialState, {
            type: TYPES.DATA_RECEIVE_PROTECTED_DATA,
            payload: {
                data: 'this is some data'
            }
        });

        expect(reducerResponse).toEqual({
            data: 'this is some data',
            isFetching: false
        });
    });

    it('should handle DATA_FETCH_PROTECTED_DATA_REQUEST', () => {
        const reducerResponse = dataReducer(initialState, {
            type: TYPES.DATA_FETCH_PROTECTED_DATA_REQUEST
        });

        expect(reducerResponse).toEqual({
            data: null,
            isFetching: true
        });
    });

    it('should return the current state for an unknown action', () => {
        const state = { data: 'keep-me', isFetching: false };

        expect(dataReducer(state, { type: 'UNKNOWN_ACTION' })).toBe(state);
    });
});
