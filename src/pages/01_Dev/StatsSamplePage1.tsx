import React from 'react'
import StatsWindowControls from '@/components/stats/StatsWindowControls'
import { useStatsPageInit } from '@/hooks/useStatsPageInit'
import { useStatsWebSocket } from '@/hooks/useStatsWebSocket'

const STAT_ITEMS = [
  { key: 'nfc_journey_count' as const, label: 'NFC 결제', color: '#6ea8ff' },
  {
    key: 'tagless_journey_count' as const,
    label: 'Tagless 결제',
    color: '#73e3a2',
  },
  { key: 'free_ride_count' as const, label: '무임승차', color: '#ff7a7a' },
  {
    key: 'wheelchair_count' as const,
    label: '휠체어(탐지)',
    color: '#c5a3ff',
  },
]

export default function StatsSamplePage1() {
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
    return <div style={{ padding: 24 }}>초기화 중...</div>
  }

  const showDash = connectionState !== 'connected'

  return (
    <div
      style={{
        flex: 1,
        overflow: 'auto',
        padding: '16px 24px 32px',
        backgroundColor: '#f7f7f7',
        color: '#222',
      }}
    >
      <section
        style={{
          border: '1px solid #ddd',
          borderRadius: '8px',
          padding: '16px',
          backgroundColor: '#fff',
        }}
      >
        <header style={{ marginBottom: '16px' }}>
          <h2 style={{ margin: 0, fontSize: '20px' }}>
            실시간 통계 sample A (카드 그리드)
          </h2>
          <p style={{ margin: '6px 0 0', fontSize: '13px', color: '#666' }}>
            `frontend_dev_image` statsPanel과 동일한 4카드 그리드 레이아웃.
            WebSocket(`/ws/stats`)으로 기간별 통계가 변경될 때마다 자동
            갱신됩니다.
          </p>
          {initError ? (
            <p style={{ margin: '8px 0 0', fontSize: '12px', color: '#cf1322' }}>
              초기화 경고: {initError}
            </p>
          ) : null}
        </header>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: '12px',
            marginBottom: '16px',
          }}
        >
          {STAT_ITEMS.map(item => (
            <div
              key={item.key}
              style={{
                border: '1px solid #e8e8e8',
                borderRadius: '12px',
                padding: '14px',
                backgroundColor: '#fafafa',
              }}
            >
              <div style={{ fontSize: '12px', color: '#888' }}>{item.label}</div>
              <div
                style={{
                  marginTop: '10px',
                  fontSize: '34px',
                  fontWeight: 700,
                  color: item.color,
                }}
              >
                {showDash ? '-' : stats[item.key]}
              </div>
            </div>
          ))}
        </div>

        <StatsWindowControls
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
      </section>
    </div>
  )
}
