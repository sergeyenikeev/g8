# Крюк-курьер

Desktop web-игра на Phaser 3, TypeScript и Vite. Проект собирается в статический `dist/` и упаковывается ZIP-архивом для загрузки в консоль публикации.

## Быстрый старт

```bash
npm install
npm run generate:assets
npm run generate:audio
npm run dev
```

## Сборка и архив

```bash
npm run build
npm run package:yandex
```

Архив создаётся в `release/kruk-courier-yandex.zip`, файл `index.html` находится в корне архива.
