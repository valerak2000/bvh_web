# План перевода проекта на Material UI v6

## 1. Цель и область

Перевести фронтенд (`frontend/`) с **MUI v5.18** на **MUI v6** (последняя версия линейки 6.x)
с минимальными визуальными и поведенческими регрессиями.

Область изменений:
- Зависимости в [`frontend/package.json`](../frontend/package.json)
- Тема и провайдеры ([`frontend/src/styles/styles.jsx`](../frontend/src/styles/styles.jsx),
  [`frontend/src/containers/Root/Root.jsx`](../frontend/src/containers/Root/Root.jsx))
- Компоненты, использующие `Grid` и deprecated-пропсы
- Конфигурация сборки/транспиляции (webpack, babel, jest)

## 2. Аудит текущего состояния

| Параметр | Значение |
|---|---|
| `@mui/material` | `^5.18.0` |
| `@mui/icons-material` | `^5.18.0` |
| `@mui/system` | `^5.18.0` |
| `@emotion/react` / `@emotion/styled` | `^11.14` (совместимо с v6) |
| React | `19.3.1` (совместимо, v6 требует React ≥17) |
| Стилевой движок | Emotion (`styled`, `createTheme`, `ThemeProvider`, `StyledEngineProvider`) |
| `@mui/styles` (JSS) | не используется — легаси-папка [`frontend/src/assets/jss`](../frontend/src/assets/jss) мертва |
| `@mui/lab`, `@mui/base` | не используются |
| Стилевая точка входа | `styled(...)` — ~40 объявлений, все на Emotion |
| Кастомные ключи темы | `global`, `app`, `buttonLink`, `ul`, `li`, `siteMaps`, `icon`, `subParagraf`, `textIdent` |

Вывод: проект уже на Emotion и не тянет JSS/`@mui/styles`, поэтому базовая совместимость высокая.
Основная работа — `Grid` и deprecated-пропсы, переименованные в v6.

## 3. Ключевые breaking changes v5 → v6, релевантные проекту

### 3.1 Grid (главное изменение)
В v6 старый `Grid` объявлен deprecated в пользу `Grid2`, который по API отличается:

| v5 (`Grid`) | v6 (`Grid2`) |
|---|---|
| `<Grid item xs={12} md={6}>` | `<Grid size={{ xs: 12, md: 6 }}>` |
| `<Grid container>` | `<Grid container>` (без изменений) |
| `item` | удалён (размер задаётся через `size`) |
| `zeroMinWidth`, `wrap` | перенесены / изменены |
| `disableEqualOverflow` | удалён |

Затронутые файлы:
- [`frontend/src/components/Grid/GridItem.jsx`](../frontend/src/components/Grid/GridItem.jsx) — `<Grid item ...>`
- [`frontend/src/components/Grid/GridContainer.jsx`](../frontend/src/components/Grid/GridContainer.jsx) — `<Grid container ...>` (без `item`)
- [`frontend/src/components/Notification/NotificationItem.jsx`](../frontend/src/components/Notification/NotificationItem.jsx) — `<Grid item xs={...}>`
- [`frontend/src/components/MessageBox/index.jsx`](../frontend/src/components/MessageBox/index.jsx) — `<GridItem xs={4} sm={2} md={2}>`

### 3.2 Переход на `slots`/`slotProps`
В v6 deprecated-пропсы `*Props` и `components*` заменяются на `slots`/`slotProps`:
- `TextField`: `InputProps` → `slotProps.input`, `InputLabelProps` → `slotProps.inputLabel`, `inputProps` → `slotProps.htmlInput`.
- `Select`/`TextField select`: `SelectProps` → `slotProps.select`.
- `Tabs`: `TabIndicatorProps` → `slotProps.indicator`.
- `Snackbar`/`Dialog`/`Popper`: `TransitionComponent` → `slots.transition`, `components` → `slots`.

Проверить по коду: [`frontend/src/containers/Login/index.jsx`](../frontend/src/containers/Login/index.jsx),
[`frontend/src/components/CustomTabs/CustomTabs.jsx`](../frontend/src/components/CustomTabs/CustomTabs.jsx),
[`frontend/src/components/Snackbar/Snackbar.jsx`](../frontend/src/components/Snackbar/Snackbar.jsx),
[`frontend/src/components/Snackbar/SnackbarContent.jsx`](../frontend/src/components/Snackbar/SnackbarContent.jsx),
[`frontend/src/components/MessageBox/index.jsx`](../frontend/src/components/MessageBox/index.jsx).

