import React, { useMemo } from 'react'
import StatsWindowControls from '@/components/stats/StatsWindowControls'
import { useStatsPageInit } from '@/hooks/useStatsPageInit'
import { useStatsWebSocket } from '@/hooks/useStatsWebSocket'

const STAT_ITEMS = [
  { key: 'nfc_journey_count' as const, label: 'NFC 결제', color: '#1677ff' },
  {
    key: 'tagless_journey_count' as const,
    label: 'Tagless 결제',
    color: '#52c41a',
  },
  { key: 'free_ride_count' as const, label: '무임승차', color: '#ff4d4f' },
  {
    key: 'wheelchair_count' as const,
    label: '휠체어(탐지)',
    color: '#9254de',
  },
]

export default function StatsSamplePage2() {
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

  const maxValue = useMemo(() => {
    const values = STAT_ITEMS.map(item => stats[item.key])
    return Math.max(1, ...values)
  }, [stats])

  const total = useMemo(
    () => STAT_ITEMS.reduce((sum, item) => sum + stats[item.key], 0),
    [stats]
  )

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
        backgroundColor: '#fff',
        color: '#222',
      }}
    >
      <section
        style={{
          border: '1px solid #e8e8e8',
          borderRadius: '8px',
          padding: '16px',
        }}
      >
        <header style={{ marginBottom: '16px' }}>
          <h2 style={{ margin: 0, fontSize: '20px' }}>
            실시간 통계 sample B (바 차트 리스트)
          </h2>
          <p style={{ margin: '6px 0 0', fontSize: '13px', color: '#666' }}>
            수치를 리스트 + 비율 바 형태로 표시. 합계 요약을 상단에 둔
            대시보드형 레이아웃.
          </p>
          {initError ? (
            <p style={{ margin: '8px 0 0', fontSize: '12px', color: '#cf1322' }}>
              초기화 경고: {initError}
            </p>
          ) : null}
        </header>

        <div
          style={{
            display: 'flex',
            gap: '16px',
            marginBottom: '20px',
            flexWrap: 'wrap',
          }}
        >
          <div
            style={{
              flex: '1 1 180px',
              border: '1px solid #f0f0f0',
              borderRadius: '8px',
              padding: '16px',
              backgroundColor: '#fafafa',
            }}
          >
            <div style={{ fontSize: '12px', color: '#888' }}>합계 (4항목)</div>
            <div style={{ fontSize: '32px', fontWeight: 700, marginTop: '8px' }}>
              {showDash ? '-' : total}
            </div>
          </div>
          <div
            style={{
              flex: '2 1 280px',
              border: '1px solid #f0f0f0',
              borderRadius: '8px',
              padding: '16px',
              fontSize: '12px',
              color: '#666',
            }}
          >
            <div>path: {path}</div>
            <div>solution_id: {solutionId || '(default)'}</div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {STAT_ITEMS.map(item => {
            const value = stats[item.key]
            const pct = showDash ? 0 : Math.round((value / maxValue) * 100)
            return (
              <div key={item.key}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '6px',
                    fontSize: '14px',
                  }}
                >
                  <span>{item.label}</span>
                  <strong style={{ color: item.color }}>
                    {showDash ? '-' : value}
                  </strong>
                </div>
                <div
                  style={{
                    height: '10px',
                    backgroundColor: '#f0f0f0',
                    borderRadius: '5px',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${pct}%`,
                      height: '100%',
                      backgroundColor: item.color,
                      transition: 'width 0.3s ease',
                    }}
                  />
                </div>
              </div>
            )
          })}
        </div>

        <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid #f0f0f0' }}>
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
        </div>
      </section>
    </div>
  )
}
