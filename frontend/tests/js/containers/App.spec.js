import { render, screen } from '@testing-library/react';

jest.mock('../../../src/routes/App.jsx', () => ({ __esModule: true, default: [] }));

// react-router v8 поставляется как ESM-пакет, который нельзя корректно
// подключить в jest-окружении CommonJS. Для изолированного теста AppView
// маршрутизация не важна, поэтому подменяем её простыми заглушками.
jest.mock('react-router', () => {
    const ReactLocal = require('react');

    return {
        __esModule: true,
        Routes: ({ children }) => ReactLocal.createElement(ReactLocal.Fragment, null, children),
        Route: () => null,
        Navigate: () => null
    };
});

import AppView from '../../../src/containers/App/index.jsx';

describe('App View Tests (Container):', () => {
    it('should render correctly', () => {
        const { container } = render(<AppView location={{ pathname: '/' }} />);

        expect(container.firstChild).not.toBeNull();
    });

    it('should render the children elements', () => {
        render(
            <AppView location={{ pathname: '/' }}>
                <div>child content</div>
            </AppView>
        );

        expect(screen.getByText('child content')).toBeInTheDocument();
    });
});
