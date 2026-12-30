// 관제 리뉴얼 화면 초안에서 쓰는 가짜 데이터. 새로고침하면 처음 상태로 돌아간다.

export type RenewalRole = 'admin' | 'engineer' | 'supervisor' | 'operator'

export const RENEWAL_ROLES: RenewalRole[] = [
  'admin',
  'engineer',
  'supervisor',
  'operator',
]

export const ROLE_LABEL: Record<RenewalRole, string> = {
  admin: '관리자',
  engineer: '엔지니어',
  supervisor: '감독자',
  operator: '운영자',
}

export type AccountStatus = 'active' | 'disabled'

export const ACCOUNT_STATUS_LABEL: Record<AccountStatus, string> = {
  active: '사용 중|계정',
  disabled: '사용 중지',
}

export type Account = {
  id: string
  name: string
  loginId: string
  role: RenewalRole
  status: AccountStatus
  createdAt: string
  lastLoginAt: string
}

export const INITIAL_ACCOUNT_ID = 'account-01'

// "전달"을 가리키는 정식 표현이 정해지면 여기만 바꾸면 화면 전체에 반영된다.
export const TERMS = {
  deliver: '내려보내기',
  delivering: '내려보내는 중',
  delivered: '전달됨',
  needsDelivery: '전달 필요',
  deliveryHistory: '내려보낸 이력',
}

export type Station = {
  id: string
  name: string
  publicHost: string
}

export const DEFAULT_STATION: Station = {
  id: 'station-001',
  name: 'OO역',
  publicHost: '10.10.0.10',
}

export type Gate = {
  id: string
  number: number
  name: string
  tpHost: string
  tpPort: number
  editingBy: string | null
}

export type AccessKey = {
  id: string
  name: string
}

export type EdgeDeviceStatus = 'installing' | 'connected' | 'failed'

export const EDGE_STATUS_LABEL: Record<EdgeDeviceStatus, string> = {
  installing: '설치 중',
  connected: '연결됨',
  failed: '실패',
}

export type EdgeDevice = {
  id: string
  name: string
  host: string
  sshPort: number
  sshUser: string
  accessKeyId: string
  gateId: string | null
  status: EdgeDeviceStatus
}

export type EngineKind = 'production' | 'development'
export type EngineImplementation = 'python' | 'cpp'

export const ENGINE_KIND_LABEL: Record<EngineKind, string> = {
  production: '운영 엔진',
  development: '개발 엔진',
}

export const ENGINE_IMPLEMENTATION_LABEL: Record<EngineImplementation, string> =
  {
    python: 'Python',
    cpp: 'C++ DeepX',
  }

export type Engine = {
  id: string
  name: string
  edgeDeviceId: string
  kind: EngineKind
  implementation: EngineImplementation
  status: 'running' | 'stopped'
  configId: string
  deliveredVersion: number
}

export type GateConfiguration = {
  id: string
  gateId: string
  name: string
  version: number
  updatedAt: string
  updatedBy: string
  starred: boolean
}

export type DeliveryRecord = {
  id: string
  gateId: string
  at: string
  by: string
  configId: string
  configName: string
  version: number
  engineId: string
  engineName: string
  result: 'success' | 'failed'
  note: string
}

export type DeliveryRun = {
  gateId: string
  configId: string
  version: number
  engineId: string
  step: 1 | 2 | 3 | 4
  state: 'running' | 'failed' | 'done'
  failReason: string
  failAtEdge: boolean
}

export type LiveLayout = 'focus' | 'grid' | 'custom'

export const LIVE_LAYOUTS: LiveLayout[] = ['focus', 'grid', 'custom']

export const LIVE_LAYOUT_LABEL: Record<LiveLayout, string> = {
  focus: '큰 화면 + 썸네일',
  grid: '격자',
  custom: '직접 구성',
}

export type ThumbPosition = 'left' | 'right' | 'top' | 'bottom'

export const THUMB_POSITIONS: ThumbPosition[] = [
  'left',
  'right',
  'top',
  'bottom',
]

export const THUMB_POSITION_LABEL: Record<ThumbPosition, string> = {
  left: '왼쪽',
  right: '오른쪽',
  top: '위',
  bottom: '아래',
}

