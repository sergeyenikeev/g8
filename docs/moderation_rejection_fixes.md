# Исправления типовых замечаний

## Материалы и бренд в пользовательских текстах

Исправлено: пользовательские тексты не содержат бренд Яндекса, все ассеты созданы внутри проекта.

Где: `docs/publishing/*`, `src/game/data/i18n/ru.ts`, `docs/asset_rights.md`.

Проверка: `npm run check:no-yandex-brand-in-user-texts`, `npm run check:asset-rights`.

Вручную: открыть тексты публикации, иконку, обложку и экран игры.

## Язык текста в форме публикации

Исправлено: описание, краткое описание и правила игры написаны на русском.

Где: `docs/publishing/game_description_ru.md`, `docs/publishing/short_description_ru.md`, `docs/publishing/how_to_play_ru.md`.

Проверка: `npm run check:ru`, `npm run check:no-english-ui`.

Вручную: сверить все поля публикационной формы.

## Загрузка SDK

Исправлено: SDK подключается до основного модуля ровно как `<script src="/sdk.js"></script>`, без `async` и `defer`; `YaGames.init()` вызывается после появления SDK, локально используется mock.

Где: `index.html`, `src/game/systems/yandex_sdk_adapter.ts`.

Проверка: `npm run check:sdk-install`, `npm run check:yandex`, integration tests SDK.

Вручную: проверить IT loader и SDK panel в консоли публикации.

## Реклама за вознаграждение

Исправлено: такого формата рекламы и кнопок награды нет.

Где: `src/game/systems/ad_service.ts`, сцены результатов.

Проверка: `npm run check:no-rewarded`.

Вручную: пройти несколько уровней и убедиться, что реклама появляется только как полноэкранная пауза.

## Язык описания игры

Исправлено: все пользовательские описания на русском, без английских слов из запрещённого списка.

Где: `docs/publishing/*`.

Проверка: `npm run check:no-english-ui`.

Вручную: сверить поля описания.

## Наложения UI

Исправлено: UI строится через responsive layout, кнопки и тексты имеют минимальные размеры.

Где: `src/game/systems/responsive_layout_service.ts`, сцены UI.

Проверка: `npm run check:layout`, e2e на целевых разрешениях.

Вручную: открыть игру на 960×540, 1280×720, 1920×1080 и 3840×2160.

## Ошибка на старте

Исправлено: добавлены статический fallback в `index.html`, StartupGuard, глобальные обработчики ошибок и русскоязычный fallback.

Где: `index.html`, `src/game/systems/startup_guard.ts`, `src/game/scenes/startup_error_scene.ts`.

Проверка: e2e fallback test.

Вручную: открыть игру с искусственной ошибкой старта.

## Перевод зависимых от языка текстов

Исправлено: язык берётся из SDK, все UI-строки идут через `t(...)`, fallback `ru`.

Где: `src/game/systems/localization_service.ts`, `src/game/data/i18n/ru.ts`.

Проверка: `npm run check:i18n`, unit tests localization.

Вручную: запустить с mock language `ru`, `en`, `tr`.

## Признаки предварительной версии и мелкий текст

Исправлено: UI не содержит beta/demo/debug/test wording, добавлены 30 уровней, минимальные размеры текста проверяются.

Где: `src/game/data/levels.ts`, `src/game/systems/responsive_layout_service.ts`.

Проверка: `npm run check:no-dev-words-ui`, `npm run check:small-text`.

Вручную: пройти меню, выбор уровней, игру, победу, поражение, настройки и курьера.
