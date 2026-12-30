import React from 'react'
import { useRenewal } from '@/contexts/RenewalContext'
import { useRenewalSettings } from '@/contexts/RenewalSettingsContext'
import ResourceAddDialog from './ResourceAddDialog'
import ResourceDetailPanel from './ResourceDetailPanel'
import ResourceMapDiagram from './ResourceMapDiagram'
import type {
  ResourceAddRequest,
  ResourceSelection,
} from './ResourceMapDiagram'

const LEGEND: { shape: string; label: string }[] = [
  { shape: 'station', label: '역' },
  { shape: 'gate', label: '게이트' },
  { shape: 'edge', label: '엣지 장치' },
  { shape: 'edge-unbound', label: '게이트에 연결되지 않은 엣지 장치' },
  { shape: 'engine-running', label: '실행 중인 엔진' },
  { shape: 'engine', label: '중지된 엔진' },
  { shape: 'add', label: '자원 추가' },
  { shape: 'config', label: 'gate configuration 개수' },
]

const ResourceMapPage: React.FC = () => {
  const { data } = useRenewal()
  const { t } = useRenewalSettings()
  const [selection, setSelection] = React.useState<ResourceSelection | null>(
    null
  )
  const [addRequest, setAddRequest] = React.useState<ResourceAddRequest | null>(
    null
  )

  const selectionKey = selection ? `${selection.type}:${selection.id}` : 'none'

  return (
    <div className="rn-page rn-page--fill">
      <div className="rn-page-head">
        <h1 className="rn-page-title">{t('자원 구성도')}</h1>
        <span className="rn-page-desc">
          {t(
            '도형을 누르면 오른쪽에 상세가 나오고, “+”를 누르면 자원을 추가합니다. 빈 곳을 누르면 상세가 닫힙니다.'
          )}
        </span>
      </div>

      <div className={`rn-map${selection ? ' has-detail' : ''}`}>
        <section className="rn-card rn-map-canvas">
          <ResourceMapDiagram
            data={data}
            selection={selection}
            onSelect={setSelection}
            onClear={() => setSelection(null)}
            onAdd={setAddRequest}
          />
          <div className="rn-legend">
            {LEGEND.map(item => (
              <span key={item.shape} className="rn-legend-item">
                <span className={`rn-shape rn-shape--${item.shape}`} />
                {t(item.label)}
              </span>
            ))}
          </div>
        </section>

        {selection ? (
          <ResourceDetailPanel
            key={selectionKey}
            selection={selection}
            onSelect={setSelection}
          />
        ) : null}
      </div>

      {addRequest ? (
        <ResourceAddDialog
          request={addRequest}
          onClose={() => setAddRequest(null)}
          onAdded={setSelection}
        />
      ) : null}
    </div>
  )
}

export default ResourceMapPage
