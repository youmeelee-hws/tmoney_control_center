import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { Station } from '@/mocks/renewalMockData'
import {
  RenewalSettingsProvider,
  useRenewalSettings,
} from '@/contexts/RenewalSettingsContext'
import RenewalDialog from './RenewalDialog'
import RenewalHeaderSettings from './RenewalHeaderSettings'
import { RENEWAL_BASE } from './renewalMenu'

// 「[티머니][관제] 관리 기능 정의 v0.4」의 "0. 담당 역 지정" 화면 초안.
// 입력 항목과 검증 규칙은 개발 관제의 "관제 역 설정" 화면을 따랐다.

type Errors = {
  id?: string
  name?: string
  publicHost?: string
}

const STATION_ID_PATTERN = /^[A-Za-z0-9._~-]{1,64}$/
const STATION_NAME_PATTERN = /^[가-힣ㄱ-ㅎㅏ-ㅣ0-9A-Za-z .·()_-]{1,64}$/
const HANGUL_PATTERN = /[가-힣ㄱ-ㅎㅏ-ㅣ]/
const HOST_PATTERN = /^[A-Za-z0-9.-]{1,253}$/
const SAVE_STEPS = [
  '역 설정을 저장하는 중입니다.',
  '관제를 다시 시작하는 중입니다.',
]
const SAVE_STEP_MS = 900

function validate(station: Station): Errors {
  const errors: Errors = {}
  if (
    !STATION_ID_PATTERN.test(station.id) ||
    station.id === '.' ||
    station.id === '..'
  ) {
    errors.id =
      '영문, 숫자, 점, 밑줄, 물결표, 하이픈으로 1자 이상 64자 이하로 입력하세요.'
  }
  if (
    !STATION_NAME_PATTERN.test(station.name) ||
    !HANGUL_PATTERN.test(station.name)
  ) {
    errors.name = '한글이 들어간 역 이름을 64자 이하로 입력하세요.'
  }
  if (!HOST_PATTERN.test(station.publicHost)) {
    errors.publicHost =
      'IP 주소나 호스트 이름만 입력하세요. URL, 포트, 공백은 넣을 수 없습니다.'
  }
  return errors
}