### 3.3 Тема (`createTheme`)
- `createTheme` совместим; кастомные ключи (`global`, `app`, …) в v6 требуют **module augmentation** для типизации, но в runtime работают. Для JSX-файлов это не блокер.
- Проверить `theme.palette`, `components.Mui*` `styleOverrides`/`defaultProps` — синтаксис в v6 без изменений.
- `StyledEngineProvider injectFirst` сохранён; можно оставить либо заменить на `CssBaseline`+`enableCssLayer` (опционально, не обязательно).

### 3.4 Удалённые/изменённые API
- `Hidden` — удалён (в проекте не используется).
- `@mui/styles` — не поддерживается (в проекте не используется).
- `experimentalStyled`, `createMuiTheme` — давно удалены (не используются).
- Типы: `@mui/material` v6 строже — проверить `tsc` для `.ts/.tsx`
  ([`frontend/src/components/loaders/ComponentLoader.tsx`](../frontend/src/components/loaders/ComponentLoader.tsx),
  [`frontend/src/components/Maps/Maps.tsx`](../frontend/src/components/Maps/Maps.tsx)).

### 3.5 Сборка и транспиляция
- [`frontend/.babelrc`](../frontend/.babelrc) содержит **мёртвый** `babel-plugin-import` для `@material-ui/core` и `@material-ui/icons` — удалить (MUI v6 использует встроенный tree-shaking, плагин не нужен).
- `babel-plugin-transform-imports` с `material-ui` — тоже мёртвая конфигурация, удалить.
- webpack `splitChunks.mui` ([`frontend/webpack/dev.config.js`](../frontend/webpack/dev.config.js), [`frontend/webpack/prod.config.js`](../frontend/webpack/prod.config.js)) — regex `@mui` остаётся корректным.
- Проверить `bundlesize` лимиты после апгрейда.

## 4. Пошаговый план миграции

### Этап 0. Подготовка
1. Создать отдельную ветку `feature/mui-v6` и зафиксировать baseline-сборку.
2. Зафиксировать текущие `bundlesize`-метрики и сделать скриншоты ключевых страниц для визуальной регрессии.
3. Убедиться, что тесты зелёные: `npm test` в `frontend/`.

### Этап 1. Обновление зависимостей
1. В [`frontend/package.json`](../frontend/package.json) поднять:
   - `@mui/material` → `^6.x`
   - `@mui/icons-material` → `^6.x`
   - `@mui/system` → `^6.x`
   - `@emotion/react`, `@emotion/styled` → актуальные `^11.x`
2. Выполнить `npm install` в `frontend/`.
3. Проверить, что версии `@mui/*` в `package-lock.json` согласованы (все 6.x).

### Этап 2. Сборка «как есть» и сбор ошибок
1. `npm run build` и `npm run dev` — зафиксировать ошибки компиляции/типов.
2. `npm run lint` — устранить предупреждения о deprecated-пропсах.

### Этап 3. Миграция Grid
1. Заменить импорты `@mui/material/Grid` → `@mui/material/Grid2` в:
   - [`GridItem.jsx`](../frontend/src/components/Grid/GridItem.jsx)
   - [`GridContainer.jsx`](../frontend/src/components/Grid/GridContainer.jsx)
   - [`NotificationItem.jsx`](../frontend/src/components/Notification/NotificationItem.jsx)
   - [`MessageBox/index.jsx`](../frontend/src/components/MessageBox/index.jsx)
2. Переписать пропсы: `item xs={n} sm={m} md={k}` → `size={{ xs: n, sm: m, md: k }}`, убрать `item`.
3. Сохранить `container`, `spacing`, `sx` без изменений.
4. Проверить визуально сеточные страницы (карточки, уведомления, диалоги).

### Этап 4. Миграция deprecated-пропсов на slots/slotProps
1. Пройти по `TextField`, `Select`, `Tabs`, `Snackbar`, `Dialog`, `Popper`.
2. Заменить `*Props`/`components` на `slots`/`slotProps`.
3. Проверить формы ([`Login`](../frontend/src/containers/Login/index.jsx)) и уведомления.

### Этап 5. Тема и провайдеры
1. Проверить [`styles.jsx`](../frontend/src/styles/styles.jsx): `createTheme`, `styleOverrides`, `defaultProps`.
2. При необходимости добавить module augmentation для кастомных ключей темы (опционально, для TS-строгости).
3. Проверить `ThemeProvider`/`StyledEngineProvider` в [`Root.jsx`](../frontend/src/containers/Root/Root.jsx).
4. Проверить `@mui/material/colors` (импорты `common`, `blue`, `grey`, `cyan`, `pink`, `red`) — совместимы.

