import React from 'react'
import {
  deviceOfGate,
  runningEngineOfGate,
  useRenewal,
} from '@/contexts/RenewalContext'
import {
  CROWD_MAX_COUNT,
  crowdLevelOf,
  CUSTOM_SLOT_COUNT,
  EDGE_STATUS_LABEL,
  GRID_SIZES,
  LIVE_LAYOUT_LABEL,
  LIVE_LAYOUTS,
  THUMB_POSITION_LABEL,
  THUMB_POSITIONS,
} from '@/mocks/renewalMockData'
import type { Gate, LiveEvent, RenewalData } from '@/mocks/renewalMockData'
import { useRenewalSettings } from '@/contexts/RenewalSettingsContext'
import type { Translate } from '@/contexts/RenewalSettingsContext'
import LiveTile, { LiveVideo } from './LiveTile'
import RenewalDialog from './RenewalDialog'

const CROWD_BASE: Record<string, number> = {
  'gate-01': 3,
  'gate-02': 10,
  'gate-03': 4,
  'gate-04': 2,
}
const CROWD_TICK_MS = 2000

function videoOffReason(
  t: Translate,
  data: RenewalData,
  gateId: string
): string {
  const device = deviceOfGate(data, gateId)
  if (!device) return t('엣지 장치 없음')
  if (device.status !== 'connected') {
    return t('엣지 장치 {status}', {
      status: t(EDGE_STATUS_LABEL[device.status]),
    })
  }
  if (!runningEngineOfGate(data, gateId)) return t('실행 중인 엔진 없음')
  return ''
}

function crowdCountOf(gate: Gate, tick: number): number {
  const base = CROWD_BASE[gate.id] ?? 2
  const count = Math.round(base + Math.sin(tick * 0.6 + gate.number))
  return Math.max(0, Math.min(CROWD_MAX_COUNT, count))
}

