import ja from './ja'
import en from './en'

export type Language = 'ja' | 'en'
export type { TranslationKeys } from './ja'

export const translations = { ja, en }

export function t(lang: Language) {
  return translations[lang]
}
