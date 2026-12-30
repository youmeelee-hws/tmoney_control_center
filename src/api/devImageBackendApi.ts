import { get } from './http'
import {
  MOCK_CONFIG,
  MOCK_GATES,
  MOCK_STATIONS,
  MOCK_STREAMS,
  USE_MOCK,
} from '@/mocks/mockData'

export type DevImageConfig = {
  solution_id: string
  mediamtx_host: string
  mediamtx_host_internal: string
  mediamtx_path: string
  mediamtx_rtsp_port: number
  mediamtx_hls_port: number
  mediamtx_webrtc_port: number
  mediamtx_playback_port: number
  hls_url: string
  rtsp_url: string
  whep_url: string
  playback_base_url: string
}

export type ReplaySolution = {
  solution_id: string
  path: string
  count_frames: number
  max_ts_wall_us: number | null
  max_ts_rfc3339: string | null
}

export type ReplaySolutionsResponse = {
  count: number
  solutions: ReplaySolution[]
}

export type ReplayRangeResponse = {
  solution_id: string
  path: string
  min_ts_wall_us: number | null
  max_ts_wall_us: number | null
  min_ts_rfc3339: string | null
  max_ts_rfc3339: string | null
  count_frames: number
}

export type ReplayEventItem = {
  event_id: number
  Event_Code: string
  value: Record<string, unknown>
  tp?: Record<string, unknown>
}

export type ReplayJourneyGroup = {
  id: string
  journey_key?: string
  journey_id?: string
  journey_idx?: number
  class?: number
  entry_zone_id?: number | null
  exit_zone_id?: number | null
  anchor_ts_wall_us: number
  anchor_ts_rfc3339?: string
  last_zone_id?: number | null
  payment_status?: 'paid' | 'unpaid' | 'pending' | string
  gate_pass_event_code?: string | null
  fashion_top_class?: string
  fashion_top_color?: string
  fashion_status?: string
  fashion_attribute_code?: Record<string, unknown> | null
  pay_kind?: string
  card_id?: string
  txn_id?: number | string
  events?: ReplayEventItem[]
}

export type ReplayFrame = {
  frame_id: number
  path: string
  ts_wall_us: number
  ts_rfc3339: string
  event_count: number
  events: ReplayEventItem[]
}

export type ReplayEventsResponse = {
  solution_id: string
  path: string
  count?: number
  mode?: 'id'
  frames?: ReplayFrame[]
  ids?: ReplayJourneyGroup[]
  selection?: {
    start_wall_us?: number
    end_wall_us?: number
    expand_s?: number
    expanded_start_wall_us?: number
    expanded_end_wall_us?: number
  }
  count_ids?: number
  page?: {
    limit: number
    has_more: boolean
    next_cursor: { ts_wall_us: number; frame_id: number } | null
  }
}

export type ReplayClipResponse = {
  get_url: string
  clip?: {
    offset_s?: number
    duration_s?: number
    [key: string]: unknown
  }
  [key: string]: unknown
}

export type Station = {
  stationId: string
  name: string
}

export type StationListResponse = {
  stations: Station[]
}

export type Gate = {
  gateId: string
  stationId: string
  name: string
}

export type GateListResponse = {
  gates: Gate[]
}

export type Stream = {
  streamId: string
  gateId: string
  name: string
  status: string
  hlsUrl: string
  whepUrl: string
}

export type StreamListResponse = {
  streams: Stream[]
}

type QueryValue = string | number | boolean | null | undefined

function toQuery(params: Record<string, QueryValue>) {
  const qs = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      qs.set(key, String(value))
    }
  })
  const text = qs.toString()
  return text ? `?${text}` : ''
}

export function getDevImageConfig() {
  if (USE_MOCK) return Promise.resolve(MOCK_CONFIG)
  return get<DevImageConfig>('/config')
}

export function getReplaySolutions(limit?: number) {
  return get<ReplaySolutionsResponse>(
    `/replay/solutions${toQuery({ limit })}`
  )
}

export function getReplayRange(params: {
  solution_id?: string
  path?: string
} = {}) {
  return get<ReplayRangeResponse>(`/replay/range${toQuery(params)}`)
}

export function getReplayEvents(params: {
  solution_id?: string
  path?: string
  start_wall_us?: number
  end_wall_us?: number
  limit?: number
  cursor_ts_wall_us?: number
  cursor_frame_id?: number
  group_by?: 'id'
} = {}) {
  return get<ReplayEventsResponse>(`/replay/events${toQuery(params)}`)
}

export function getReplayClip(params: {
  solution_id?: string
  path?: string
  ts_wall_us: number
  pre_s?: number
  post_s?: number
}) {
  return get<ReplayClipResponse>(`/replay/clip${toQuery(params)}`)
}

export async function getStations(): Promise<StationListResponse> {
  if (USE_MOCK) return { stations: MOCK_STATIONS }
  const config = await getDevImageConfig()
  return {
    stations: [
      {
        stationId: config.solution_id,
        name: config.solution_id || 'Dev Image Station',
      },
    ],
  }
}

export async function getStationGates(
  stationId: string
): Promise<GateListResponse> {
  if (USE_MOCK) {
    return { gates: MOCK_GATES.filter(gate => gate.stationId === stationId) }
  }
  const config = await getDevImageConfig()
  return {
    gates: [
      {
        gateId: config.mediamtx_path,
        stationId: stationId || config.solution_id,
        name: config.mediamtx_path || 'stitched',
      },
    ],
  }
}

export async function getGateStreams(gateId: string): Promise<StreamListResponse> {
  if (USE_MOCK) {
    return { streams: MOCK_STREAMS.filter(stream => stream.gateId === gateId) }
  }
  const config = await getDevImageConfig()
  return {
    streams: [
      {
        streamId: config.mediamtx_path,
        gateId: gateId || config.mediamtx_path,
        name: config.mediamtx_path || 'stitched',
        status: 'configured',
        hlsUrl: config.hls_url,
        whepUrl: config.whep_url,
      },
    ],
  }
}

