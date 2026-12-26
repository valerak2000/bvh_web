import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';

import { useNavigate, useLocation } from 'react-router';

// react-router v8 поставляется как ESM-пакет, который нельзя корректно
// подключить в jest-окружении CommonJS. Для изолированного теста LoginView
// маршрутизация не важна, поэтому подменяем хуки простыми заглушками.
jest.mock('react-router', () => ({
    __esModule: true,
    useNavigate: jest.fn(),
    useLocation: jest.fn()
}));

// Изолируем контейнер от реальных thunk-экшенов авторизации.
jest.mock('../../../src/actions/auth', () => ({
    __esModule: true,
    authLoginUser: jest.fn(() => ({ type: 'AUTH_LOGIN_USER_REQUEST' }))
}));

import LoginView from '../../../src/containers/Login/index.jsx';
import * as authActions from '../../../src/actions/auth';

const mockStore = configureStore([]);
const mockNavigate = jest.fn();
const mockLocation = { search: '' };

const renderLogin = (authState = {}) => {
    const store = mockStore({
        auth: {
            isAuthenticated: false,
            isAuthenticating: false,
            statusText: '',
            ...authState
        }
    });

    return render(
        <Provider store={store}>
            <LoginView />
        </Provider>
    );
};

const fillCredentials = (email = 'a@a.com', password = '123') => {
    fireEvent.change(screen.getByLabelText('E-mail или Логин'), {
        target: { name: 'email', value: email }
    });
    fireEvent.change(screen.getByLabelText('Пароль'), {
        target: { name: 'password', value: password }
    });
};

const submitForm = () => {
    fireEvent.submit(screen.getByRole('button', { name: 'Войти' }).closest('form'));
};

describe('Login View Tests (Container):', () => {
    beforeEach(() => {
        mockLocation.search = '';
        useNavigate.mockReturnValue(mockNavigate);
        useLocation.mockReturnValue(mockLocation);
    });

    it('should render the e-mail and password fields', () => {
        renderLogin();

        expect(screen.getByLabelText('E-mail или Логин')).toBeInTheDocument();
        expect(screen.getByLabelText('Пароль')).toHaveAttribute('type', 'password');
    });

    it('should render a single submit button and no registration button', () => {
        renderLogin();

        expect(screen.getAllByRole('button')).toHaveLength(1);
        expect(screen.getByRole('button', { name: 'Войти' })).toHaveAttribute('type', 'submit');
        expect(
            screen.queryByRole('button', { name: 'Зарегистрироваться' })
        ).not.toBeInTheDocument();
    });

    it('should call authLoginUser with credentials and the `next` redirect on submit', () => {
        mockLocation.search = '?next=%2Fprotected';
        renderLogin();

        fillCredentials('a@a.com', '123');
        submitForm();

        expect(authActions.authLoginUser).toHaveBeenCalledWith('a@a.com', '123', '/protected');
    });

    it('should fall back to "/" when no `next` parameter is present', () => {
        mockLocation.search = '';
        renderLogin();

        fillCredentials('a@a.com', '123');
        submitForm();

        expect(authActions.authLoginUser).toHaveBeenCalledWith('a@a.com', '123', '/');
    });

    it('should not call authLoginUser when the form is incomplete', () => {
        renderLogin();

        fireEvent.change(screen.getByLabelText('E-mail или Логин'), {
            target: { name: 'email', value: 'a@a.com' }
        });
        submitForm();

        expect(authActions.authLoginUser).not.toHaveBeenCalled();
    });

    it('should redirect to the `next` target when already authenticated', () => {
        mockLocation.search = '?next=/protected';
        renderLogin({ isAuthenticated: true });

        expect(mockNavigate).toHaveBeenCalledWith('/protected', { replace: true });
    });

    it('should display the status text in an alert', () => {
        renderLogin({ statusText: 'Authentication Error: 401 UNAUTHORIZED' });

        expect(screen.getByRole('alert')).toHaveTextContent(
            'Authentication Error: 401 UNAUTHORIZED'
        );
    });
});
