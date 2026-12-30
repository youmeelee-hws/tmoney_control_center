import React from 'react'
import { ENGLISH } from '@/pages/01_Dev/renewal/renewalEnglish'

// 관제 리뉴얼 화면 초안의 화면 설정(언어, 색상 모드). 브라우저에 저장해 새로고침해도 유지한다.

export type RenewalLanguage = 'ko' | 'en'
export type RenewalTheme = 'light' | 'dark'
export type Translate = (
  text: string,
  values?: Record<string, string | number>
) => string

export const RENEWAL_LANGUAGES: RenewalLanguage[] = ['ko', 'en']
export const RENEWAL_THEMES: RenewalTheme[] = ['light', 'dark']

export const LANGUAGE_LABEL: Record<RenewalLanguage, string> = {
  ko: '한국어',
  en: 'English',
}

export const THEME_LABEL: Record<RenewalTheme, string> = {
  light: '밝게',
  dark: '어둡게',
}

type RenewalSettingsValue = {
  language: RenewalLanguage
  setLanguage: (language: RenewalLanguage) => void
  theme: RenewalTheme
  setTheme: (theme: RenewalTheme) => void
  t: Translate
}

const LANGUAGE_KEY = 'renewal.language'
const THEME_KEY = 'renewal.theme'

function readStored<T extends string>(
  key: string,
  allowed: T[],
  fallback: T
): T {
  try {
    const stored = window.localStorage.getItem(key)
    return allowed.includes(stored as T) ? (stored as T) : fallback
  } catch {
    return fallback
  }
}

function writeStored(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    return
  }
}

function fill(text: string, values?: Record<string, string | number>): string {
  if (!values) return text
  return text.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in values ? String(values[name]) : match
  )
}

const RenewalSettingsContext = React.createContext<RenewalSettingsValue | null>(
  null
)

export const RenewalSettingsProvider: React.FC<{
  children: React.ReactNode
}> = ({ children }) => {
  const [language, setLanguageState] = React.useState<RenewalLanguage>(() =>
    readStored(LANGUAGE_KEY, RENEWAL_LANGUAGES, 'ko')
  )
  const [theme, setThemeState] = React.useState<RenewalTheme>(() =>
    readStored(THEME_KEY, RENEWAL_THEMES, 'light')
  )

  const value = React.useMemo<RenewalSettingsValue>(
    () => ({
      language,
      setLanguage: next => {
        writeStored(LANGUAGE_KEY, next)
        setLanguageState(next)
      },
      theme,
      setTheme: next => {
        writeStored(THEME_KEY, next)
        setThemeState(next)
      },
      t: (text, values) => {
        const plain = text.split('|')[0]
        return fill(
          language === 'en'
            ? (ENGLISH[text] ?? ENGLISH[plain] ?? plain)
            : plain,
          values
        )
      },
    }),
    [language, theme]
  )

  return (
    <RenewalSettingsContext.Provider value={value}>
      {children}
    </RenewalSettingsContext.Provider>
  )
}

export function useRenewalSettings(): RenewalSettingsValue {
  const context = React.useContext(RenewalSettingsContext)
  if (!context) {
    throw new Error(
      'useRenewalSettings는 RenewalSettingsProvider 안에서만 쓸 수 있습니다.'
    )
  }
  return context
}