const RenewalSetupContent: React.FC = () => {
  const navigate = useNavigate()
  const { t, theme, language } = useRenewalSettings()
  const [id, setId] = React.useState('')
  const [name, setName] = React.useState('')
  const [publicHost, setPublicHost] = React.useState('')
  const [errors, setErrors] = React.useState<Errors>({})
  const [confirming, setConfirming] = React.useState(false)
  const [savingStep, setSavingStep] = React.useState<number | null>(null)

  const station: Station = {
    id: id.trim(),
    name: name.trim().split(/\s+/).join(' '),
    publicHost: publicHost.trim(),
  }

  const stationRef = React.useRef(station)
  stationRef.current = station

  React.useEffect(() => {
    if (savingStep === null) return
    const timer = window.setTimeout(() => {
      if (savingStep + 1 < SAVE_STEPS.length) {
        setSavingStep(savingStep + 1)
        return
      }
      navigate(RENEWAL_BASE, { state: { station: stationRef.current } })
    }, SAVE_STEP_MS)
    return () => window.clearTimeout(timer)
  }, [savingStep, navigate])

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const found = validate(station)
    setErrors(found)
    if (Object.keys(found).length === 0) setConfirming(true)
  }

  const saving = savingStep !== null

  return (
    <div className="rn-root rn-root--bare" data-theme={theme} lang={language}>
      <header className="rn-header">
        <div className="rn-header-left">
          <span className="rn-header-product">{t('운영 관제')}</span>
          <span className="rn-header-badge">
            {t('화면 초안 · 가짜 데이터')}
          </span>
        </div>
        <div className="rn-header-right">
          <RenewalHeaderSettings />
          <Link className="rn-header-back" to="/dev">
            {t('개발자 작업 공간으로')}
          </Link>
        </div>
      </header>

      <main className="rn-main">
        <section className="rn-card rn-setup">
          <div className="rn-setup-eyebrow">{t('최초 설정')}</div>
          <h1 className="rn-page-title">{t('담당 역 지정')}</h1>
          <p className="rn-setup-desc">
            {t(
              '이 관제가 맡을 역을 정합니다. 저장하기 전에는 다른 화면에 들어갈 수 없습니다.'
            )}
          </p>

          <form className="rn-form" onSubmit={submit} noValidate>
            <label className="rn-field">
              <span className="rn-field-label">{t('역 ID')}</span>
              <input
                value={id}
                maxLength={64}
                autoComplete="off"
                placeholder={t('예: station_id')}
                disabled={saving}
                autoFocus
                onChange={event => setId(event.target.value)}
              />
              <span className={errors.id ? 'rn-field-error' : 'rn-field-help'}>
                {errors.id
                  ? t(errors.id)
                  : t('영문, 숫자, 점, 밑줄, 물결표, 하이픈만 쓸 수 있습니다.')}
              </span>
            </label>

            <label className="rn-field">
              <span className="rn-field-label">{t('한글 역명')}</span>
              <input
                value={name}
                maxLength={64}
                autoComplete="off"
                placeholder={t('예: OO역')}
                disabled={saving}
                onChange={event => setName(event.target.value)}
              />
              <span
                className={errors.name ? 'rn-field-error' : 'rn-field-help'}
              >
                {errors.name
                  ? t(errors.name)
                  : t('관제 화면에 보여 줄 역 이름입니다.')}
              </span>
            </label>

            <label className="rn-field">
              <span className="rn-field-label">{t('관제 접속 주소')}</span>
              <input
                value={publicHost}
                maxLength={253}
                autoComplete="off"
                spellCheck={false}
                placeholder={t('예: 10.10.0.10 또는 control.station.local')}
                disabled={saving}
                onChange={event => setPublicHost(event.target.value)}
              />
              <span
                className={
                  errors.publicHost ? 'rn-field-error' : 'rn-field-help'
                }
              >
                {errors.publicHost
                  ? t(errors.publicHost)
                  : t(
                      '엣지 장치와 화면이 이 관제에 접속할 때 쓰는 IP 주소 또는 호스트 이름입니다. URL이나 포트는 넣지 않습니다.'
                    )}
              </span>
            </label>

            <div className="rn-notice rn-notice--warn">
              {t(
                '역 ID는 Database와 영상 저장 경로에 쓰이므로, 한 번 저장하면 바꿀 수 없습니다.'
              )}
            </div>

            {saving ? (
              <div className="rn-notice rn-notice--info" role="status">
                {t(SAVE_STEPS[savingStep])}
                <span className="rn-step-bar" />
              </div>
            ) : null}

            <div className="rn-dialog-actions">
              <button
                type="submit"
                className="rn-btn rn-btn--primary"
                disabled={saving}
              >
                {t('역 설정 저장')}
              </button>
            </div>
          </form>
        </section>
      </main>

      {confirming ? (
        <RenewalDialog
          title={t('이대로 저장할까요?')}
          description={t('역 ID는 저장한 뒤에 바꿀 수 없습니다.')}
          onClose={() => setConfirming(false)}
        >
          <div className="rn-dialog-rows">
            <div className="rn-detail-row">
              <span className="rn-detail-label">{t('역 ID')}</span>
              <span className="rn-detail-value">{station.id}</span>
            </div>
            <div className="rn-detail-row">
              <span className="rn-detail-label">{t('한글 역명')}</span>
              <span className="rn-detail-value">{station.name}</span>
            </div>
            <div className="rn-detail-row">
              <span className="rn-detail-label">{t('관제 접속 주소')}</span>
              <span className="rn-detail-value">{station.publicHost}</span>
            </div>
          </div>
          <div className="rn-dialog-actions">
            <button
              type="button"
              className="rn-btn"
              onClick={() => setConfirming(false)}
            >
              {t('다시 확인')}
            </button>
            <button
              type="button"
              className="rn-btn rn-btn--primary"
              onClick={() => {
                setConfirming(false)
                setSavingStep(0)
              }}
            >
              {t('저장')}
            </button>
          </div>
        </RenewalDialog>
      ) : null}
    </div>
  )
}

const RenewalSetupPage: React.FC = () => (
  <RenewalSettingsProvider>
    <RenewalSetupContent />
  </RenewalSettingsProvider>
)

export default RenewalSetupPage
