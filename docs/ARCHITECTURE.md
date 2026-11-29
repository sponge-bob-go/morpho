# Архитектура Morpho

## Две страницы

Vite собирает две точки входа: `index.html` (сайт) и `app.html` (Morpho Workspace). `scripts/build.mjs` после клиентской сборки рендерит сайт в HTML (`entry-server.tsx`), React гидратирует его в браузере. Приложение рендерится только на клиенте. Обе страницы используют общие токены из `src/styles.css`.

## Сайт: состояние и данные

`App` связывает разделы и хранит текущий этап метода. `Terminal` управляет выбранным токеном; таблица, KPI, график и ответ агента получают согласованные props. `Research` — управляемые вкладки. `EarlyAccess` хранит только локальное состояние демоформы. `LanguageProvider` даёт язык и функцию перевода; тексты — в `content`, с разметкой `<br>` и `*курсив*` для `RichText`.

## Атмосфера

- `ValleyParallax` — исходный снимок долины, разрезанный на слои неба, холмов и крон; скраб по прокрутке и сдвиг от курсора.
- `PollenField` — один canvas с частицами. Секции описывают фон атрибутом `data-atmosphere`, график терминала помечен `data-pollen-attractor` и «впитывает» пыльцу.
- `GuideButterfly` — исходная иллюстрация, разрезанная на крылья; летит между якорями `data-butterfly-anchor`, машет крыльями в 3D, оставляет шлейф.
- `lib/atmosphere.ts` — общий объект состояния между бабочкой и пыльцой (без лишних React-рендеров).

## Движение

`lib/animation.ts` регистрирует GSAP, ScrollTrigger и useGSAP. `useSceneMotion` описывает все скрабы по прокрутке, `useHeroIntro` — единственное оркестрованное интро (Web Animations API, класс `html.intro` ставится в `index.html` до отрисовки). `useTilt` и `useMagnet` отвечают за наклоны и «магниты». Всё создаётся внутри `gsap.matchMedia` и не запускается при reduced motion; на телефонах амплитуды уменьшены.

## Приложение

`workspace/WorkspaceApp.tsx` хранит вид, фильтр, выбранный элемент, тему, видимость панелей и палитры, обрабатывает горячие клавиши. Компоненты в `workspace/components` (Sidebar, Toolbar, ListPane, DetailPane, AgentPane, CommandPalette, ui) получают данные и колбэки через props. Цвета приложения — CSS-переменные `--ws-*` в `workspace/workspace.css` (светлая и тёмная тема), доступные в Tailwind как `ws-*` через `@theme inline`. Демо-данные — `workspace/data.ts`. Перенос в Electron описан в `DESIGN.md`, раздел 9.7.

## Где менять

- Тексты сайта: `src/content/ru.json` и `en.json`.
- Цвета, шрифты, рецепты эффектов: `src/styles.css`.
- Изображения: `public/assets/art`, ссылки — `src/lib/assets.ts`, происхождение — `docs/assets-provenance.json`.
- Демо-данные: `src/data` (сайт), `src/workspace/data.ts` (приложение).
- Проверки: `tests/site.spec.ts`, `tests/workspace.spec.ts`.

Секретов, серверной логики и внешних сервисов нет. Настоящие агенты, рынок и форма требуют отдельного backend-контракта.
