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
  columns?: number
}

function NavCardButton({ title, subtitle, onClick, accent = '#1890ff' }: NavCard) {
  const [hovered, setHovered] = React.useState(false)

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        minHeight: '88px',
        padding: '14px 16px',
        border: `1px solid ${hovered ? accent : '#e8e8e8'}`,
        borderRadius: '8px',
        backgroundColor: hovered ? `${accent}08` : '#fff',
        cursor: 'pointer',
        textAlign: 'left',
        transition: 'border-color 0.2s, background-color 0.2s, box-shadow 0.2s',
        boxShadow: hovered ? `0 4px 12px ${accent}22` : 'none',
        width: '100%',
      }}
    >
      <span
        style={{
          fontSize: '15px',
          fontWeight: 600,
          color: '#262626',
          lineHeight: 1.35,
        }}
      >
        {title}
      </span>
      {subtitle ? (
        <span
          style={{
            marginTop: '6px',
            fontSize: '12px',
            color: '#8c8c8c',
            lineHeight: 1.4,
          }}
        >
          {subtitle}
        </span>
      ) : null}
      <span
        style={{
          marginTop: '10px',
          fontSize: '12px',
          fontWeight: 600,
          color: accent,
        }}
      >
        열기 →
      </span>
    </button>
  )
}

function CardGrid({ items, columns = 3 }: CardGridProps) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        gap: '10px',
      }}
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
    <section
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        minWidth: 0,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
        }}
      >
        <div
          style={{
            width: '4px',
            height: '20px',
            borderRadius: '2px',
            backgroundColor: accentColor,
            flexShrink: 0,
          }}
        />
        <div>
          <h2
            style={{
              margin: 0,
              fontSize: '16px',
              fontWeight: 600,
              color: '#262626',
            }}
          >
            {title}
          </h2>
          {description ? (
            <p
              style={{
                margin: '2px 0 0',
                fontSize: '12px',
                color: '#8c8c8c',
              }}
            >
              {description}
            </p>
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

  return (
    <div
      style={{
        flex: 1,
        width: '100%',
        overflow: 'auto',
        backgroundColor: '#f5f5f5',
      }}
    >
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '20px 24px 28px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          minHeight: '100%',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(280px, 1fr) minmax(320px, 1.2fr)',
            gap: '16px',
            alignItems: 'start',
          }}
        >
          <div
            style={{
              padding: '16px',
              borderRadius: '10px',
              border: '1px solid #d6e4ff',
              backgroundColor: '#fff',
            }}
          >
            <SectionBlock
              title="백엔드·미디어서버 통신 테스트"
              description="API · 스트리밍 연동 검증"
              accentColor="#1890ff"
            >
              <CardGrid items={commTests} columns={1} />
            </SectionBlock>
          </div>

          <div
            style={{
              padding: '16px',
              borderRadius: '10px',
              border: '1px dashed #d3adf7',
              backgroundColor: '#fafafa',
            }}
          >
            <SectionBlock
              title="UI/UX 디자인 샘플"
              description="화면 레이아웃·통계 표시 후보 비교"
              accentColor="#722ed1"
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <div
                    style={{
                      fontSize: '11px',
                      fontWeight: 600,
                      color: '#9254de',
                      marginBottom: '8px',
                      letterSpacing: '0.04em',
                    }}
                  >
                    실시간 통계
                  </div>
                  <CardGrid items={statsSamples} columns={3} />
                </div>
                <div>
                  <div
                    style={{
                      fontSize: '11px',
                      fontWeight: 600,
                      color: '#531dab',
                      marginBottom: '8px',
                      letterSpacing: '0.04em',
                    }}
                  >
                    실시간 모니터링
                  </div>
                  <CardGrid items={monitorSamples} columns={3} />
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
