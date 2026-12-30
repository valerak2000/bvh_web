# План перевода проекта на Material UI v9

> Статус: **черновик (составлен по официальному гайду v7→v9 и аудиту кода)**.
> Целевая версия — `@mui/material@^9.0.0`.
> Дата аудита: 2026-12-30. Предыдущая миграция (v5→v7) выполнена — см.
> [`memo-mui-v7-migration-plan.md`](./memo-mui-v7-migration-plan.md).

## 0. Важно: выбор целевой версии

Официальный гайд MUI покрывает переход **сразу с v7 на v9** — отдельного гайда
v8 в документации нет.
Актуальные версии на момент аудита:

| Дистрибутив | Версия |
|---|---|
| `latest` | `9.6.0` (цель этого плана) |
| `latest-v7` | `7.3.11` (текущая в проекте) |

Целевой набор синхронных обновлений (peer-связка):

- `@mui/material` → `^9.0.0`
- `@mui/icons-material` → `^9.0.0`
- `@mui/system` → `^9.0.0`

## 1. Цель и область

Перевести фронтенд ([`frontend/`](../frontend)) с **MUI v7.3.11** на **MUI v9**
с минимальными визуальными и поведенческими регрессиями.

Область изменений:
- Зависимости в [`frontend/package.json`](../frontend/package.json:153)
- Удалённые в v9 deprecated-пропсы, которые **фактически используются** в коде
  (`CardHeader`, `ListItemText`, `Tooltip`)
- Возможная синхронизация `@mui/x-data-grid`
- Проверка темы, тестов (jsdom), типов и визуальной регрессии

## 2. Аудит текущего состояния (по коду)

| Параметр | Факт |
|---|---|
| `@mui/material` | `^7.3.11` → цель `^9.0.0` |
| `@mui/icons-material` | `^7.3.11` → цель `^9.0.0` |
| `@mui/system` | `^7.3.11` → цель `^9.0.0` |
| `@mui/x-data-grid` | `^7.29.13` — **под вопросом совместимости с v9** (см. §3.9) |
| `@emotion/react` / `@emotion/styled` | `^11.14.x` — совместимо |
| React / react-dom | `19.3.1` — совместимо |
| Node / npm | `>=24` / `>=11` |
| Стилевой движок | Emotion (`styled`, `createTheme`, `ThemeProvider`, `StyledEngineProvider`) |
| `@mui/styles` (JSS), `@mui/lab`, `@mui/base`, Pigment CSS | не используются |
| Папка [`frontend/src/assets/jss`](../frontend/src/assets/jss) | используется как обычные JS-объекты — НЕ удалять |
| Кастомные ключи темы | `global`, `app`, `buttonLink`, `ul`, `li`, `siteMaps`, `icon`, `subParagraf`, `textIdent` |
| `slots`/`slotProps` | частично применяется |
| Системные пропсы (`mt`, `mb`, `p`, `color=`, `fontWeight=` …) на `Box`/`Typography`/`Grid`/`Stack`/`Link`/`DialogContentText` | **не используются** (везде `sx`/стили) |
| Устаревшие ключи `styleOverrides` в теме | отсутствуют |
| Многоуровневые deep-импорты `@mui/...` | отсутствуют |

**Вывод.** Проект уже на новом `Grid` (не `GridLegacy`), без JSS и без
системных пропсов. Реальный объём работы v7→v9 — **три группы удалённых
пропсов** (`CardHeader`, `ListItemText`, `Tooltip`) + проверка `@mui/x-data-grid`,
тестов (jsdom) и визуальной регрессии `ListItemIcon`.

## 3. Ключевые изменения v7 → v9, релевантные проекту

### 3.1 CardHeader: `titleTypographyProps` / `subheaderTypographyProps` удалены

→ использовать `slotProps.title` / `slotProps.subheader`.

Фактические места использования:

- [`CardHeaderImpl.jsx`](../frontend/src/components/Card/CardHeaderImpl.jsx:9) — обёртка над `MuiCardHeader`,
  принимает и прокидывает оба пропса (строки 9–28).
- [`Home/index.jsx`](../frontend/src/containers/Home/Home/index.jsx:161) — `titleTypographyProps={cardStyle.titleTypography}`.
- [`Contacts/index.jsx`](../frontend/src/containers/About/Contacts/index.jsx:103) — `titleTypographyProps` + `subheaderTypographyProps`
  (и повтор на [строках 318–320](../frontend/src/containers/About/Contacts/index.jsx:318)).

