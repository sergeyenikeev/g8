# Release checklist

1. Установить зависимости: `npm install`.
2. Сгенерировать ассеты: `npm run generate:assets`.
3. Сгенерировать аудио: `npm run generate:audio`.
4. Запустить локально: `npm run dev`.
5. Проверить основные экраны.
6. Запустить `npm run qa`.
7. Если нужен отдельный архив после QA: `npm run package:yandex`.
8. Проверить, что `release/kruk-courier-yandex.zip` содержит `index.html` в корне.
9. В консоли публикации выбрать платформу Desktop.
10. Перенести русские тексты из `docs/publishing/`.
11. Проверить IT loader, Game Ready, Gameplay indicator, рекламу и отсутствие наложений.
