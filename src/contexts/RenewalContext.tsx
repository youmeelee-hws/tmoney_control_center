import React from 'react'
import { useRenewalSettings } from '@/contexts/RenewalSettingsContext'
import type { Translate } from '@/contexts/RenewalSettingsContext'
import {
  createInitialRenewalData,
  DEFAULT_CONFIGURATION_AUTHOR,
  DEFAULT_CONFIGURATION_NAME,
  createDefaultLivePreference,
  formatClock,
  formatNow,
  INITIAL_ACCOUNT_ID,
  TERMS,
} from '@/mocks/renewalMockData'
import type {
  Account,
  AccountStatus,
  DeliveryRun,
  EdgeDevice,
  Engine,
  EngineImplementation,
  EngineKind,
  Gate,
  GateConfiguration,
  LiveEvent,
  LivePreference,
  RenewalData,
  RenewalRole,
  Station,
} from '@/mocks/renewalMockData'

// 관제 리뉴얼 화면 초안의 가짜 저장소. 메뉴를 옮겨 다니는 동안만 값을 기억한다.

export type ActionResult = { ok: boolean; message: string; id?: string }

export type GateInput = {
  number: string
  name: string
  tpHost: string
  tpPort: string
}

export type EdgeDeviceInput = {
  name: string
  host: string
  sshPort: string
  sshUser: string
  accessKeyId: string
}

export type EngineInput = {
  name: string
  kind: EngineKind
  implementation: EngineImplementation
  configId: string
}

export type AccountInput = {
  name: string
  loginId: string
  role: RenewalRole
}

type RenewalContextValue = {
  currentAccount: Account
  role: RenewalRole
  userName: string
  switchAccount: (accountId: string) => ActionResult
  addAccount: (input: AccountInput) => ActionResult
  changeAccountRole: (accountId: string, role: RenewalRole) => ActionResult
  setAccountStatus: (accountId: string, status: AccountStatus) => ActionResult
  removeAccount: (accountId: string) => ActionResult
  livePreference: LivePreference
  updateLivePreference: (patch: Partial<LivePreference>) => void
  saveSlotConfig: (name: string) => ActionResult
  removeSlotConfig: (configId: string) => void
  acknowledgeLiveEvent: (eventId: string) => void
  raiseTestLiveEvent: () => ActionResult
  data: RenewalData
  deliveries: Record<string, DeliveryRun>
  addGate: (input: GateInput) => ActionResult
  addEdgeDevice: (gateId: string, input: EdgeDeviceInput) => ActionResult
  addEngine: (edgeDeviceId: string, input: EngineInput) => ActionResult
  startEngine: (engineId: string) => ActionResult
  stopEngine: (engineId: string) => ActionResult
  removeEngine: (engineId: string) => ActionResult
  unbindEdgeDevice: (edgeDeviceId: string) => ActionResult
  bindEdgeDevice: (edgeDeviceId: string, gateId: string) => ActionResult
  removeEdgeDevice: (edgeDeviceId: string) => ActionResult
  toggleStar: (configId: string) => void
  createConfiguration: (gateId: string, name: string) => ActionResult
  copyConfiguration: (configId: string) => ActionResult
  saveConfigurationEdit: (configId: string) => ActionResult
  startDelivery: (
    gateId: string,
    configId: string,
    failAtEdge: boolean
  ) => ActionResult
  retryDelivery: (gateId: string) => ActionResult
  closeDelivery: (gateId: string) => void
}

const RenewalContext = React.createContext<RenewalContextValue | null>(null)

const STEP_DELAY: Record<DeliveryRun['step'], number> = {
  1: 1000,
  2: 1500,
  3: 2200,
  4: 1000,
}
const EDGE_INSTALL_DELAY = 3000
const EDGE_FAIL_REASON =
  '엣지 장치 검증에서 멈춤: 카메라 존 좌표가 화면 범위를 벗어남'

function fail(message: string): ActionResult {
  return { ok: false, message }
}

function done(id?: string): ActionResult {
  return { ok: true, message: '', id }
}

export function gateOfEngine(data: RenewalData, engine: Engine): Gate | null {
  const device = data.edgeDevices.find(item => item.id === engine.edgeDeviceId)
  if (!device || !device.gateId) return null
  return data.gates.find(item => item.id === device.gateId) ?? null
}

