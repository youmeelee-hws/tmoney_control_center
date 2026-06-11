import { useCallback, useEffect, useRef, useState } from 'react'
import {
  datetimeLocalToUs,
  usToDatetimeLocalValue,
} from '@/utils/replayHelpers'

export type StatsValues = {
  nfc_journey_count: number
  tagless_journey_count: number
  free_ride_count: number
  wheelchair_count: number
}

export type StatsWindow = {
  start_wall_us?: number
  end_wall_us?: number
  start_rfc3339?: string
  end_rfc3339?: string
}

export type StatsUpdateMessage = {
  type: string
  ts_rfc3339?: string
  window?: StatsWindow
  stats?: Partial<StatsValues>
}

export type StatsConnectionStatus =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'disconnected'
  | 'error'

const EMPTY_STATS: StatsValues = {
  nfc_journey_count: 0,
  tagless_journey_count: 0,
  free_ride_count: 0,
  wheelchair_count: 0,
}

function wsBaseUrl(path: string) {
  const p = String(path || '')
    .trim()
    .replace(/^\/+/, '')
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  return `${proto}//${window.location.host}/${p}`
}

function buildStatsWsUrl(params: {
  path: string
  solutionId?: string
  startWallUs?: number | null
  endWallUs?: number | null
}) {
  const qs = new URLSearchParams({
    path: String(params.path || 'seoul_station_01').trim() || 'seoul_station_01',
  })
  if (params.solutionId) qs.set('solution_id', params.solutionId)
  if (params.startWallUs != null) {
    qs.set('start_wall_us', String(params.startWallUs))
  }
  if (params.endWallUs != null) {
    qs.set('end_wall_us', String(params.endWallUs))
  }
  return `${wsBaseUrl('ws/stats')}?${qs.toString()}`
}

function validateWindowBounds(
  startUs: number | null,
  endUs: number | null,
  label = '기간'
) {
  if (startUs != null && endUs != null && Number(endUs) <= Number(startUs)) {
    throw new Error(`${label}: 끝 시각은 시작보다 커야 합니다`)
  }
}

function parseStatsValues(raw: Partial<StatsValues> | undefined): StatsValues {
  return {
    nfc_journey_count: Number(raw?.nfc_journey_count ?? 0),
    tagless_journey_count: Number(raw?.tagless_journey_count ?? 0),
    free_ride_count: Number(raw?.free_ride_count ?? 0),
    wheelchair_count: Number(raw?.wheelchair_count ?? 0),
  }
}

function formatWindowText(window: StatsWindow | null) {
  if (!window) return '기간: -'
  const st = window.start_rfc3339 || ''
  const en = window.end_rfc3339 || ''
  if (st || en) return `기간: ${st || '-'} ~ ${en || '-'}`
  return '기간: 전체'
}

export type UseStatsWebSocketParams = {
  path: string
  solutionId?: string
  startLocal: string
  endLocal: string
}

