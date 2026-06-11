import React from 'react'

type Props = {
  startLocal: string
  endLocal: string
  connStatus: string
  windowText: string
  lastUpdateAt?: string
  connectionState: string
  onStartChange: (value: string) => void
  onEndChange: (value: string) => void
  onConnect: () => void
  onDisconnect: () => void
  onApplyWindow: () => void
  compact?: boolean
  dark?: boolean
}

const labelStyle: React.CSSProperties = {
  fontSize: '12px',
  color: '#666',
  marginBottom: '4px',
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '6px 8px',
  border: '1px solid #ccc',
  borderRadius: '4px',
  fontSize: '14px',
}

const btnStyle: React.CSSProperties = {
  padding: '6px 12px',
  border: '1px solid #ccc',
  borderRadius: '4px',
  backgroundColor: '#f5f5f5',
  cursor: 'pointer',
  fontSize: '13px',
}

const btnPrimaryStyle: React.CSSProperties = {
  ...btnStyle,
  backgroundColor: '#1890ff',
  color: '#fff',
  borderColor: '#1890ff',
}

export default function StatsWindowControls({
  startLocal,
  endLocal,
  connStatus,
  windowText,
  lastUpdateAt,
  connectionState,
  onStartChange,
  onEndChange,
  onConnect,
  onDisconnect,
  onApplyWindow,
  compact = false,
  dark = false,
}: Props) {
  const muted = dark ? '#b89aad' : '#666'
  const faint = dark ? '#d9b8d4' : '#888'
  const inputColors = dark
    ? {
        backgroundColor: 'rgba(255,255,255,0.08)',
        border: '1px solid rgba(255,255,255,0.15)',
        color: '#fff',
      }
    : {}
  const btnColors = dark
    ? {
        backgroundColor: 'rgba(255,255,255,0.1)',
        border: '1px solid rgba(255,255,255,0.2)',
        color: '#fff',
      }
    : {}
  const btnPrimaryColors = dark
    ? {
        backgroundColor: '#f6335a',
        border: '1px solid #f6335a',
        color: '#fff',
      }
    : btnPrimaryStyle

  return (
    <div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: compact
            ? '1fr'
            : 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: '12px',
          marginBottom: '12px',
        }}
      >
        <label>
          <div style={{ ...labelStyle, color: muted }}>통계 시작(로컬)</div>
          <input
            type="datetime-local"
            step={1}
            value={startLocal}
            onChange={e => onStartChange(e.target.value)}
            style={{ ...inputStyle, ...inputColors }}
          />
        </label>
        <label>
          <div style={{ ...labelStyle, color: muted }}>통계 끝(로컬)</div>
          <input
            type="datetime-local"
            step={1}
            value={endLocal}
            onChange={e => onEndChange(e.target.value)}
            style={{ ...inputStyle, ...inputColors }}
          />
        </label>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        {!compact ? (
          <div style={{ minWidth: '200px' }}>
            <div style={{ fontSize: '13px', color: dark ? faint : '#555' }}>
              {connStatus}
            </div>
            <div
              style={{
                fontSize: '12px',
                color: faint,
                marginTop: '4px',
              }}
            >
              {windowText}
            </div>
            {lastUpdateAt ? (
              <div
                style={{
                  fontSize: '12px',
                  color: faint,
                  marginTop: '2px',
                }}
              >
                최근 갱신: {lastUpdateAt}
              </div>
            ) : null}
            <div
              style={{
                fontSize: '11px',
                color: dark ? muted : '#aaa',
                marginTop: '2px',
              }}
            >
              상태: {connectionState}
            </div>
          </div>
        ) : null}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            style={
              dark
                ? { ...btnStyle, ...btnPrimaryColors }
                : btnPrimaryStyle
            }
            onClick={onConnect}
          >
            연결
          </button>
          <button
            type="button"
            style={dark ? { ...btnStyle, ...btnColors } : btnStyle}
            onClick={onDisconnect}
          >
            해제
          </button>
          <button
            type="button"
            style={dark ? { ...btnStyle, ...btnColors } : btnStyle}
            onClick={onApplyWindow}
          >
            기간 적용
          </button>
        </div>
      </div>
    </div>
  )
}
