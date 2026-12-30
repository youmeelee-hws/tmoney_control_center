import React from 'react'
import { Link } from 'react-router-dom'
import {
  deviceOfGate,
  enginesOfGate,
  useRenewal,
} from '@/contexts/RenewalContext'
import type { ActionResult } from '@/contexts/RenewalContext'
import {
  EDGE_STATUS_LABEL,
  ENGINE_IMPLEMENTATION_LABEL,
  ENGINE_KIND_LABEL,
  TERMS,
} from '@/mocks/renewalMockData'
import { useRenewalSettings } from '@/contexts/RenewalSettingsContext'
import RenewalDialog from './RenewalDialog'
import { renewalPath } from './renewalMenu'
import type { ResourceSelection } from './ResourceMapDiagram'

type Props = {
  selection: ResourceSelection | null
  onSelect: (selection: ResourceSelection | null) => void
}

type Confirm = {
  title: string
  message: string
  confirmLabel: string
  run: () => ActionResult
  after?: () => void
}

function Row({
  label,
  children,
  highlight = false,
}: {
  label: string
  children: React.ReactNode
  highlight?: boolean
}) {
  return (
    <div className={`rn-detail-row${highlight ? ' is-highlight' : ''}`}>
      <span className="rn-detail-label">{label}</span>
      <span className="rn-detail-value">{children}</span>
    </div>
  )
}

