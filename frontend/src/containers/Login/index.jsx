import { useState, useEffect } from 'react';
import { bindActionCreators } from 'redux';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import { useNavigate, useLocation } from 'react-router';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import * as actionCreators from '../../actions/auth';

function extractRedirect(search) {
    if (!search) {
        return '/';
    }
    const match = search.match(/next=([^&]*)/);
    return match ? decodeURIComponent(match[1]) : '/';
}

function LoginView(props) {
    const { isAuthenticated, isAuthenticating, statusText, actions } = props;
    const navigate = useNavigate();
    const location = useLocation();

    const [formValues, setFormValues] = useState({
        email: '',
        password: ''
    });

    const redirectTo = extractRedirect(location?.search);

    useEffect(() => {
        if (isAuthenticated) {
            navigate(redirectTo, { replace: true });
        }
    }, [isAuthenticated, navigate, redirectTo]);

    const onFormChange = (e) => {
        const { name, value } = e.target;
        setFormValues((prev) => ({ ...prev, [name]: value }));
    };

    const login = (e) => {
        e.preventDefault();
        if (formValues.email && formValues.password) {
            actions.authLoginUser(formValues.email, formValues.password, redirectTo);
        }
    };

    let statusTextElement = null;
    if (statusText) {
        const severity = statusText.indexOf('Authentication Error') === 0 ? 'error' : 'success';
        statusTextElement = (
            <Box sx={{ mb: 2 }}>
                <Alert severity={severity}>{statusText}</Alert>
            </Box>
        );
    }

    return (
        <div className="container login">
            <h1 className="text-center">Вход в личный кабинет</h1>
            <div className="login-container margin-top-medium">
                {statusTextElement}
                <Box
                    component="form"
                    onSubmit={login}
                    noValidate
                    sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
                >
                    <TextField
                        name="email"
                        label="E-mail или Логин"
                        placeholder="ivanov@mail.ru"
                        value={formValues.email}
                        onChange={onFormChange}
                        autoFocus
                        fullWidth
                        autoComplete="username"
                    />
                    <TextField
                        name="password"
                        label="Пароль"
                        type="password"
                        value={formValues.password}
                        onChange={onFormChange}
                        fullWidth
                        autoComplete="current-password"
                    />
                    <Button type="submit" variant="contained" disabled={isAuthenticating} fullWidth>
                        Войти
                    </Button>
                </Box>
            </div>
        </div>
    );
}

LoginView.propTypes = {
    isAuthenticated: PropTypes.bool.isRequired,
    isAuthenticating: PropTypes.bool.isRequired,
    statusText: PropTypes.string,
    actions: PropTypes.shape({
        authLoginUser: PropTypes.func.isRequired
    }).isRequired
};

LoginView.defaultProps = {
    statusText: ''
};

const mapStateToProps = (state) => {
    return {
        isAuthenticated: state.auth.isAuthenticated,
        isAuthenticating: state.auth.isAuthenticating,
        statusText: state.auth.statusText
    };
};

const mapDispatchToProps = (dispatch) => {
    return {
        actions: bindActionCreators(actionCreators, dispatch)
    };
};

export default connect(mapStateToProps, mapDispatchToProps)(LoginView);
