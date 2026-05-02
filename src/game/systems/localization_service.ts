import { dictionaries, fallbackLang, supportedLanguages, type LocaleKey } from '../data/i18n';
import { createLogger } from './logger';

type Params = Record<string, string | number>;

export class LocalizationService {
  private requestedLang = fallbackLang;
  private currentLang = fallbackLang;
  private readonly logger = createLogger('i18n');

  init(langFromSdk: string): void {
    this.requestedLang = langFromSdk || fallbackLang;
    const normalized = this.requestedLang.toLowerCase().split('-')[0];
    if (supportedLanguages.includes(normalized as (typeof supportedLanguages)[number])) {
      this.currentLang = normalized;
    } else {
      this.currentLang = fallbackLang;
      this.logger.info('language fallback', { requested: this.requestedLang, fallback: fallbackLang });
    }
  }

  getCurrentLang(): string {
    return this.currentLang;
  }

  getRequestedLang(): string {
    return this.requestedLang;
  }

  t(key: LocaleKey | string, params: Params = {}): string {
    const dictionary = dictionaries[this.currentLang as keyof typeof dictionaries] ?? dictionaries.ru;
    const raw = dictionary[key as LocaleKey] ?? dictionaries.ru[key as LocaleKey];
    if (!raw) {
      this.logger.warn('missing locale key', key);
      return String(key);
    }

    return Object.entries(params).reduce(
      (value, [paramKey, paramValue]) => value.replaceAll(`{${paramKey}}`, String(paramValue)),
      raw,
    );
  }

  hasKey(key: string): boolean {
    return key in dictionaries.ru;
  }
}

export const localization = new LocalizationService();
