# План перевода проекта на Material UI v6

> Статус: **черновик (переработан по факту аудита кода)**.
> Целевая версия — `@mui/material@^6.5.0` (последняя в линейке 6.x).
> Дата аудита: 2026-12-30.

## 0. Важно: выбор целевой версии

На момент аудита актуальные версии MUI:

| Дистрибутив | Версия |
|---|---|
| `latest` | `9.6.0` |
| `latest-v7` | `7.3.11` |
| `latest-v6` | `6.5.0` (цель этого плана) |
| `latest-v5` | `5.18.0` (текущая в проекте) |

Ветка **v6 уже не самая свежая** — есть v7 и v9. План ниже составлен строго
под v6, как запрошено, но перед стартом стоит осознанно выбрать:

- **A. v6 (`^6.5.0`)** — как в этом плане. Ветка maintenance, но апгрейд минимальный
  и совместимый с уже установленным `@mui/x-data-grid@^7`.
- **B. v7 (`^7.3.11`)** — почти те же изменения, что и v5→v6 (см. ниже), плюс
  `Grid2` переименовывается обратно в `Grid`. Стоит рассмотреть, если всё равно
  переписывать `Grid`.
- **C. v9 (`^9.6.0`)** — максимум «свежести», но требуется отдельный аудит
  breaking changes v7→v8→v9 (не покрыт этим планом).

Разница v5→v6 и v5→v7 для этого проекта практически одна и та же; переход
сразу на v7 экономит один цикл миграции `Grid`. Решение за автором.

## 1. Цель и область

Перевести фронтенд ([`frontend/`](../frontend)) с **MUI v5.18** на **MUI v6**
с минимальными визуальными и поведенческими регрессиями.

Область изменений:
- Зависимости в [`frontend/package.json`](../frontend/package.json:156)
- Компоненты с устаревшим `Grid` (→ `Grid2`)
- Мёртвые Babel-плагины для старого `@material-ui`
- Проверка темы/провайдеров, типов и тестов

## 2. Аудит текущего состояния (по коду)

| Параметр | Факт |
|---|---|
| `@mui/material` | `^5.18.0` → цель `^6.5.0` |
| `@mui/icons-material` | `^5.18.0` → цель `^6.5.0` |
| `@mui/system` | `^5.18.0` → цель `^6.5.0` |
| `@mui/x-data-grid` | **`^7.29.13` (уже установлен и используется)** |
| `@emotion/react` / `@emotion/styled` | `^11.14.x` — совместимо с v6 |
| React / react-dom | `19.3.1` — совместимо (v6 peer: `^17 \|\| ^18 \|\| ^19`) |
| Node / npm | `>=24` / `>=11` |
| Стилевой движок | Emotion (`styled`, `createTheme`, `ThemeProvider`, `StyledEngineProvider`) |
| `@mui/styles` (JSS) | **не используется** |
| `@mui/lab`, `@mui/base`, Pigment CSS | не используются |
| Папка [`frontend/src/assets/jss`](../frontend/src/assets/jss) | **используется** (см. §6) — НЕ удалять |
| Кастомные ключи темы | `global`, `app`, `buttonLink`, `ul`, `li`, `siteMaps`, `icon`, `subParagraf`, `textIdent` |
| TypeScript-файлы | [`ComponentLoader.tsx`](../frontend/src/components/loaders/ComponentLoader.tsx), [`Maps.tsx`](../frontend/src/components/Maps/Maps.tsx), [`MapRouteSchema.tsx`](../frontend/src/components/Maps/MapRouteSchema.tsx), [`commonFuncs.ts`](../frontend/src/commons/commonFuncs.ts) |
| `slots`/`slotProps` | **уже применяется** ([`NotificationPanel.jsx`](../frontend/src/components/Notification/NotificationPanel.jsx:178)) |

**Вывод.** Проект полностью на Emotion, без JSS/`@mui/styles` и без устаревших
пропсов вида `InputProps`/`SelectProps`/`TransitionComponent`. Реальный объём
работы — только **`Grid` → `Grid2`** и **чистка мёртвого Babel-конфига**.
Заявленный в прошлой версии плана «этап массовой миграции на `slots`/`slotProps`»
в коде не подтверждается.

## 3. Ключевые изменения v5 → v6, релевантные проекту

### 3.1 Grid → Grid2 (основное изменение)

В v6 старый `Grid` объявлен deprecated, актуальный — `Grid2`
(импорт из `@mui/material/Grid2`). Отличия API:

