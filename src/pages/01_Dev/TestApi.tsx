import React from 'react'
import {
  getDevImageConfig,
  getReplayClip,
  getReplayEvents,
  getReplayRange,
  getReplaySolutions,
} from '@/api/devImageBackendApi'

type LogEntry = {
  timestamp: string
  request: {
    method: string
    url: string
  }
  response?: {
    status: number
    statusText: string
    data: unknown
  }
  error?: {
    message: string
  }
  duration?: string
}

const buttonStyle: React.CSSProperties = {
  border: '2px solid #333',
  padding: '8px 16px',
  cursor: 'pointer',
}

export default function TestApi() {
  const [log, setLog] = React.useState<string>('')
  const [path, setPath] = React.useState<string>('seoul_station_01/stitched')
  const [tsWallUs, setTsWallUs] = React.useState<string>('')

  const formatLog = (entry: LogEntry) => JSON.stringify(entry, null, 2)

  const executeApiCall = async (
    apiCall: () => Promise<unknown>,
    method: string,
    endpoint: string
  ) => {
    try {
      const startTime = Date.now()
      const response = await apiCall()
      const duration = Date.now() - startTime

      setLog(
        formatLog({
          timestamp: new Date().toISOString(),
          request: {
            method,
            url: `/api${endpoint}`,
          },
          response: {
            status: 200,
            statusText: 'OK',
            data: response,
          },
          duration: `${duration}ms`,
        })
      )
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Unknown API error'
      setLog(
        formatLog({
          timestamp: new Date().toISOString(),
          request: {
            method,
            url: `/api${endpoint}`,
          },
          error: {
            message,
          },
        })
      )
    }
  }

  const testConfig = () =>
    executeApiCall(async () => {
      const config = await getDevImageConfig()
      setPath(config.mediamtx_path)
      return config
    }, 'GET', '/config')

  const testReplaySolutions = () =>
    executeApiCall(() => getReplaySolutions(), 'GET', '/replay/solutions')

  const testReplayRange = () =>
    executeApiCall(
      () => getReplayRange({ path }),
      'GET',
      `/replay/range?path=${path}`
    )

  const testReplayEvents = () =>
    executeApiCall(
      () => getReplayEvents({ path, limit: 10 }),
      'GET',
      `/replay/events?path=${path}&limit=10`
    )

  const testReplayClip = () =>
    executeApiCall(
      () =>
        getReplayClip({
          path,
          ts_wall_us: Number(tsWallUs),
          pre_s: 5,
          post_s: 5,
        }),
      'GET',
      `/replay/clip?path=${path}&ts_wall_us=${tsWallUs}&pre_s=5&post_s=5`
    )

  return (
    <div style={{ padding: 16 }}>
      <h2 style={{ fontSize: '2rem' }}>Dev Image Backend API Test</h2>

      <div
        style={{
          fontSize: '1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          marginBottom: 12,
          width: '32rem',
        }}
      >
        <button onClick={testConfig} style={buttonStyle}>
          GET /api/config
        </button>
        <button onClick={testReplaySolutions} style={buttonStyle}>
          GET /api/replay/solutions
        </button>

        <label style={{ fontSize: '1.3rem', marginTop: 8 }}>
          MediaMTX path
          <input
            type="text"
            value={path}
            onChange={event => setPath(event.target.value)}
            style={{
              display: 'block',
              marginTop: 4,
              padding: '4px 8px',
              fontSize: '1.3rem',
              border: '1px solid #ccc',
              borderRadius: 4,
              width: '100%',
            }}
          />
        </label>

        <button onClick={testReplayRange} style={buttonStyle}>
          GET /api/replay/range
        </button>
        <button onClick={testReplayEvents} style={buttonStyle}>
          GET /api/replay/events?limit=10
        </button>

        <label style={{ fontSize: '1.3rem', marginTop: 8 }}>
          ts_wall_us for clip
          <input
            type="text"
            value={tsWallUs}
            onChange={event => setTsWallUs(event.target.value)}
            placeholder="events 응답의 ts_wall_us 입력"
            style={{
              display: 'block',
              marginTop: 4,
              padding: '4px 8px',
              fontSize: '1.3rem',
              border: '1px solid #ccc',
              borderRadius: 4,
              width: '100%',
            }}
          />
        </label>
        <button
          onClick={testReplayClip}
          disabled={!Number(tsWallUs)}
          style={{
            ...buttonStyle,
            opacity: Number(tsWallUs) ? 1 : 0.5,
          }}
        >
          GET /api/replay/clip
        </button>
      </div>

      <pre
        style={{
          fontSize: '1.5rem',
          background: '#111',
          color: '#0f0',
          padding: 12,
          borderRadius: 12,
          whiteSpace: 'pre-wrap',
        }}
      >
        {log || 'API 호출 결과가 여기에 표시됩니다.'}
      </pre>
    </div>
  )
}