> Тема задаёт конфиги `titleTypography`/`subheaderTypography` в
> [`styles.jsx`](../frontend/src/styles/styles.jsx:79) и передаёт их как объекты
> пропсов (`variant`, `color`). При миграции эти объекты переезжают в
> `slotProps.title` / `slotProps.subheader`. Ключи в теме — кастомные, их
> можно оставить как есть, меняется только точка передачи в компонент.

Кодмод: `npx @mui/codemod@latest deprecations/card-header-props <path>`.

### 3.2 ListItemText: `primaryTypographyProps` / `secondaryTypographyProps` удалены

→ использовать `slotProps.primary` / `slotProps.secondary`.

Фактические места:

- [`Sitemaps/index.jsx`](../frontend/src/containers/Sitemaps/index.jsx:65) — `primaryTypographyProps` (и [строка 86](../frontend/src/containers/Sitemaps/index.jsx:86)).
- [`NewsAboutUs/index.jsx`](../frontend/src/containers/News/NewsAboutUs/index.jsx:70) — `primaryTypographyProps`.
- [`LeftNavMenu.jsx`](../frontend/src/components/Sidebar/LeftNavMenu.jsx:102) — `primaryTypographyProps` + `secondaryTypographyProps`
  (и повтор на [строках 140–145](../frontend/src/components/Sidebar/LeftNavMenu.jsx:140)).
- [`NotificationGroup.jsx`](../frontend/src/components/Notification/NotificationGroup.jsx:95) — `primaryTypographyProps={{ className: 'title' }}`.

Кодмод: `npx @mui/codemod@latest deprecations/list-item-text-props <path>`.

### 3.3 Tooltip: `PopperProps` удалён

→ использовать `slotProps.popper`.

- [`NotificationCenter.jsx`](../frontend/src/components/Notification/NotificationCenter.jsx:204) — `PopperProps={{ popperOptions: {...} }}`
  на `<Tooltip>`. Переносится в `slotProps={{ popper: { popperOptions: {...} } }}`.

> Прочие `Tooltip` ([`NotificationItem.jsx`](../frontend/src/components/Notification/NotificationItem.jsx:128),
> [`NotificationGroup.jsx`](../frontend/src/components/Notification/NotificationGroup.jsx:97))
> используют только `title`/`placement` — правок не требуют.

Кодмод: `npx @mui/codemod@latest deprecations/tooltip-props <path>`.

### 3.4 Системные пропсы удалены (Box, Typography, Grid, Stack, Link, DialogContentText)

В v9 удалены устаревшие системные пропсы (`mt`, `mb`, `p`, `fontWeight`,
`color` в dot-нотации и т.п.); использовать `sx`.

**Аудит:** в коде системные пропсы на этих компонентах **не найдены** (0
совпадений по `mt/mb/ml/mr/mx/my/pt/pb/pl/pr/px/py/m/p`). Использование
`color="textSecondary"` / `color="textPrimary"` — это собственный enum-проп
`Typography` (не системный); по документации v9 он сохраняется, но это
пограничный случай (`color` фигурирует и среди системных пропсов) — **требует
подтверждения** после установки v9.

Правок не требуется. Для страховки можно прогнать кодмод:
`npx @mui/codemod@latest v9.0.0/system-props src`.

### 3.5 GridLegacy удалён, `Grid direction="column"` удалён

- `GridLegacy` в проекте не используется (после v7-миграции — новый `Grid`).
- `direction="column"`/`"column-reverse"` не используются.
- Правок не требуется.

### 3.6 Иконки `*Outline` (без «d») удалены

23 legacy-иконки, оканчивающиеся на `Outline`, удалены (замена на `*Outlined`).
**Аудит:** импортов `@mui/icons-material/*Outline` **нет** — правок не требуется.

### 3.7 ListItemIcon: min-width 56px → 36px