| v5 (`Grid`) | v6 (`Grid2`) |
|---|---|
| `<Grid item xs={12} md={6}>` | `<Grid size={{ xs: 12, md: 6 }}>` |
| `<Grid container>` | `<Grid container>` (без изменений) |
| `item` | удалён (размер через `size`) |
| `zeroMinWidth`, `wrap` | перенесены/изменены |
| `disableEqualOverflow` | удалён |

Фактические места использования `Grid` в коде:

- [`frontend/src/components/Grid/GridItem.jsx`](../frontend/src/components/Grid/GridItem.jsx:7) — `<Grid item ...>` (обёртка).
- [`frontend/src/components/Grid/GridContainer.jsx`](../frontend/src/components/Grid/GridContainer.jsx:7) — `<Grid container ...>` (без `item`).
- [`frontend/src/components/Notification/NotificationItem.jsx`](../frontend/src/components/Notification/NotificationItem.jsx:114) — `<Grid container>` + 5× `<Grid item xs={...}>` (импорт через barrel `@mui/material`).
- [`frontend/src/components/MessageBox/index.jsx`](../frontend/src/components/MessageBox/index.jsx:112) — `<Grid container>` + `GridItem` ([строка 120](../frontend/src/components/MessageBox/index.jsx:120)).

> Примечание по v6: `Grid2` — отдельный модуль. В v7 он становится основным `Grid`,
> поэтому при выборе v7 (вариант B в §0) импорты будут `@mui/material/Grid` без `2`.

### 3.2 Удалённые/изменённые API
- `Hidden` — удалён (в проекте не используется).
- `@mui/styles` — не поддерживается (в проекте не используется).
- `createMuiTheme`, `experimentalStyled` — давно удалены (не используются).
- `components*` / `*Props` → `slots`/`slotProps`: в коде таких пропсов **нет**,
  кроме уже корректного `slotProps.backdrop` в Drawer.
- TS-типы строже: проверить `tsc` для `.ts/.tsx` (§5, этап 5).

### 3.3 Тема (`createTheme`)
- `createTheme` совместим. Кастомные ключи (`global`, `app`, …,
  [`styles.jsx`](../frontend/src/styles/styles.jsx:59)) в runtime работают;
  module augmentation нужен только для строгой типизации TS (для JSX не блокер).
- `components.Mui*` (`styleOverrides`/`defaultProps`,
  [`styles.jsx`](../frontend/src/styles/styles.jsx:277)) — синтаксис без изменений.
- `theme.typography.pxToRem` используется в
  [`NotificationItem.jsx`](../frontend/src/components/Notification/NotificationItem.jsx:45) — доступен.
- `StyledEngineProvider injectFirst` + `ThemeProvider`
  ([`Root.jsx`](../frontend/src/containers/Root/Root.jsx:90)) — оставить как есть.

### 3.4 Сборка и транспиляция
- [`frontend/.babelrc`](../frontend/.babelrc:22) содержит **мёртвые** плагины для
  старого `@material-ui`:
  - `babel-plugin-import` с `libraryName: "@material-ui/core"` / `"@material-ui/icons"` (строки 22–39);
  - `transform-imports` с `"material-ui"` (строки 40–48).
  Импортов `@material-ui/*` в коде нет → записи инертны, можно удалить вместе
  с devDeps `babel-plugin-import`, `babel-plugin-transform-imports`
  ([`package.json`](../frontend/package.json:100)).
- webpack `splitChunks.mui` c regex `/[\\/]node_modules[\\/](@mui)/`
  ([`dev.config.js`](../frontend/webpack/dev.config.js:34),
  [`prod.config.js`](../frontend/webpack/prod.config.js:50)) — остаётся корректным.
- `bundlesize` лимиты ([`package.json`](../frontend/package.json:251)):
  gzip 150 kB / raw 500 kB — проверить после апгрейда.

## 4. Пошаговый план миграции

### Этап 0. Подготовка
1. Ветка `feature/mui-v6`, baseline-сборка.
2. Снять `bundlesize`-метрики и скриншоты ключевых страниц (главная, авторизация, уведомления, диалоги, таблицы).
3. Убедиться, что `npm test` в `frontend/` зелёный.

### Этап 1. Зависимости
1. В [`frontend/package.json`](../frontend/package.json:156) поднять синхронно:
   - `@mui/material` → `^6.5.0`
   - `@mui/icons-material` → `^6.5.0`
   - `@mui/system` → `^6.5.0`
   - `@emotion/react`, `@emotion/styled` — оставить `^11.x`.
