import { ru, type RuKey } from './ru';

export type LocaleKey = RuKey;

export const fallbackLang = 'ru';
export const supportedLanguages = ['ru'] as const;

export const dictionaries = {
  ru,
};
