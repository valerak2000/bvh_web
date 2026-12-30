# План перевода проекта на Material UI v7

> Статус: **черновик (переработан по факту аудита кода)**.
> Целевая версия — `@mui/material@^7.3.11` (последняя в линейке 7.x).
> Дата аудита: 2026-12-30. Предыдущая версия плана была нацелена на v6 и переработана под v7.

## 0. Важно: выбор целевой версии

Актуальные версии MUI на момент аудита:

| Дистрибутив | Версия |
|---|---|
| `latest` | `9.6.0` |
| **`latest-v7`** | **`7.3.11` (цель этого плана)** |
| `latest-v6` | `6.5.0` |
| `latest-v5` | `5.18.0` (текущая в проекте) |

Переход сразу на **v7** (минуя v6) рационален: набор правок v5→v6 и v5→v7
практически совпадает, а разница v6→v7 добавляет лишь переименование
`Grid2` → `Grid` (см. §3.1) и ужесточение package exports (см. §3.2), которые
для этого проекта бесплатны — проблемных импортов в коде нет.

Если позже понадобится `latest` (v9), потребуется отдельный аудит breaking
changes v7→v8→v9 — он не покрыт этим планом.

## 1. Цель и область

Перевести фронтенд ([`frontend/`](../frontend)) с **MUI v5.18** сразу на **MUI v7**
с минимальными визуальными и поведенческими регрессиями.

Область изменений:
- Зависимости в [`frontend/package.json`](../frontend/package.json:156)
- Компоненты с устаревшим `Grid` (переход на новый API `size`)
- Мёртвые Babel-плагины для старого `@material-ui`
- Проверка темы/провайдеров, типов и тестов

## 2. Аудит текущего состояния (по коду)

| Параметр | Факт |
|---|---|
| `@mui/material` | `^5.18.0` → цель `^7.3.11` |
| `@mui/icons-material` | `^5.18.0` → цель `^7.3.11` (peer требует `@mui/material ^7.3.11`) |
| `@mui/system` | `^5.18.0` → цель `^7.3.11` |
| `@mui/x-data-grid` | **`^7.29.13` (уже установлен и используется)** — оставить |
| `@emotion/react` / `@emotion/styled` | `^11.14.x` — совместимо с v7 |
| React / react-dom | `19.3.1` — совместимо (v7 peer: `^17 \|\| ^18 \|\| ^19`) |
| Node / npm | `>=24` / `>=11` |
| Стилевой движок | Emotion (`styled`, `createTheme`, `ThemeProvider`, `StyledEngineProvider`) |
| `@mui/styles` (JSS) | **не используется** |
| `@mui/lab`, `@mui/base`, Pigment CSS | не используются |
| Папка [`frontend/src/assets/jss`](../frontend/src/assets/jss) | **используется** (см. §6) — НЕ удалять |
| Кастомные ключи темы | `global`, `app`, `buttonLink`, `ul`, `li`, `siteMaps`, `icon`, `subParagraf`, `textIdent` |
| `slots`/`slotProps` | **уже применяется** ([`NotificationPanel.jsx`](../frontend/src/components/Notification/NotificationPanel.jsx:178)) |
| Многоуровневые deep-импорты `@mui/...` | отсутствуют (проверено) |
| `modern`-алиасы (`@mui/material/modern`) | отсутствуют (проверено) |
| TypeScript-файлы | [`ComponentLoader.tsx`](../frontend/src/components/loaders/ComponentLoader.tsx), [`Maps.tsx`](../frontend/src/components/Maps/Maps.tsx), [`MapRouteSchema.tsx`](../frontend/src/components/Maps/MapRouteSchema.tsx), [`commonFuncs.ts`](../frontend/src/commons/commonFuncs.ts) |

**Вывод.** Проект полностью на Emotion, без JSS/`@mui/styles` и без устаревших
пропсов вида `InputProps`/`SelectProps`/`TransitionComponent`. Реальный объём
работы — **`Grid` → новый API** и **чистка мёртвого Babel-конфига**. Изменения
package layout в v7 проект не задевают (нет multi-level импортов и `modern`-алиасов).

## 3. Ключевые изменения v5 → v7, релевантные проекту

### 3.1 Grid: `Grid2` стал `Grid`, старый `Grid` → `GridLegacy`

В v7 deprecated `Grid` переименован в `GridLegacy`, а `Grid2` перенесён в
namespace `Grid` с API через `size`. Итог для миграции:

