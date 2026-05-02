# Архитектура

Игра построена на TypeScript, Vite и Phaser 3. Production build статический, без backend.

Phaser scenes отвечают за жизненный цикл экранов, ввод, рендер и переходы. Игровые правила вынесены в `src/game/systems`.

Ключевые системы:
- `YandexSdkAdapter` — безопасная интеграция SDK и mock для локальной среды.
- `LocalizationService` — язык из SDK, fallback `ru`, доступ к строкам через `t(...)`.
- `SaveService` — SDK Player Data, localStorage и memory fallback.
- `HookSystem` и `PhysicsSystem` — маятник крюка, гравитация, столкновения и падение.
- `ScoringSystem`, `ProgressionSystem`, `EconomySystem` — звёзды, монеты, уровни и облики.
- `AdService` — полноэкранная реклама только в логических паузах.
- `AudioSystem` — музыка, звуки и остановка при потере фокуса.
- `ResponsiveLayoutService` — safe area, крупные тексты, кнопки и сетки.

Ассеты генерируются скриптами в `scripts/`, результат лежит в `public/assets`.
