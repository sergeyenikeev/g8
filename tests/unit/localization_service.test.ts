import { describe, expect, it } from 'vitest';
import { LocalizationService } from '../../src/game/systems/localization_service';
import { ru } from '../../src/game/data/i18n/ru';

describe('LocalizationService', () => {
  it('uses ru from SDK', () => {
    const service = new LocalizationService();
    service.init('ru');
    expect(service.getCurrentLang()).toBe('ru');
    expect(service.t('menu.play')).toBe('Играть');
  });

  it('falls back from en and tr to ru', () => {
    const en = new LocalizationService();
    en.init('en');
    const tr = new LocalizationService();
    tr.init('tr');
    expect(en.getCurrentLang()).toBe('ru');
    expect(tr.getCurrentLang()).toBe('ru');
  });

  it('has no empty strings', () => {
    expect(Object.values(ru).every((value) => value.trim().length > 0)).toBe(true);
  });

  it('does not contain banned English UI words', () => {
    const joined = Object.values(ru).join('\n');
    expect(joined).not.toMatch(/\b(Play|Start|Loading|Error|Reward|Debug)\b/i);
  });
});
