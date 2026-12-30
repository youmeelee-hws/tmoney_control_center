import React from 'react'
import { useRenewalSettings } from '@/contexts/RenewalSettingsContext'

type Props = {
  title: string
  parent?: string
}

const RenewalPlaceholderPage: React.FC<Props> = ({ title, parent }) => {
  const { t } = useRenewalSettings()
  return (
    <div className="rn-placeholder">
      {parent ? <div className="rn-placeholder-parent">{t(parent)}</div> : null}
      <div className="rn-placeholder-title">{t(title)}</div>
      <div className="rn-placeholder-note">{t('아직 만들지 않은 화면')}</div>
    </div>
  )
}

export default RenewalPlaceholderPage
