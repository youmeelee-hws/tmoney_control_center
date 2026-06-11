import React, { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import clsx from 'clsx'
import bell from '@/assets/images/bell.svg'
import set from '@/assets/images/set.svg'
import user from '@/assets/images/user.svg'
import logo from '@/assets/images/logo.svg'
import arrow from '@/assets/images/nav-arrow.svg'
import arrowWhite from '@/assets/images/arrow-w.svg'
import mnIco1 from '@/assets/images/mn-ico1.svg'
import play from '@/assets/images/play.svg'
import close from '@/assets/images/close.svg'
import { capitalizeFirstLetter } from '@/utils/str'

const controlMenuItems = [
  {
    to: '/control/live',
    label: 'Live Incident Detection',
    icon: mnIco1,
  },
  {
    to: '/control/playback',
    label: 'DB Replay',
    icon: play,
  },
] as const

const ControlCenterLayout: React.FC = () => {
  const [isNoticeOpen, setIsNoticeOpen] = useState(false)

  return (
    <div className="main">
      <div className="sidebar open">
        <div className="top">
          <div className="logo">
            <img src={logo} alt="" />
          </div>

          <button
            className="toggle-btn"
            type="button"
            aria-label="사이드바 열기/닫기"
          >
            <i className="ri-menu-fold-line"></i>
          </button>

          <p className="s-title">AI Smart Surveillance Center</p>
        </div>

        <nav className="menu">
          <ul>
            {controlMenuItems.map(item => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    clsx('menu-item', isActive && 'active')
                  }
                  style={{ textDecoration: 'none' }}
                >
                  <p>
                    <img src={item.icon} alt="" />
                    <span className="txt">{item.label}</span>
                  </p>
                  <span className="arrow">
                    <img src={arrow} alt="" />
                  </span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="dashboard-wrap">
        <header className="header">
          <div className={`notice-box ${isNoticeOpen ? 'open' : ''}`}>
            <div className="flex-space-center notice-top">
              <p className="value">Active Alerts</p>
              <button
                className="btn-close"
                type="button"
                onClick={() => setIsNoticeOpen(false)}
              >
                <img src={close} alt="close" />
              </button>
            </div>

            <ul className="notice-lists">
              <li className="notice-lists-item">
                <div className="flex-space-center mb-20">
                  <span className="badge green">Normal</span>
                  <p className="desc">2025-12-16 AM 08:15</p>
                </div>

                <p className="b-tit">No issues detected</p>
                <p className="s-tit">Seoul Station · </p>
                <p className="desc txt">
                  Passenger flow is within normal range. No action is required
                  at this time.
                </p>

                <button type="button" className="btn-view">
                  View CCTV <img src={arrowWhite} alt="" />
                </button>
              </li>
            </ul>
          </div>

          <div className="flex-space-center">
            <div className="left">
              <p className="status">
                {capitalizeFirstLetter(import.meta.env.VITE_APP_ENV) ||
                  'Operate'}
              </p>
              <p className="header-tit">Subway turnstile control</p>

              <div className="select-platform">
                <p className="desc">selected station</p>
                <div className="select-box">
                  <select>
                    <option value="Seoul Station">Seoul Station</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="utill">
              <button type="button" onClick={() => setIsNoticeOpen(prev => !prev)}>
                <img src={bell} alt="notification" />
              </button>
              <button type="button">
                <img src={set} alt="settings" />
              </button>
              <button type="button" className="user-button">
                <img src={user} alt="user" />
                Login
              </button>
            </div>
          </div>
        </header>

        <Outlet />
      </div>
    </div>
  )
}

export default ControlCenterLayout
