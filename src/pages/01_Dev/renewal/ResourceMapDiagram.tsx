import React from 'react'
import { useRenewalSettings } from '@/contexts/RenewalSettingsContext'
import { EDGE_STATUS_LABEL } from '@/mocks/renewalMockData'
import type {
  EdgeDevice,
  Engine,
  Gate,
  RenewalData,
} from '@/mocks/renewalMockData'

export type ResourceSelection = {
  type: 'station' | 'gate' | 'edge' | 'engine'
  id: string
}

export type ResourceAddRequest =
  | { type: 'gate' }
  | { type: 'edge'; gateId: string }
  | { type: 'engine'; edgeDeviceId: string }

type Props = {
  data: RenewalData
  selection: ResourceSelection | null
  onSelect: (selection: ResourceSelection) => void
  onClear: () => void
  onAdd: (request: ResourceAddRequest) => void
}

type GateColumn = {
  kind: 'gate'
  gate: Gate
  device: EdgeDevice | null
  engines: Engine[]
  left: number
  width: number
  cx: number
}

type UnboundColumn = {
  kind: 'unbound'
  device: EdgeDevice
  left: number
  width: number
  cx: number
}

// 글자 너비 어림값. 한글은 글자 크기만큼, 그 밖의 글자는 그 절반 남짓으로 본다.
const approxTextWidth = (text: string, fontSize: number) =>
  Array.from(text).reduce(
    (sum, ch) => sum + (/[가-힣]/.test(ch) ? fontSize : fontSize * 0.56),
    0
  )

const LEFT = 78
const RIGHT = 20
const GAP = 18
const GATE_W = 152
const GATE_H = 78
const EDGE_W = 118
const EDGE_H = 70
const EDGE_DEPTH = 14
const ENGINE_R = 28
const SLOT = 74
const ADD_R = 19
const ADD_GATE_W = 86
const STATION_W = 260
const STATION_H = 42
const MIN_SCALE = 0.72
const BASE_Y = {
  station: 44,
  bus: 100,
  gate: 166,
  edge: 316,
  engineBus: 392,
  engine: 452,
}
const BASE_GUIDE_Y = [116, 232, 378]
const BASE_HEIGHT = 528

function clip(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text
}

function onEnter(action: () => void) {
  return (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      action()
    }
  }
}

function AddShape({
  cx,
  cy,
  label,
  onClick,
}: {
  cx: number
  cy: number
  label: string
  onClick: () => void
}) {
  return (
    <g
      className="rn-node rn-node--add"
      role="button"
      tabIndex={0}
      aria-label={label}
      onClick={onClick}
      onKeyDown={onEnter(onClick)}
    >
      <circle cx={cx} cy={cy} r={ADD_R} />
      <text x={cx} y={cy + 1} className="rn-node-plus">
        +
      </text>
      <text x={cx} y={cy + ADD_R + 22} className="rn-node-caption">
        {label}
      </text>
    </g>
  )
}

function EdgeShape({
  device,
  cx,
  cy,
  selected,
  onClick,
}: {
  device: EdgeDevice
  cx: number
  cy: number
  selected: boolean
  onClick: () => void
}) {
  const { t } = useRenewalSettings()
  const bound = device.gateId !== null
  const fx = cx - EDGE_W / 2 - EDGE_DEPTH / 2
  const fy = cy - EDGE_H / 2 + EDGE_DEPTH / 2
  const d = EDGE_DEPTH
  const top = `${fx},${fy} ${fx + d},${fy - d} ${fx + EDGE_W + d},${fy - d} ${
    fx + EDGE_W
  },${fy}`
  const side = `${fx + EDGE_W},${fy} ${fx + EDGE_W + d},${fy - d} ${
    fx + EDGE_W + d
  },${fy + EDGE_H - d} ${fx + EDGE_W},${fy + EDGE_H}`
  const textX = fx + EDGE_W / 2

  const statusLabel = t(EDGE_STATUS_LABEL[device.status])

  return (
    <g
      className={`rn-node rn-node--edge${bound ? '' : ' is-unbound'}${
        selected ? ' is-selected' : ''
      }`}
      role="button"
      tabIndex={0}
      aria-label={t('엣지 장치 {name}', { name: device.name })}
      onClick={onClick}
      onKeyDown={onEnter(onClick)}
    >
      <title>{device.name}</title>
      <polygon points={top} />
      <polygon points={side} />
      <rect x={fx} y={fy} width={EDGE_W} height={EDGE_H} />
      <text
        x={textX}
        y={bound ? fy + EDGE_H / 2 - 9 : fy + EDGE_H / 2}
        className="rn-node-name"
      >
        {clip(device.name, 8)}
      </text>
      {bound ? (
        <>
          <circle
            cx={textX - 3 - approxTextWidth(statusLabel, 11.5) / 2}
            cy={fy + EDGE_H / 2 + 13}
            r={4.5}
            className={`rn-edge-dot rn-edge-dot--${device.status}`}
          />
          <text
            x={textX + 6}
            y={fy + EDGE_H / 2 + 14}
            className={`rn-edge-status rn-edge-status--${device.status}`}
          >
            {statusLabel}
          </text>
        </>
      ) : (
        <text x={textX} y={fy + EDGE_H + 24} className="rn-node-caption">
          {t('게이트에 연결되지 않음')}
        </text>
      )}
    </g>
  )
}