2. `@mui/x-data-grid` **оставить `^7.29.13`** — его peer допускает
   `@mui/material ^5.15.14 || ^6 || ^7`, конфликта нет.
3. `npm install` в `frontend/`; убедиться, что в `package-lock.json` все `@mui/*` = `6.5.x`.

### Этап 2. Сборка «как есть»
1. `npm run build`, `npm run dev` — зафиксировать ошибки компиляции/типов.
2. `npm run lint` — зафиксировать предупреждения о deprecated-пропсах `Grid`.

### Этап 3. Миграция Grid → Grid2
1. Заменить импорты на `Grid2`:
   - [`GridItem.jsx`](../frontend/src/components/Grid/GridItem.jsx:2),
     [`GridContainer.jsx`](../frontend/src/components/Grid/GridContainer.jsx:2) —
     `import Grid2 from '@mui/material/Grid2'`;
   - [`MessageBox/index.jsx`](../frontend/src/components/MessageBox/index.jsx:3) —
     `Grid` → `Grid2`;
   - [`NotificationItem.jsx`](../frontend/src/components/Notification/NotificationItem.jsx:5) —
     убрать `Grid` из barrel `@mui/material`, добавить `import Grid2 from '@mui/material/Grid2'`.
2. Переписать пропсы: `item xs={n} sm={m} md={k}` → `size={{ xs: n, sm: m, md: k }}`, убрать `item`.
   - В [`GridItem.jsx`](../frontend/src/components/Grid/GridItem.jsx:7) убрать `item` (пропсы размера приходят через `...rest` от вызывающей стороны).
   - В [`MessageBox/index.jsx`](../frontend/src/components/MessageBox/index.jsx:120) `xs={4} sm={2} md={2}` → `size={{ xs: 4, sm: 2, md: 2 }}`.
   - В [`NotificationItem.jsx`](../frontend/src/components/Notification/NotificationItem.jsx:115) пять `xs={...}` → `size={{ xs: ... }}`.
3. `container`, `spacing`, `sx`, `className`, `alignItems`, `direction`, `justifyContent` — без изменений.
4. Визуальная проверка сеточных страниц (уведомления, диалог MessageBox).

### Этап 4. Тема и провайдеры
1. Проверить [`styles.jsx`](../frontend/src/styles/styles.jsx:277): `createTheme`, `styleOverrides`, `defaultProps` — без правок.
2. Проверить `ThemeProvider`/`StyledEngineProvider` в [`Root.jsx`](../frontend/src/containers/Root/Root.jsx:90) — без правок.
3. Импорты `@mui/material/colors` (`common`, `blue`, `grey`, `cyan`, `pink`, `red`) — совместимы.
4. Module augmentation для кастомных ключей темы — опционально, только если понадобится TS-строгость.

### Этап 5. Типы и тесты
1. `npx tsc --noEmit` по [`tsconfig.json`](../frontend/tsconfig.json) — устранить ошибки типов MUI v6 в `.ts/.tsx`.
2. `npm test` (конфиг [`jest/`](../frontend/jest)) — обновить снапшоты/селекторы при необходимости.
   Тест таблиц ([`Tarifs.spec.js`](../frontend/tests/js/containers/Tarifs.spec.js:4)) использует `ThemeProvider` + `muiTheme` — должен остаться валидным.
3. `npm run lint`.

### Этап 6. Очистка конфигурации
1. Удалить мёртвые записи `babel-plugin-import`/`transform-imports` из [`frontend/.babelrc`](../frontend/.babelrc:22).
2. Удалить неиспользуемые devDeps `babel-plugin-import`, `babel-plugin-transform-imports` ([`package.json`](../frontend/package.json:100)).
3. Проверить `bundlesize`; при необходимости скорректировать лимиты.
4. Косметика (по желанию): ключевое слово `"material-ui"` в [`package.json`](../frontend/package.json:18).

### Этап 7. Финальная верификация
1. `npm run build` и `npm run build-analysis` — проверить размер бандла.
2. Ручное тестирование: главная, контакты, новости, карты, авторизация, уведомления, диалоги, таблицы `Tarifs`/`Vacancies`.
3. Сравнение скриншотов с baseline.

## 5. Матрица правок по файлам

