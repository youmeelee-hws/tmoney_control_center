import React from 'react'
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import { RenewalProvider, useRenewal } from '@/contexts/RenewalContext'
import {
  RenewalSettingsProvider,
  useRenewalSettings,
} from '@/contexts/RenewalSettingsContext'
import RenewalHeaderSettings from '@/pages/01_Dev/renewal/RenewalHeaderSettings'
import { ROLE_LABEL } from '@/mocks/renewalMockData'
import type { Station } from '@/mocks/renewalMockData'
import {
  findMenuByPathname,
  RENEWAL_MENU,
  renewalPath,
  ROLE_HOME,
} from '@/pages/01_Dev/renewal/renewalMenu'

const RenewalShell: React.FC = () => {
  const { role, currentAccount, switchAccount, data } = useRenewal()
  const { t, theme, language } = useRenewalSettings()
  const navigate = useNavigate()
  const location = useLocation()

  const currentMenu = findMenuByPathname(location.pathname)
  const blocked = currentMenu !== null && !currentMenu.roles.includes(role)

  const changeAccount = (accountId: string) => {
    const target = data.accounts.find(item => item.id === accountId)
    if (!target || !switchAccount(accountId).ok) return
    navigate(renewalPath(ROLE_HOME[target.role]))
  }

  return (
    <div className="rn-root" data-theme={theme} lang={language}>
      <header className="rn-header">
        <div className="rn-header-left">
          <span className="rn-header-product">{t('운영 관제')}</span>
          <span className="rn-header-station">{data.station.name}</span>
          <span className="rn-header-badge">
            {t('화면 초안 · 가짜 데이터')}
          </span>
        </div>
        <div className="rn-header-right">
          <label className="rn-header-role">
            <span>{t('시험용 계정')}</span>
            <select
              value={currentAccount.id}
              onChange={event => changeAccount(event.target.value)}
            >
              {data.accounts
                .filter(item => item.status === 'active')
                .map(item => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
            </select>
          </label>
          <span className="rn-header-user">{t(ROLE_LABEL[role])}</span>
          <RenewalHeaderSettings />
          <Link className="rn-header-back" to="/dev">
            {t('개발자 작업 공간으로')}
          </Link>
        </div>
      </header>

      <nav className="rn-side" aria-label={t('사이드 메뉴')}>
        <ul>
          {RENEWAL_MENU.filter(item => item.roles.includes(role)).map(item => (
            <li key={item.path}>
              <NavLink
                to={renewalPath(item.path)}
                end
                className={({ isActive }) =>
                  `rn-side-link${isActive ? ' is-active' : ''}`
                }
              >
                {t(item.label)}
              </NavLink>
              {item.children ? (
                <ul className="rn-side-sub">
                  {item.children
                    .filter(child => child.roles.includes(role))
                    .map(child => (
                      <li key={child.path}>
                        <NavLink
                          to={renewalPath(child.path)}
                          end
                          className={({ isActive }) =>
                            `rn-side-link rn-side-link--sub${
                              isActive ? ' is-active' : ''
                            }`
                          }
                        >
                          {t(child.label)}
                        </NavLink>
                      </li>
                    ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      </nav>

      <main className="rn-main">
        {blocked ? (
          <div className="rn-placeholder">
            <div className="rn-placeholder-title">
              {t(currentMenu.screenTitle ?? currentMenu.label)}
            </div>
            <div className="rn-placeholder-note">
              {t('{role} 권한으로는 볼 수 없는 화면', {
                role: t(ROLE_LABEL[role]),
              })}
            </div>
          </div>
        ) : (
          <Outlet />
        )}
      </main>
    </div>
  )
}

const RenewalLayout: React.FC = () => {
  const location = useLocation()
  const state = location.state as { station?: Station } | null
  const [initialStation] = React.useState(state?.station)

  return (
    <RenewalSettingsProvider>
      <RenewalProvider initialStation={initialStation}>
        <RenewalShell />
      </RenewalProvider>
    </RenewalSettingsProvider>
  )
}

export default RenewalLayout