const ResourceMapDiagram: React.FC<Props> = ({
  data,
  selection,
  onSelect,
  onClear,
  onAdd,
}) => {
  const { t } = useRenewalSettings()
  const boxRef = React.useRef<HTMLDivElement>(null)
  const [box, setBox] = React.useState({ width: 0, height: 0 })

  React.useLayoutEffect(() => {
    const element = boxRef.current
    if (!element) return
    const measure = () => {
      const width = element.clientWidth
      const height = element.clientHeight
      setBox(previous =>
        previous.width === width && previous.height === height
          ? previous
          : { width, height }
      )
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const isSelected = (type: ResourceSelection['type'], id: string) =>
    selection !== null && selection.type === type && selection.id === id

  const gateColumns: GateColumn[] = []
  const unboundColumns: UnboundColumn[] = []
  let cursor = LEFT

  const sortedGates = [...data.gates].sort((a, b) => a.number - b.number)
  sortedGates.forEach(gate => {
    const device =
      data.edgeDevices.find(item => item.gateId === gate.id) ?? null
    const engines = device
      ? data.engines.filter(item => item.edgeDeviceId === device.id)
      : []
    const slotsWidth = device ? (engines.length + 1) * SLOT : 0
    const width = Math.max(GATE_W, slotsWidth)
    gateColumns.push({
      kind: 'gate',
      gate,
      device,
      engines,
      left: cursor,
      width,
      cx: cursor + width / 2,
    })
    cursor += width + GAP
  })

  data.edgeDevices
    .filter(item => item.gateId === null)
    .forEach(device => {
      const width = EDGE_W + EDGE_DEPTH + 24
      unboundColumns.push({
        kind: 'unbound',
        device,
        left: cursor,
        width,
        cx: cursor + width / 2,
      })
      cursor += width + GAP
    })

  const addGateCx = cursor + ADD_GATE_W / 2
  const totalWidth = cursor + ADD_GATE_W + RIGHT

  const firstX = gateColumns.length > 0 ? gateColumns[0].cx : addGateCx
  const lastGateX =
    gateColumns.length > 0 ? gateColumns[gateColumns.length - 1].cx : addGateCx
  const stationCx = (firstX + addGateCx) / 2
  const solidEnd = Math.max(lastGateX, stationCx)

  const boxWidth = Math.max(box.width, totalWidth * MIN_SCALE)
  const height =
    box.width > 0 && box.height > 0
      ? Math.max(BASE_HEIGHT, Math.round((totalWidth * box.height) / boxWidth))
      : BASE_HEIGHT
  const step = (height - BASE_HEIGHT) / 5
  const Y = {
    station: BASE_Y.station + step,
    bus: BASE_Y.bus + step * 1.5,
    gate: BASE_Y.gate + step * 2,
    edge: BASE_Y.edge + step * 3,
    engineBus: BASE_Y.engineBus + step * 3.5,
    engine: BASE_Y.engine + step * 4,
  }
  const guideY = [
    BASE_GUIDE_Y[0] + step * 1.75,
    BASE_GUIDE_Y[1] + step * 2.5,
    BASE_GUIDE_Y[2] + step * 3.25,
  ]

  const slotCx = (column: GateColumn, index: number) => {
    const slotsWidth = (column.engines.length + 1) * SLOT
    return column.left + (column.width - slotsWidth) / 2 + SLOT * (index + 0.5)
  }

  return (
    <div className="rn-map-scroll" ref={boxRef}>
      <svg
        className="rn-map-svg"
        viewBox={`0 0 ${totalWidth} ${height}`}
        style={{
          minWidth: totalWidth * MIN_SCALE,
          minHeight: BASE_HEIGHT * MIN_SCALE,
        }}
        role="img"
        aria-label={t('자원 구성도')}
      >
        <rect
          className="rn-map-bg"
          x={0}
          y={0}
          width={totalWidth}
          height={height}
          onClick={onClear}
        />
        <g className="rn-map-guides">
          {guideY.map(y => (
            <line key={y} x1={12} y1={y} x2={totalWidth - 12} y2={y} />
          ))}
          <text x={14} y={Y.station}>
            {t('역')}
          </text>
          <text x={14} y={Y.gate}>
            {t('게이트')}
          </text>
          <text x={14} y={Y.edge}>
            {t('엣지 장치')}
          </text>
          <text x={14} y={Y.engine}>
            {t('엔진')}
          </text>
        </g>

        <g className="rn-map-lines">
          <line
            className="rn-line rn-line--station"
            x1={stationCx}
            y1={Y.station + STATION_H / 2}
            x2={stationCx}
            y2={Y.bus}
          />
          {firstX < solidEnd ? (
            <line
              className="rn-line rn-line--station"
              x1={firstX}
              y1={Y.bus}
              x2={solidEnd}
              y2={Y.bus}
            />
          ) : null}
          <polyline
            className="rn-line rn-line--dashed"
            points={`${solidEnd},${Y.bus} ${addGateCx},${Y.bus} ${addGateCx},${
              Y.gate - ADD_R
            }`}
          />

          {gateColumns.map(column => {
            const gateBottom = Y.gate + GATE_H / 2
            const edgeTop = Y.edge - EDGE_H / 2 - EDGE_DEPTH / 2
            const edgeBottom = Y.edge + EDGE_H / 2 + EDGE_DEPTH / 2
            const engineCount = column.engines.length
            return (
              <g key={column.gate.id}>
                <line
                  className="rn-line rn-line--station"
                  x1={column.cx}
                  y1={Y.bus}
                  x2={column.cx}
                  y2={Y.gate - GATE_H / 2}
                />
                {column.device ? (
                  <>
                    <line
                      className="rn-line rn-line--edge"
                      x1={column.cx}
                      y1={gateBottom}
                      x2={column.cx}
                      y2={edgeTop}
                    />
                    {engineCount > 0 ? (
                      <>
                        <line
                          className="rn-line rn-line--engine"
                          x1={column.cx}
                          y1={edgeBottom}
                          x2={column.cx}
                          y2={Y.engineBus}
                        />
                        <line
                          className="rn-line rn-line--engine"
                          x1={Math.min(slotCx(column, 0), column.cx)}
                          y1={Y.engineBus}
                          x2={Math.max(
                            slotCx(column, engineCount - 1),
                            column.cx
                          )}
                          y2={Y.engineBus}
                        />
                        {column.engines.map((engine, index) => (
                          <line
                            key={engine.id}
                            className="rn-line rn-line--engine"
                            x1={slotCx(column, index)}
                            y1={Y.engineBus}
                            x2={slotCx(column, index)}
                            y2={Y.engine - ENGINE_R - 6}
                          />
                        ))}
                      </>
                    ) : null}
                    <polyline
                      className="rn-line rn-line--dashed"
                      points={
                        engineCount > 0
                          ? `${Math.max(
                              slotCx(column, engineCount - 1),
                              column.cx
                            )},${Y.engineBus} ${slotCx(column, engineCount)},${
                              Y.engineBus
                            } ${slotCx(column, engineCount)},${Y.engine - ADD_R}`
                          : `${column.cx},${edgeBottom} ${column.cx},${
                              Y.engineBus
                            } ${slotCx(column, 0)},${Y.engineBus} ${slotCx(
                              column,
                              0
                            )},${Y.engine - ADD_R}`
                      }
                    />
                  </>
                ) : (
                  <line
                    className="rn-line rn-line--dashed"
                    x1={column.cx}
                    y1={gateBottom}
                    x2={column.cx}
                    y2={Y.edge - ADD_R}
                  />
                )}
              </g>
            )
          })}
        </g>

        <g
          className={`rn-node rn-node--station${
            isSelected('station', data.station.id) ? ' is-selected' : ''
          }`}
          role="button"
          tabIndex={0}
          aria-label={t('역 {name}', { name: data.station.name })}
          onClick={() => onSelect({ type: 'station', id: data.station.id })}
          onKeyDown={onEnter(() =>
            onSelect({ type: 'station', id: data.station.id })
          )}
        >
          <rect
            x={stationCx - STATION_W / 2}
            y={Y.station - STATION_H / 2}
            width={STATION_W}
            height={STATION_H}
            rx={STATION_H / 2}
          />
          <text x={stationCx} y={Y.station + 1} className="rn-node-name">
            {clip(data.station.name, 14)}
          </text>
        </g>

        {gateColumns.map(column => {
          const configCount = data.configurations.filter(
            item => item.gateId === column.gate.id
          ).length
          const select = () => onSelect({ type: 'gate', id: column.gate.id })
          return (
            <g key={column.gate.id}>
              <g
                className={`rn-node rn-node--gate${
                  isSelected('gate', column.gate.id) ? ' is-selected' : ''
                }`}
                role="button"
                tabIndex={0}
                aria-label={t('게이트 {name}', { name: column.gate.name })}
                onClick={select}
                onKeyDown={onEnter(select)}
              >
                <title>{column.gate.name}</title>
                <rect
                  x={column.cx - GATE_W / 2}
                  y={Y.gate - GATE_H / 2}
                  width={GATE_W}
                  height={GATE_H}
                  rx={6}
                />
                <text x={column.cx} y={Y.gate - 14} className="rn-node-name">
                  {clip(column.gate.name, 10)}
                </text>
                <rect
                  className="rn-gate-config"
                  x={column.cx - 67}
                  y={Y.gate + 5}
                  width={134}
                  height={22}
                  rx={11}
                />
                <text
                  x={column.cx}
                  y={Y.gate + 17}
                  className="rn-gate-config-text"
                >
                  {t('gate configuration {count}개', { count: configCount })}
                </text>
              </g>

              {column.device ? (
                <EdgeShape
                  device={column.device}
                  cx={column.cx}
                  cy={Y.edge}
                  selected={isSelected('edge', column.device.id)}
                  onClick={() =>
                    onSelect({ type: 'edge', id: column.device!.id })
                  }
                />
              ) : (
                <AddShape
                  cx={column.cx}
                  cy={Y.edge}
                  label={t('엣지 장치 추가')}
                  onClick={() =>
                    onAdd({ type: 'edge', gateId: column.gate.id })
                  }
                />
              )}

              {column.engines.map((engine, index) => {
                const cx = slotCx(column, index)
                const running = engine.status === 'running'
                const selectEngine = () =>
                  onSelect({ type: 'engine', id: engine.id })
                return (
                  <g
                    key={engine.id}
                    className={`rn-node rn-node--engine${
                      running ? ' is-running' : ''
                    }${isSelected('engine', engine.id) ? ' is-selected' : ''}`}
                    role="button"
                    tabIndex={0}
                    aria-label={t('엔진 {name}', { name: engine.name })}
                    onClick={selectEngine}
                    onKeyDown={onEnter(selectEngine)}
                  >
                    <title>{engine.name}</title>
                    {running ? (
                      <circle
                        className="rn-engine-ring"
                        cx={cx}
                        cy={Y.engine}
                        r={ENGINE_R + 6}
                      />
                    ) : null}
                    <circle
                      className="rn-engine-body"
                      cx={cx}
                      cy={Y.engine}
                      r={ENGINE_R}
                    />
                    <text x={cx} y={Y.engine + 1} className="rn-node-name">
                      {clip(engine.name, 5)}
                    </text>
                    <text
                      x={cx}
                      y={Y.engine + ENGINE_R + 24}
                      className="rn-engine-state"
                    >
                      {running ? t('실행 중') : t('중지|상태')}
                    </text>
                  </g>
                )
              })}

              {column.device ? (
                <AddShape
                  cx={slotCx(column, column.engines.length)}
                  cy={Y.engine}
                  label={t('엔진 추가')}
                  onClick={() =>
                    onAdd({ type: 'engine', edgeDeviceId: column.device!.id })
                  }
                />
              ) : null}
            </g>
          )
        })}

        {unboundColumns.map(column => (
          <EdgeShape
            key={column.device.id}
            device={column.device}
            cx={column.cx}
            cy={Y.edge}
            selected={isSelected('edge', column.device.id)}
            onClick={() => onSelect({ type: 'edge', id: column.device.id })}
          />
        ))}

        <AddShape
          cx={addGateCx}
          cy={Y.gate}
          label={t('게이트 추가')}
          onClick={() => onAdd({ type: 'gate' })}
        />
      </svg>
    </div>
  )
}

export default ResourceMapDiagram