export function useStatsWebSocket({
  path,
  solutionId,
  startLocal,
  endLocal,
}: UseStatsWebSocketParams) {
  const wsRef = useRef<WebSocket | null>(null)
  const urlRef = useRef<string | null>(null)
  const manualCloseRef = useRef(false)
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const retryDelayRef = useRef(2000)

  const [connStatus, setConnStatus] = useState('연결 대기중...')
  const [connectionState, setConnectionState] =
    useState<StatsConnectionStatus>('idle')
  const [stats, setStats] = useState<StatsValues>(EMPTY_STATS)
  const [windowInfo, setWindowInfo] = useState<StatsWindow | null>(null)
  const [windowText, setWindowText] = useState('기간: -')
  const [lastUpdateAt, setLastUpdateAt] = useState<string>('')

  const clearRetryTimer = useCallback(() => {
    if (retryTimerRef.current) {
      clearTimeout(retryTimerRef.current)
    }
    retryTimerRef.current = null
  }, [])

  const disposeWs = useCallback((ws: WebSocket | null) => {
    if (!ws) return
    try {
      ws.onopen = null
      ws.onmessage = null
      ws.onerror = null
      ws.onclose = null
    } catch {
      // ignore
    }
    try {
      const state = Number(ws.readyState)
      if (state === WebSocket.OPEN || state === WebSocket.CONNECTING) {
        ws.close()
      }
    } catch {
      // ignore
    }
  }, [])

  const renderUpdate = useCallback((msg: StatsUpdateMessage) => {
    setStats(parseStatsValues(msg.stats))
    const win = msg.window && typeof msg.window === 'object' ? msg.window : null
    setWindowInfo(win)
    setWindowText(formatWindowText(win))
    if (msg.ts_rfc3339) setLastUpdateAt(msg.ts_rfc3339)
  }, [])

  const connectRef = useRef<() => void>(() => {})

  const scheduleReconnect = useCallback(() => {
    if (manualCloseRef.current) return
    clearRetryTimer()
    const delay = Math.min(retryDelayRef.current, 30000)
    retryTimerRef.current = setTimeout(() => {
      connectRef.current()
    }, Math.max(1000, delay))
    retryDelayRef.current = Math.min(delay * 2, 30000)
  }, [clearRetryTimer])

  const connect = useCallback(() => {
    let url = ''
    try {
      const startUs = datetimeLocalToUs(startLocal)
      const endUs = datetimeLocalToUs(endLocal)
      validateWindowBounds(startUs, endUs, '통계 기간')
      url = buildStatsWsUrl({
        path,
        solutionId,
        startWallUs: startUs,
        endWallUs: endUs,
      })
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      setConnStatus(`연결 실패: ${msg}`)
      setConnectionState('error')
      return
    }

    const prev = wsRef.current
    if (prev) {
      const readyState = Number(prev.readyState)
      const isActive =
        readyState === WebSocket.OPEN || readyState === WebSocket.CONNECTING
      if (isActive && urlRef.current === url) {
        setConnStatus(
          readyState === WebSocket.OPEN ? '이미 연결됨' : '이미 연결 중...'
        )
        setConnectionState(
          readyState === WebSocket.OPEN ? 'connected' : 'connecting'
        )
        return
      }
      wsRef.current = null
      urlRef.current = null
      disposeWs(prev)
    }

    manualCloseRef.current = false
    clearRetryTimer()
    setConnStatus(`연결 중... ${url}`)
    setConnectionState('connecting')

    let ws: WebSocket
    try {
      ws = new WebSocket(url)
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      setConnStatus(`연결 실패: ${msg}`)
      setConnectionState('error')
      scheduleReconnect()
      return
    }

    wsRef.current = ws
    urlRef.current = url
    retryDelayRef.current = 2000

    ws.onopen = () => {
      if (wsRef.current !== ws) return
      setConnStatus('연결됨')
      setConnectionState('connected')
    }

    ws.onmessage = evt => {
      if (wsRef.current !== ws) return
      let msg: StatsUpdateMessage | null = null
      try {
        msg = JSON.parse(String(evt?.data || ''))
      } catch {
        msg = null
      }
      if (!msg || typeof msg !== 'object') return
      if (String(msg.type || '') === 'stats_update') {
        renderUpdate(msg)
      }
    }

    ws.onerror = () => {
      if (wsRef.current !== ws) return
      setConnStatus('오류 발생(재연결 시도)')
      setConnectionState('error')
    }

    ws.onclose = () => {
      if (wsRef.current !== ws) return
      wsRef.current = null
      urlRef.current = null
      setConnStatus('연결 종료(재연결 시도)')
      setConnectionState('disconnected')
      scheduleReconnect()
    }
  }, [
    path,
    solutionId,
    startLocal,
    endLocal,
    clearRetryTimer,
    disposeWs,
    renderUpdate,
    scheduleReconnect,
  ])

  connectRef.current = connect

  const disconnect = useCallback(() => {
    manualCloseRef.current = true
    clearRetryTimer()
    const prev = wsRef.current
    wsRef.current = null
    urlRef.current = null
    disposeWs(prev)
    setConnStatus('연결 해제됨')
    setConnectionState('disconnected')
  }, [clearRetryTimer, disposeWs])

  const applyWindow = useCallback(() => {
    const ws = wsRef.current
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      setConnStatus('연결되지 않음 (먼저 연결하세요)')
      return
    }

    let startUs: number | null = null
    let endUs: number | null = null
    try {
      startUs = datetimeLocalToUs(startLocal)
      endUs = datetimeLocalToUs(endLocal)
      validateWindowBounds(startUs, endUs, '통계 기간')
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      setConnStatus(`기간 적용 실패: ${msg}`)
      return
    }

    const payload: Record<string, unknown> = { type: 'set_window', path }
    if (solutionId) payload.solution_id = solutionId
    if (startUs != null) payload.start_wall_us = startUs
    if (endUs != null) payload.end_wall_us = endUs

    try {
      ws.send(JSON.stringify(payload))
      setConnStatus('기간 적용 요청됨')
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      setConnStatus(`기간 적용 실패: ${msg}`)
    }
  }, [path, solutionId, startLocal, endLocal])

  useEffect(() => {
    return () => {
      manualCloseRef.current = true
      clearRetryTimer()
      disposeWs(wsRef.current)
      wsRef.current = null
      urlRef.current = null
    }
  }, [clearRetryTimer, disposeWs])

  return {
    stats,
    windowInfo,
    windowText,
    lastUpdateAt,
    connStatus,
    connectionState,
    connect,
    disconnect,
    applyWindow,
    usToDatetimeLocalValue,
    datetimeLocalToUs,
  }
}
