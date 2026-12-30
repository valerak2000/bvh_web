// Общие стили и маппинг цветов заголовка для таблиц на @mui/x-data-grid.
// Модуль экспортирует только данные/стили (не React-компонент),
// чтобы не дублировать настройки в контейнерах Vacancies и Tarifs.

export const headerColorMap = {
    warning: '#ff9800',
    primary: undefined, // будет использовать theme.palette.text.primary
    secondary: undefined, // будет использовать theme.palette.text.secondary
    danger: '#f44336',
    success: '#4caf50',
    info: '#00acc1',
    rose: '#e91e63',
    gray: '#999999'
};

/**
 * Возвращает объект sx для DataGrid, повторяя оформление прежнего Table.jsx.
 *
 * @param {object} theme тема MUI (из useTheme)
 * @param {string} tableHeaderColor ключ цвета заголовка из headerColorMap
 * @returns {object} объект sx для пропа DataGrid
 */
export function dataGridSx(theme, tableHeaderColor = 'gray') {
    const headerColor = tableHeaderColor
        ? (headerColorMap[tableHeaderColor] ?? theme.palette.text.primary)
        : undefined;

    return {
        width: '100%',
        border: 'none',
        marginTop: theme.spacing(3),
        '& .MuiDataGrid-columnHeaders': {
            borderTop: `1px solid ${theme.palette.divider}`,
            color: headerColor ?? 'inherit'
        },
        '& .MuiDataGrid-columnHeaderTitle': {
            fontFamily: theme.typography.fontFamily,
            fontWeight: theme.typography.fontWeightLight,
            lineHeight: '1.5em',
            fontSize: '1em'
        },
        '& .MuiDataGrid-cell': {
            fontFamily: theme.typography.fontFamily,
            fontWeight: theme.typography.fontWeightLight,
            lineHeight: '1.42857143',
            padding: '12px 8px',
            color: 'inherit'
        },
        '& .MuiDataGrid-columnSeparator': {
            display: 'none'
        }
    };
}