const ResourceDetailPanel: React.FC<Props> = ({ selection, onSelect }) => {
  const store = useRenewal()
  const { t } = useRenewalSettings()
  const { data } = store
  const [notice, setNotice] = React.useState('')
  const [confirm, setConfirm] = React.useState<Confirm | null>(null)
  const [bindGateId, setBindGateId] = React.useState('')

  const act = (result: ActionResult, after?: () => void) => {
    if (!result.ok) {
      setNotice(result.message)
      return
    }
    setNotice('')
    if (after) after()
  }

  const jump = (target: ResourceSelection, label: string) => (
    <button type="button" className="rn-link" onClick={() => onSelect(target)}>
      {label}
    </button>
  )

  let title = t('상세')
  let shape = ''
  let body: React.ReactNode = (
    <div className="rn-detail-empty">
      {t('구성도에서 자원을 고르면 여기에 상세가 나옵니다.')}
    </div>
  )
  let actions: React.ReactNode = null

  if (selection && selection.type === 'station') {
    const running = data.engines.filter(item => item.status === 'running')
    title = data.station.name
    shape = 'station'
    body = (
      <>
        <Row label={t('종류')}>{t('역')}</Row>
        <Row label={t('역 ID')}>{data.station.id}</Row>
        <Row label={t('관제 접속 주소')}>{data.station.publicHost}</Row>
        <Row label={t('게이트')}>
          {t('{count}개', { count: data.gates.length })}
        </Row>
        <Row label={t('엣지 장치')}>
          {t('{count}개', { count: data.edgeDevices.length })}
        </Row>
        <Row label={t('엔진')}>
          {t('{count}개 (실행 중 {running}개)', {
            count: data.engines.length,
            running: running.length,
          })}
        </Row>
      </>
    )
  }

  if (selection && selection.type === 'gate') {
    const gate = data.gates.find(item => item.id === selection.id)
    if (gate) {
      const device = deviceOfGate(data, gate.id)
      const engines = enginesOfGate(data, gate.id)
      const running = engines.filter(item => item.status === 'running')
      const configCount = data.configurations.filter(
        item => item.gateId === gate.id
      ).length
      title = gate.name
      shape = 'gate'
      body = (
        <>
          <Row label={t('종류')}>{t('게이트')}</Row>
          <Row label={t('게이트 번호')}>{gate.number}</Row>
          <Row label={t('TP 단말 주소')}>{gate.tpHost}</Row>
          <Row label={t('TP 단말 포트')}>{gate.tpPort}</Row>
          <Row label={t('연결된 엣지 장치')}>
            {device
              ? jump({ type: 'edge', id: device.id }, device.name)
              : t('없음')}
          </Row>
          <Row label={t('등록된 엔진')}>
            {t('{count}개 (실행 중 {running}개)', {
              count: engines.length,
              running: running.length,
            })}
          </Row>
          <Row label="gate configuration" highlight>
            <Link
              className="rn-link"
              to={`${renewalPath('gate-configuration')}?gate=${gate.id}`}
            >
              {t('{count}개 · 목록 보기 ›', { count: configCount })}
            </Link>
          </Row>
        </>
      )
    }
  }

  if (selection && selection.type === 'edge') {
    const device = data.edgeDevices.find(item => item.id === selection.id)
    if (device) {
      const gate = data.gates.find(item => item.id === device.gateId)
      const engines = data.engines.filter(
        item => item.edgeDeviceId === device.id
      )
      const key = data.accessKeys.find(item => item.id === device.accessKeyId)
      const freeGates = data.gates.filter(
        item => deviceOfGate(data, item.id) === null
      )
      const chosenGateId =
        freeGates.some(item => item.id === bindGateId) || freeGates.length === 0
          ? bindGateId
          : freeGates[0].id
      title = device.name
      shape = 'edge'
      body = (
        <>
          <Row label={t('종류')}>{t('엣지 장치')}</Row>
          <Row label={t('장치 주소')}>{device.host}</Row>
          <Row label={t('SSH 포트')}>{device.sshPort}</Row>
          <Row label={t('SSH 계정')}>{device.sshUser}</Row>
          <Row label={t('연결 상태')}>
            {gate
              ? t(EDGE_STATUS_LABEL[device.status])
              : t('게이트에 연결되지 않음')}
          </Row>
          <Row label={t('연결된 게이트')}>
            {gate ? jump({ type: 'gate', id: gate.id }, gate.name) : t('없음')}
          </Row>
          <Row label={t('등록된 엔진')}>
            {t('{count}개', { count: engines.length })}
          </Row>
          <Row label={t('엣지 장치 접속 키')} highlight>
            <Link className="rn-link" to={renewalPath('resources/access-keys')}>
              {t('{name} · 목록 보기 ›', {
                name: key ? key.name : t('없음'),
              })}
            </Link>
          </Row>
        </>
      )
      actions = gate ? (
        <button
          type="button"
          className="rn-btn"
          onClick={() =>
            setConfirm({
              title: t('게이트 연결 해제'),
              message: t('{device}과(와) {gate}의 연결을 해제합니다.', {
                device: device.name,
                gate: gate.name,
              }),
              confirmLabel: t('연결 해제'),
              run: () => store.unbindEdgeDevice(device.id),
            })
          }
        >
          {t('게이트 연결 해제')}
        </button>
      ) : (
        <>
          <div className="rn-detail-bind">
            <select
              value={chosenGateId}
              disabled={freeGates.length === 0}
              aria-label={t('연결할 게이트')}
              onChange={event => setBindGateId(event.target.value)}
            >
              {freeGates.length === 0 ? (
                <option value="">{t('엣지 장치가 없는 게이트가 없음')}</option>
              ) : null}
              {freeGates.map(item => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="rn-btn rn-btn--primary"
              disabled={freeGates.length === 0}
              onClick={() => act(store.bindEdgeDevice(device.id, chosenGateId))}
            >
              {t('게이트에 연결')}
            </button>
          </div>
          <button
            type="button"
            className="rn-btn rn-btn--danger"
            onClick={() =>
              setConfirm({
                title: t('엣지 장치 삭제'),
                message: t('{name}을(를) 삭제합니다.', { name: device.name }),
                confirmLabel: t('삭제'),
                run: () => store.removeEdgeDevice(device.id),
                after: () => onSelect(null),
              })
            }
          >
            {t('삭제')}
          </button>
        </>
      )
    }
  }

  if (selection && selection.type === 'engine') {
    const engine = data.engines.find(item => item.id === selection.id)
    if (engine) {
      const device = data.edgeDevices.find(
        item => item.id === engine.edgeDeviceId
      )
      const gate = data.gates.find(
        item => device !== undefined && item.id === device.gateId
      )
      const config = data.configurations.find(
        item => item.id === engine.configId
      )
      const upToDate =
        config !== undefined && config.version === engine.deliveredVersion
      title = engine.name
      shape = engine.status === 'running' ? 'engine-running' : 'engine'
      body = (
        <>
          <Row label={t('종류')}>{t('엔진')}</Row>
          <Row label={t('유형')}>{t(ENGINE_KIND_LABEL[engine.kind])}</Row>
          <Row label={t('엔진 구현')}>
            {ENGINE_IMPLEMENTATION_LABEL[engine.implementation]}
          </Row>
          <Row label={t('상태')}>
            {engine.status === 'running' ? t('실행 중') : t('중지|상태')}
          </Row>
          <Row label={t('엣지 장치')}>
            {device
              ? jump({ type: 'edge', id: device.id }, device.name)
              : t('없음')}
          </Row>
          <Row label={t('게이트')}>
            {gate ? jump({ type: 'gate', id: gate.id }, gate.name) : t('없음')}
          </Row>
          <Row label={t('사용 중인 gate configuration')} highlight>
            {config ? (
              <Link
                className="rn-link"
                to={`${renewalPath('gate-configuration')}?gate=${
                  config.gateId
                }`}
              >
                {t(config.name)} ·{' '}
                {t('버전 {version}', { version: engine.deliveredVersion })} ·{' '}
                {upToDate ? t(TERMS.delivered) : t(TERMS.needsDelivery)}
              </Link>
            ) : (
              t('없음')
            )}
          </Row>
        </>
      )
      actions = (
        <>
          {engine.status === 'running' ? (
            <button
              type="button"
              className="rn-btn"
              onClick={() => act(store.stopEngine(engine.id))}
            >
              {t('중지')}
            </button>
          ) : (
            <button
              type="button"
              className="rn-btn rn-btn--primary"
              onClick={() => act(store.startEngine(engine.id))}
            >
              {t('실행')}
            </button>
          )}
          <button
            type="button"
            className="rn-btn rn-btn--danger"
            onClick={() =>
              setConfirm({
                title: t('엔진 등록 해제'),
                message: t('{name}의 등록을 해제합니다.', {
                  name: engine.name,
                }),
                confirmLabel: t('등록 해제'),
                run: () => store.removeEngine(engine.id),
                after: () => onSelect(null),
              })
            }
          >
            {t('등록 해제')}
          </button>
        </>
      )
    }
  }

  return (
    <aside className="rn-detail" aria-label={t('자원 상세')}>
      <div className="rn-detail-head">
        {shape ? <span className={`rn-shape rn-shape--${shape}`} /> : null}
        <span className="rn-detail-title">{title}</span>
        <button
          type="button"
          className="rn-dialog-close rn-detail-close"
          aria-label={t('상세 닫기')}
          onClick={() => onSelect(null)}
        >
          ×
        </button>
      </div>
      <div className="rn-detail-body">{body}</div>
      {notice ? (
        <div className="rn-notice rn-notice--error">{notice}</div>
      ) : null}
      {actions ? <div className="rn-detail-actions">{actions}</div> : null}

      {confirm ? (
        <RenewalDialog title={confirm.title} onClose={() => setConfirm(null)}>
          <div className="rn-dialog-message">{confirm.message}</div>
          <div className="rn-dialog-actions">
            <button
              type="button"
              className="rn-btn"
              onClick={() => setConfirm(null)}
            >
              {t('취소')}
            </button>
            <button
              type="button"
              className="rn-btn rn-btn--danger"
              onClick={() => {
                const pending = confirm
                setConfirm(null)
                act(pending.run(), pending.after)
              }}
            >
              {confirm.confirmLabel}
            </button>
          </div>
        </RenewalDialog>
      ) : null}
    </aside>
  )
}

export default ResourceDetailPanel
