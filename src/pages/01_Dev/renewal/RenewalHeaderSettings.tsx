import React from 'react'
import {
  LANGUAGE_LABEL,
  RENEWAL_LANGUAGES,
  RENEWAL_THEMES,
  THEME_LABEL,
  useRenewalSettings,
} from '@/contexts/RenewalSettingsContext'
import type {
  RenewalLanguage,
  RenewalTheme,
} from '@/contexts/RenewalSettingsContext'

const RenewalHeaderSettings: React.FC = () => {
  const { language, setLanguage, theme, setTheme, t } = useRenewalSettings()

  return (
    <>
      <label className="rn-header-role rn-header-setting">
        <span>{t('언어')}</span>
        <select
          value={language}
          onChange={event => setLanguage(event.target.value as RenewalLanguage)}
        >
          {RENEWAL_LANGUAGES.map(item => (
            <option key={item} value={item}>
              {LANGUAGE_LABEL[item]}
            </option>
          ))}
        </select>
      </label>
      <label className="rn-header-role rn-header-setting">
        <span>{t('화면 색')}</span>
        <select
          value={theme}
          onChange={event => setTheme(event.target.value as RenewalTheme)}
        >
          {RENEWAL_THEMES.map(item => (
            <option key={item} value={item}>
              {t(THEME_LABEL[item])}
            </option>
          ))}
        </select>
      </label>
    </>
  )
}

export default RenewalHeaderSettings
