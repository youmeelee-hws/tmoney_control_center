import React from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  configurationsOfGate,
  deviceOfGate,
  enginesOfGate,
  runningEngineOfGate,
  useRenewal,
} from '@/contexts/RenewalContext'
import { EDGE_STATUS_LABEL, TERMS } from '@/mocks/renewalMockData'
import type {
  DeliveryRecord,
  DeliveryRun,
  Gate,
  GateConfiguration,
  RenewalData,
} from '@/mocks/renewalMockData'
import { useRenewalSettings } from '@/contexts/RenewalSettingsContext'
import type { Translate } from '@/contexts/RenewalSettingsContext'
import RenewalDialog from './RenewalDialog'

type Tone = 'green' | 'blue' | 'amber' | 'red' | 'gray' | 'indigo'

type GateSummary = {
  chip: { label: string; tone: Tone }
  inUse: string
  engineLine: string
  engineRunning: boolean
  note: { text: string; tone: Tone } | null
}

const STEPS: { title: string; desc: string }[] = [
  { title: '관제에서 검증', desc: '형식과 값이 맞는지 확인' },
  { title: '엣지 장치로 전달', desc: '엣지 장치에서 한 번 더 검증' },
  { title: '엔진 재실행', desc: '중지 → 시작' },
  { title: '결과 확인', desc: '엔진의 실행 버전이 {version}인지 확인' },
]

function Chip({ label, tone }: { label: string; tone: Tone }) {
  return <span className={`rn-chip rn-chip--${tone}`}>{label}</span>
}

function summarizeGate(
  t: Translate,
  data: RenewalData,
  gate: Gate,
  run: DeliveryRun | undefined
): GateSummary {
  const device = deviceOfGate(data, gate.id)
  const engines = enginesOfGate(data, gate.id)
  const running = runningEngineOfGate(data, gate.id)
  const config = running
    ? data.configurations.find(item => item.id === running.configId)
    : undefined
  const inUse =
    running && config
      ? `${t(config.name)} · ${t('버전 {version}', {
          version: running.deliveredVersion,
        })}`
      : t('없음')
  const engineLine = running
    ? t('{name} 실행 중', { name: running.name })
    : engines.length > 0
      ? t('실행 중인 엔진 없음')
      : t('엔진 없음')

  if (!device) {
    return {
      chip: { label: t('엣지 장치 없음'), tone: 'gray' },
      inUse,
      engineLine,
      engineRunning: false,
      note: {
        text: t('엣지 장치를 연결해야 {term}를 할 수 있음', {
          term: t(TERMS.deliver),
        }),
        tone: 'gray',
      },
    }
  }
  if (run && run.state === 'running') {
    return {
      chip: { label: t(TERMS.delivering), tone: 'blue' },
      inUse,
      engineLine,
      engineRunning: running !== null,
      note: {
        text: t('버전 {version} {term}', {
          version: run.version,
          term: t(TERMS.delivering),
        }),
        tone: 'blue',
      },
    }
  }
  if (!running) {
    return {
      chip: {
        label: engines.length > 0 ? t('실행 중인 엔진 없음') : t('엔진 없음'),
        tone: 'gray',
      },
      inUse,
      engineLine,
      engineRunning: false,
      note: null,
    }
  }
  if (config && config.version > running.deliveredVersion) {
    return {
      chip: { label: t(TERMS.needsDelivery), tone: 'amber' },
      inUse,
      engineLine,
      engineRunning: true,
      note: {
        text: t('저장한 버전 {version}: 아직 {term} 전', {
          version: config.version,
          term: t(TERMS.deliver),
        }),
        tone: 'amber',
      },
    }
  }
  return {
    chip: { label: t(TERMS.delivered), tone: 'green' },
    inUse,
    engineLine,
    engineRunning: true,
    note: null,
  }
}