export function deviceOfGate(
  data: RenewalData,
  gateId: string
): EdgeDevice | null {
  return data.edgeDevices.find(item => item.gateId === gateId) ?? null
}

export function enginesOfGate(data: RenewalData, gateId: string): Engine[] {
  const device = deviceOfGate(data, gateId)
  if (!device) return []
  return data.engines.filter(item => item.edgeDeviceId === device.id)
}

export function runningEngineOfGate(
  data: RenewalData,
  gateId: string
): Engine | null {
  return (
    enginesOfGate(data, gateId).find(item => item.status === 'running') ?? null
  )
}

export function configurationsOfGate(
  data: RenewalData,
  gateId: string
): GateConfiguration[] {
  return data.configurations.filter(item => item.gateId === gateId)
}

export const RenewalProvider: React.FC<{
  initialStation?: Station
  children: React.ReactNode
}> = ({ initialStation, children }) => {
  const [currentAccountId, setCurrentAccountId] =
    React.useState(INITIAL_ACCOUNT_ID)
  const [data, setData] = React.useState<RenewalData>(() =>
    createInitialRenewalData(initialStation)
  )
  const [deliveries, setDeliveries] = React.useState<
    Record<string, DeliveryRun>
  >({})

  const dataRef = React.useRef(data)
  const deliveriesRef = React.useRef(deliveries)
  const currentAccountIdRef = React.useRef(currentAccountId)
  const sequenceRef = React.useRef(100)
  const timersRef = React.useRef<Set<ReturnType<typeof setTimeout>>>(new Set())
  const { t: translate } = useRenewalSettings()
  const translateRef = React.useRef(translate)
  translateRef.current = translate

  currentAccountIdRef.current = currentAccountId

  React.useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach(timer => clearTimeout(timer))
      timers.clear()
    }
  }, [])

  const value = React.useMemo<RenewalContextValue>(() => {
    const t: Translate = (text, values) => translateRef.current(text, values)

    const commit = (next: RenewalData) => {
      dataRef.current = next
      setData(next)
    }

    const commitDeliveries = (next: Record<string, DeliveryRun>) => {
      deliveriesRef.current = next
      setDeliveries(next)
    }

    const nextId = (prefix: string) => {
      sequenceRef.current += 1
      return `${prefix}-${sequenceRef.current}`
    }

    const later = (delay: number, work: () => void) => {
      const timer = setTimeout(() => {
        timersRef.current.delete(timer)
        work()
      }, delay)
      timersRef.current.add(timer)
    }

    const findCurrentAccount = (source: RenewalData): Account =>
      source.accounts.find(item => item.id === currentAccountIdRef.current) ??
      source.accounts[0]

    const currentUser = () => findCurrentAccount(dataRef.current).name

    const switchAccount = (accountId: string): ActionResult => {
      const current = dataRef.current
      const target = current.accounts.find(item => item.id === accountId)
      if (!target) return fail(t('계정을 찾을 수 없습니다.'))
      if (target.status !== 'active') {
        return fail(t('사용 중지된 계정으로는 들어갈 수 없습니다.'))
      }
      commit({
        ...current,
        accounts: current.accounts.map(item =>
          item.id === accountId ? { ...item, lastLoginAt: formatNow() } : item
        ),
      })
      currentAccountIdRef.current = accountId
      setCurrentAccountId(accountId)
      return done(accountId)
    }

    const addAccount = (input: AccountInput): ActionResult => {
      const current = dataRef.current
      const name = input.name.trim()
      const loginId = input.loginId.trim()
      if (!name) return fail(t('이름을 입력하세요.'))
      if (!/^[A-Za-z0-9._-]{4,20}$/.test(loginId)) {
        return fail(
          t(
            '아이디는 영문, 숫자, 마침표, 밑줄, 붙임표로 4자 이상 20자 이하로 입력하세요.'
          )
        )
      }
      if (current.accounts.some(item => item.loginId === loginId)) {
        return fail(t('이미 있는 아이디입니다.'))
      }
      const id = nextId('account')
      commit({
        ...current,
        accounts: [
          ...current.accounts,
          {
            id,
            name,
            loginId,
            role: input.role,
            status: 'active',
            createdAt: formatNow(),
            lastLoginAt: '',
          },
        ],
      })
      return done(id)
    }

    const guardOwnAccount = (accountId: string, message: string) =>
      accountId === currentAccountIdRef.current ? fail(message) : null

    const changeAccountRole = (
      accountId: string,
      nextRole: RenewalRole
    ): ActionResult => {
      const blocked = guardOwnAccount(
        accountId,
        t('지금 쓰고 있는 계정은 권한을 바꿀 수 없습니다.')
      )
      if (blocked) return blocked
      const current = dataRef.current
      commit({
        ...current,
        accounts: current.accounts.map(item =>
          item.id === accountId ? { ...item, role: nextRole } : item
        ),
      })
      return done()
    }

    const setAccountStatus = (
      accountId: string,
      status: AccountStatus
    ): ActionResult => {
      const blocked = guardOwnAccount(
        accountId,
        t('지금 쓰고 있는 계정은 사용 중지할 수 없습니다.')
      )
      if (blocked) return blocked
      const current = dataRef.current
      commit({
        ...current,
        accounts: current.accounts.map(item =>
          item.id === accountId ? { ...item, status } : item
        ),
      })
      return done()
    }

    const removeAccount = (accountId: string): ActionResult => {
      const blocked = guardOwnAccount(
        accountId,
        t('지금 쓰고 있는 계정은 삭제할 수 없습니다.')
      )
      if (blocked) return blocked
      const current = dataRef.current
      commit({
        ...current,
        accounts: current.accounts.filter(item => item.id !== accountId),
      })
      return done()
    }

    const addGate = (input: GateInput): ActionResult => {
      const current = dataRef.current
      const number = Number(input.number)
      const name = input.name.trim()
      const tpHost = input.tpHost.trim()
      const tpPort = Number(input.tpPort)

      if (!Number.isInteger(number) || number < 1) {
        return fail(t('게이트 번호는 1 이상의 숫자로 입력하세요.'))
      }
      if (!name) return fail(t('게이트 이름을 입력하세요.'))
      if (!tpHost) return fail(t('TP 단말 주소를 입력하세요.'))
      if (!Number.isInteger(tpPort) || tpPort < 1 || tpPort > 65535) {
        return fail(t('TP 단말 포트는 1부터 65535 사이의 숫자로 입력하세요.'))
      }
      if (current.gates.some(item => item.number === number)) {
        return fail(t('이미 등록된 게이트 번호입니다.'))
      }
      if (current.gates.some(item => item.name === name)) {
        return fail(t('이미 등록된 게이트 이름입니다.'))
      }

      const id = nextId('gate')
      commit({
        ...current,
        gates: [
          ...current.gates,
          { id, number, name, tpHost, tpPort, editingBy: null },
        ],
        configurations: [
          ...current.configurations,
          {
            id: nextId('cfg'),
            gateId: id,
            name: DEFAULT_CONFIGURATION_NAME,
            version: 1,
            updatedAt: formatNow(),
            updatedBy: DEFAULT_CONFIGURATION_AUTHOR,
            starred: false,
          },
        ],
      })
      return done(id)
    }

    const addEdgeDevice = (
      gateId: string,
      input: EdgeDeviceInput
    ): ActionResult => {
      const current = dataRef.current
      const name = input.name.trim()
      const host = input.host.trim()
      const sshPort = Number(input.sshPort)
      const sshUser = input.sshUser.trim()

      if (!name) return fail(t('장치 이름을 입력하세요.'))
      if (!host) return fail(t('장치 주소를 입력하세요.'))
      if (!Number.isInteger(sshPort) || sshPort < 1 || sshPort > 65535) {
        return fail(t('SSH 포트는 1부터 65535 사이의 숫자로 입력하세요.'))
      }
      if (!sshUser) return fail(t('SSH 계정을 입력하세요.'))
      if (!current.accessKeys.some(item => item.id === input.accessKeyId)) {
        return fail(t('엣지 장치 접속 키를 고르세요.'))
      }
      if (deviceOfGate(current, gateId)) {
        return fail(
          t(
            '이미 엣지 장치가 연결된 게이트입니다. 기존 연결을 해제한 뒤 추가하세요.'
          )
        )
      }
      if (current.edgeDevices.some(item => item.name === name)) {
        return fail(t('이미 등록된 장치 이름입니다.'))
      }
      if (current.edgeDevices.some(item => item.host === host)) {
        return fail(
          t(
            '이미 등록된 장치 주소입니다. 엣지 장치 하나를 여러 게이트에 연결할 수 없습니다.'
          )
        )
      }

      const id = nextId('edge')
      commit({
        ...current,
        edgeDevices: [
          ...current.edgeDevices,
          {
            id,
            name,
            host,
            sshPort,
            sshUser,
            accessKeyId: input.accessKeyId,
            gateId,
            status: 'installing',
          },
        ],
      })
      later(EDGE_INSTALL_DELAY, () => {
        const latest = dataRef.current
        commit({
          ...latest,
          edgeDevices: latest.edgeDevices.map(item =>
            item.id === id && item.status === 'installing'
              ? { ...item, status: 'connected' }
              : item
          ),
        })
      })
      return done(id)
    }

    const addEngine = (
      edgeDeviceId: string,
      input: EngineInput
    ): ActionResult => {
      const current = dataRef.current
      const device = current.edgeDevices.find(item => item.id === edgeDeviceId)
      const name = input.name.trim()

      if (!device || !device.gateId) {
        return fail(
          t('게이트에 연결된 엣지 장치에만 엔진을 등록할 수 있습니다.')
        )
      }
      if (device.status !== 'connected') {
        return fail(t('엣지 장치가 연결된 뒤에 엔진을 등록할 수 있습니다.'))
      }
      if (!name) return fail(t('엔진 이름을 입력하세요.'))
      if (current.engines.some(item => item.name === name)) {
        return fail(t('이미 등록된 엔진 이름입니다.'))
      }
      const config = current.configurations.find(
        item => item.id === input.configId && item.gateId === device.gateId
      )
      if (!config) return fail(t('gate configuration을 고르세요.'))
      if (
        input.kind === 'production' &&
        current.engines.some(
          item =>
            item.edgeDeviceId === edgeDeviceId && item.kind === 'production'
        )
      ) {
        return fail(t('운영 엔진은 게이트에 하나만 등록할 수 있습니다.'))
      }

      const id = nextId('engine')
      commit({
        ...current,
        engines: [
          ...current.engines,
          {
            id,
            name,
            edgeDeviceId,
            kind: input.kind,
            implementation: input.implementation,
            status: 'stopped',
            configId: config.id,
            deliveredVersion: config.version,
          },
        ],
      })
      return done(id)
    }

    const startEngine = (engineId: string): ActionResult => {
      const current = dataRef.current
      const target = current.engines.find(item => item.id === engineId)
      if (!target) return fail(t('엔진을 찾을 수 없습니다.'))
      const gate = gateOfEngine(current, target)
      if (!gate) return fail(t('게이트에 연결되지 않은 엔진입니다.'))
      const device = deviceOfGate(current, gate.id)
      if (!device || device.status !== 'connected') {
        return fail(t('엣지 장치가 연결된 상태여야 실행할 수 있습니다.'))
      }
      const running = runningEngineOfGate(current, gate.id)
      if (running && running.id !== engineId) {
        return fail(
          t(
            '{gate}에서 {engine}이(가) 실행 중입니다. 한 게이트에서는 엔진 하나만 실행할 수 있으니 먼저 중지하세요.',
            { gate: gate.name, engine: running.name }
          )
        )
      }
      commit({
        ...current,
        engines: current.engines.map(item =>
          item.id === engineId ? { ...item, status: 'running' } : item
        ),
      })
      return done()
    }

    const stopEngine = (engineId: string): ActionResult => {
      const current = dataRef.current
      const target = current.engines.find(item => item.id === engineId)
      if (!target) return fail(t('엔진을 찾을 수 없습니다.'))
      const gate = gateOfEngine(current, target)
      const run = gate ? deliveriesRef.current[gate.id] : undefined
      if (run && run.state === 'running' && run.engineId === engineId) {
        return fail(
          t('{term} 엔진은 중지할 수 없습니다.', { term: t(TERMS.delivering) })
        )
      }
      commit({
        ...current,
        engines: current.engines.map(item =>
          item.id === engineId ? { ...item, status: 'stopped' } : item
        ),
      })
      return done()
    }

    const removeEngine = (engineId: string): ActionResult => {
      const current = dataRef.current
      const target = current.engines.find(item => item.id === engineId)
      if (!target) return fail(t('엔진을 찾을 수 없습니다.'))
      if (target.status === 'running') {
        return fail(
          t('실행 중인 엔진은 등록을 해제할 수 없습니다. 먼저 중지하세요.')
        )
      }
      commit({
        ...current,
        engines: current.engines.filter(item => item.id !== engineId),
      })
      return done()
    }

    const unbindEdgeDevice = (edgeDeviceId: string): ActionResult => {
      const current = dataRef.current
      const count = current.engines.filter(
        item => item.edgeDeviceId === edgeDeviceId
      ).length
      if (count > 0) {
        return fail(
          t(
            '등록된 엔진이 {count}개 있어 연결을 해제할 수 없습니다. 중지된 엔진까지 모두 등록을 해제한 뒤 다시 하세요.',
            { count }
          )
        )
      }
      commit({
        ...current,
        edgeDevices: current.edgeDevices.map(item =>
          item.id === edgeDeviceId ? { ...item, gateId: null } : item
        ),
      })
      return done()
    }

    const bindEdgeDevice = (
      edgeDeviceId: string,
      gateId: string
    ): ActionResult => {
      const current = dataRef.current
      if (!current.gates.some(item => item.id === gateId)) {
        return fail(t('연결할 게이트를 고르세요.'))
      }
      if (deviceOfGate(current, gateId)) {
        return fail(
          t(
            '이미 엣지 장치가 연결된 게이트입니다. 기존 연결을 해제한 뒤 추가하세요.'
          )
        )
      }
      commit({
        ...current,
        edgeDevices: current.edgeDevices.map(item =>
          item.id === edgeDeviceId ? { ...item, gateId } : item
        ),
      })
      return done()
    }

    const removeEdgeDevice = (edgeDeviceId: string): ActionResult => {
      const current = dataRef.current
      const target = current.edgeDevices.find(item => item.id === edgeDeviceId)
      if (!target) return fail(t('엣지 장치를 찾을 수 없습니다.'))
      if (target.gateId) {
        return fail(
          t(
            '게이트에 연결된 엣지 장치는 삭제할 수 없습니다. 먼저 게이트 연결을 해제하세요.'
          )
        )
      }
      commit({
        ...current,
        edgeDevices: current.edgeDevices.filter(
          item => item.id !== edgeDeviceId
        ),
      })
      return done()
    }

    const sortedGateIds = (source: RenewalData) =>
      [...source.gates].sort((a, b) => a.number - b.number).map(item => item.id)

    const preferenceOf = (source: RenewalData): LivePreference =>
      source.livePreferences[currentAccountIdRef.current] ??
      createDefaultLivePreference(sortedGateIds(source))

    const updateLivePreference = (patch: Partial<LivePreference>) => {
      const current = dataRef.current
      commit({
        ...current,
        livePreferences: {
          ...current.livePreferences,
          [currentAccountIdRef.current]: { ...preferenceOf(current), ...patch },
        },
      })
    }

    const saveSlotConfig = (rawName: string): ActionResult => {
      const name = rawName.trim()
      const preference = preferenceOf(dataRef.current)
      if (!name) return fail(t('구성 이름을 입력하세요.'))
      if (preference.savedConfigs.some(item => item.name === name)) {
        return fail(t('같은 이름의 구성이 있습니다.'))
      }
      if (preference.slots.every(item => item === null)) {
        return fail(t('슬롯이 모두 비어 있습니다.'))
      }
      const id = nextId('slots')
      updateLivePreference({
        savedConfigs: [
          ...preference.savedConfigs,
          { id, name, slots: [...preference.slots] },
        ],
      })
      return done(id)
    }

    const removeSlotConfig = (configId: string) => {
      const preference = preferenceOf(dataRef.current)
      updateLivePreference({
        savedConfigs: preference.savedConfigs.filter(
          item => item.id !== configId
        ),
      })
    }

    const acknowledgeLiveEvent = (eventId: string) => {
      const current = dataRef.current
      commit({
        ...current,
        liveEvents: current.liveEvents.map(item =>
          item.id === eventId
            ? { ...item, acknowledgedBy: currentUser() }
            : item
        ),
      })
    }

    const raiseTestLiveEvent = (): ActionResult => {
      const current = dataRef.current
      const gateIds = sortedGateIds(current).filter(gateId => {
        const device = deviceOfGate(current, gateId)
        return (
          device !== null &&
          device.status === 'connected' &&
          runningEngineOfGate(current, gateId) !== null
        )
      })
      if (gateIds.length === 0) {
        return fail(t('영상이 나오는 게이트가 없어 이벤트를 만들 수 없습니다.'))
      }
      sequenceRef.current += 1
      const turn = sequenceRef.current
      const samples: Pick<LiveEvent, 'category' | 'label' | 'description'>[] = [
        {
          category: 'fare_evasion',
          label: '무임승차',
          description: '결제 없이 통과',
        },
        {
          category: 'mobility',
          label: '교통약자',
          description: '시각장애인 통과',
        },
        {
          category: 'fare_evasion',
          label: '무임승차',
          description: '앞사람을 따라 통과',
        },
      ]
      const id = `event-${turn}`
      commit({
        ...current,
        liveEvents: [
          {
            id,
            gateId: gateIds[turn % gateIds.length],
            ...samples[turn % samples.length],
            occurredAt: formatClock(),
            acknowledgedBy: null,
          },
          ...current.liveEvents,
        ],
      })
      return done(id)
    }

    const toggleStar = (configId: string) => {
      const current = dataRef.current
      commit({
        ...current,
        configurations: current.configurations.map(item =>
          item.id === configId ? { ...item, starred: !item.starred } : item
        ),
      })
    }

    const createConfiguration = (
      gateId: string,
      rawName: string
    ): ActionResult => {
      const current = dataRef.current
      const name = rawName.trim()
      if (!name) return fail(t('이름을 입력하세요.'))
      if (
        current.configurations.some(
          item => item.gateId === gateId && item.name === name
        )
      ) {
        return fail(t('이 게이트에 같은 이름의 gate configuration이 있습니다.'))
      }
      const id = nextId('cfg')
      commit({
        ...current,
        configurations: [
          {
            id,
            gateId,
            name,
            version: 1,
            updatedAt: formatNow(),
            updatedBy: currentUser(),
            starred: false,
          },
          ...current.configurations,
        ],
      })
      return done(id)
    }

    const copyConfiguration = (configId: string): ActionResult => {
      const current = dataRef.current
      const source = current.configurations.find(item => item.id === configId)
      if (!source) return fail(t('복사할 gate configuration을 고르세요.'))
      const siblings = current.configurations.filter(
        item => item.gateId === source.gateId
      )
      let name = t('{name} 복사본', { name: source.name })
      let count = 2
      while (siblings.some(item => item.name === name)) {
        name = t('{name} 복사본 {number}', {
          name: source.name,
          number: count,
        })
        count += 1
      }
      return createConfiguration(source.gateId, name)
    }

    const saveConfigurationEdit = (configId: string): ActionResult => {
      const current = dataRef.current
      const target = current.configurations.find(item => item.id === configId)
      if (!target) return fail(t('고칠 gate configuration을 고르세요.'))
      const run = deliveriesRef.current[target.gateId]
      if (run && run.state === 'running' && run.configId === configId) {
        return fail(
          t('{term}에는 고칠 수 없습니다.', { term: t(TERMS.delivering) })
        )
      }
      commit({
        ...current,
        configurations: current.configurations.map(item =>
          item.id === configId
            ? {
                ...item,
                version: item.version + 1,
                updatedAt: formatNow(),
                updatedBy: currentUser(),
              }
            : item
        ),
      })
      return done()
    }

    const finishDelivery = (run: DeliveryRun, failReason: string) => {
      const current = dataRef.current
      const config = current.configurations.find(
        item => item.id === run.configId
      )
      const target = current.engines.find(item => item.id === run.engineId)
      const succeeded = failReason === ''
      commit({
        ...current,
        engines: succeeded
          ? current.engines.map(item =>
              item.id === run.engineId
                ? {
                    ...item,
                    configId: run.configId,
                    deliveredVersion: run.version,
                  }
                : item
            )
          : current.engines,
        deliveryRecords: [
          {
            id: nextId('rec'),
            gateId: run.gateId,
            at: formatNow(),
            by: currentUser(),
            configId: run.configId,
            configName: config ? config.name : '',
            version: run.version,
            engineId: run.engineId,
            engineName: target ? target.name : '',
            result: succeeded ? 'success' : 'failed',
            note: succeeded ? '' : failReason,
          },
          ...current.deliveryRecords,
        ],
      })
      commitDeliveries({
        ...deliveriesRef.current,
        [run.gateId]: {
          ...run,
          state: succeeded ? 'done' : 'failed',
          failReason,
        },
      })
    }

    const advance = (gateId: string) => {
      const run = deliveriesRef.current[gateId]
      if (!run || run.state !== 'running') return

      if (run.step === 2 && run.failAtEdge) {
        finishDelivery(run, EDGE_FAIL_REASON)
        return
      }
      if (run.step === 4) {
        finishDelivery(run, '')
        return
      }
      const next: DeliveryRun = {
        ...run,
        step: (run.step + 1) as DeliveryRun['step'],
      }
      commitDeliveries({ ...deliveriesRef.current, [gateId]: next })
      later(STEP_DELAY[next.step], () => advance(gateId))
    }

    const startDelivery = (
      gateId: string,
      configId: string,
      failAtEdge: boolean
    ): ActionResult => {
      const current = dataRef.current
      const config = current.configurations.find(
        item => item.id === configId && item.gateId === gateId
      )
      if (!config) return fail(t('gate configuration을 고르세요.'))
      const device = deviceOfGate(current, gateId)
      if (!device) {
        return fail(
          t('엣지 장치를 연결해야 {term}를 할 수 있습니다.', {
            term: t(TERMS.deliver),
          })
        )
      }
      if (device.status !== 'connected') {
        return fail(
          t('엣지 장치가 연결된 상태여야 {term}를 할 수 있습니다.', {
            term: t(TERMS.deliver),
          })
        )
      }
      const target = runningEngineOfGate(current, gateId)
      if (!target) {
        return fail(
          t('실행 중인 엔진이 없어 {term}를 할 수 없습니다.', {
            term: t(TERMS.deliver),
          })
        )
      }
      const existing = deliveriesRef.current[gateId]
      if (existing && existing.state === 'running') {
        return fail(t('이미 {term}입니다.', { term: t(TERMS.delivering) }))
      }

      const run: DeliveryRun = {
        gateId,
        configId,
        version: config.version,
        engineId: target.id,
        step: 1,
        state: 'running',
        failReason: '',
        failAtEdge,
      }
      commitDeliveries({ ...deliveriesRef.current, [gateId]: run })
      later(STEP_DELAY[1], () => advance(gateId))
      return done()
    }

    const retryDelivery = (gateId: string): ActionResult => {
      const run = deliveriesRef.current[gateId]
      if (!run || run.state !== 'failed') {
        return fail(t('다시 시도할 내용이 없습니다.'))
      }
      return startDelivery(gateId, run.configId, false)
    }

    const closeDelivery = (gateId: string) => {
      const run = deliveriesRef.current[gateId]
      if (!run || run.state === 'running') return
      const next = { ...deliveriesRef.current }
      delete next[gateId]
      commitDeliveries(next)
    }

    const currentAccount = findCurrentAccount(data)

    return {
      currentAccount,
      role: currentAccount.role,
      userName: currentAccount.name,
      switchAccount,
      addAccount,
      changeAccountRole,
      setAccountStatus,
      removeAccount,
      livePreference: preferenceOf(data),
      updateLivePreference,
      saveSlotConfig,
      removeSlotConfig,
      acknowledgeLiveEvent,
      raiseTestLiveEvent,
      data,
      deliveries,
      addGate,
      addEdgeDevice,
      addEngine,
      startEngine,
      stopEngine,
      removeEngine,
      unbindEdgeDevice,
      bindEdgeDevice,
      removeEdgeDevice,
      toggleStar,
      createConfiguration,
      copyConfiguration,
      saveConfigurationEdit,
      startDelivery,
      retryDelivery,
      closeDelivery,
    }
  }, [currentAccountId, data, deliveries])

  return (
    <RenewalContext.Provider value={value}>{children}</RenewalContext.Provider>
  )
}

export function useRenewal(): RenewalContextValue {
  const context = React.useContext(RenewalContext)
  if (!context) {
    throw new Error('useRenewal은 RenewalProvider 안에서만 쓸 수 있습니다.')
  }
  return context
}
