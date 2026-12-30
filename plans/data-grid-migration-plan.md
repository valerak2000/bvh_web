# План: замена кастомной Table.jsx на @mui/x-data-grid с сортировкой

> Статус: **выполнено**. `@mui/x-data-grid@^7` добавлен, контейнеры `Vacancies`
> и `Tarifs` переписаны на `columns`/`rows` + `DataGrid`, старые `Table.jsx`
> и `tableStyle.jsx` удалены. Проверено: `lint` (0 ошибок), `build` (успешно),
> визуально страницы `/customers/tarifs` и `/about/vacancies` рендерятся корректно.

## 1. Цель

Заменить самописный компонент таблицы [`frontend/src/components/Table/Table.jsx`](../frontend/src/components/Table/Table.jsx:65)
на `@mui/x-data-grid` (community/MIT) со встроенной сортировкой, переписав контейнеры
**напрямую** на `columns`/`rows` (без компонента-обёртки):

- [`frontend/src/containers/About/Vacancies/index.jsx`](../frontend/src/containers/About/Vacancies/index.jsx:10)
- [`frontend/src/containers/Customers/Tarifs/index.jsx`](../frontend/src/containers/Customers/Tarifs/index.jsx:5)

## 2. Аудит текущего состояния

| Факт | Значение |
|---|---|
| React | 19.3.1 |
| `@mui/material` | `^5.18.0` (в плане — миграция на v6) |
| `@mui/x-data-grid` | **не установлен** |
| Использования `Table.jsx` | только `Vacancies` и `Tarifs` |
| Пропсы текущего `Table` | `tableHead: string[]`, `tableData: any[][]`, `tableHeaderColor`, `actionColumns` (не используется) |
| [`tableStyle.jsx`](../frontend/src/components/Table/tableStyle.jsx:13) | мёртвый легаси-файл (нигде не импортируется) |
| Сортировка | отсутствует |

## 3. Ключевые решения

1. **Версия пакета:** `@mui/x-data-grid@^7` — совместим и с MUI v5, и с MUI v6
   (peer deps: `@mui/material ^5.15 || ^6`). Задача не блокируется миграцией на MUI v6.
2. **Без обёртки:** каждый контейнер сам формирует `columns` и `rows` и рендерит `<DataGrid>`.
   `tableHead: string[]` → `columns: [{ field, headerName, flex, sortable }]`,
   `tableData: any[][]` → `rows: [{ id, col0, col1, ... }]`.
3. **Сортировка:** встроена в DataGrid (клик по заголовку); на колонках `sortable: true`.
   Отключаем лишний UI: `disableColumnMenu`, `hideFooter` (при малом числе строк).
4. **Размер:** `autoHeight`, чтобы таблица вписывалась в `CardContent` без внутреннего скролла.
5. **Общий стиль (не компонент):** вынести `headerColorMap` и `sx` для DataGrid
   в небольшой модуль `frontend/src/components/Table/dataGridStyles.js`, чтобы не дублировать
   в двух контейнерах. Модуль экспортирует только данные/стили, а не React-компонент.
6. **Очистка:** после проверки удалить старый `Table.jsx` и мёртвый `tableStyle.jsx`.

## 4. Пошаговый план

### Шаг 1. Зависимость
- Добавить `@mui/x-data-grid@^7` в `dependencies` [`frontend/package.json`](../frontend/package.json:147).
- `npm install` в `frontend/`.
- Убедиться в совместимости с текущим `@mui/material@^5`.

### Шаг 2. Общий модуль стилей
- Создать `frontend/src/components/Table/dataGridStyles.js`:
  - `headerColorMap` (перенос из `Table.jsx`);
  - функция/объект `dataGridSx(headerColor)` с цветом заголовка и шрифтами темы.

### Шаг 3. Переписать Vacancies
- В [`Vacancies/index.jsx`](../frontend/src/containers/About/Vacancies/index.jsx:10) убрать импорт `Table`,
  импортировать `DataGrid` из `@mui/x-data-grid`.
- Определить `columns` (`№`, `Вакансия`, `Требования`) и `rows` из `vacancys` (с `id`).
- Отрендерить `<DataGrid ... autoHeight disableColumnMenu hideFooter />` с `sx` из общего модуля.

### Шаг 4. Переписать Tarifs
- В [`Tarifs/index.jsx`](../frontend/src/containers/Customers/Tarifs/index.jsx:5) аналогично:
  колонки `Вид тарифа`, `Территория действия`, `Период действия`, `Цена`; строки из текущего массива.

### Шаг 5. Очистка
- Удалить `frontend/src/components/Table/Table.jsx` (после проверки отсутствия других импортов).
- Удалить мёртвый `frontend/src/components/Table/tableStyle.jsx`.

### Шаг 6. Проверка
- `npm run lint`, `npm run build`, `npm test` в `frontend/`.
- Визуально: сортировка по клику на заголовок, цвета заголовка, таблица внутри карточки.
- Проверить `bundlesize` (лимиты в `package.json`).

### Шаг 7. Документация
- Отметить в [`docs/memo-todo.md`](../docs/memo-todo.md:4) пункт «добавить таблицы с сортировкой».

## 5. Матрица правок

| Файл | Действие |
|---|---|
| [`frontend/package.json`](../frontend/package.json:147) | + `@mui/x-data-grid@^7` |
| `frontend/src/components/Table/dataGridStyles.js` | создать (стили, не компонент) |
| [`Vacancies/index.jsx`](../frontend/src/containers/About/Vacancies/index.jsx:10) | переписать на `columns`/`rows` + `DataGrid` |
| [`Tarifs/index.jsx`](../frontend/src/containers/Customers/Tarifs/index.jsx:5) | переписать на `columns`/`rows` + `DataGrid` |
| [`frontend/src/components/Table/Table.jsx`](../frontend/src/components/Table/Table.jsx:65) | удалить |
| [`frontend/src/components/Table/tableStyle.jsx`](../frontend/src/components/Table/tableStyle.jsx:13) | удалить (мёртвый) |
| [`docs/memo-todo.md`](../docs/memo-todo.md:4) | отметка о выполнении |

## 6. Риски

| Риск | Митигация |
|---|---|
| DataGrid требует уникальный `id` в строках | генерировать `id` из индекса при маппинге |
| Раскладка (высота/скролл) внутри Card | `autoHeight` + `sx` с `width: 100%` |
| Цвета заголовка теряются | общий `dataGridStyles.js` с `headerColorMap` |
| Дублирование логики в двух контейнерах | общий модуль стилей/хелперов (без компонента) |
| Конфликт версий x-data-grid и MUI v6 в будущем | выбран v7 как совместимый с обеими ветками |