const RenewalLivePage: React.FC = () => {
  const store = useRenewal()
  const { t } = useRenewalSettings()
  const { data, currentAccount, livePreference: preference } = store
  const [enlargedGateId, setEnlargedGateId] = React.useState<string | null>(
    null
  )
  const [replay, setReplay] = React.useState<LiveEvent | null>(null)
  const [savingName, setSavingName] = React.useState<string | null>(null)
  const [saveError, setSaveError] = React.useState('')
  const [notice, setNotice] = React.useState('')
  const [tick, setTick] = React.useState(0)
  const eventsRef = React.useRef<HTMLElement>(null)

  React.useEffect(() => {
    const timer = window.setInterval(
      () => setTick(previous => previous + 1),
      CROWD_TICK_MS
    )
    return () => window.clearInterval(timer)
  }, [])

  React.useEffect(() => {
    setEnlargedGateId(null)
    setNotice('')
  }, [currentAccount.id])

  const gates = [...data.gates].sort((a, b) => a.number - b.number)
  const gateOf = (gateId: string | null) =>
    gates.find(item => item.id === gateId) ?? null
  const unacknowledged = data.liveEvents.filter(
    item => item.acknowledgedBy === null
  )
  const alertCountOf = (gateId: string) =>
    unacknowledged.filter(item => item.gateId === gateId).length

  const tile = (
    gate: Gate,
    variant: 'main' | 'thumb' | 'cell',
    options: {
      selected?: boolean
      onClick?: () => void
      onRemove?: () => void
    } = {}
  ) => (
    <LiveTile
      key={gate.id}
      streamKey={gate.id}
      name={gate.name}
      videoLabel={`${data.station.name} ${gate.name}`}
      offReason={videoOffReason(t, data, gate.id)}
      alertCount={alertCountOf(gate.id)}
      variant={variant}
      {...options}
    />
  )

  const viewGate = (gateId: string) => {
    if (preference.layout === 'focus') {
      store.updateLivePreference({ focusGateId: gateId })
      return
    }
    setEnlargedGateId(gateId)
  }

  const setSlot = (index: number, gateId: string | null) => {
    store.updateLivePreference({
      slots: preference.slots.map((item, position) =>
        position === index ? gateId : item
      ),
    })
  }

  const submitSave = (event: React.FormEvent) => {
    event.preventDefault()
    const result = store.saveSlotConfig(savingName ?? '')
    if (!result.ok) {
      setSaveError(result.message)
      return
    }
    setSavingName(null)
    setSaveError('')
  }

  const focusGate = gateOf(preference.focusGateId) ?? gates[0] ?? null
  const enlargedGate = gateOf(enlargedGateId)
  const gridCount = preference.gridSize * preference.gridSize
  const gridSlots = Math.max(
    gridCount,
    Math.ceil(gates.length / preference.gridSize) * preference.gridSize
  )
  const slotGateIds = preference.slots
    .slice(0, CUSTOM_SLOT_COUNT)
    .map(gateId => (gateOf(gateId) ? gateId : null))
  const unusedGates = gates.filter(item => !slotGateIds.includes(item.id))

  let stage: React.ReactNode
  if (gates.length === 0) {
    stage = <div className="rn-live-empty">{t('등록된 게이트가 없음')}</div>
  } else if (enlargedGate && preference.layout !== 'focus') {
    stage = (
      <div className="rn-live-enlarged">
        {tile(enlargedGate, 'main')}
        <button
          type="button"
          className="rn-btn rn-live-back"
          onClick={() => setEnlargedGateId(null)}
        >
          {t('돌아가기')}
        </button>
      </div>
    )
  } else if (preference.layout === 'focus') {
    stage = (
      <div
        className={`rn-live-focus rn-live-focus--${preference.thumbPosition}`}
      >
        <div className="rn-live-main">
          {focusGate ? tile(focusGate, 'main') : null}
        </div>
        <div className="rn-live-thumbs" aria-label={t('썸네일')}>
          {gates.map(gate =>
            tile(gate, 'thumb', {
              selected: focusGate !== null && gate.id === focusGate.id,
              onClick: () =>
                store.updateLivePreference({ focusGateId: gate.id }),
            })
          )}
        </div>
      </div>
    )
  } else if (preference.layout === 'grid') {
    const size = preference.gridSize
    stage = (
      <div
        className="rn-live-grid rn-live-grid--scroll"
        style={{
          gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
          gridAutoRows: `calc((100% - ${(size - 1) * 8}px) / ${size})`,
        }}
      >
        {gates.map(gate =>
          tile(gate, 'cell', { onClick: () => setEnlargedGateId(gate.id) })
        )}
        {Array.from({ length: gridSlots - gates.length }, (_, index) => (
          <div key={`empty-${index}`} className="rn-tile rn-tile--empty">
            {t('빈 슬롯')}
          </div>
        ))}
      </div>
    )
  } else {
    stage = (
      <div
        className="rn-live-grid"
        style={{
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gridTemplateRows: 'repeat(3, minmax(0, 1fr))',
        }}
      >
        {slotGateIds.map((gateId, index) => {
          const gate = gateOf(gateId)
          if (gate) {
            return tile(gate, 'cell', {
              onClick: () => setEnlargedGateId(gate.id),
              onRemove: () => setSlot(index, null),
            })
          }
          return (
            <div key={`slot-${index}`} className="rn-tile rn-tile--empty">
              <span>{t('빈 슬롯 {number}', { number: index + 1 })}</span>
              <select
                value=""
                aria-label={t('슬롯 {number}에 넣을 게이트', {
                  number: index + 1,
                })}
                disabled={unusedGates.length === 0}
                onChange={event => setSlot(index, event.target.value)}
              >
                <option value="">
                  {unusedGates.length === 0
                    ? t('넣을 게이트가 없음')
                    : t('게이트 고르기')}
                </option>
                {unusedGates.map(item => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div className="rn-page">
      <div className="rn-page-head">
        <h1 className="rn-page-title">{t('실시간 감시')}</h1>
        <span className="rn-page-desc">
          {t('고른 화면 구성은 계정마다 따로 기억합니다.')}
        </span>
      </div>

      <section className="rn-card rn-live">
        <div className="rn-live-toolbar">
          <div className="rn-seg" role="group" aria-label={t('화면 구성')}>
            {LIVE_LAYOUTS.map(layout => (
              <button
                key={layout}
                type="button"
                className={preference.layout === layout ? 'is-on' : ''}
                aria-pressed={preference.layout === layout}
                onClick={() => {
                  setEnlargedGateId(null)
                  store.updateLivePreference({ layout })
                }}
              >
                {t(LIVE_LAYOUT_LABEL[layout])}
              </button>
            ))}
          </div>

          {preference.layout === 'focus' ? (
            <>
              <span className="rn-live-label">{t('썸네일 위치')}</span>
              <div
                className="rn-seg"
                role="group"
                aria-label={t('썸네일 위치')}
              >
                {THUMB_POSITIONS.map(position => (
                  <button
                    key={position}
                    type="button"
                    className={
                      preference.thumbPosition === position ? 'is-on' : ''
                    }
                    aria-pressed={preference.thumbPosition === position}
                    onClick={() =>
                      store.updateLivePreference({ thumbPosition: position })
                    }
                  >
                    {t(THUMB_POSITION_LABEL[position])}
                  </button>
                ))}
              </div>
            </>
          ) : null}

          {preference.layout === 'grid' ? (
            <>
              <span className="rn-live-label">{t('격자 크기')}</span>
              <div className="rn-seg" role="group" aria-label={t('격자 크기')}>
                {GRID_SIZES.map(size => (
                  <button
                    key={size}
                    type="button"
                    className={preference.gridSize === size ? 'is-on' : ''}
                    aria-pressed={preference.gridSize === size}
                    onClick={() => {
                      setEnlargedGateId(null)
                      store.updateLivePreference({ gridSize: size })
                    }}
                  >
                    {size}×{size}
                  </button>
                ))}
              </div>
              {gates.length > gridCount ? (
                <span className="rn-live-label">
                  {t('게이트 {count}개 · 아래로 스크롤', {
                    count: gates.length,
                  })}
                </span>
              ) : null}
            </>
          ) : null}

          {preference.layout === 'custom' ? (
            <>
              <button
                type="button"
                className="rn-btn"
                onClick={() => {
                  setSavingName('')
                  setSaveError('')
                }}
              >
                {t('현재 구성 저장')}
              </button>
              {preference.savedConfigs.length > 0 ? (
                <span className="rn-live-label">{t('저장한 구성')}</span>
              ) : null}
              {preference.savedConfigs.map(config => (
                <span key={config.id} className="rn-live-saved">
                  <button
                    type="button"
                    onClick={() => {
                      setEnlargedGateId(null)
                      store.updateLivePreference({ slots: [...config.slots] })
                    }}
                  >
                    {config.name}
                  </button>
                  <button
                    type="button"
                    aria-label={t('{name} 구성 삭제', { name: config.name })}
                    onClick={() => store.removeSlotConfig(config.id)}
                  >
                    ×
                  </button>
                </span>
              ))}
            </>
          ) : null}

          <span className="rn-live-toolbar-end">
            <button
              type="button"
              className={`rn-live-unack${
                unacknowledged.length > 0 ? ' is-on' : ''
              }`}
              onClick={() =>
                eventsRef.current?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'start',
                })
              }
            >
              {t('미확인 {count} ↓', { count: unacknowledged.length })}
            </button>
            <span className="rn-live-saved-note">
              {t('{name} 계정에 저장됨', { name: currentAccount.name })}
            </span>
          </span>
        </div>

        <div className="rn-live-stage">{stage}</div>
      </section>

      <div className="rn-live-bottom">
        <section className="rn-card rn-live-events" ref={eventsRef}>
          <div className="rn-card-head">
            <h2 className="rn-card-title">{t('실시간 이벤트')}</h2>
            <span
              className={`rn-chip rn-chip--${
                unacknowledged.length > 0 ? 'red' : 'gray'
              }`}
            >
              {t('미확인 {count}', { count: unacknowledged.length })}
            </span>
            {notice ? <span className="rn-text--amber">{notice}</span> : null}
            <span className="rn-card-actions">
              <button
                type="button"
                className="rn-btn"
                onClick={() => {
                  const result = store.raiseTestLiveEvent()
                  setNotice(result.ok ? '' : result.message)
                }}
              >
                {t('시험용: 이벤트 발생')}
              </button>
            </span>
          </div>
          <div className="rn-live-event-list">
            {unacknowledged.length === 0 ? (
              <div className="rn-live-event-empty">
                {t('미확인 이벤트 없음')}
              </div>
            ) : null}
            {unacknowledged.map(item => {
              const gate = gateOf(item.gateId)
              return (
                <div key={item.id} className="rn-live-event">
                  <time>{item.occurredAt}</time>
                  <span
                    className={`rn-chip rn-chip--${
                      item.category === 'fare_evasion'
                        ? 'red'
                        : item.category === 'crowd'
                          ? 'amber'
                          : 'blue'
                    }`}
                  >
                    {t(item.label)}
                  </span>
                  <button
                    type="button"
                    className="rn-link"
                    onClick={() => viewGate(item.gateId)}
                  >
                    {gate ? gate.name : t('역 전체')}
                  </button>
                  <span className="rn-live-event-desc">
                    {t(item.description)}
                  </span>
                  {item.category === 'crowd' ? (
                    <button
                      type="button"
                      className="rn-btn"
                      onClick={() => viewGate(item.gateId)}
                    >
                      {t('실시간 보기')}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="rn-btn"
                      onClick={() => setReplay(item)}
                    >
                      {t('상황 재생')}
                    </button>
                  )}
                  <button
                    type="button"
                    className="rn-btn rn-btn--primary"
                    onClick={() => store.acknowledgeLiveEvent(item.id)}
                  >
                    {t('확인')}
                  </button>
                </div>
              )
            })}
          </div>
        </section>

        <section className="rn-card rn-live-crowd">
          <div className="rn-card-head">
            <h2 className="rn-card-title">{t('현재 혼잡도')}</h2>
            <span className="rn-card-sub">{t('게이트 앞 인원')}</span>
          </div>
          <div className="rn-live-crowd-list">
            {gates.map(gate => {
              const off = videoOffReason(t, data, gate.id) !== ''
              const count = off ? 0 : crowdCountOf(gate, tick)
              const level = off ? 0 : crowdLevelOf(count)
              return (
                <div key={gate.id} className="rn-live-crowd-row">
                  <span className="rn-live-crowd-name">{gate.name}</span>
                  <span className="rn-live-crowd-bar">
                    <span
                      className={`rn-live-crowd-fill rn-live-crowd-fill--${level}`}
                      style={{ width: `${(count / CROWD_MAX_COUNT) * 100}%` }}
                    />
                  </span>
                  <span className="rn-live-crowd-count">
                    {off ? '–' : t('{count}명', { count })}
                  </span>
                  {off ? (
                    <span className="rn-chip rn-chip--gray">
                      {t('확인 불가')}
                    </span>
                  ) : level === 0 ? (
                    <span className="rn-chip rn-chip--green">
                      {t('혼잡 없음')}
                    </span>
                  ) : (
                    <span
                      className={`rn-chip rn-chip--${level >= 2 ? 'red' : 'amber'}`}
                    >
                      {t('혼잡 LV{level}', { level })}
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      </div>

      {savingName !== null ? (
        <RenewalDialog
          title={t('현재 구성 저장')}
          description={t('{name} 계정에 저장합니다.', {
            name: currentAccount.name,
          })}
          onClose={() => setSavingName(null)}
        >
          <form className="rn-form" onSubmit={submitSave}>
            <label className="rn-field">
              <span className="rn-field-label">{t('구성 이름')}</span>
              <input
                value={savingName}
                placeholder={t('예: 출근 시간')}
                autoFocus
                onChange={event => setSavingName(event.target.value)}
              />
            </label>
            {saveError ? (
              <div className="rn-notice rn-notice--error">{saveError}</div>
            ) : null}
            <div className="rn-dialog-actions">
              <button
                type="button"
                className="rn-btn"
                onClick={() => setSavingName(null)}
              >
                {t('취소')}
              </button>
              <button type="submit" className="rn-btn rn-btn--primary">
                {t('저장')}
              </button>
            </div>
          </form>
        </RenewalDialog>
      ) : null}

      {replay ? (
        <RenewalDialog
          title={t('상황 재생')}
          description={t('녹화 영상 자리에 가짜 영상을 보여 줍니다.')}
          wide
          onClose={() => setReplay(null)}
        >
          <div className="rn-live-replay">
            <LiveVideo
              streamKey={`replay-${replay.id}`}
              label={`${t('녹화')} · ${gateOf(replay.gateId)?.name ?? ''} ${
                replay.occurredAt
              }`}
            />
          </div>
          <div className="rn-dialog-rows">
            <div className="rn-detail-row">
              <span className="rn-detail-label">{t('일시')}</span>
              <span className="rn-detail-value">{replay.occurredAt}</span>
            </div>
            <div className="rn-detail-row">
              <span className="rn-detail-label">{t('게이트')}</span>
              <span className="rn-detail-value">
                {gateOf(replay.gateId)?.name ?? t('역 전체')}
              </span>
            </div>
            <div className="rn-detail-row">
              <span className="rn-detail-label">{t('내용')}</span>
              <span className="rn-detail-value">
                {t(replay.label)} · {t(replay.description)}
              </span>
            </div>
          </div>
          <div className="rn-dialog-actions">
            <button
              type="button"
              className="rn-btn"
              onClick={() => setReplay(null)}
            >
              {t('닫기')}
            </button>
            <button
              type="button"
              className="rn-btn rn-btn--primary"
              onClick={() => {
                store.acknowledgeLiveEvent(replay.id)
                setReplay(null)
              }}
            >
              {t('확인 처리')}
            </button>
          </div>
        </RenewalDialog>
      ) : null}
    </div>
  )
}

export default RenewalLivePage
