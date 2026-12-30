import React from 'react'
import { configurationsOfGate, useRenewal } from '@/contexts/RenewalContext'
import type { ActionResult } from '@/contexts/RenewalContext'
import {
  ENGINE_IMPLEMENTATION_LABEL,
  ENGINE_KIND_LABEL,
} from '@/mocks/renewalMockData'
import type { EngineImplementation, EngineKind } from '@/mocks/renewalMockData'
import { useRenewalSettings } from '@/contexts/RenewalSettingsContext'
import RenewalDialog from './RenewalDialog'
import type {
  ResourceAddRequest,
  ResourceSelection,
} from './ResourceMapDiagram'

type Props = {
  request: ResourceAddRequest
  onClose: () => void
  onAdded: (selection: ResourceSelection) => void
}

function Field({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <label className="rn-field">
      <span className="rn-field-label">{label}</span>
      {children}
    </label>
  )
}

function DialogActions({
  error,
  submitLabel,
  onClose,
}: {
  error: string
  submitLabel: string
  onClose: () => void
}) {
  const { t } = useRenewalSettings()
  return (
    <>
      {error ? <div className="rn-notice rn-notice--error">{error}</div> : null}
      <div className="rn-dialog-actions">
        <button type="button" className="rn-btn" onClick={onClose}>
          {t('취소')}
        </button>
        <button type="submit" className="rn-btn rn-btn--primary">
          {submitLabel}
        </button>
      </div>
    </>
  )
}

const GateForm: React.FC<Omit<Props, 'request'>> = ({ onClose, onAdded }) => {
  const { data, addGate } = useRenewal()
  const { t } = useRenewalSettings()
  const nextNumber =
    data.gates.reduce((max, item) => Math.max(max, item.number), 0) + 1
  const [number, setNumber] = React.useState(String(nextNumber))
  const [name, setName] = React.useState(
    `게이트-${String(nextNumber).padStart(2, '0')}`
  )
  const [tpHost, setTpHost] = React.useState('')
  const [tpPort, setTpPort] = React.useState('8080')
  const [error, setError] = React.useState('')

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const result: ActionResult = addGate({ number, name, tpHost, tpPort })
    if (!result.ok) {
      setError(result.message)
      return
    }
    if (result.id) onAdded({ type: 'gate', id: result.id })
    onClose()
  }

  return (
    <RenewalDialog
      title={t('게이트 추가')}
      description={t(
        '입력이 끝나면 게이트 도형이 생기고, 기본 설정이 gate configuration으로 함께 등록됩니다.'
      )}
      onClose={onClose}
    >
      <form className="rn-form" onSubmit={submit}>
        <Field label={t('게이트 번호')}>
          <input
            value={number}
            inputMode="numeric"
            onChange={event => setNumber(event.target.value)}
          />
        </Field>
        <Field label={t('게이트 이름')}>
          <input value={name} onChange={event => setName(event.target.value)} />
        </Field>
        <Field label={t('TP 단말 주소')}>
          <input
            value={tpHost}
            placeholder={t('예: 10.10.1.16')}
            autoFocus
            onChange={event => setTpHost(event.target.value)}
          />
        </Field>
        <Field label={t('TP 단말 포트')}>
          <input
            value={tpPort}
            inputMode="numeric"
            onChange={event => setTpPort(event.target.value)}
          />
        </Field>
        <DialogActions
          error={error}
          submitLabel={t('추가')}
          onClose={onClose}
        />
      </form>
    </RenewalDialog>
  )
}

