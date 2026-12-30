// 서버 없이 화면을 띄우기 위한 가짜 역·게이트·영상 목록
// VITE_USE_MOCK=true 일 때만 쓰인다 (npm run dev:mock)
import type {
  DevImageConfig,
  Gate,
  Station,
  Stream,
} from '@/api/devImageBackendApi'

export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

export const MOCK_STATIONS: Station[] = [
  { stationId: 'station-001', name: '서울역' },
  { stationId: 'station-002', name: '강남역' },
  { stationId: 'station-003', name: '잠실역' },
]

const GATE_COUNT_BY_STATION: Record<string, number> = {
  'station-001': 4,
  'station-002': 6,
  'station-003': 3,
}

function buildGates(): Gate[] {
  const gates: Gate[] = []
  let serial = 1
  for (const station of MOCK_STATIONS) {
    const count = GATE_COUNT_BY_STATION[station.stationId] ?? 0
    for (let index = 1; index <= count; index += 1) {
      gates.push({
        gateId: `gate-${String(serial).padStart(3, '0')}`,
        stationId: station.stationId,
        name: `${index}번 게이트`,
      })
      serial += 1
    }
  }
  return gates
}

export const MOCK_GATES: Gate[] = buildGates()

export const MOCK_STREAMS: Stream[] = MOCK_GATES.map(gate => ({
  streamId: gate.gateId.replace('gate-', 'stream-'),
  gateId: gate.gateId,
  name: `${gate.name} 카메라`,
  status: 'active',
  hlsUrl: '',
  whepUrl: '',
}))

export const MOCK_CONFIG: DevImageConfig = {
  solution_id: MOCK_STATIONS[0].stationId,
  mediamtx_host: '',
  mediamtx_host_internal: '',
  mediamtx_path: MOCK_STREAMS[0].streamId,
  mediamtx_rtsp_port: 0,
  mediamtx_hls_port: 0,
  mediamtx_webrtc_port: 0,
  mediamtx_playback_port: 0,
  hls_url: '',
  rtsp_url: '',
  whep_url: '',
  playback_base_url: '',
}

export function mockLabelOfStream(streamId: string): string {
  const stream = MOCK_STREAMS.find(item => item.streamId === streamId)
  const gate = MOCK_GATES.find(item => item.gateId === stream?.gateId)
  const station = MOCK_STATIONS.find(item => item.stationId === gate?.stationId)
  if (!gate || !station) return streamId
  return `${station.name} ${gate.name}`
}
