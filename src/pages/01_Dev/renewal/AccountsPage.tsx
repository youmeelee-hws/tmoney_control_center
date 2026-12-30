import React from 'react'
import { useRenewal } from '@/contexts/RenewalContext'
import { useRenewalSettings } from '@/contexts/RenewalSettingsContext'
import type { ActionResult } from '@/contexts/RenewalContext'
import {
  ACCOUNT_STATUS_LABEL,
  RENEWAL_ROLES,
  ROLE_LABEL,
} from '@/mocks/renewalMockData'
import type { Account, RenewalRole } from '@/mocks/renewalMockData'
import RenewalDialog from './RenewalDialog'
import { RENEWAL_MENU } from './renewalMenu'

type Confirm = {
  title: string
  message: string
  confirmLabel: string
  danger: boolean
  run: () => ActionResult
}

const ROLE_TONE: Record<RenewalRole, string> = {
  admin: 'indigo',
  engineer: 'blue',
  supervisor: 'amber',
  operator: 'gray',
}

const MENU_ROWS = RENEWAL_MENU.flatMap(item => [
  {
    key: item.path,
    label: item.label,
    screenTitle: item.screenTitle ?? '',
    child: false,
    roles: item.roles,
  },
  ...(item.children ?? []).map(child => ({
    key: child.path,
    label: child.label,
    screenTitle: '',
    child: true,
    roles: child.roles,
  })),
])