const EdgeDeviceForm: React.FC<Omit<Props, 'request'> & { gateId: string }> = ({
  gateId,
  onClose,
  onAdded,
}) => {
  const { data, addEdgeDevice } = useRenewal()
  const { t } = useRenewalSettings()
  const gate = data.gates.find(item => item.id === gateId)
  const [name, setName] = React.useState('')
  const [host, setHost] = React.useState('')
  const [sshPort, setSshPort] = React.useState('22')
  const [sshUser, setSshUser] = React.useState('gatevision')
  const [accessKeyId, setAccessKeyId] = React.useState(
    data.accessKeys.length > 0 ? data.accessKeys[0].id : ''
  )
  const [error, setError] = React.useState('')

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const result = addEdgeDevice(gateId, {
      name,
      host,
      sshPort,
      sshUser,
      accessKeyId,
    })
    if (!result.ok) {
      setError(result.message)
      return
    }
    if (result.id) onAdded({ type: 'edge', id: result.id })
    onClose()
  }

  return (
    <RenewalDialog
      title={t('엣지 장치 추가')}
      description={t(
        '{gate}에 연결할 엣지 장치입니다. 추가하면 "설치 중"으로 보이다가 잠시 뒤 "연결됨"으로 바뀝니다.',
        { gate: gate ? gate.name : '' }
      )}
      onClose={onClose}
    >
      <form className="rn-form" onSubmit={submit}>
        <Field label={t('장치 이름')}>
          <input
            value={name}
            placeholder={t('예: 엣지06')}
            autoFocus
            onChange={event => setName(event.target.value)}
          />
        </Field>
        <Field label={t('장치 주소')}>
          <input
            value={host}
            placeholder={t('예: 10.10.2.16')}
            onChange={event => setHost(event.target.value)}
          />
        </Field>
        <Field label={t('SSH 포트')}>
          <input
            value={sshPort}
            inputMode="numeric"
            onChange={event => setSshPort(event.target.value)}
          />
        </Field>
        <Field label={t('SSH 계정')}>
          <input
            value={sshUser}
            onChange={event => setSshUser(event.target.value)}
          />
        </Field>
        <Field label={t('엣지 장치 접속 키')}>
          <select
            value={accessKeyId}
            onChange={event => setAccessKeyId(event.target.value)}
          >
            {data.accessKeys.map(item => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </Field>
        <DialogActions
          error={error}
          submitLabel={t('추가')}
          onClose={onClose}
        />
      </form>
    </RenewalDialog>
  )
}

const EngineForm: React.FC<
  Omit<Props, 'request'> & { edgeDeviceId: string }
> = ({ edgeDeviceId, onClose, onAdded }) => {
  const { data, addEngine } = useRenewal()
  const { t } = useRenewalSettings()
  const device = data.edgeDevices.find(item => item.id === edgeDeviceId)
  const gateId = device && device.gateId ? device.gateId : ''
  const gate = data.gates.find(item => item.id === gateId)
  const configs = configurationsOfGate(data, gateId)
  const hasProduction = data.engines.some(
    item => item.edgeDeviceId === edgeDeviceId && item.kind === 'production'
  )

  const [name, setName] = React.useState('')
  const [kind, setKind] = React.useState<EngineKind>(
    hasProduction ? 'development' : 'production'
  )
  const [implementation, setImplementation] =
    React.useState<EngineImplementation>('python')
  const [configId, setConfigId] = React.useState(
    configs.length > 0 ? configs[0].id : ''
  )
  const [error, setError] = React.useState('')

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const result = addEngine(edgeDeviceId, {
      name,
      kind,
      implementation,
      configId,
    })
    if (!result.ok) {
      setError(result.message)
      return
    }
    if (result.id) onAdded({ type: 'engine', id: result.id })
    onClose()
  }

  return (
    <RenewalDialog
      title={t('엔진 추가')}
      description={t(
        '{gate}의 {device}에 등록할 엔진입니다. 등록하면 중지 상태로 생깁니다.',
        { gate: gate ? gate.name : '', device: device ? device.name : '' }
      )}
      onClose={onClose}
    >
      <form className="rn-form" onSubmit={submit}>
        <Field label={t('엔진 이름')}>
          <input
            value={name}
            placeholder={t('예: 엔진8')}
            autoFocus
            onChange={event => setName(event.target.value)}
          />
        </Field>
        <Field label={t('유형')}>
          <select
            value={kind}
            onChange={event => setKind(event.target.value as EngineKind)}
          >
            {(Object.keys(ENGINE_KIND_LABEL) as EngineKind[]).map(item => (
              <option key={item} value={item}>
                {t(ENGINE_KIND_LABEL[item])}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t('엔진 구현')}>
          <select
            value={implementation}
            onChange={event =>
              setImplementation(event.target.value as EngineImplementation)
            }
          >
            {(
              Object.keys(ENGINE_IMPLEMENTATION_LABEL) as EngineImplementation[]
            ).map(item => (
              <option key={item} value={item}>
                {ENGINE_IMPLEMENTATION_LABEL[item]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="gate configuration">
          <select
            value={configId}
            onChange={event => setConfigId(event.target.value)}
          >
            {configs.map(item => (
              <option key={item.id} value={item.id}>
                {t(item.name)} ·{' '}
                {t('버전 {version}', { version: item.version })}
              </option>
            ))}
          </select>
        </Field>
        <DialogActions
          error={error}
          submitLabel={t('추가')}
          onClose={onClose}
        />
      </form>
    </RenewalDialog>
  )
}

const ResourceAddDialog: React.FC<Props> = ({ request, onClose, onAdded }) => {
  if (request.type === 'gate') {
    return <GateForm onClose={onClose} onAdded={onAdded} />
  }
  if (request.type === 'edge') {
    return (
      <EdgeDeviceForm
        gateId={request.gateId}
        onClose={onClose}
        onAdded={onAdded}
      />
    )
  }
  return (
    <EngineForm
      edgeDeviceId={request.edgeDeviceId}
      onClose={onClose}
      onAdded={onAdded}
    />
  )
}

export default ResourceAddDialog