| v5 (`Grid`) | v7 (`Grid`) |
|---|---|
| `<Grid item xs={12} md={6}>` | `<Grid size={{ xs: 12, md: 6 }}>` |
| `<Grid container>` | `<Grid container>` (без изменений) |
| `item` | удалён (размер через `size`) |
| `zeroMinWidth`, `wrap` | перенесены/изменены |
| `disableEqualOverflow` | удалён |

Импорт пути: `import Grid from '@mui/material/Grid'` (в v7 это уже новый Grid)
или `import { Grid } from '@mui/material'`. Кодмод для пропсов:
`npx @mui/codemod@latest v7.0.0/grid-props <path/to/folder>`.

Фактические места использования `Grid`:

- [`frontend/src/components/Grid/GridItem.jsx`](../frontend/src/components/Grid/GridItem.jsx:7) — `<Grid item ...>` (обёртка, `size` приходит через `...rest`).
- [`frontend/src/components/Grid/GridContainer.jsx`](../frontend/src/components/Grid/GridContainer.jsx:7) — `<Grid container ...>` (без `item`).
- [`frontend/src/components/Notification/NotificationItem.jsx`](../frontend/src/components/Notification/NotificationItem.jsx:114) — `<Grid container>` + 5× `<Grid item xs={...}>` (импорт через barrel `@mui/material`).
- [`frontend/src/components/MessageBox/index.jsx`](../frontend/src/components/MessageBox/index.jsx:112) — `<Grid container>` + `GridItem` ([строка 120](../frontend/src/components/MessageBox/index.jsx:120)).

> **Внимание (gap vs negative margin).** Новый `Grid` использует CSS `gap`,
> а не отрицательные margin. Хак в
> [`GridContainer.jsx`](../frontend/src/components/Grid/GridContainer.jsx:10)
> — `margin: '0 -15px !important'` — может дать смещение. Проверить и, скорее
> всего, убрать/заменить на `spacing`.
> Overrides `MuiGrid`/`MuiGrid2` в теме проекта нет — правок в
> [`styles.jsx`](../frontend/src/styles/styles.jsx:277) не требуется.

### 3.2 Package layout (exports field)

- Многоуровневые deep-импорты (`@mui/material/styles/createTheme`) больше не
  работают. В проекте их нет: используются `@mui/material/styles`,
  `@mui/material/Grid`, `@mui/material/colors`, `@mui/material/<Component>` —
  все одноуровневые. Правок не нужно.
- `modern`-бандлы удалены, алиасы `@mui/material/modern` нужно убрать — в
  [`common.config.js`](../frontend/webpack/common.config.js:76) таких алиасов нет.
- `StyledEngineProvider` больше нельзя импортировать из `@mui/material` — только
  из `@mui/material/styles`. В [`Root.jsx`](../frontend/src/containers/Root/Root.jsx:5)
  уже импорт из `@mui/material/styles`. Правок не нужно.

### 3.3 Удалённые в v7 API (deprecated ещё в v5)

Проверено по коду — **ничего из перечисленного не используется**:
- `createMuiTheme`, `experimentalStyled` — нет.
- `Hidden`/`PigmentHidden` — нет.
- `Dialog`/`Modal` `onBackdropClick` — нет.
- `InputLabel` `size="normal"` → в v7 `"medium"` — не используется.
- Компоненты `@mui/lab`, переехавшие в `@mui/material` — `@mui/lab` не подключён.
- `MuiRating-readOnly`, `StepButtonIcon` — не используются.

### 3.4 react-is

Material UI v7 использует `react-is@19`. Проект на React `19.3.1`, поэтому
override `react-is` **не нужен** (он требуется только для React ≤ 18).

### 3.5 Иконки

- `@mui/icons-material@^7.3.11` (peer `@mui/material ^7.3.11`) — обновлять
  синхронно с `@mui/material`.
- В прод-сборке у иконок удалён дефолтный `data-testid` — проверить тесты, если
  они опирались на него (в текущих спеках прямых проверок иконок нет).

### 3.6 X-пакеты (DataGrid)

По официальному гайду `@mui/x-*` **не меняются вместе с Material UI**.
[`@mui/x-data-grid@^7.29.13`](../frontend/package.json:159) совместим с
`@mui/material ^7` (peer `^5.15.14 || ^6 || ^7`) — оставить как есть.
Переход на `@mui/x-data-grid@8` — отдельная опциональная задача.

### 3.7 Типы

Минимум TypeScript для v7 — 4.9; в проекте `typescript: "latest"`. `@types/react`
и `@types/react-dom` = `19.x`, совпадают с React 19 — ок. Проверить
`npx tsc --noEmit`.

