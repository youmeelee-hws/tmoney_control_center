import React from 'react'
import { getDevImageConfig } from '@/api/devImageBackendApi'
import { useWebRTCPlayer } from '@/hooks/useWebRTCPlayer'
import { USE_MOCK } from '@/mocks/mockData'
import { createMockStream } from '@/mocks/mockStream'

// 애니메이션 스타일 추가
const style = document.createElement('style')
style.textContent = `
  @keyframes pulse {
    0%, 100% {
      box-shadow: 0 0 20px rgba(246, 51, 90, 0.6), 0 0 40px rgba(246, 51, 90, 0.4);
    }
    50% {
      box-shadow: 0 0 30px rgba(246, 51, 90, 0.9), 0 0 60px rgba(246, 51, 90, 0.6);
    }
  }
`
if (!document.head.querySelector('style[data-pulse-animation]')) {
  style.setAttribute('data-pulse-animation', 'true')
  document.head.appendChild(style)
}

export default function TestPlayerSlot({
  streamId,
  mode,
  selected = true,
  onClick,
  detected = false,
  whepUrl: directWhepUrl,
}: {
  streamId: string
  mode: 'main' | 'thumb'
  selected?: boolean
  onClick?: () => void
  detected?: boolean
  whepUrl?: string
}) {
  const videoRef = React.useRef<HTMLVideoElement>(null)
  const [configWhepUrl, setConfigWhepUrl] = React.useState('')
  const [configError, setConfigError] = React.useState<string | null>(null)
  const [mockPlaying, setMockPlaying] = React.useState(false)

  // detected prop으로 감지 상태 제어
  const isDetected = detected
  const badgeText = isDetected ? 'Detected' : 'Normal'
  const badgeColor = isDetected ? '#f6335a' : '#09dc99'

  React.useEffect(() => {
    if (USE_MOCK) return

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

  const whepUrl = USE_MOCK ? '' : directWhepUrl || configWhepUrl

  // 디버깅용 로그
  React.useEffect(() => {
    console.log('[TestPlayerSlot] WHEP URL:', whepUrl)
  }, [whepUrl])

  const { state: webrtcState, error: webrtcError } = useWebRTCPlayer({
    whepUrl,
    videoRef,
    autoPlay: true,
    streamId,
  })
  React.useEffect(() => {
    if (!USE_MOCK) return
    const video = videoRef.current
    if (!video) return

    const mock = createMockStream(streamId)
    video.srcObject = mock.stream
    video.play().catch(() => {})
    setMockPlaying(true)

    return () => {
      video.srcObject = null
      mock.stop()
      setMockPlaying(false)
    }
  }, [streamId])

  const playerState = USE_MOCK
    ? mockPlaying
      ? 'playing'
      : 'connecting'
    : webrtcState
  const fallbackStatus = USE_MOCK
    ? playerState
    : configError || (whepUrl ? webrtcState : 'loading_config')

  // mode가 'thumb'일 때는 썸네일 스타일
  if (mode === 'thumb') {
    const getBorderStyle = () => {
      if (selected) {
        return '3px solid #f08300'
      }
      if (isDetected) {
        return '3px solid #f6335a'
      }
      return '1px solid rgba(255, 255, 255, 0.1)'
    }

    return (
      <button
        type="button"
        onClick={onClick}
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          backgroundColor: '#000',
          overflow: 'hidden',
          border: getBorderStyle(),
          cursor: 'pointer',
          padding: 0,
          transition: 'border-color 0.2s ease',
          boxShadow:
            isDetected && !selected
              ? '0 0 20px rgba(246, 51, 90, 0.6), 0 0 40px rgba(246, 51, 90, 0.4)'
              : 'none',
          animation:
            isDetected && !selected ? 'pulse 2s ease-in-out infinite' : 'none',
        }}
        aria-label={streamId}
        title={streamId}
      >
        {/* 라벨 */}
        <div
          style={{
            position: 'absolute',
            top: '0.5rem',
            left: '0.5rem',
            padding: '0.4rem 0.8rem',
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            color: '#fff',
            borderRadius: '0.4rem',
            fontSize: '1.2rem',
            fontWeight: 500,
            zIndex: 10,
            border: '1px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          {streamId} / {playerState}
        </div>

        {/* 상태 뱃지 */}
        <div
          style={{
            position: 'absolute',
            top: '0.5rem',
            right: '0.5rem',
            padding: '0.4rem 0.8rem',
            backgroundColor: badgeColor,
            color: '#fff',
            borderRadius: '0.4rem',
            fontSize: '1.2rem',
            fontWeight: 500,
            zIndex: 10,
          }}
        >
          {badgeText}
        </div>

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
              playerState === 'playing' ||
              playerState === 'connected' ||
              playerState === 'rendering'
                ? 'block'
                : 'none',
          }}
        />
        {/* 로딩/에러 상태 표시 */}
        {!(
          playerState === 'playing' ||
          playerState === 'connected' ||
          playerState === 'rendering'
        ) && (
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'rgba(255, 255, 255, 0.5)',
              fontSize: '1.2rem',
              backgroundColor: '#1a1a1a',
            }}
          >
            {webrtcError || fallbackStatus}
          </div>
        )}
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
        border: isDetected ? '4px solid #f6335a' : 'none',
        boxShadow: isDetected
          ? '0 0 30px rgba(246, 51, 90, 0.7), 0 0 60px rgba(246, 51, 90, 0.5), inset 0 0 30px rgba(246, 51, 90, 0.2)'
          : 'none',
        animation: isDetected ? 'pulse 2s ease-in-out infinite' : 'none',
      }}
    >
      {/* 상태 표시 */}
      <div
        style={{
          position: 'absolute',
          top: '0.5rem',
          left: '0.5rem',
          padding: '0.4rem 0.8rem',
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          color: '#fff',
          borderRadius: '0.4rem',
          fontSize: '1.2rem',
          fontWeight: 500,
          zIndex: 10,
          border: '1px solid rgba(255, 255, 255, 0.1)',
        }}
      >
        {streamId} / {fallbackStatus}
      </div>

      {/* 상태 뱃지 */}
      <div
        style={{
          position: 'absolute',
          top: '0.5rem',
          right: '0.5rem',
          padding: '0.4rem 0.8rem',
          backgroundColor: badgeColor,
          color: '#fff',
          borderRadius: '0.4rem',
          fontSize: '1.2rem',
          fontWeight: 500,
          zIndex: 10,
        }}
      >
        {badgeText}
      </div>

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
            playerState === 'playing' ||
            playerState === 'connected' ||
            playerState === 'rendering'
              ? 'block'
              : 'none',
        }}
      />
      {/* 로딩/에러 상태 표시 */}
      {!(
        playerState === 'playing' ||
        playerState === 'connected' ||
        playerState === 'rendering'
      ) && (
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'rgba(255, 255, 255, 0.5)',
            fontSize: '1.8rem',
            backgroundColor: '#1a1a1a',
          }}
        >
          {webrtcError || fallbackStatus}
        </div>
      )}
    </div>
  )
}
