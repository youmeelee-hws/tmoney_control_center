import React from 'react'
import { Link } from 'react-router-dom'

const GatewayPage: React.FC = () => {
  return (
    <div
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
        <h1
          style={{
            margin: 0,
            fontSize: '2.2rem',
            fontWeight: 'bold',
            color: '#262626',
          }}
        >
          협업 진입 게이트웨이
        </h1>
        <p
          style={{
            fontSize: '1rem',
            color: '#8c8c8c',
            margin: '12px 0 32px',
          }}
        >
          원하는 작업 환경으로 이동하세요.
        </p>

        <Link to="/control" style={{ textDecoration: 'none' }}>
          <div
            style={{
              padding: '24px 28px',
              borderRadius: '12px',
              border: '2px solid #410d3b',
              background:
                'linear-gradient(135deg, #410d3b 0%, #5c1a52 55%, #410d3b 100%)',
              color: '#fff',
              textAlign: 'left',
              boxShadow: '0 6px 20px rgba(65, 13, 59, 0.25)',
              transition: 'transform 0.15s, box-shadow 0.15s',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-2px)'
              e.currentTarget.style.boxShadow =
                '0 8px 24px rgba(65, 13, 59, 0.32)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'none'
              e.currentTarget.style.boxShadow =
                '0 6px 20px rgba(65, 13, 59, 0.25)'
            }}
          >
            <span
              style={{
                display: 'inline-block',
                marginBottom: '8px',
                padding: '3px 10px',
                borderRadius: '999px',
                backgroundColor: 'rgba(255,255,255,0.15)',
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.06em',
              }}
            >
              운영 배포 예정
            </span>
            <div
              style={{
                fontSize: '1.5rem',
                fontWeight: 700,
                marginBottom: '6px',
              }}
            >
              관제 센터
            </div>
            <div
              style={{
                fontSize: '0.9rem',
                color: 'rgba(255,255,255,0.75)',
              }}
            >
              실제 운영에 배포될 관제 화면 · /control/live
            </div>
          </div>
        </Link>

        <div
          style={{
            margin: '28px 0',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            color: '#bfbfbf',
            fontSize: '12px',
          }}
        >
          <div style={{ flex: 1, height: '1px', backgroundColor: '#e8e8e8' }} />
          <span>개발 · 협업</span>
          <div style={{ flex: 1, height: '1px', backgroundColor: '#e8e8e8' }} />
        </div>

        <nav
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '12px',
          }}
        >
          <Link to="/dev" style={subLinkStyle}>
            <span style={{ fontSize: '1.1rem', fontWeight: 700 }}>
              개발자 작업 공간
            </span>
            <span
              style={{
                display: 'block',
                marginTop: '4px',
                fontSize: '0.8rem',
                color: '#8c8c8c',
                fontWeight: 400,
              }}
            >
              API · 샘플 · 테스트
            </span>
          </Link>
          <Link to="/pub" style={subLinkStyle}>
            <span style={{ fontSize: '1.1rem', fontWeight: 700 }}>
              퍼블리셔 스타일링
            </span>
            <span
              style={{
                display: 'block',
                marginTop: '4px',
                fontSize: '0.8rem',
                color: '#8c8c8c',
                fontWeight: 400,
              }}
            >
              UI 스타일 검토
            </span>
          </Link>
        </nav>

        <p style={{ marginTop: '28px', fontSize: '0.85rem', color: '#bfbfbf' }}>
          이 페이지는 프로젝트 최종 배포 시 삭제될 예정입니다.
        </p>
      </div>
    </div>
  )
}

const subLinkStyle: React.CSSProperties = {
  display: 'block',
  padding: '18px 20px',
  border: '1px solid #e8e8e8',
  borderRadius: '10px',
  textDecoration: 'none',
  color: '#333',
  backgroundColor: '#fff',
  textAlign: 'left',
  transition: 'border-color 0.2s, box-shadow 0.2s',
}

export default GatewayPage