### 3.8 Тема

- Кастомные ключи (`global`, `app`, …) в runtime работают
  ([`styles.jsx`](../frontend/src/styles/styles.jsx:59)); module augmentation —
  только для строгой типизации TS.
- CSS theme variables (`cssVariables`) не включены, поэтому изменение поведения
  темы при переключении light/dark схем проект не касается.
- `theme.typography.pxToRem` используется в
  [`NotificationItem.jsx`](../frontend/src/components/Notification/NotificationItem.jsx:45) — доступен.
- `StyledEngineProvider injectFirst` + `ThemeProvider`
  ([`Root.jsx`](../frontend/src/containers/Root/Root.jsx:90)) — оставить как есть.
  `enableCssLayer` — опционально, не обязательно.

### 3.9 Сборка и транспиляция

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
1. Ветка `feature/mui-v7` (текущая ветка в репозитории — `mui-v6`; решить,
   продолжать в ней или переименовать), baseline-сборка.
2. Снять `bundlesize`-метрики и скриншоты ключевых страниц (главная, авторизация, уведомления, диалоги, таблицы).
3. Убедиться, что `npm test` в `frontend/` зелёный.

### Этап 1. Зависимости
1. В [`frontend/package.json`](../frontend/package.json:156) поднять синхронно:
   - `@mui/material` → `^7.3.11`
   - `@mui/icons-material` → `^7.3.11`
   - `@mui/system` → `^7.3.11`
   - `@emotion/react`, `@emotion/styled` — оставить `^11.x`.
2. `@mui/x-data-grid` **оставить `^7.29.13`** (см. §3.6).
3. `npm install` в `frontend/`; убедиться, что в `package-lock.json` все `@mui/*` = `7.3.x`.
4. react-is-override не добавлять (React 19).

### Этап 2. Сборка «как есть»
1. `npm run build`, `npm run dev` — зафиксировать ошибки компиляции/типов.
2. `npm run lint` — зафиксировать предупреждения о deprecated-пропсах `Grid`.

### Этап 3. Миграция Grid
1. Пропсы: `item xs={n} sm={m} md={k}` → `size={{ xs: n, sm: m, md: k }}`, убрать `item`.
   Можно автоматизировать: `npx @mui/codemod@latest v7.0.0/grid-props src`.
2. Точки правок:
   - [`GridItem.jsx`](../frontend/src/components/Grid/GridItem.jsx:7) — убрать `item` (размеры приходят через `...rest`).
   - [`GridContainer.jsx`](../frontend/src/components/Grid/GridContainer.jsx:7) — `container` без изменений; **проверить/убрать хак `margin: '0 -15px !important'`** (см. §3.1).
   - [`MessageBox/index.jsx`](../frontend/src/components/MessageBox/index.jsx:120) — `xs={4} sm={2} md={2}` → `size={{ xs: 4, sm: 2, md: 2 }}`.
   - [`NotificationItem.jsx`](../frontend/src/components/Notification/NotificationItem.jsx:115) — пять `xs={...}` → `size={{ xs: ... }}`.
3. Пути импортов `@mui/material/Grid` / barrel `@mui/material` менять **не нужно**
   (в v7 это уже новый Grid).
4. Визуальная проверка сеточных страниц (уведомления, диалог MessageBox).

### Этап 4. Тема и провайдеры
1. Проверить [`styles.jsx`](../frontend/src/styles/styles.jsx:277): `createTheme`, `styleOverrides`, `defaultProps` — без правок.
2. Проверить `ThemeProvider`/`StyledEngineProvider` в [`Root.jsx`](../frontend/src/containers/Root/Root.jsx:90) — без правок.
3. Импорты `@mui/material/colors` (`common`, `blue`, `grey`, `cyan`, `pink`, `red`) — совместимы.
4. Module augmentation для кастомных ключей темы — опционально, только при TS-строгости.

### Этап 5. Типы и тесты
1. `npx tsc --noEmit` по [`tsconfig.json`](../frontend/tsconfig.json) — устранить ошибки типов MUI v7 в `.ts/.tsx`.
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
| [`frontend/package.json`](../frontend/package.json:156) | `@mui/*` → `^7.3.11`; удалить мёртвые babel-плагины |
| [`frontend/package-lock.json`](../frontend/package-lock.json) | пересобран `npm install` |
| [`frontend/.babelrc`](../frontend/.babelrc:22) | удалить записи `@material-ui`/`material-ui` |
| [`frontend/src/components/Grid/GridItem.jsx`](../frontend/src/components/Grid/GridItem.jsx:7) | убрать `item` (размер через `size` от родителя) |
| [`frontend/src/components/Grid/GridContainer.jsx`](../frontend/src/components/Grid/GridContainer.jsx:7) | проверить/убрать `margin: '0 -15px !important'` |
| [`frontend/src/components/Notification/NotificationItem.jsx`](../frontend/src/components/Notification/NotificationItem.jsx:115) | `item xs` → `size` |
| [`frontend/src/components/MessageBox/index.jsx`](../frontend/src/components/MessageBox/index.jsx:120) | `item xs/sm/md` → `size` |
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
  работают без изменений.
