import React from 'react'
import StatsWindowControls from '@/components/stats/StatsWindowControls'
import { useStatsPageInit } from '@/hooks/useStatsPageInit'
import { useStatsWebSocket } from '@/hooks/useStatsWebSocket'

const STAT_ITEMS = [
  { key: 'nfc_journey_count' as const, label: 'NFC', color: '#6ea8ff' },
  { key: 'tagless_journey_count' as const, label: 'Tagless', color: '#73e3a2' },
  { key: 'free_ride_count' as const, label: '무임', color: '#ff7a7a' },
  { key: 'wheelchair_count' as const, label: '휠체어', color: '#c5a3ff' },
]

export default function StatsSamplePage3() {
  const {
    path,
    solutionId,
    startLocal,
    endLocal,
    setStartLocal,
    setEndLocal,
    initError,
    ready,
  } = useStatsPageInit()

  const {
    stats,
    windowText,
    lastUpdateAt,
    connStatus,
    connectionState,
    connect,
    disconnect,
    applyWindow,
  } = useStatsWebSocket({
    path,
    solutionId,
    startLocal,
    endLocal,
  })

  if (!ready) {
    return (
      <div style={{ padding: 24, color: '#fff', backgroundColor: '#1a1a1a' }}>
        초기화 중...
      </div>
    )
  }

  const showDash = connectionState !== 'connected'

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: '#1a1a1a',
        color: '#fff',
        display: 'flex',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
        }}
      >
        <div style={{ textAlign: 'center', maxWidth: '480px' }}>
          <h2 style={{ margin: 0, fontSize: '24px', fontWeight: 600 }}>
            실시간 모니터링 + 통계 sample C
          </h2>
          <p style={{ margin: '12px 0 0', fontSize: '14px', color: '#aaa' }}>
            관제 화면 다크 테마에 맞춘 우측 사이드 통계 패널 레이아웃 후보.
            영상 영역은 placeholder로 두었습니다.
          </p>
          <div
            style={{
              marginTop: '24px',
              aspectRatio: '16/9',
              backgroundColor: '#2a2a2a',
              border: '1px solid #444',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#666',
              fontSize: '14px',
            }}
          >
            [ Live 영상 영역 placeholder ]
          </div>
          {initError ? (
            <p style={{ marginTop: '12px', fontSize: '12px', color: '#ff7a7a' }}>
              초기화 경고: {initError}
            </p>
          ) : null}
        </div>
      </div>

      <aside
        style={{
          width: '320px',
          minWidth: '280px',
          borderLeft: '1px solid #333',
          backgroundColor: '#410d3b',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'auto',
        }}
      >
        <div style={{ padding: '16px', borderBottom: '1px solid #5a1a52' }}>
          <div style={{ fontSize: '16px', fontWeight: 600 }}>실시간 통계</div>
          <div style={{ fontSize: '12px', color: '#d9b8d4', marginTop: '4px' }}>
            WebSocket /ws/stats
          </div>
        </div>

        <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {STAT_ITEMS.map(item => (
            <div
              key={item.key}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 14px',
                borderRadius: '8px',
                backgroundColor: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <div>
                <div style={{ fontSize: '12px', color: '#d9b8d4' }}>
                  {item.label}
                </div>
                <div
                  style={{
                    fontSize: '28px',
                    fontWeight: 700,
                    color: item.color,
                    lineHeight: 1.2,
                  }}
                >
                  {showDash ? '-' : stats[item.key]}
                </div>
              </div>
              <div
                style={{
                  width: '8px',
                  height: '48px',
                  borderRadius: '4px',
                  backgroundColor: item.color,
                  opacity: showDash ? 0.2 : 0.8,
                }}
              />
            </div>
          ))}
        </div>

        <div
          style={{
            marginTop: 'auto',
            padding: '16px',
            borderTop: '1px solid #5a1a52',
            backgroundColor: 'rgba(0,0,0,0.15)',
          }}
        >
          <div style={{ fontSize: '12px', color: '#d9b8d4', marginBottom: '8px' }}>
            {connStatus}
          </div>
          <div style={{ fontSize: '11px', color: '#b89aad', marginBottom: '4px' }}>
            {windowText}
          </div>
          {lastUpdateAt ? (
            <div style={{ fontSize: '11px', color: '#b89aad', marginBottom: '12px' }}>
              최근 갱신: {lastUpdateAt}
            </div>
          ) : null}

          <StatsWindowControls
            compact
            dark
            startLocal={startLocal}
            endLocal={endLocal}
            connStatus={connStatus}
            windowText={windowText}
            lastUpdateAt={lastUpdateAt}
            connectionState={connectionState}
            onStartChange={setStartLocal}
            onEndChange={setEndLocal}
            onConnect={connect}
            onDisconnect={disconnect}
            onApplyWindow={applyWindow}
          />
        </div>
      </aside>
    </div>
  )
}