const AccountsPage: React.FC = () => {
  const store = useRenewal()
  const { t } = useRenewalSettings()
  const { data, currentAccount } = store
  const [selectedId, setSelectedId] = React.useState('')
  const [notice, setNotice] = React.useState('')
  const [confirm, setConfirm] = React.useState<Confirm | null>(null)
  const [adding, setAdding] = React.useState(false)
  const [addName, setAddName] = React.useState('')
  const [addLoginId, setAddLoginId] = React.useState('')
  const [addRole, setAddRole] = React.useState<RenewalRole>('operator')
  const [addError, setAddError] = React.useState('')
  const [roleTarget, setRoleTarget] = React.useState<Account | null>(null)
  const [nextRole, setNextRole] = React.useState<RenewalRole>('operator')

  const selected = data.accounts.find(item => item.id === selectedId) ?? null

  const act = (result: ActionResult) => {
    setNotice(result.ok ? '' : result.message)
    return result.ok
  }

  const openAdd = () => {
    setAddName('')
    setAddLoginId('')
    setAddRole('operator')
    setAddError('')
    setAdding(true)
  }

  const submitAdd = (event: React.FormEvent) => {
    event.preventDefault()
    const result = store.addAccount({
      name: addName,
      loginId: addLoginId,
      role: addRole,
    })
    if (!result.ok) {
      setAddError(result.message)
      return
    }
    if (result.id) setSelectedId(result.id)
    setNotice('')
    setAdding(false)
  }

  const openRole = () => {
    if (!selected) return
    setNextRole(selected.role)
    setRoleTarget(selected)
  }

  const toggleStatus = () => {
    if (!selected) return
    if (selected.status === 'disabled') {
      act(store.setAccountStatus(selected.id, 'active'))
      return
    }
    setConfirm({
      title: t('계정 사용 중지'),
      message: t(
        '{name}({id}) 계정을 사용 중지합니다. 다시 사용으로 되돌릴 수 있습니다.',
        { name: selected.name, id: selected.loginId }
      ),
      confirmLabel: t('사용 중지|동작'),
      danger: false,
      run: () => store.setAccountStatus(selected.id, 'disabled'),
    })
  }

  const remove = () => {
    if (!selected) return
    setConfirm({
      title: t('계정 삭제'),
      message: t('{name}({id}) 계정을 삭제합니다.', {
        name: selected.name,
        id: selected.loginId,
      }),
      confirmLabel: t('삭제'),
      danger: true,
      run: () => store.removeAccount(selected.id),
    })
  }

  return (
    <div className="rn-page">
      <div className="rn-page-head">
        <h1 className="rn-page-title">{t('계정 관리')}</h1>
        <span className="rn-page-desc">
          {t('계정을 고르면 권한 변경, 사용 중지, 삭제를 할 수 있습니다.')}
        </span>
      </div>

      {notice ? (
        <div className="rn-notice rn-notice--error">{notice}</div>
      ) : null}

      <section className="rn-card">
        <div className="rn-card-head">
          <h2 className="rn-card-title">{t('계정')}</h2>
          <span className="rn-card-sub">
            {t('{count}개', { count: data.accounts.length })}
          </span>
          <span className="rn-card-actions">
            <button
              type="button"
              className="rn-btn"
              disabled={!selected}
              onClick={openRole}
            >
              {t('권한 변경')}
            </button>
            <button
              type="button"
              className="rn-btn"
              disabled={!selected}
              onClick={toggleStatus}
            >
              {selected && selected.status === 'disabled'
                ? t('다시 사용')
                : t('사용 중지|동작')}
            </button>
            <button
              type="button"
              className="rn-btn rn-btn--danger"
              disabled={!selected}
              onClick={remove}
            >
              {t('삭제')}
            </button>
            <button
              type="button"
              className="rn-btn rn-btn--primary"
              onClick={openAdd}
            >
              {t('계정 추가')}
            </button>
          </span>
        </div>
        <div className="rn-table-wrap rn-table-wrap--free">
          <table className="rn-table">
            <thead>
              <tr>
                <th>{t('이름')}</th>
                <th>{t('아이디')}</th>
                <th>{t('권한')}</th>
                <th>{t('상태')}</th>
                <th>{t('마지막 접속')}</th>
                <th>{t('만든 날')}</th>
              </tr>
            </thead>
            <tbody>
              {data.accounts.map(account => (
                <tr
                  key={account.id}
                  className={account.id === selectedId ? 'is-selected' : ''}
                  onClick={() => {
                    setSelectedId(account.id)
                    setNotice('')
                  }}
                >
                  <td className="rn-table-strong">
                    {account.name}
                    {account.id === currentAccount.id ? (
                      <span className="rn-table-note">
                        {t('지금 쓰는 계정')}
                      </span>
                    ) : null}
                  </td>
                  <td>{account.loginId}</td>
                  <td>
                    <span
                      className={`rn-chip rn-chip--${ROLE_TONE[account.role]}`}
                    >
                      {t(ROLE_LABEL[account.role])}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`rn-chip rn-chip--${
                        account.status === 'active' ? 'green' : 'gray'
                      }`}
                    >
                      {t(ACCOUNT_STATUS_LABEL[account.status])}
                    </span>
                  </td>
                  <td>{account.lastLoginAt || t('없음')}</td>
                  <td>{account.createdAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rn-card">
        <div className="rn-card-head">
          <h2 className="rn-card-title">{t('권한별로 보이는 메뉴')}</h2>
          <span className="rn-card-sub">{t('사이드 메뉴 구성 그대로')}</span>
        </div>
        <div className="rn-table-wrap rn-table-wrap--free">
          <table className="rn-table rn-table--matrix">
            <thead>
              <tr>
                <th>{t('메뉴')}</th>
                {RENEWAL_ROLES.map(role => (
                  <th key={role}>{t(ROLE_LABEL[role])}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MENU_ROWS.map(row => (
                <tr key={row.key} className="rn-table-static">
                  <td
                    className={row.child ? 'rn-table-child' : 'rn-table-strong'}
                  >
                    {row.screenTitle
                      ? `${t(row.label)} (${t(row.screenTitle)})`
                      : t(row.label)}
                  </td>
                  {RENEWAL_ROLES.map(role => (
                    <td key={role}>
                      {row.roles.includes(role) ? (
                        <span className="rn-matrix-yes">✓</span>
                      ) : (
                        <span className="rn-matrix-no">–</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {adding ? (
        <RenewalDialog
          title={t('계정 추가')}
          description={t('비밀번호를 정하는 단계는 이 초안에 없습니다.')}
          onClose={() => setAdding(false)}
        >
          <form className="rn-form" onSubmit={submitAdd}>
            <label className="rn-field">
              <span className="rn-field-label">{t('이름')}</span>
              <input
                value={addName}
                placeholder={t('예: 운영자 B')}
                autoFocus
                onChange={event => setAddName(event.target.value)}
              />
            </label>
            <label className="rn-field">
              <span className="rn-field-label">{t('아이디')}</span>
              <input
                value={addLoginId}
                placeholder={t('예: operator02')}
                onChange={event => setAddLoginId(event.target.value)}
              />
            </label>
            <label className="rn-field">
              <span className="rn-field-label">{t('권한')}</span>
              <select
                value={addRole}
                onChange={event =>
                  setAddRole(event.target.value as RenewalRole)
                }
              >
                {RENEWAL_ROLES.map(role => (
                  <option key={role} value={role}>
                    {t(ROLE_LABEL[role])}
                  </option>
                ))}
              </select>
            </label>
            {addError ? (
              <div className="rn-notice rn-notice--error">{addError}</div>
            ) : null}
            <div className="rn-dialog-actions">
              <button
                type="button"
                className="rn-btn"
                onClick={() => setAdding(false)}
              >
                {t('취소')}
              </button>
              <button type="submit" className="rn-btn rn-btn--primary">
                {t('추가')}
              </button>
            </div>
          </form>
        </RenewalDialog>
      ) : null}

      {roleTarget ? (
        <RenewalDialog
          title={t('권한 변경')}
          description={`${roleTarget.name}(${roleTarget.loginId})`}
          onClose={() => setRoleTarget(null)}
        >
          <div className="rn-form">
            <label className="rn-field">
              <span className="rn-field-label">{t('권한')}</span>
              <select
                value={nextRole}
                onChange={event =>
                  setNextRole(event.target.value as RenewalRole)
                }
              >
                {RENEWAL_ROLES.map(role => (
                  <option key={role} value={role}>
                    {t(ROLE_LABEL[role])}
                  </option>
                ))}
              </select>
            </label>
            <div className="rn-dialog-actions">
              <button
                type="button"
                className="rn-btn"
                onClick={() => setRoleTarget(null)}
              >
                {t('취소')}
              </button>
              <button
                type="button"
                className="rn-btn rn-btn--primary"
                onClick={() => {
                  act(store.changeAccountRole(roleTarget.id, nextRole))
                  setRoleTarget(null)
                }}
              >
                {t('저장')}
              </button>
            </div>
          </div>
        </RenewalDialog>
      ) : null}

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
              className={`rn-btn ${
                confirm.danger ? 'rn-btn--danger' : 'rn-btn--primary'
              }`}
              onClick={() => {
                const pending = confirm
                setConfirm(null)
                act(pending.run())
              }}
            >
              {confirm.confirmLabel}
            </button>
          </div>
        </RenewalDialog>
      ) : null}
    </div>
  )
}

export default AccountsPage
