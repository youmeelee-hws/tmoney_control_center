import React from 'react'
import { Outlet } from 'react-router-dom'

const DevLayout: React.FC = () => (
  <div className="main">
    <div
      style={{
        width: '100vw',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <header className="portal-layout-header">
        <h1>🧑‍💻 개발자 작업 공간</h1>
      </header>

      <div style={{ flex: 1, minHeight: 0, display: 'flex' }}>
        <Outlet />
      </div>
    </div>
  </div>
)

export default DevLayout
