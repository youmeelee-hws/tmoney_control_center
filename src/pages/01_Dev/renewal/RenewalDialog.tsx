import React from 'react'
import { useRenewalSettings } from '@/contexts/RenewalSettingsContext'

type Props = {
  title: string
  description?: string
  wide?: boolean
  onClose: () => void
  children: React.ReactNode
}

const RenewalDialog: React.FC<Props> = ({
  title,
  description,
  wide = false,
  onClose,
  children,
}) => {
  const { t } = useRenewalSettings()
  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <div className="rn-dialog-backdrop" onMouseDown={onClose}>
      <div
        className={`rn-dialog${wide ? ' rn-dialog--wide' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={event => event.stopPropagation()}
      >
        <div className="rn-dialog-head">
          <div>
            <div className="rn-dialog-title">{title}</div>
            {description ? (
              <div className="rn-dialog-desc">{description}</div>
            ) : null}
          </div>
          <button
            type="button"
            className="rn-dialog-close"
            aria-label={t('닫기')}
            onClick={onClose}
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export default RenewalDialog
