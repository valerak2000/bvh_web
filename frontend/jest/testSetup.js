// Расширения Jest для DOM-проверок (toBeInTheDocument, toHaveTextContent и т.д.)
import '@testing-library/jest-dom';

// jsdom не реализует window.matchMedia, который используют некоторые
// компоненты Material-UI и адаптивные хуки.
if (typeof window !== 'undefined' && !window.matchMedia) {
    Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: (query) => ({
            matches: false,
            media: query,
            onchange: null,
            addListener: () => {},
            removeListener: () => {},
            addEventListener: () => {},
            removeEventListener: () => {},
            dispatchEvent: () => false
        })
    });
}

// jsdom не реализует ResizeObserver, который используют слайдеры/зумы.
if (typeof global.ResizeObserver === 'undefined') {
    global.ResizeObserver = class ResizeObserver {
        observe() {}

        unobserve() {}

        disconnect() {}
    };
}
