import React from 'react'
import { getDevImageConfig } from '@/api/devImageBackendApi'
import { useWebRTCPlayer } from '@/hooks/useWebRTCPlayer'

export default function PlayerSlot({
  streamId,
  mode,
  selected = true,
  onClick,
  detected = false,
  onStatusChange,
  whepUrl: directWhepUrl,
}: {
  streamId: string
  mode: 'main' | 'thumb'
  selected?: boolean
  onClick?: () => void
  detected?: boolean
  onStatusChange?: (status: string) => void
  whepUrl?: string
}) {
  const videoRef = React.useRef<HTMLVideoElement>(null)
  const [configWhepUrl, setConfigWhepUrl] = React.useState('')
  const [configError, setConfigError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (directWhepUrl) {
      setConfigWhepUrl('')
      setConfigError(null)
      return
    }

    let cancelled = false
    setConfigError(null)
    getDevImageConfig()
      .then(config => {
        if (!cancelled) {
          setConfigWhepUrl(config.whep_url)
        }
      })
      .catch(error => {
        if (!cancelled) {
          setConfigWhepUrl('')
          setConfigError(error?.message ?? 'config load failed')
        }
      })

    return () => {
      cancelled = true
    }
  }, [directWhepUrl])

  const whepUrl = directWhepUrl || configWhepUrl

  const { state: webrtcState, error: webrtcError } = useWebRTCPlayer({
    whepUrl,
    videoRef,
    autoPlay: true,
    streamId,
  })
  const fallbackStatus = configError || (whepUrl ? webrtcState : 'loading_config')

  // 상태 변경 시 부모에게 알림
  React.useEffect(() => {
    if (onStatusChange) {
      // WebRTC 상태 우선, 없으면 플레이어 상태
      // rendering 상태가 되면 실제 비디오가 화면에 표시되고 있음
      const currentStatus = webrtcState !== 'idle' ? webrtcState : fallbackStatus
      onStatusChange(currentStatus)
    }
  }, [fallbackStatus, webrtcState, onStatusChange])

  // mode가 'thumb'일 때는 썸네일 스타일
  if (mode === 'thumb') {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={streamId}
        title={streamId}
      >
        {/* 비디오 엘리먼트는 항상 렌더링 (WebRTC가 srcObject를 설정해야 함) */}
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            display:
              webrtcState === 'playing' ||
              webrtcState === 'connected' ||
              webrtcState === 'rendering'
                ? 'block'
                : 'none',
          }}
        />
        {/* 로딩/에러 상태 표시 */}
        {!(
          webrtcState === 'playing' ||
          webrtcState === 'connected' ||
          webrtcState === 'rendering'
        ) && <div>{webrtcError || fallbackStatus}</div>}
      </button>
    )
  }

  // mode가 'main'일 때는 메인 화면 스타일
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        backgroundColor: '#000',
        overflow: 'hidden',
      }}
    >
      {/* 비디오 영역 */}
      {/* 비디오 엘리먼트는 항상 렌더링 (WebRTC가 srcObject를 설정해야 함) */}
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          display:
            webrtcState === 'playing' ||
            webrtcState === 'connected' ||
            webrtcState === 'rendering'
              ? 'block'
              : 'none',
        }}
      />
      {/* 로딩/에러 상태 표시 */}
      {!(
        webrtcState === 'playing' ||
        webrtcState === 'connected' ||
        webrtcState === 'rendering'
      ) && (
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'rgba(255, 255, 255, 0.5)',
            fontSize: '1.6rem',
          }}
        >
          {webrtcError || fallbackStatus}
        </div>
      )}
    </div>
  )
}