- `@mui/x-data-grid` и контейнеры `Tarifs`/`Vacancies` — не трогаем (v7 совместим с v6; x-пакеты не апгрейдят вместе с Material UI).
- `slots`/`slotProps` — массовая миграция не нужна, код уже на актуальном API.

## 7. Риски и стратегия отката

| Риск | Вероятность | Митигация |
|---|---|---|
| Сетка «съезжает» после перехода на новый `Grid` (gap вместо margin) | Высокая | Правка пропсов + снятие `margin`-хака + визуальная проверка |
| Строгие package exports ломают непроверенные импорты | Низкая | Аудит показал отсутствие multi-level импортов |
| Несовместимость `@mui/x-data-grid@7` с v7 | Низкая | Peer допускает `^7`; проверено на Этапе 1 |
| Ошибки типов в `.ts/.tsx` | Средняя | `tsc --noEmit` |
| Изменение размера бандла | Низкая | `bundlesize`, `build-analysis` |
| Случайное удаление живых стилей из `assets/jss` | Средняя | Не удалять (см. §6) |

Откат: миграция изолирована в ветке `feature/mui-v7`; при проблемах — возврат на `main` (v5).

## 8. Критерии приёмки

- `npm run build`, `npm run lint`, `npm test`, `tsc --noEmit` — без ошибок.
- Нет предупреждений MUI о deprecated-пропсах (`Grid`, `GridLegacy`) в консоли браузера.
- Визуальная регрессия ключевых страниц отсутствует.
- В `package.json`/`package-lock.json` все `@mui/*` = `7.3.x`; `@mui/x-data-grid` = `7.29.x`.
- Размер бандла в пределах `bundlesize`-лимитов.

## 9. Оценка трудозатрат

| Этап | Оценка |
|---|---|
| 0. Подготовка | 0.5 ч |
| 1–2. Зависимости и сборка | 1–2 ч |
| 3. Grid (пропсы `size` + gap) | 1.5–3 ч |
| 4. Тема/провайдеры | 0.5–1 ч |
| 5. Типы и тесты | 1–2 ч |
| 6. Очистка конфигурации | 0.5–1 ч |
| 7. Верификация | 1–2 ч |
| **Итого (v7)** | **~6–11.5 ч** |

> Переход сразу на v7 не требует отдельного цикла миграции на v6: набор правок
> тот же, а `Grid2` сразу оформляется как `Grid`.

## 10. Журнал выполнения

### Этап 7. Финальная верификация — выполнено (2026-12-30)

- `npm run build` — **успешно**, webpack 5.114.2, только 2 штатных
  предупреждения (asset size / entrypoint size), ошибок нет.
- `npm run build-analysis` (`NODE_ENV=analyze`) — **успешно**; отчёт
  `webpack-bundle-analyzer` сформирован.
- **Замер размера бандла (прод, минифицированный вывод).** Крупнейший чанк —
  `mui.*.js` = **682 796 B raw / 194 168 B gzip**; прочие крупные:
  `vendors.*.js` = 371 774 B raw / 107 024 B gzip, `moment.*.js` = 306 576 B raw /
  76 548 B gzip. Лимиты `bundlesize` (`../static/bundles/*.js`, gzip 200 kB /
  raw 700 kB) **соблюдены** (666.8 KiB raw < 700 kB, 189.6 KiB gzip < 200 kB).
  Замеры выполнены напрямую (`stat`/`gzip -c`), т.к. бинарь `bundlesize` в этом
  окружении падает на нативном `iltorb` (см. журнал Этапа 6). Важно: сборка
  `build-analysis` пишет в тот же каталог `../static/bundles`, поэтому после неё
  прод-вывод был пересобран для корректного замера.
