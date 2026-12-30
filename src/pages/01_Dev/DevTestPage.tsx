import React from 'react'
import { useNavigate } from 'react-router-dom'

type NavCard = {
  title: string
  subtitle?: string
  onClick: () => void
  accent?: string
}

type CardGridProps = {
  items: NavCard[]
  columns?: 1 | 3
}

function NavCardButton({
  title,
  subtitle,
  onClick,
  accent = '#1890ff',
}: NavCard) {
  return (
    <button
      type="button"
      className="portal-nav-btn"
      onClick={onClick}
      style={{ ['--portal-accent' as string]: accent }}
    >
      <span className="portal-nav-btn-title">{title}</span>
      {subtitle ? (
        <span className="portal-nav-btn-subtitle">{subtitle}</span>
      ) : null}
      <span className="portal-nav-btn-action">열기 →</span>
    </button>
  )
}

function CardGrid({ items, columns = 3 }: CardGridProps) {
  return (
    <div
      className={`portal-card-grid portal-card-grid--${columns}`}
    >
      {items.map(item => (
        <NavCardButton key={item.title} {...item} />
      ))}
    </div>
  )
}

function SectionBlock({
  title,
  description,
  accentColor,
  children,
}: {
  title: string
  description?: string
  accentColor: string
  children: React.ReactNode
}) {
  return (
    <section className="portal-section">
      <div className="portal-section-head">
        <div
          className="portal-section-accent"
          style={{ backgroundColor: accentColor }}
        />
        <div>
          <h2 className="portal-section-title">{title}</h2>
          {description ? (
            <p className="portal-section-desc">{description}</p>
          ) : null}
        </div>
      </div>
      {children}
    </section>
  )
}

const DevTestPage: React.FC = () => {
  const navigate = useNavigate()

  const commTests: NavCard[] = [
    {
      title: 'API 테스트',
      subtitle: '/api/config, /api/replay/*',
      onClick: () => navigate('/dev/api-test'),
      accent: '#1890ff',
    },
    {
      title: '영상 스트리밍 테스트',
      subtitle: 'WHEP 실시간 재생',
      onClick: () => navigate('/dev/streaming-test'),
      accent: '#1890ff',
    },
  ]

  const statsSamples: NavCard[] = [
    {
      title: '통계 A',
      subtitle: '카드 그리드',
      onClick: () => navigate('/dev/stats-sample1'),
      accent: '#722ed1',
    },
    {
      title: '통계 B',
      subtitle: '바 차트 리스트',
      onClick: () => navigate('/dev/stats-sample2'),
      accent: '#722ed1',
    },
    {
      title: '통계 C',
      subtitle: '사이드 패널',
      onClick: () => navigate('/dev/stats-sample3'),
      accent: '#722ed1',
    },
  ]

  const monitorSamples: NavCard[] = [
    {
      title: '모니터링 A',
      subtitle: '메인 + 썸네일',
      onClick: () => navigate('/dev/sample1'),
      accent: '#531dab',
    },
    {
      title: '모니터링 B',
      subtitle: '2×2 / 3×3 / 4×4',
      onClick: () => navigate('/dev/sample2'),
      accent: '#531dab',
    },
    {
      title: "모니터링 B'",
      subtitle: '슬롯 구성 · 저장',
      onClick: () => navigate('/dev/sample3'),
      accent: '#531dab',
    },
  ]

  const renewalSamples: NavCard[] = [
    {
      title: '운영 관제',
      subtitle: '메뉴 구성 · 진입 화면',
      onClick: () => navigate('/dev/renewal'),
      accent: '#1d39c4',
    },
    {
      title: '담당 역 지정',
      subtitle: '최초 설정 화면',
      onClick: () => navigate('/dev/renewal-setup'),
      accent: '#1d39c4',
    },
  ]

  return (
    <div className="portal-page portal-shell">
      <div className="portal-shell-inner">
        <div className="portal-grid-2">
          <div className="portal-panel portal-panel--primary">
            <SectionBlock
              title="백엔드·미디어서버 통신 테스트"
              description="API · 스트리밍 연동 검증"
              accentColor="#1890ff"
            >
              <CardGrid items={commTests} columns={1} />
            </SectionBlock>
          </div>

          <div className="portal-panel portal-panel--sample">
            <SectionBlock
              title="UI/UX 디자인 샘플"
              description="화면 레이아웃·통계 표시 후보 비교"
              accentColor="#722ed1"
            >
              <div className="portal-subgroup">
                <div>
                  <div
                    className="portal-subgroup-label"
                    style={{ color: '#9254de' }}
                  >
                    실시간 통계
                  </div>
                  <CardGrid items={statsSamples} columns={3} />
                </div>
                <div>
                  <div
                    className="portal-subgroup-label"
                    style={{ color: '#531dab' }}
                  >
                    실시간 모니터링
                  </div>
                  <CardGrid items={monitorSamples} columns={3} />
                </div>
                <div>
                  <div
                    className="portal-subgroup-label"
                    style={{ color: '#1d39c4' }}
                  >
                    관제 리뉴얼
                  </div>
                  <CardGrid items={renewalSamples} columns={3} />
                </div>
              </div>
            </SectionBlock>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DevTestPage