Дефолтный `min-width` у [`ListItemIcon`](https://mui.com/material-ui/api/list-item-icon/)
уменьшен с `56px` до `36px` (через `theme.spacing`). Это **визуальное** изменение
затрагивает именно `ListItemIcon`:

- [`LeftNavMenu.jsx`](../frontend/src/components/Sidebar/LeftNavMenu.jsx:98) — `ListItemIcon`
- [`Sitemaps/index.jsx`](../frontend/src/containers/Sitemaps/index.jsx:55) — `ListItemIcon`

> `ListItemAvatar` ([`NewsAboutUs/index.jsx`](../frontend/src/containers/News/NewsAboutUs/index.jsx:9),
> [`NotificationGroup.jsx`](../frontend/src/components/Notification/NotificationGroup.jsx:85))
> этим изменением **не затрагивается** — в гайде v9 правится только `ListItemIcon`.

Требуется визуальная проверка; при необходимости отката — задать
`styleOverrides` `MuiListItemIcon: { styleOverrides: { root: { minWidth: 56 } } }`
в [`styles.jsx`](../frontend/src/styles/styles.jsx:277).

### 3.8 Прочие изменения v9 (проверены — правок не требуют)

- **Divider `light`** — не используется.
- **Avatar `imgProps`**, **Badge `components/componentsProps`** — не используются.
- **Menu/MenuItem** (`MenuListProps`/`PaperProps`/`TransitionProps`) — не используются;
  `MenuItem` вне `Menu`/`MenuList` бросает ошибку — в коде такого нет.
- **Tabs/Tab** — изменение `tabindex` при навигации; `Tab` вне `Tabs` бросает ошибку
  (в [`SiteMenu.jsx`](../frontend/src/views/SiteMenu.jsx:31) `Tab` внутри `Tabs` — ок).
  Ранее известное предупреждение про `value="login"` сохраняется и вне области плана.
- **Dialog/Modal `disableEscapeKeyDown`** — не используется.
- **TextField `select`** (метка рендерится `<div>`) — проверить форму
  [`Login/index.jsx`](../frontend/src/containers/Login/index.jsx:7) при наличии `select`.
- **ButtonBase `nativeButton`** — предупреждение в dev, если кнопко-подобный компонент
  заменяет нативный `<button>` на неинтерактивный элемент. Проверить кастомную кнопку
  [`CustomButtons/Button.jsx`](../frontend/src/components/CustomButtons/Button.jsx:5).
- **Theme `MuiTouchRipple`** — не используется.
- **CSS-классы `ImageListItemBar`** — проект использует `.MuiImageListItemBar-title`
  и `.MuiImageListItemBar-actionIcon` (стабильны); изменённые (`titleWrapBelow` и др.) не используются.
- **TablePagination** — в проекте таблицы на `@mui/x-data-grid`, не на `MuiTablePagination`.
- **Slider** — в проекте `react-slick` ([`Home/index.jsx`](../frontend/src/containers/Home/Home/index.jsx:11)), не MUI `Slider`.

### 3.9 X-пакеты (DataGrid)

`@mui/x-*` **не обновляются вместе с Material UI** и имеют собственный график.
Текущая [`@mui/x-data-grid@^7.29.13`](../frontend/package.json:156) рассчитана на
`@mui/material ^5.15 || ^6 || ^7`. Совместимость v7 x-пакета с Material UI **v9
не гарантирована** — на этапе подготовки нужно проверить peer-deps целевого
`@mui/x-data-grid` (вероятно, потребуется поднять до последней v8/v9-совместимой).
Затрагивает контейнеры [`Tarifs`](../frontend/src/containers/Customers/Tarifs/index.jsx:5) и
[`Vacancies`](../frontend/src/containers/About/Vacancies/index.jsx:9).

### 3.10 Тестовое окружение (jsdom)

В v9 определение «тестового» окружения переведено с `NODE_ENV === 'test'` на
feature-detection/user-agent sniffing (jsdom/happy-dom). Это может изменить
поведение компонентов в Jest-тестах и привести к неожиданным CI-регрессиям.
Тесты используют jsdom ([`jest/`](../frontend/jest)) — прогнать `npm test`.

### 3.11 Браузерные таргеты

В v9 подняты минимальные цели (Chrome 117, Firefox 121, Safari 17 и т.д.).
Отдельного `.browserslistrc` в проекте нет — таргеты заданы в
[`postcss.config.js`](../frontend/postcss.config.js:4)
(`overrideBrowserslist: ['> 1%', 'last 2 versions', 'not ie <= 8']`).
Проверить этот список и `@babel/preset-env` targets в конфигурации сборки —
при необходимости обновить.

## 4. Пошаговый план миграции

### Этап 0. Подготовка
1. Ветка `feature/mui-v9` от актуальной `main`; baseline-сборка и зелёный `npm test`.
2. Снять `bundlesize`-метрики и скриншоты ключевых страниц (главная, авторизация,
   уведомления, диалоги, таблицы, контакты, карты, левое меню).
3. **[GATING]** Проверить peer-deps целевого `@mui/x-data-grid` на совместимость
   с Material UI v9 (см. §3.9). Если совместимой версии нет — зафиксировать
   блокер до начала работ: без DataGrid страницы `Tarifs`/`Vacancies` не работают.

### Этап 1. Зависимости
1. В [`frontend/package.json`](../frontend/package.json:153) поднять синхронно:
   - `@mui/material` → `^9.0.0`
   - `@mui/icons-material` → `^9.0.0`
   - `@mui/system` → `^9.0.0`
   - `@emotion/react`, `@emotion/styled` — оставить `^11.x`.
2. `@mui/x-data-grid` — обновить до совместимой с v9 версии (если требуется, см. §3.9).
3. `npm install` в `frontend/`; проверить `package-lock.json`.

### Этап 2. Сборка «как есть»
1. `npm run build`, `npm run dev` — зафиксировать ошибки компиляции/типов.
2. `npm run lint` — зафиксировать предупреждения о удалённых пропсах.

### Этап 3. Миграция удалённых пропсов
1. **CardHeader** — `titleTypographyProps`/`subheaderTypographyProps` → `slotProps.title`/`slotProps.subheader`:
   - [`CardHeaderImpl.jsx`](../frontend/src/components/Card/CardHeaderImpl.jsx:9) (обёртка),
   - [`Home/index.jsx`](../frontend/src/containers/Home/Home/index.jsx:161),
   - [`Contacts/index.jsx`](../frontend/src/containers/About/Contacts/index.jsx:103).
   Кодмод: `npx @mui/codemod@latest deprecations/card-header-props src`.
2. **ListItemText** — `primaryTypographyProps`/`secondaryTypographyProps` → `slotProps.primary`/`slotProps.secondary`:
   - [`Sitemaps/index.jsx`](../frontend/src/containers/Sitemaps/index.jsx:65),
   - [`NewsAboutUs/index.jsx`](../frontend/src/containers/News/NewsAboutUs/index.jsx:70),
   - [`LeftNavMenu.jsx`](../frontend/src/components/Sidebar/LeftNavMenu.jsx:102),
   - [`NotificationGroup.jsx`](../frontend/src/components/Notification/NotificationGroup.jsx:95).
   Кодмод: `npx @mui/codemod@latest deprecations/list-item-text-props src`.
3. **Tooltip** — `PopperProps` → `slotProps.popper` в
   [`NotificationCenter.jsx`](../frontend/src/components/Notification/NotificationCenter.jsx:204).
   Кодмод: `npx @mui/codemod@latest deprecations/tooltip-props src`.
4. (Страховка) `npx @mui/codemod@latest v9.0.0/system-props src`.

### Этап 4. Тема и провайдеры
1. Проверить [`styles.jsx`](../frontend/src/styles/styles.jsx:277): `createTheme`, `styleOverrides`,
   `defaultProps` — правок не требуется (устаревших CSS-ключей нет).
2. При необходимости компенсировать изменение `ListItemIcon.minWidth` (§3.7).
3. `ThemeProvider`/`StyledEngineProvider` в [`Root.jsx`](../frontend/src/containers/Root/Root.jsx:5) — без правок.
4. Импорты `@mui/material/colors` — совместимы.

### Этап 5. Типы и тесты
1. `npx tsc --noEmit` по [`tsconfig.json`](../frontend/tsconfig.json) — устранить ошибки типов.
2. `npm test` ([`jest/`](../frontend/jest)) — учесть изменение jsdom-детекции (§3.10);
   обновить селекторы/снапшоты при необходимости. Тест
   [`Tarifs.spec.js`](../frontend/tests/js/containers/Tarifs.spec.js:8) (ThemeProvider + `muiTheme`) должен остаться валидным.
3. `npm run lint`.

### Этап 6. Очистка/проверка конфигурации
1. Проверить таргеты в [`postcss.config.js`](../frontend/postcss.config.js:4) и
   `@babel/preset-env` под новые браузерные таргеты (§3.11).
2. Проверить `bundlesize`-лимиты; скорректировать при необходимости.
3. Косметика (по желанию): уточнить ключевое слово `"material-ui"` в [`package.json`](../frontend/package.json:18).

### Этап 7. Финальная верификация
1. `npm run build` и `npm run build-analysis`.
2. Ручное тестирование: главная, контакты, новости, карты, авторизация,
   уведомления (Tooltip/Badge/Drawer), диалог `MessageBox`, левое меню,
   таблицы `Tarifs`/`Vacancies`, футер (BottomNavigation).
3. Сравнение скриншотов с baseline (особое внимание — списки/`ListItemIcon`).

## 5. Матрица правок по файлам

| Файл | Действие |
|---|---|
| [`frontend/package.json`](../frontend/package.json:153) | `@mui/material`, `@mui/icons-material`, `@mui/system` → `^9.0.0`; проверить `@mui/x-data-grid` |
| [`frontend/package-lock.json`](../frontend/package-lock.json) | пересобран `npm install` |
| [`CardHeaderImpl.jsx`](../frontend/src/components/Card/CardHeaderImpl.jsx:9) | `titleTypographyProps`/`subheaderTypographyProps` → `slotProps.title`/`slotProps.subheader` |
| [`Home/index.jsx`](../frontend/src/containers/Home/Home/index.jsx:161) | `titleTypographyProps` → `slotProps.title` |
| [`Contacts/index.jsx`](../frontend/src/containers/About/Contacts/index.jsx:103) | `titleTypographyProps`/`subheaderTypographyProps` → `slotProps.*` |
| [`Sitemaps/index.jsx`](../frontend/src/containers/Sitemaps/index.jsx:65) | `primaryTypographyProps` → `slotProps.primary` |
| [`NewsAboutUs/index.jsx`](../frontend/src/containers/News/NewsAboutUs/index.jsx:70) | `primaryTypographyProps` → `slotProps.primary` |
| [`LeftNavMenu.jsx`](../frontend/src/components/Sidebar/LeftNavMenu.jsx:102) | `primary/secondaryTypographyProps` → `slotProps.*` |
| [`NotificationGroup.jsx`](../frontend/src/components/Notification/NotificationGroup.jsx:95) | `primaryTypographyProps` → `slotProps.primary` |
| [`NotificationCenter.jsx`](../frontend/src/components/Notification/NotificationCenter.jsx:204) | `PopperProps` → `slotProps.popper` |
| [`styles.jsx`](../frontend/src/styles/styles.jsx:277) | проверка темы; опц. компенсация `ListItemIcon.minWidth` |
| [`Root.jsx`](../frontend/src/containers/Root/Root.jsx:5) | проверка провайдеров (без правок) |
| [`jest/`](../frontend/jest) | проверка тестов под jsdom-изменения |

## 6. Что НЕ трогаем (важно)

- **Папку [`frontend/src/assets/jss`](../frontend/src/assets/jss) удалять нельзя** —
  это обычные JS-объекты стилей (не `@mui/styles`), работают без изменений.
- `@mui/x-data-grid` и контейнеры `Tarifs`/`Vacancies` — меняем только версию пакета
  при необходимости (§3.9), логику не трогаем.
- Кастомные ключи темы (`global`, `app`, …) — оставить как есть.

## 7. Риски и стратегия отката

| Риск | Вероятность | Митигация |
|---|---|---|
| `@mui/x-data-grid@7` несовместим с Material UI v9 | Средняя | Проверить peer-deps и обновить x-пакет на Этапе 0/1 |
| Визуальная регрессия списков из-за `ListItemIcon.minWidth` | Средняя | Визуальная проверка + `styleOverrides` при необходимости |
| Регрессии Jest из-за изменения jsdom-детекции | Средняя | Прогон `npm test`, правка селекторов/моков |
| Пропущенный удалённый пропс в редком компоненте | Низкая | Кодмоды `deprecations/*` + `system-props` |
| Ошибки типов в `.ts/.tsx` | Низкая | `tsc --noEmit` |
| Изменение размера бандла | Низкая | `bundlesize`, `build-analysis` |

Откат: миграция изолирована в ветке `feature/mui-v9`; при проблемах — возврат
на `main` (v7).

## 8. Критерии приёмки

- `npm run build`, `npm run lint`, `npm test`, `tsc --noEmit` — без ошибок.
- Нет предупреждений MUI об удалённых/устаревших пропсах в консоли браузера.
- Визуальная регрессия ключевых страниц отсутствует (в т.ч. списки/меню).
- В `package.json`/`package-lock.json` все `@mui/*` = `9.x`;
  `@mui/x-data-grid` — совместим с v9.
- Размер бандла в пределах `bundlesize`-лимитов.

## 9. Объём и сложность работ

Оценки в часах/днях не приводятся. Ниже — объём и относительная сложность
по этапам.

| Этап | Объём | Сложность |
|---|---|---|
| 0. Подготовка (+ gating-проверка x-data-grid) | ветка, baseline-сборка, скриншоты, peer-deps x-пакета | средняя (зависит от x-data-grid) |
| 1–2. Зависимости и сборка | 3 пакета `@mui/*`, `npm install`, сборка «как есть» | низкая |
| 3. Миграция удалённых пропсов | 3 группы пропсов, ~8 файлов, кодмоды | низкая–средняя |
| 4. Тема/провайдеры | проверка темы, опц. компенсация `ListItemIcon` | низкая |
| 5. Типы и тесты | `tsc`, `jest` (риск jsdom-детекции) | средняя |
| 6. Конфигурация/бандл | таргеты, `bundlesize` | низкая |
| 7. Верификация | ручное тестирование, сравнение скриншотов | средняя |

## 10. Журнал выполнения

### Этап 6. Очистка/проверка конфигурации (выполнено)

**1. Браузерные таргеты (§3.11).**

- Добавлен общий [`frontend/.browserslistrc`](../frontend/.browserslistrc) с таргетами,
  синхронизированными с минимальными требованиями Material UI v9 (подтверждено
  официальным `.browserslistrc` MUI): `chrome >= 117`, `edge >= 119`,
  `firefox >= 121`, `safari >= 17`, `ios_saf >= 17`.
- В [`postcss.config.js`](../frontend/postcss.config.js:3) убран хардкод
  `overrideBrowserslist: ['> 1%', 'last 2 versions', 'not ie <= 8']` — теперь
  autoprefixer/cssnano читают общий `.browserslistrc`.
- `@babel/preset-env` в [`.babelrc`](../frontend/.babelrc:7) явных `targets` не имеет,
  поэтому автоматически использует тот же `.browserslistrc` (транспиляция под
  современные браузеры вместо ES5). Отдельная правка не потребовалась.
- Проверка: `npx browserslist` успешно резолвит таргеты (174 записи).

**2. bundlesize-лимиты.**

- Выполнена production-сборка `npm run build` (webpack 5.114.2, успешно).
- Крупнейший чанк — `mui.*.js`: **807.3 KiB raw / 232.2 KiB gzip** (рост
  относительно v7: ~667 KiB raw / ~190 KiB gzip — за счёт MUI v9 и
  `@mui/x-data-grid@9.20`).
- Лимиты в [`package.json`](../frontend/package.json:248) скорректированы:
  gzip `200 kB → 250 kB`, raw `700 kB → 900 kB` (с запасом над крупнейшим чанком).
- Прочие крупные чанки: `vendors.*.js` 364.3 KiB raw / 105.3 KiB gzip,
  `moment.*.js` 299.4 KiB raw / 74.8 KiB gzip, `react.*.js` 210.4 KiB raw /
  65.6 KiB gzip.
- Примечание: бинарь `bundlesize` в текущем окружении падает на нативном модуле
  `iltorb` (`NODE_MODULE_VERSION 137` vs Node 26) — проблема окружения; замеры
  выполнены напрямую (`stat`/`gzip -c`), как и в v7-миграции.

**3. Косметика.**

- В [`package.json`](../frontend/package.json:6) в `keywords` добавлены
  `"material-ui"` и `"mui"`.

**Итог этапа.** Production-сборка проходит; браузерные таргеты и лимиты размера
бандла актуализированы под MUI v9.