export type GridSize = 2 | 3 | 4

export const GRID_SIZES: GridSize[] = [2, 3, 4]

export const CUSTOM_SLOT_COUNT = 9

export type SavedSlotConfig = {
  id: string
  name: string
  slots: (string | null)[]
}

export type LivePreference = {
  layout: LiveLayout
  thumbPosition: ThumbPosition
  gridSize: GridSize
  focusGateId: string
  slots: (string | null)[]
  savedConfigs: SavedSlotConfig[]
}

export function createDefaultLivePreference(gateIds: string[]): LivePreference {
  return {
    layout: 'focus',
    thumbPosition: 'right',
    gridSize: 3,
    focusGateId: gateIds.length > 0 ? gateIds[0] : '',
    slots: Array.from({ length: CUSTOM_SLOT_COUNT }, (_, index) =>
      index < 4 && index < gateIds.length ? gateIds[index] : null
    ),
    savedConfigs: [],
  }
}

export type LiveEventCategory = 'fare_evasion' | 'mobility' | 'crowd'

export type LiveEvent = {
  id: string
  gateId: string
  category: LiveEventCategory
  label: string
  description: string
  occurredAt: string
  acknowledgedBy: string | null
}

// 혼잡 단계를 나누는 인원 기준. 화면 초안용으로 임의로 정한 값이다.
export const CROWD_MAX_COUNT = 14
export const CROWD_LEVEL_THRESHOLDS = [6, 9, 12]

export function crowdLevelOf(count: number): number {
  return CROWD_LEVEL_THRESHOLDS.filter(threshold => count >= threshold).length
}

export type RenewalData = {
  station: Station
  accounts: Account[]
  liveEvents: LiveEvent[]
  livePreferences: Record<string, LivePreference>
  gates: Gate[]
  accessKeys: AccessKey[]
  edgeDevices: EdgeDevice[]
  engines: Engine[]
  configurations: GateConfiguration[]
  deliveryRecords: DeliveryRecord[]
}

export const DEFAULT_CONFIGURATION_NAME = '기본 설정'
export const DEFAULT_CONFIGURATION_AUTHOR = '게이트 등록 때 생김'

function gate(number: number, editingBy: string | null = null): Gate {
  const padded = String(number).padStart(2, '0')
  return {
    id: `gate-${padded}`,
    number,
    name: `게이트-${padded}`,
    tpHost: `10.10.1.${10 + number}`,
    tpPort: 8080,
    editingBy,
  }
}

function edgeDevice(number: number, gateId: string | null): EdgeDevice {
  const padded = String(number).padStart(2, '0')
  return {
    id: `edge-${padded}`,
    name: `엣지${padded}`,
    host: `10.10.2.${10 + number}`,
    sshPort: 22,
    sshUser: 'gatevision',
    accessKeyId: number === 2 ? 'key-02' : 'key-01',
    gateId,
    status: 'connected',
  }
}

function engine(
  number: number,
  edgeDeviceId: string,
  kind: EngineKind,
  status: Engine['status'],
  configId: string,
  deliveredVersion: number
): Engine {
  return {
    id: `engine-${String(number).padStart(2, '0')}`,
    name: `엔진${number}`,
    edgeDeviceId,
    kind,
    implementation: kind === 'production' ? 'cpp' : 'python',
    status,
    configId,
    deliveredVersion,
  }
}

function configuration(
  id: string,
  gateId: string,
  name: string,
  version: number,
  updatedAt: string,
  updatedBy: string,
  starred = false
): GateConfiguration {
  return { id, gateId, name, version, updatedAt, updatedBy, starred }
}

function record(
  id: string,
  gateId: string,
  at: string,
  by: string,
  configId: string,
  configName: string,
  version: number,
  engineId: string,
  engineName: string,
  result: DeliveryRecord['result'],
  note = ''
): DeliveryRecord {
  return {
    id,
    gateId,
    at,
    by,
    configId,
    configName,
    version,
    engineId,
    engineName,
    result,
    note,
  }
}