| Файл | Действие |
|---|---|
| [`frontend/package.json`](../frontend/package.json:156) | `@mui/*` → `^6.5.0`; удалить мёртвые babel-плагины |
| [`frontend/package-lock.json`](../frontend/package-lock.json) | пересобран `npm install` |
| [`frontend/.babelrc`](../frontend/.babelrc:22) | удалить записи `@material-ui`/`material-ui` |
| [`frontend/src/components/Grid/GridItem.jsx`](../frontend/src/components/Grid/GridItem.jsx:2) | `Grid2`, убрать `item` |
| [`frontend/src/components/Grid/GridContainer.jsx`](../frontend/src/components/Grid/GridContainer.jsx:2) | `Grid2` |
| [`frontend/src/components/Notification/NotificationItem.jsx`](../frontend/src/components/Notification/NotificationItem.jsx:5) | `Grid2` + `size` |
| [`frontend/src/components/MessageBox/index.jsx`](../frontend/src/components/MessageBox/index.jsx:3) | `Grid2` + `size` |
| [`frontend/src/styles/styles.jsx`](../frontend/src/styles/styles.jsx) | проверка темы (без правок) |
| [`frontend/src/containers/Root/Root.jsx`](../frontend/src/containers/Root/Root.jsx:90) | проверка провайдеров (без правок) |
| [`frontend/webpack/dev.config.js`](../frontend/webpack/dev.config.js:34) | regex `@mui` — без правок |
| [`frontend/webpack/prod.config.js`](../frontend/webpack/prod.config.js:50) | regex `@mui` — без правок |

## 6. Что НЕ трогаем (важно)

- **Папку [`frontend/src/assets/jss`](../frontend/src/assets/jss) удалять нельзя.**
  Она импортируется как обычные JS-объекты стилей (не как JSS-хуки):
  - [`Notification/jss.js`](../frontend/src/components/Notification/jss.js:4) → `../../assets/jss/material-dashboard-react`;
  - [`Notification/index.js`](../frontend/src/components/Notification/index.js:2) → `./jss`;
  - [`NotificationItemStyle.js`](../frontend/src/components/Notification/NotificationItemStyle.js:7),
    [`NotificationGroupStyle.js`](../frontend/src/components/Notification/NotificationGroupStyle.js:6),
    [`NotificationPanelStyle.js`](../frontend/src/components/Notification/NotificationPanelStyle.js:6);
  - [`MessageBox/jss.jsx`](../frontend/src/components/MessageBox/jss.jsx:7).
  Это не `@mui/styles`/`makeStyles`, а просто константы цветов/шрифтов — они
  работают без изменений. (В прошлой версии плана этот пункт был ошибочным.)
- `@mui/x-data-grid` и контейнеры `Tarifs`/`Vacancies` — не трогаем (v7 совместим с v6).
- `slots`/`slotProps` — массовая миграция не нужна, код уже на актуальном API.

## 7. Риски и стратегия отката

| Риск | Вероятность | Митигация |
|---|---|---|
| Сетка «съезжает» после `Grid2` | Высокая | Пошаговая миграция + визуальная проверка |
| Несовместимость `@mui/x-data-grid@7` с v6 | Низкая | Peer допускает `^6`; проверено на Этапе 1 |
| Ошибки типов в `.ts/.tsx` | Средняя | `tsc --noEmit` |
| Изменение размера бандла | Низкая | `bundlesize`, `build-analysis` |
| Случайное удаление живых стилей из `assets/jss` | Средняя | Не удалять (см. §6) |

Откат: миграция изолирована в ветке `feature/mui-v6`; при проблемах — возврат на `main` (v5).

## 8. Критерии приёмки

- `npm run build`, `npm run lint`, `npm test`, `tsc --noEmit` — без ошибок.
- Нет предупреждений MUI о deprecated-пропсах (`Grid`) в консоли браузера.
- Визуальная регрессия ключевых страниц отсутствует.
- В `package.json`/`package-lock.json` все `@mui/*` = `6.5.x`; `@mui/x-data-grid` = `7.29.x`.
- Размер бандла в пределах `bundlesize`-лимитов.

## 9. Оценка трудозатрат

| Этап | Оценка |
|---|---|
| 0. Подготовка | 0.5 ч |
| 1–2. Зависимости и сборка | 1–2 ч |
| 3. Grid → Grid2 | 1.5–3 ч |
| 4. Тема/провайдеры | 0.5–1 ч |
| 5. Типы и тесты | 1–2 ч |
| 6. Очистка конфигурации | 0.5–1 ч |
| 7. Верификация | 1–2 ч |
| **Итого (v6)** | **~6–11.5 ч** |

> Переход сразу на v7 (вариант B, §0) добавляет ~0.5–1 ч на переименование
> `Grid2` → `Grid` и проверку breaking changes v6→v7, но снимает необходимость
> отдельной миграции на v6 как промежуточного шага.