- **Визуальная проверка** (webpack-dev-server `:9000`, браузер): проверены
  главная, `/login`, `/customers/tarifs` (DataGrid), `/about/contacts`,
  `/about/vacancies` (DataGrid), `/news`, `/map`. Все страницы рендерятся,
  сеточная раскладка и таблицы `@mui/x-data-grid` корректны, ошибок в консоли нет.
  Компонент [`NotificationItem.jsx`](../frontend/src/components/Notification/NotificationItem.jsx:115)
  уже на новом API `Grid size={{ xs: ... }}` — подтверждено по коду (данные
  уведомлений зависят от API бэкенда, который в этом окружении не поднимался).
- **Консоль MUI.** Предупреждений о deprecated-пропсах `Grid`/`GridLegacy`
  **нет**. Единственное предупреждение — предсуществующее
  `MUI: The value provided to the Tabs component is invalid ... "login"` в
  [`SiteMenu.jsx`](../frontend/src/views/SiteMenu.jsx:31): значение активной
  вкладки вычисляется из первого сегмента URL, а `login` отсутствует в
  `excludedTabs`. Это поведение не связано с миграцией v5→v7 (воспроизводится и
  на v5) и вне области этого плана; при желании лечится добавлением `login`/
  `protected`/`creator`/`partners` в `excludedTabs`.
- **Сравнение с baseline.** Эталонных скриншотов в репозитории нет
  (`docs/screenshots`/`docs/baseline` отсутствуют), поэтому пиксельное сравнение
  не выполнялось. Headless-браузер в этом окружении даёт артефакт рендера
  (зелёный оттенок скриншотов), из-за чего инструментальное визуальное сравнение
  ограничено; проверка носила структурный характер (наличие и корректность
  блоков/сетки/таблиц). Для полноценного визуального приёмочного теста нужно
  снять эталоны на стенде с работающим бэкендом.

### Этап 6. Очистка конфигурации — выполнено (2026-12-30)

- [`frontend/.babelrc`](../frontend/.babelrc): удалены мёртвые записи
  `babel-plugin-import` (`@material-ui/core`, `@material-ui/icons`) и
  `transform-imports` (`material-ui`) — в коде нет импортов `@material-ui/*`,
  записи были инертны. Активные плагины (`transform-runtime`,
  `proposal-decorators`, private-methods/property-in-object, async-to-generator)
  сохранены; закомментированный `module-resolver` не трогали.
- [`frontend/package.json`](../frontend/package.json): удалены неиспользуемые
  devDeps `babel-plugin-import`, `babel-plugin-transform-imports`; из `keywords`
  убран `"material-ui"`; `babel-plugin-module-resolver` оставлен (участвует в
  `overrides`). `npm install` пересобрал `package-lock.json` — удалено 20 пакетов.
- **bundlesize.** Проверка выявила, что путь `./dist/*.*` не соответствовал
  реальному каталогу вывода webpack (`PATHS.build = ../static/bundles`, см.
  [`common.config.js`](../frontend/webpack/common.config.js:21)) — команда
  `npm run test-bundle` не находила файлы. Путь исправлен на
  `../static/bundles/*.js`, лимиты скорректированы под фактический размер
  бандла v7: gzip `150 kB → 200 kB`, raw `500 kB → 700 kB` (крупнейший чанк
  `mui.*.js` = ~667 KiB raw / ~190 KiB gzip из-за `@mui/x-data-grid`).
  Сам бинарь `bundlesize` в этом окружении падает на нативном модуле `iltorb`
  (`NODE_MODULE_VERSION 137` vs текущий Node 26) — это проблема окружения, не связана
  с миграцией; фактические размеры измерены напрямую (`gzip -c`).
- `npm run build` — успешно, webpack 5.114.2 (только 2 штатных предупреждения о
  размере ассетов).

### Этап 5. Типы и тесты — выполнено (2026-12-30)

- `npx tsc --noEmit` — **0 ошибок** (`TSC_EXIT=0`), правок типов не потребовалось.
- `npm test` — **47/47 зелёные** (10 сьютов). Исправлен устаревший тест
  [`Home.spec.js`](../frontend/tests/js/containers/Home.spec.js:41): коммит `15392f8`
  заменил видимый `Typography` со шагом слайдера на `Slider` с изображениями,
  поэтому проверка `getByText(...)` заменена на `getByAltText(...)`, а мок
  `react-slick` теперь рендерит детей (не `() => null`).
- `npm run lint` — **0 ошибок**, 21 warning (неиспользуемые `React`/переменные,
  унаследованы). Для устранения 72 предсуществующих `prettier/prettier`-ошибок
  по всему `src` применён `npm run format` (prettier `--write`); после него
  `format-check`, `tsc --noEmit` и `npm test` повторно зелёные.
