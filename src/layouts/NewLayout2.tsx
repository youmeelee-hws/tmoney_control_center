import React from 'react'
import { Outlet } from 'react-router-dom'
import bell from '@/assets/images/bell.svg'
import set from '@/assets/images/set.svg'
import user from '@/assets/images/user.svg'
import mnIco1 from '@/assets/images/mn-ico1.svg'

const NewLayout2: React.FC = () => {
  const alertCount = 5

  return (
    <div
      style={{
        display: 'flex',
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
        backgroundColor: '#1a1a1a',
      }}
    >
      <header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: '6rem',
          padding: '0 3rem',
          background: 'rgba(42, 10, 38, 0.95)',
          backdropFilter: 'blur(24px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          zIndex: 1000,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '2rem',
          }}
        >
          <div
            style={{
              display: 'inline-block',
              background: 'rgba(146, 7, 131, 0.43)',
              color: '#fff',
              padding: '0.8rem 1.6rem',
              borderRadius: '3rem',
              fontSize: '1.4rem',
              fontWeight: 500,
            }}
          >
            AI Smart Surveillance Center
          </div>

          <div
            style={{
              height: '2rem',
              width: '1px',
              background: 'rgba(204, 204, 204, 0.5)',
            }}
          />

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.8rem',
              color: '#fff',
              fontSize: '1.4rem',
            }}
          >
            <img src={mnIco1} alt="실시간 모니터링" style={{ width: '2rem' }} />
            <span>실시간 모니터링</span>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '2rem',
          }}
        >
          <button
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              padding: '0.5rem',
              position: 'relative',
            }}
          >
            <img src={bell} alt="알림" />
            {alertCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: '0',
                  right: '0',
                  minWidth: '1.8rem',
                  height: '1.8rem',
                  backgroundColor: '#f6335a',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                  fontSize: '1.1rem',
                  fontWeight: 'bold',
                  padding: '0 0.4rem',
                }}
              >
                {alertCount}
              </span>
            )}
          </button>
          <button
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              padding: '0.5rem',
            }}
          >
            <img src={set} alt="설정" />
          </button>
          <button
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.8rem',
              color: '#fff',
              fontSize: '1.4rem',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              padding: '0.5rem',
            }}
          >
            <img src={user} alt="계정" />
            <span>Login</span>
          </button>
        </div>
      </header>

      <div
        style={{
          flex: 1,
          display: 'flex',
          height: '100vh',
          overflow: 'hidden',
          paddingTop: '6rem',
        }}
      >
        <Outlet />
      </div>
    </div>
  )
}

export default NewLayout2
