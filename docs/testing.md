# Тестирование

Команды:

```bash
npm run lint
npm run test:unit
npm run test:integration
npm run test:e2e
npm run test:moderation
npm run qa
```

Unit tests проверяют физику, крюк, подсчёт звёзд и монет, сохранения, прогрессию, экономику, локализацию, рекламу и аудио.

Integration tests проверяют SDK mock, порядок `LoadingAPI.ready`, `GameplayAPI.start/stop`, чтение языка, сохранение прогресса и fallback.

E2E tests запускают игру в браузере, проверяют русский UI, прохождение первого уровня через тестовый API, открытие второго уровня, настройки звука, покупку и выбор облика, паузу, поражение, контекстное меню, fallback-экран и целевые разрешения.

Static checks покрывают пользовательские тексты, запрет бренда в пользовательских материалах, отсутствие rewarded video, отсутствие покупок, отсутствие backend, пути build, имена файлов, размер build, мелкий текст и layout.
