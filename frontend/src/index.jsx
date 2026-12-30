import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router';
import { GetBaseUrl } from './commons/commonFuncs.ts';
import { authLoginUserSuccess } from './actions/auth';
import ExceptionHandler from './components/ExceptionHandler';
import configureStore from './store/configureStore';
import Root from './containers/Root/Root';
//import { setNavigateFunction } from './utils/navigate';
import 'react-medium-image-zoom/dist/styles.css';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';

const initialState = {};
const base = GetBaseUrl();
const store = configureStore(initialState);
const isProd = process.env.NODE_ENV === 'production';

const token = sessionStorage.getItem('token');
let user = {};
try {
    user = JSON.parse(sessionStorage.getItem('user'));
} catch (e) {
    // Failed to parse
}

if (token !== null) {
    store.dispatch(authLoginUserSuccess(token, user));
}

// Webpack 5 (>= 5.113) при HMR отклоняет загрузку ленивого чанка, собранного
// другой сборкой: "Loaded chunk <name> is from another build, and the update
// failed (fail)". Ошибка приходит из рантайма webpack вне React, поэтому ловим
// её глобально и перезагружаем страницу для получения согласованных чанков.
const isStaleChunkError = (reason) => {
    const message = reason instanceof Error ? reason.message : String(reason);
    return message.includes('is from another build');
};

window.addEventListener('unhandledrejection', (event) => {
    if (isStaleChunkError(event.reason)) {
        event.preventDefault();
        window.location.reload();
    }
});

window.addEventListener('error', (event) => {
    if (isStaleChunkError(event.error || event.message)) {
        event.preventDefault();
        window.location.reload();
    }
});

const root = createRoot(document.getElementById('root'));

const renderComponent = () => {
    root.render(
        <StrictMode>
            <Provider store={store}>
                <ExceptionHandler global disabled={!isProd}>
                    <BrowserRouter
                        basename={base || '/'}
                        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
                    >
                        <Root />
                    </BrowserRouter>
                </ExceptionHandler>
            </Provider>
        </StrictMode>
    );
};

renderComponent();

if (module.hot) {
    module.hot.accept('./containers/Root/Root', () => {
        renderComponent();
    });
}
