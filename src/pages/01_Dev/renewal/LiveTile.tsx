import React from 'react'
import { useRenewalSettings } from '@/contexts/RenewalSettingsContext'
import {
  acquireRenewalStream,
  releaseRenewalStream,
} from '@/mocks/renewalLiveStreams'

type VideoProps = {
  streamKey: string
  label: string
}

export const LiveVideo: React.FC<VideoProps> = ({ streamKey, label }) => {
  const videoRef = React.useRef<HTMLVideoElement>(null)

  React.useEffect(() => {
    const video = videoRef.current
    if (!video) return
    video.srcObject = acquireRenewalStream(streamKey, label)
    video.play().catch(() => {})
    return () => {
      video.srcObject = null
      releaseRenewalStream(streamKey)
    }
  }, [streamKey, label])

  return <video ref={videoRef} muted autoPlay playsInline aria-label={label} />
}

type TileProps = {
  streamKey: string
  name: string
  videoLabel: string
  offReason: string
  alertCount: number
  variant: 'main' | 'thumb' | 'cell'
  selected?: boolean
  onClick?: () => void
  onRemove?: () => void
}

const LiveTile: React.FC<TileProps> = ({
  streamKey,
  name,
  videoLabel,
  offReason,
  alertCount,
  variant,
  selected = false,
  onClick,
  onRemove,
}) => {
  const { t } = useRenewalSettings()
  const className = `rn-tile rn-tile--${variant}${selected ? ' is-selected' : ''}${
    alertCount > 0 ? ' is-alert' : ''
  }${onClick ? ' is-clickable' : ''}`

  return (
    <div
      className={className}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={onClick ? t('{name} 영상', { name }) : undefined}
      onClick={onClick}
      onKeyDown={event => {
        if (onClick && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault()
          onClick()
        }
      }}
    >
      {offReason ? (
        <div className="rn-tile-off">
          <strong>{t('영상 없음')}</strong>
          <span>{offReason}</span>
        </div>
      ) : (
        <LiveVideo streamKey={streamKey} label={videoLabel} />
      )}
      <span className="rn-tile-name">{name}</span>
      {alertCount > 0 ? (
        <span className="rn-tile-alert">
          {t('미확인 {count}', { count: alertCount })}
        </span>
      ) : null}
      {onRemove ? (
        <button
          type="button"
          className="rn-tile-remove"
          aria-label={t('{name} 슬롯 비우기', { name })}
          onClick={event => {
            event.stopPropagation()
            onRemove()
          }}
        >
          ×
        </button>
      ) : null}
    </div>
  )
}

export default LiveTile