### Этап 6. Очистка конфигурации
1. Удалить мёртвые плагины `babel-plugin-import`/`transform-imports` из [`frontend/.babelrc`](../frontend/.babelrc).
2. Удалить неиспользуемую папку легаси-JSS [`frontend/src/assets/jss`](../frontend/src/assets/jss) (после проверки, что нигде не импортируется).
3. Проверить `bundlesize` и при необходимости скорректировать лимиты.

### Этап 7. Типы и тесты
1. `npx tsc --noEmit` (по [`tsconfig.json`](../frontend/tsconfig.json)) — устранить ошибки типов MUI v6.
2. `npm test` в `frontend/` — обновить снапшоты/селекторы при необходимости.
3. `npm run lint`.

### Этап 8. Финальная верификация
1. `npm run build` и `npm run build-analysis` — проверить размер бандла.
2. Ручное тестирование ключевых страниц (главная, контакты, новости, карты, авторизация, уведомления, диалоги).
3. Сравнение скриншотов с baseline.

## 5. Матрица правок по файлам

| Файл | Действие |
|---|---|
| [`frontend/package.json`](../frontend/package.json) | поднять `@mui/*` до 6.x |
| [`frontend/.babelrc`](../frontend/.babelrc) | удалить мёртвые `babel-plugin-import`/`transform-imports` |
| [`frontend/src/components/Grid/GridItem.jsx`](../frontend/src/components/Grid/GridItem.jsx) | `Grid2` + `size` |
| [`frontend/src/components/Grid/GridContainer.jsx`](../frontend/src/components/Grid/GridContainer.jsx) | `Grid2` |
| [`frontend/src/components/Notification/NotificationItem.jsx`](../frontend/src/components/Notification/NotificationItem.jsx) | `Grid2` + `size` |
| [`frontend/src/components/MessageBox/index.jsx`](../frontend/src/components/MessageBox/index.jsx) | `Grid2` + `slotProps` диалога |
| [`frontend/src/containers/Login/index.jsx`](../frontend/src/containers/Login/index.jsx) | `TextField` → `slotProps` |
| [`frontend/src/components/CustomTabs/CustomTabs.jsx`](../frontend/src/components/CustomTabs/CustomTabs.jsx) | `Tabs` → `slotProps.indicator` |
| [`frontend/src/components/Snackbar/Snackbar.jsx`](../frontend/src/components/Snackbar/Snackbar.jsx) | `Snackbar` → `slots`/`slotProps` |
| [`frontend/src/components/Snackbar/SnackbarContent.jsx`](../frontend/src/components/Snackbar/SnackbarContent.jsx) | проверить deprecated-пропсы |
| [`frontend/src/styles/styles.jsx`](../frontend/src/styles/styles.jsx) | проверка темы |
| [`frontend/src/containers/Root/Root.jsx`](../frontend/src/containers/Root/Root.jsx) | провайдеры темы |
| [`frontend/src/assets/jss/**`](../frontend/src/assets/jss) | удалить (легаси, не используется) |

## 6. Риски и стратегия отката

| Риск | Вероятность | Митигация |
|---|---|---|
| Изменение поведения `Grid` (сетка «съезжает») | Высокая | Пошаговая миграция + визуальная проверка |
| Deprecated-пропсы дают предупреждения в консоли | Средняя | Поэтапная замена на `slotProps` |
| Ошибки типов в `.ts/.tsx` | Средняя | `tsc --noEmit` в CI |
| Рост/снижение размера бандла | Низкая | `bundlesize`, `build-analysis` |
| Кастомные ключи темы теряют типизацию | Низкая | Module augmentation |

Откат: миграция изолирована в ветке `feature/mui-v6`; при проблемах — возврат на `main` (v5).

## 7. Критерии приёмки

- `npm run build`, `npm run lint`, `npm test`, `tsc --noEmit` — без ошибок.
- Отсутствуют предупреждения MUI о deprecated-пропсах в консоли браузера.
- Визуальная регрессия ключевых страниц отсутствует.
- В `package.json`/`package-lock.json` все `@mui/*` = 6.x, старый `@material-ui` не упоминается.
- Размер бандла в пределах заданных `bundlesize`-лимитов.

## 8. Оценка трудозатрат

| Этап | Оценка |
|---|---|
| 0. Подготовка | 0.5 ч |
| 1–2. Зависимости и сборка | 1–2 ч |
| 3. Grid | 2–3 ч |
| 4. slots/slotProps | 2–4 ч |
| 5. Тема/провайдеры | 1–2 ч |
| 6. Очистка конфигурации | 0.5–1 ч |
| 7. Типы и тесты | 2–3 ч |
| 8. Верификация | 1–2 ч |
| **Итого** | **~10–18 ч** |
