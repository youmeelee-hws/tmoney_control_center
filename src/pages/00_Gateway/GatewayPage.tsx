import React from 'react'
import { Link } from 'react-router-dom'

const GatewayPage: React.FC = () => {
  return (
    <div
      className="portal-page"
      style={{
        width: '100vw',
        minHeight: '100vh',
        padding: '40px 24px',
        backgroundColor: '#f5f5f5',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      <div style={{ width: '100%', maxWidth: '720px', textAlign: 'center' }}>
        <h1 className="portal-title">협업 진입 게이트웨이</h1>
        <p className="portal-lead">원하는 작업 환경으로 이동하세요.</p>

        <Link to="/control" style={{ textDecoration: 'none' }}>
          <div className="portal-hero-card">
            <span className="portal-hero-badge">운영 배포 예정</span>
            <div className="portal-hero-title">관제 센터</div>
            <div className="portal-hero-desc">
              실제 운영에 배포될 관제 화면 · /control/live
            </div>
          </div>
        </Link>

        <div className="portal-divider">개발 · 협업</div>

        <nav className="portal-nav-grid">
          <Link to="/dev" className="portal-nav-card">
            <span className="portal-nav-card-title">개발자 작업 공간</span>
            <span className="portal-nav-card-desc">API · 샘플 · 테스트</span>
          </Link>
          <Link to="/pub" className="portal-nav-card">
            <span className="portal-nav-card-title">퍼블리셔 스타일링</span>
            <span className="portal-nav-card-desc">UI 스타일 검토</span>
          </Link>
        </nav>

        <p className="portal-note">
          이 페이지는 프로젝트 최종 배포 시 삭제될 예정입니다.
        </p>
      </div>
    </div>
  )
}

export default GatewayPage