export function createInitialRenewalData(
  station: Station = DEFAULT_STATION
): RenewalData {
  return {
    station,
    accounts: [
      {
        id: INITIAL_ACCOUNT_ID,
        name: '관리자 A',
        loginId: 'admin01',
        role: 'admin',
        status: 'active',
        createdAt: '2026-11-20 09:00',
        lastLoginAt: '2026-12-30 09:12',
      },
      {
        id: 'account-02',
        name: '엔지니어 A',
        loginId: 'engineer01',
        role: 'engineer',
        status: 'active',
        createdAt: '2026-11-23 10:30',
        lastLoginAt: '2026-12-30 09:40',
      },
      {
        id: 'account-03',
        name: '감독자 A',
        loginId: 'supervisor01',
        role: 'supervisor',
        status: 'active',
        createdAt: '2026-12-01 14:00',
        lastLoginAt: '2026-12-29 18:20',
      },
      {
        id: 'account-04',
        name: '운영자 A',
        loginId: 'operator01',
        role: 'operator',
        status: 'active',
        createdAt: '2026-12-01 14:05',
        lastLoginAt: '2026-12-30 06:02',
      },
    ],
    gates: [gate(1), gate(2, '엔지니어 B'), gate(3), gate(4), gate(5)],
    accessKeys: [
      { id: 'key-01', name: '현장 장치 접속 키' },
      { id: 'key-02', name: '시험 장치 접속 키' },
    ],
    edgeDevices: [
      edgeDevice(1, 'gate-01'),
      edgeDevice(2, null),
      edgeDevice(3, 'gate-02'),
      edgeDevice(4, 'gate-03'),
      edgeDevice(5, 'gate-04'),
    ],
    engines: [
      engine(1, 'edge-01', 'production', 'running', 'cfg-01-a', 12),
      engine(2, 'edge-01', 'development', 'stopped', 'cfg-01-b', 2),
      engine(3, 'edge-01', 'development', 'stopped', 'cfg-01-default', 1),
      engine(4, 'edge-03', 'production', 'running', 'cfg-02-a', 5),
      engine(5, 'edge-04', 'development', 'stopped', 'cfg-03-default', 1),
      engine(6, 'edge-04', 'production', 'running', 'cfg-03-a', 8),
      engine(7, 'edge-05', 'production', 'running', 'cfg-04-default', 1),
    ],
    configurations: [
      configuration(
        'cfg-01-a',
        'gate-01',
        '현장 설정 A',
        13,
        '2026-12-30 09:40',
        '엔지니어 A',
        true
      ),
      configuration(
        'cfg-01-b',
        'gate-01',
        '시험 설정 B',
        3,
        '2026-12-28 10:05',
        '엔지니어 B'
      ),
      configuration(
        'cfg-01-c',
        'gate-01',
        '현장 설정 A 복사본',
        1,
        '2026-12-27 16:22',
        '엔지니어 B'
      ),
      configuration(
        'cfg-01-d',
        'gate-01',
        '야간 시험',
        6,
        '2026-12-22 11:48',
        '엔지니어 A'
      ),
      configuration(
        'cfg-01-e',
        'gate-01',
        '혼잡 시간 시험',
        2,
        '2026-12-18 14:10',
        '엔지니어 A'
      ),
      configuration(
        'cfg-01-f',
        'gate-01',
        '카메라 각도 조정 전',
        4,
        '2026-12-12 09:02',
        '엔지니어 B'
      ),
      configuration(
        'cfg-01-g',
        'gate-01',
        '존 넓힘 시험',
        1,
        '2026-12-05 17:31',
        '엔지니어 A'
      ),
      configuration(
        'cfg-01-h',
        'gate-01',
        '개통 전 점검',
        2,
        '2026-11-30 13:44',
        '엔지니어 B'
      ),
      configuration(
        'cfg-01-default',
        'gate-01',
        DEFAULT_CONFIGURATION_NAME,
        1,
        '2026-11-23 11:38',
        DEFAULT_CONFIGURATION_AUTHOR
      ),
      configuration(
        'cfg-02-a',
        'gate-02',
        '현장 설정',
        5,
        '2026-12-26 15:20',
        '엔지니어 B',
        true
      ),
      configuration(
        'cfg-02-default',
        'gate-02',
        DEFAULT_CONFIGURATION_NAME,
        1,
        '2026-11-23 11:41',
        DEFAULT_CONFIGURATION_AUTHOR
      ),
      configuration(
        'cfg-03-a',
        'gate-03',
        '현장 설정',
        9,
        '2026-12-29 18:05',
        '엔지니어 A',
        true
      ),
      configuration(
        'cfg-03-b',
        'gate-03',
        '시험 설정',
        2,
        '2026-12-20 10:30',
        '엔지니어 B'
      ),
      configuration(
        'cfg-03-default',
        'gate-03',
        DEFAULT_CONFIGURATION_NAME,
        1,
        '2026-11-23 11:44',
        DEFAULT_CONFIGURATION_AUTHOR
      ),
      configuration(
        'cfg-04-default',
        'gate-04',
        DEFAULT_CONFIGURATION_NAME,
        1,
        '2026-11-23 11:47',
        DEFAULT_CONFIGURATION_AUTHOR
      ),
      configuration(
        'cfg-05-default',
        'gate-05',
        DEFAULT_CONFIGURATION_NAME,
        1,
        '2026-11-23 11:50',
        DEFAULT_CONFIGURATION_AUTHOR
      ),
    ],
    liveEvents: [
      {
        id: 'event-0003',
        gateId: 'gate-03',
        category: 'fare_evasion',
        label: '무임승차',
        description: '결제 없이 통과',
        occurredAt: formatClock(2),
        acknowledgedBy: null,
      },
      {
        id: 'event-0002',
        gateId: 'gate-02',
        category: 'crowd',
        label: '혼잡 LV2',
        description: '게이트 앞 대기 인원 증가',
        occurredAt: formatClock(6),
        acknowledgedBy: null,
      },
      {
        id: 'event-0001',
        gateId: 'gate-01',
        category: 'mobility',
        label: '교통약자',
        description: '휠체어 사용자 통과',
        occurredAt: formatClock(11),
        acknowledgedBy: null,
      },
    ],
    livePreferences: {},
    deliveryRecords: [
      record(
        'rec-0001',
        'gate-01',
        '2026-12-29 14:32',
        '엔지니어 A',
        'cfg-01-a',
        '현장 설정 A',
        12,
        'engine-01',
        '엔진1',
        'success'
      ),
      record(
        'rec-0002',
        'gate-01',
        '2026-12-29 11:10',
        '엔지니어 A',
        'cfg-01-a',
        '현장 설정 A',
        11,
        'engine-01',
        '엔진1',
        'failed',
        '엣지 장치 검증에서 멈춤'
      ),
      record(
        'rec-0003',
        'gate-01',
        '2026-12-28 17:45',
        '엔지니어 B',
        'cfg-01-a',
        '현장 설정 A',
        10,
        'engine-01',
        '엔진1',
        'success'
      ),
      record(
        'rec-0004',
        'gate-01',
        '2026-12-27 09:12',
        '엔지니어 B',
        'cfg-01-b',
        '시험 설정 B',
        2,
        'engine-02',
        '엔진2',
        'success'
      ),
      record(
        'rec-0005',
        'gate-02',
        '2026-12-26 15:31',
        '엔지니어 B',
        'cfg-02-a',
        '현장 설정',
        5,
        'engine-04',
        '엔진4',
        'success'
      ),
      record(
        'rec-0006',
        'gate-03',
        '2026-12-24 13:02',
        '엔지니어 A',
        'cfg-03-a',
        '현장 설정',
        8,
        'engine-06',
        '엔진6',
        'success'
      ),
      record(
        'rec-0007',
        'gate-04',
        '2026-11-24 10:15',
        '관리자 A',
        'cfg-04-default',
        DEFAULT_CONFIGURATION_NAME,
        1,
        'engine-07',
        '엔진7',
        'success'
      ),
    ],
  }
}

export function formatNow(): string {
  const now = new Date()
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
    now.getDate()
  )} ${pad(now.getHours())}:${pad(now.getMinutes())}`
}

export function formatClock(minutesAgo = 0): string {
  const time = new Date(Date.now() - minutesAgo * 60000)
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${pad(time.getHours())}:${pad(time.getMinutes())}:${pad(
    time.getSeconds()
  )}`
}
