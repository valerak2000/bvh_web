import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';

import { muiTheme } from '../../../src/styles/styles.jsx';
import TarifsView from '../../../src/containers/Customers/Tarifs/index.jsx';

const renderTarifs = (props = {}) =>
    render(
        <ThemeProvider theme={muiTheme}>
            <TarifsView {...props} />
        </ThemeProvider>
    );

describe('Tarifs View Tests (Container):', () => {
    it('should render correctly', () => {
        const { container } = renderTarifs();

        expect(container.firstChild).not.toBeNull();
    });

    it('should render the card title', () => {
        renderTarifs();

        expect(screen.getByText('Тарифы')).toBeInTheDocument();
    });

    it('should render all column headers', () => {
        renderTarifs();

        expect(screen.getByText('Вид тарифа')).toBeInTheDocument();
        expect(screen.getByText('Территория действия')).toBeInTheDocument();
        expect(screen.getByText('Период действия')).toBeInTheDocument();
        expect(screen.getByText('Цена')).toBeInTheDocument();
    });

    it('should render the tariff rows data', () => {
        renderTarifs();

        expect(screen.getAllByText('Тариф на питьевую воду').length).toBeGreaterThan(0);
        expect(
            screen.getAllByText(
                '03610419 Свободненское, 03610416 Переясловское, 03610407 Брюховецкое'
            ).length
        ).toBeGreaterThan(0);
        expect(screen.getAllByText('01.01.2025 — 30.06.2025').length).toBeGreaterThan(0);
        expect(
            screen.getAllByText('Плата за 1 куб. метр холодной воды без НДС 28.66 р.').length
        ).toBeGreaterThan(0);
    });

    it('should forward extra props to the card header', () => {
        renderTarifs({ subheader: 'Актуальные тарифы' });

        expect(screen.getByText('Актуальные тарифы')).toBeInTheDocument();
    });
});