function downloadConfiguration(gate: Gate, config: GateConfiguration) {
  const content = {
    gate: gate.name,
    name: config.name,
    version: config.version,
    updatedAt: config.updatedAt,
    updatedBy: config.updatedBy,
    cameras: [
      { id: 'camera-1', position: '진입 방향' },
      { id: 'camera-2', position: '진출 방향' },
    ],
    zones: [
      { id: 'zone-entry', camera: 'camera-1' },
      { id: 'zone-exit', camera: 'camera-2' },
    ],
    note: '화면 초안용 가짜 내용',
  }
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' })
  )
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `${gate.name}_${config.name}_v${config.version}.json`
  anchor.click()
  URL.revokeObjectURL(url)
}

const GateConfigurationPage: React.FC = () => {
  const store = useRenewal()
  const { t } = useRenewalSettings()
  const { data, deliveries } = store
  const [searchParams, setSearchParams] = useSearchParams()
  const [selectedConfigByGate, setSelectedConfigByGate] = React.useState<
    Record<string, string>
  >({})
  const [failAtEdge, setFailAtEdge] = React.useState(false)
  const [notice, setNotice] = React.useState('')
  const [newName, setNewName] = React.useState<string | null>(null)
  const [newError, setNewError] = React.useState('')
  const [editing, setEditing] = React.useState<GateConfiguration | null>(null)
  const [openRecord, setOpenRecord] = React.useState<DeliveryRecord | null>(
    null
  )

  const gates = [...data.gates].sort((a, b) => a.number - b.number)
  const requested = searchParams.get('gate')
  const gate = gates.find(item => item.id === requested) ?? gates[0]

  if (!gate) {
    return (
      <div className="rn-placeholder">
        <div className="rn-placeholder-title">gate configuration</div>
        <div className="rn-placeholder-note">{t('등록된 게이트가 없음')}</div>
      </div>
    )
  }

  const run = deliveries[gate.id]
  const summary = summarizeGate(t, data, gate, run)
  const device = deviceOfGate(data, gate.id)
  const running = runningEngineOfGate(data, gate.id)
  const configs = [...configurationsOfGate(data, gate.id)].sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt)
  )
  const selectedConfig =
    configs.find(item => item.id === selectedConfigByGate[gate.id]) ??
    configs.find(item => item.starred) ??
    configs[0]
  const records = data.deliveryRecords.filter(item => item.gateId === gate.id)

  const panelConfig = run
    ? data.configurations.find(item => item.id === run.configId)
    : selectedConfig
  const panelVersion = run ? run.version : panelConfig ? panelConfig.version : 0
  const panelEngine = run
    ? data.engines.find(item => item.id === run.engineId)
    : running

  let blockedReason = ''
  if (!device) {
    blockedReason = t('엣지 장치를 연결해야 {term}를 할 수 있음', {
      term: t(TERMS.deliver),
    })
  } else if (device.status !== 'connected') {
    blockedReason = t('엣지 장치가 연결된 상태여야 {term}를 할 수 있음', {
      term: t(TERMS.deliver),
    })
  } else if (!running) {
    blockedReason = t('실행 중인 엔진이 없어 {term}를 할 수 없음', {
      term: t(TERMS.deliver),
    })
  }

  const selectGate = (gateId: string) => {
    setNotice('')
    setSearchParams({ gate: gateId }, { replace: true })
  }

  const selectConfig = (configId: string) => {
    setSelectedConfigByGate(previous => ({ ...previous, [gate.id]: configId }))
  }

  const configState = (
    config: GateConfiguration
  ): { label: string; tone: Tone } => {
    if (run && run.state === 'running' && run.configId === config.id) {
      return { label: t(TERMS.delivering), tone: 'blue' }
    }
    if (running && running.configId === config.id) {
      return config.version > running.deliveredVersion
        ? { label: t(TERMS.needsDelivery), tone: 'amber' }
        : { label: t('사용 중'), tone: 'green' }
    }
    return { label: t('저장됨'), tone: 'gray' }
  }

  const stepState = (index: number): { label: string; tone: Tone } => {
    const step = index + 1
    if (!run) return { label: t('대기'), tone: 'gray' }
    if (run.state === 'done' || step < run.step) {
      return { label: t('완료'), tone: 'green' }
    }
    if (step > run.step) return { label: t('대기'), tone: 'gray' }
    return run.state === 'failed'
      ? { label: t('실패'), tone: 'red' }
      : { label: t('진행 중'), tone: 'blue' }
  }

  const startEdit = () => {
    if (!selectedConfig) return
    if (gate.editingBy) {
      setNotice(
        t('{name}가 고치는 중이라 지금은 고칠 수 없습니다.', {
          name: gate.editingBy,
        })
      )
      return
    }
    setNotice('')
    setEditing(selectedConfig)
  }

  const copySelected = () => {
    if (!selectedConfig) return
    const result = store.copyConfiguration(selectedConfig.id)
    if (!result.ok) {
      setNotice(result.message)
      return
    }
    setNotice('')
    if (result.id) selectConfig(result.id)
  }

  const submitNew = (event: React.FormEvent) => {
    event.preventDefault()
    const result = store.createConfiguration(gate.id, newName ?? '')
    if (!result.ok) {
      setNewError(result.message)
      return
    }
    if (result.id) selectConfig(result.id)
    setNewName(null)
    setNewError('')
  }

  const deliver = () => {
    if (!selectedConfig) return
    const result = store.startDelivery(gate.id, selectedConfig.id, failAtEdge)
    setNotice(result.ok ? '' : result.message)
  }

  return (
    <div className="rn-page">
      <div className="rn-page-head">
        <h1 className="rn-page-title">gate configuration</h1>
        <span className="rn-page-desc">
          {t(
            '게이트를 고르면 오른쪽에 그 게이트의 gate configuration이 나옵니다.'
          )}
        </span>
      </div>

      <div className="rn-gc">
        <section className="rn-card rn-gc-gates">
          <div className="rn-card-head">
            <h2 className="rn-card-title">{t('게이트|목록')}</h2>
            <span className="rn-card-sub">
              {t('{count}개', { count: gates.length })}
            </span>
          </div>
          <div className="rn-gc-gate-list">
            {gates.map(item => {
              const itemSummary = summarizeGate(
                t,
                data,
                item,
                deliveries[item.id]
              )
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`rn-gc-gate${
                    item.id === gate.id ? ' is-selected' : ''
                  }`}
                  onClick={() => selectGate(item.id)}
                >
                  <span className="rn-gc-gate-top">
                    <span className="rn-gc-gate-name">
                      <span className="rn-shape rn-shape--gate" />
                      {item.name}
                    </span>
                    <Chip {...itemSummary.chip} />
                  </span>
                  <span className="rn-gc-gate-row rn-gc-gate-row--stack">
                    <span className="rn-gc-gate-label">
                      {t('사용 중인 gate configuration')}
                    </span>
                    <span className="rn-gc-gate-value">
                      {itemSummary.inUse}
                    </span>
                  </span>
                  <span className="rn-gc-gate-row">
                    <span
                      className={`rn-gc-gate-engine${
                        itemSummary.engineRunning ? ' is-running' : ''
                      }`}
                    >
                      <span
                        className={`rn-shape rn-shape--${
                          itemSummary.engineRunning
                            ? 'engine-running'
                            : 'engine'
                        }`}
                      />
                      {itemSummary.engineLine}
                    </span>
                    {item.editingBy ? (
                      <Chip
                        label={t('{name}가 고치는 중', {
                          name: item.editingBy,
                        })}
                        tone="amber"
                      />
                    ) : null}
                  </span>
                  {itemSummary.note ? (
                    <span
                      className={`rn-gc-gate-note rn-text--${itemSummary.note.tone}`}
                    >
                      {itemSummary.note.text}
                    </span>
                  ) : null}
                </button>
              )
            })}
          </div>
        </section>

        <div className="rn-gc-right">
          <section className="rn-card rn-gc-head">
            <div>
              <div className="rn-gc-head-name">
                <span className="rn-shape rn-shape--gate" />
                {gate.name}
              </div>
              <div className="rn-gc-head-chips">
                {device ? (
                  <Chip
                    label={`${device.name} · ${t(EDGE_STATUS_LABEL[device.status])}`}
                    tone="red"
                  />
                ) : (
                  <Chip label={t('엣지 장치 없음')} tone="gray" />
                )}
                <Chip
                  label={
                    running
                      ? t('{name} · 실행 중', { name: running.name })
                      : summary.engineLine
                  }
                  tone={running ? 'indigo' : 'gray'}
                />
                <Chip
                  label={t('사용 중: {value}', { value: summary.inUse })}
                  tone="gray"
                />
                {summary.note && summary.note.tone !== 'gray' ? (
                  <Chip label={summary.note.text} tone={summary.note.tone} />
                ) : null}
              </div>
            </div>
            <button
              type="button"
              className="rn-btn"
              onClick={() => {
                setNewName('')
                setNewError('')
              }}
            >
              {t('새로 만들기')}
            </button>
          </section>

          {notice ? (
            <div className="rn-notice rn-notice--error">{notice}</div>
          ) : null}

          <div className="rn-gc-middle">
            <section className="rn-card rn-gc-configs">
              <div className="rn-card-head">
                <h2 className="rn-card-title">
                  {t('이 게이트의 gate configuration')}
                </h2>
                <span className="rn-card-sub">
                  {t('{count}개', { count: configs.length })}
                </span>
                <span className="rn-card-actions">
                  <button
                    type="button"
                    className="rn-btn"
                    disabled={!selectedConfig}
                    onClick={() =>
                      selectedConfig &&
                      downloadConfiguration(gate, selectedConfig)
                    }
                  >
                    {t('내려받기')}
                  </button>
                  <button
                    type="button"
                    className="rn-btn"
                    disabled={!selectedConfig}
                    onClick={copySelected}
                  >
                    {t('복사')}
                  </button>
                  <button
                    type="button"
                    className="rn-btn rn-btn--dark"
                    disabled={!selectedConfig}
                    onClick={startEdit}
                  >
                    {t('고치기')}
                  </button>
                </span>
              </div>
              <div className="rn-table-wrap">
                <table className="rn-table">
                  <thead>
                    <tr>
                      <th>{t('표시')}</th>
                      <th>{t('이름')}</th>
                      <th>{t('버전')}</th>
                      <th>{t('마지막 수정')}</th>
                      <th>{t('수정한 사람')}</th>
                      <th>{t('상태')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {configs.map(config => {
                      const state = configState(config)
                      return (
                        <tr
                          key={config.id}
                          className={
                            selectedConfig && config.id === selectedConfig.id
                              ? 'is-selected'
                              : ''
                          }
                          onClick={() => selectConfig(config.id)}
                        >
                          <td>
                            <button
                              type="button"
                              className={`rn-star${
                                config.starred ? ' is-on' : ''
                              }`}
                              aria-label={
                                config.starred ? t('표시 끄기') : t('표시 켜기')
                              }
                              aria-pressed={config.starred}
                              onClick={event => {
                                event.stopPropagation()
                                store.toggleStar(config.id)
                              }}
                            >
                              {config.starred ? '★' : '☆'}
                            </button>
                          </td>
                          <td className="rn-table-strong">{t(config.name)}</td>
                          <td>
                            {t('버전 {version}', { version: config.version })}
                          </td>
                          <td>{config.updatedAt.slice(5)}</td>
                          <td>{t(config.updatedBy)}</td>
                          <td>
                            <Chip {...state} />
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="rn-card rn-gc-deliver">
              <div className="rn-card-head">
                <h2 className="rn-card-title">{t(TERMS.deliver)}</h2>
                <span className="rn-card-sub">
                  {panelConfig
                    ? `${t(panelConfig.name)} · ${t('버전 {version}', {
                        version: panelVersion,
                      })}${panelEngine ? ` → ${panelEngine.name}` : ''}`
                    : ''}
                </span>
              </div>
              <ol className="rn-steps">
                {STEPS.map((step, index) => {
                  const state = stepState(index)
                  const active =
                    run !== undefined &&
                    run.state === 'running' &&
                    run.step === index + 1
                  return (
                    <li
                      key={step.title}
                      className={`rn-step rn-step--${state.tone}`}
                    >
                      <span className="rn-step-mark">
                        {state.label === t('완료') ? '✓' : index + 1}
                      </span>
                      <span className="rn-step-text">
                        <span className="rn-step-title">{t(step.title)}</span>
                        <span className="rn-step-desc">
                          {t(step.desc, { version: panelVersion })}
                        </span>
                        {active ? <span className="rn-step-bar" /> : null}
                      </span>
                      <Chip {...state} />
                    </li>
                  )
                })}
              </ol>

              {run && run.state === 'failed' ? (
                <div className="rn-notice rn-notice--error">
                  {t(run.failReason)}
                </div>
              ) : null}
              {run && run.state === 'done' ? (
                <div className="rn-notice rn-notice--ok">
                  {t('{name} · 버전 {version} 실행 확인됨', {
                    name: panelEngine ? panelEngine.name : t('엔진'),
                    version: run.version,
                  })}
                </div>
              ) : null}

              <div className="rn-gc-deliver-actions">
                {!run ? (
                  <>
                    <button
                      type="button"
                      className="rn-btn rn-btn--primary"
                      disabled={blockedReason !== '' || !selectedConfig}
                      onClick={deliver}
                    >
                      {t(TERMS.deliver)}
                    </button>
                    <label className="rn-check">
                      <input
                        type="checkbox"
                        checked={failAtEdge}
                        onChange={event => setFailAtEdge(event.target.checked)}
                      />
                      {t('시험용: 엣지 장치 검증에서 실패시키기')}
                    </label>
                    {blockedReason ? (
                      <span className="rn-text--gray">{blockedReason}</span>
                    ) : null}
                  </>
                ) : null}
                {run && run.state === 'failed' ? (
                  <>
                    <button
                      type="button"
                      className="rn-btn rn-btn--primary"
                      onClick={() => {
                        const result = store.retryDelivery(gate.id)
                        setNotice(result.ok ? '' : result.message)
                      }}
                    >
                      {t('다시 시도')}
                    </button>
                    <button
                      type="button"
                      className="rn-btn"
                      onClick={() => store.closeDelivery(gate.id)}
                    >
                      {t('닫기')}
                    </button>
                  </>
                ) : null}
                {run && run.state === 'done' ? (
                  <button
                    type="button"
                    className="rn-btn"
                    onClick={() => store.closeDelivery(gate.id)}
                  >
                    {t('닫기')}
                  </button>
                ) : null}
              </div>
            </section>
          </div>

          <section className="rn-card rn-gc-history">
            <div className="rn-card-head">
              <h2 className="rn-card-title">{t(TERMS.deliveryHistory)}</h2>
              <span className="rn-card-sub">
                {t('{count}건', { count: records.length })}
              </span>
            </div>
            <div className="rn-table-wrap">
              <table className="rn-table">
                <thead>
                  <tr>
                    <th>{t('일시')}</th>
                    <th>{t('누가')}</th>
                    <th>gate configuration</th>
                    <th>{t('엔진')}</th>
                    <th>{t('결과')}</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {records.length === 0 ? (
                    <tr className="rn-table-empty">
                      <td colSpan={6}>{t('기록이 없음')}</td>
                    </tr>
                  ) : null}
                  {records.map((item, index) => {
                    const current =
                      item.result === 'success' &&
                      running !== null &&
                      running.id === item.engineId &&
                      running.configId === item.configId &&
                      running.deliveredVersion === item.version &&
                      records.findIndex(
                        other =>
                          other.result === 'success' &&
                          other.engineId === item.engineId
                      ) === index
                    return (
                      <tr key={item.id} className="rn-table-static">
                        <td>{item.at}</td>
                        <td>{item.by}</td>
                        <td className="rn-table-strong">
                          {t(item.configName)} ·{' '}
                          {t('버전 {version}', { version: item.version })}
                        </td>
                        <td>{item.engineName}</td>
                        <td>
                          <Chip
                            label={
                              item.result === 'success' ? t('성공') : t('실패')
                            }
                            tone={item.result === 'success' ? 'green' : 'red'}
                          />
                          <span className="rn-table-note">
                            {current ? t('지금 실행 중') : t(item.note)}
                          </span>
                        </td>
                        <td className="rn-table-end">
                          <button
                            type="button"
                            className="rn-link"
                            onClick={() => setOpenRecord(item)}
                          >
                            {t('내용 보기 ›')}
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>

      {newName !== null ? (
        <RenewalDialog
          title={t('gate configuration 새로 만들기')}
          description={t('{name}에 버전 1로 생깁니다.', { name: gate.name })}
          onClose={() => setNewName(null)}
        >
          <form className="rn-form" onSubmit={submitNew}>
            <label className="rn-field">
              <span className="rn-field-label">{t('이름')}</span>
              <input
                value={newName}
                placeholder={t('예: 출근 시간 시험')}
                autoFocus
                onChange={event => setNewName(event.target.value)}
              />
            </label>
            {newError ? (
              <div className="rn-notice rn-notice--error">{newError}</div>
            ) : null}
            <div className="rn-dialog-actions">
              <button
                type="button"
                className="rn-btn"
                onClick={() => setNewName(null)}
              >
                {t('취소')}
              </button>
              <button type="submit" className="rn-btn rn-btn--primary">
                {t('만들기')}
              </button>
            </div>
          </form>
        </RenewalDialog>
      ) : null}

      {editing ? (
        <RenewalDialog
          title={t('{name} 고치기', { name: editing.name })}
          onClose={() => setEditing(null)}
        >
          <div className="rn-dialog-message">
            {t(
              '카메라·존 편집 화면은 아직 만들지 않았습니다. 여기서는 고친 것으로 치고 저장해 볼 수 있습니다. 저장하면 버전이 하나 올라갑니다(버전 {version}).',
              { version: editing.version + 1 }
            )}
          </div>
          <div className="rn-dialog-actions">
            <button
              type="button"
              className="rn-btn"
              onClick={() => setEditing(null)}
            >
              {t('취소')}
            </button>
            <button
              type="button"
              className="rn-btn rn-btn--primary"
              onClick={() => {
                const result = store.saveConfigurationEdit(editing.id)
                setNotice(result.ok ? '' : result.message)
                setEditing(null)
              }}
            >
              {t('고친 것으로 저장')}
            </button>
          </div>
        </RenewalDialog>
      ) : null}

      {openRecord ? (
        <RenewalDialog
          title={t('{term} 내용', { term: t(TERMS.deliveryHistory) })}
          onClose={() => setOpenRecord(null)}
        >
          <div className="rn-dialog-rows">
            <div className="rn-detail-row">
              <span className="rn-detail-label">{t('일시')}</span>
              <span className="rn-detail-value">{openRecord.at}</span>
            </div>
            <div className="rn-detail-row">
              <span className="rn-detail-label">{t('누가')}</span>
              <span className="rn-detail-value">{openRecord.by}</span>
            </div>
            <div className="rn-detail-row">
              <span className="rn-detail-label">gate configuration</span>
              <span className="rn-detail-value">
                {t(openRecord.configName)} ·{' '}
                {t('버전 {version}', { version: openRecord.version })}
              </span>
            </div>
            <div className="rn-detail-row">
              <span className="rn-detail-label">{t('엔진')}</span>
              <span className="rn-detail-value">{openRecord.engineName}</span>
            </div>
            <div className="rn-detail-row">
              <span className="rn-detail-label">{t('결과')}</span>
              <span className="rn-detail-value">
                {openRecord.result === 'success' ? t('성공') : t('실패')}
                {openRecord.note ? ` · ${t(openRecord.note)}` : ''}
              </span>
            </div>
          </div>
          <div className="rn-dialog-actions">
            <button
              type="button"
              className="rn-btn"
              onClick={() => setOpenRecord(null)}
            >
              {t('닫기')}
            </button>
          </div>
        </RenewalDialog>
      ) : null}
    </div>
  )
}

export default GateConfigurationPage
