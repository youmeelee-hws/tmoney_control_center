// 서버 없이 화면을 띄우기 위한 가짜 영상
// 브라우저가 canvas에 그림을 그리고, 그 그림을 영상(MediaStream)으로 내보낸다
import { mockLabelOfStream } from '@/mocks/mockData'

export type MockStreamHandle = {
  stream: MediaStream
  stop: () => void
}

// 실제 영상처럼 카메라 4대의 화면(각 4:3)을 2×2로 붙인다.
// 칸마다 게이트 몸체가 양옆에 세로로 서 있고 그 사이 통로를 사람이 지나간다.
// 네 칸은 영상 한가운데를 향해 서로 뒤집힌 모습이라, 같은 사람이 위 칸에서는
// 바로 서고 아래 칸에서는 거꾸로 보인다.
// 어느 카메라가 어느 칸에 놓이는지는 확인하지 못해 임의로 정했다.
const WIDTH = 800
const HEIGHT = 600
const TILE_WIDTH = WIDTH / 2
const TILE_HEIGHT = HEIGHT / 2
const FRAMES_PER_SECOND = 15
const CAMERAS = [
  { name: 'cam1', column: 0, row: 0 },
  { name: 'cam2', column: 1, row: 0 },
  { name: 'cam3', column: 0, row: 1 },
  { name: 'cam4', column: 1, row: 1 },
]
// 왼쪽 위 칸을 기준으로 한 배치. 칸의 아래쪽 끝이 게이트 한가운데보다 조금 더 간 곳이다.
const VIEW = {
  centerX: 188,
  halfWidth: 150,
  topScale: 1,
  bottomScale: 0.94,
  from: -1.3,
  to: 0.38,
}
const CABINET = { near: -0.95, far: 0.95, height: 14 }
const OUTER_CABINET = { left: -1.34, right: -0.96 }
const INNER_CABINET = { left: 0.96, right: 1.52 }
const WALK = { from: -1.75, to: 1.75 }
const PERSON_SIZE = 1.7
const SHIRT_COLORS = ['#e2e8f0', '#fca5a5', '#93c5fd', '#fde68a', '#86efac']

function hashOf(text: string): number {
  let hash = 2166136261
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function randomOf(seed: number): () => number {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let value = Math.imul(state ^ (state >>> 15), 1 | state)
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

type Walker = {
  offset: number
  speed: number
  lane: number
  color: string
  direction: 1 | -1
}

type Point = { x: number; y: number; scale: number }

type Camera = (typeof CAMERAS)[number]

function place(across: number, along: number): Point {
  const ratio = (along - VIEW.from) / (VIEW.to - VIEW.from)
  const scale = VIEW.topScale + (VIEW.bottomScale - VIEW.topScale) * ratio
  return {
    x: VIEW.centerX + across * VIEW.halfWidth * scale,
    y: ratio * TILE_HEIGHT,
    scale,
  }
}

function fillQuad(
  context: CanvasRenderingContext2D,
  points: Point[],
  lift: number
) {
  context.beginPath()
  points.forEach((point, index) => {
    const y = point.y - lift * point.scale
    if (index === 0) context.moveTo(point.x, y)
    else context.lineTo(point.x, y)
  })
  context.closePath()
  context.fill()
}

export function createMockStream(
  streamId: string,
  label: string = mockLabelOfStream(streamId)
): MockStreamHandle {
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const context = canvas.getContext('2d')
  const seed = hashOf(streamId)
  const random = randomOf(seed)
  const hue = seed % 360

  const walkers: Walker[] = Array.from(
    { length: 2 + (seed % 3) },
    (_, index) => ({
      offset: random(),
      speed: 0.045 + random() * 0.06,
      lane: -0.5 + random() * 1,
      color: SHIRT_COLORS[(seed + index) % SHIRT_COLORS.length],
      direction: random() < 0.5 ? 1 : -1,
    })
  )

  const startedAt = performance.now()
  let frameCount = 0

  const drawTile = (
    target: CanvasRenderingContext2D,
    camera: Camera,
    elapsed: number
  ) => {
    const left = camera.column * TILE_WIDTH
    const top = camera.row * TILE_HEIGHT
    const mirrorX = camera.column === 1
    const mirrorY = camera.row === 1

    target.save()
    target.translate(
      left + (mirrorX ? TILE_WIDTH : 0),
      top + (mirrorY ? TILE_HEIGHT : 0)
    )
    target.scale(mirrorX ? -1 : 1, mirrorY ? -1 : 1)
    target.beginPath()
    target.rect(0, 0, TILE_WIDTH, TILE_HEIGHT)
    target.clip()

    const floor = target.createLinearGradient(0, 0, 0, TILE_HEIGHT)
    floor.addColorStop(0, `hsl(${hue}, 14%, 15%)`)
    floor.addColorStop(1, `hsl(${hue}, 14%, 22%)`)
    target.fillStyle = floor
    target.fillRect(0, 0, TILE_WIDTH, TILE_HEIGHT)

    target.fillStyle = `hsl(${hue}, 10%, 31%)`
    fillQuad(
      target,
      [
        place(OUTER_CABINET.right, VIEW.from),
        place(INNER_CABINET.left, VIEW.from),
        place(INNER_CABINET.left, VIEW.to),
        place(OUTER_CABINET.right, VIEW.to),
      ],
      0
    )

    for (const cabinet of [OUTER_CABINET, INNER_CABINET]) {
      const corners = [
        place(cabinet.left, CABINET.near),
        place(cabinet.right, CABINET.near),
        place(cabinet.right, VIEW.to),
        place(cabinet.left, VIEW.to),
      ]
      target.fillStyle = `hsl(${hue}, 32%, 26%)`
      for (let lift = 0; lift < CABINET.height; lift += 2) {
        fillQuad(target, corners, lift)
      }
      target.fillStyle = `hsl(${hue}, 36%, 48%)`
      fillQuad(target, corners, CABINET.height)
    }

    const people = walkers
      .map(walker => {
        const progress = (walker.offset + elapsed * walker.speed) % 1
        const span = WALK.to - WALK.from
        const along =
          walker.direction === 1
            ? WALK.from + progress * span
            : WALK.to - progress * span
        return {
          walker,
          foot: place(walker.lane, mirrorY ? -along : along),
        }
      })
      .sort((a, b) => a.foot.y - b.foot.y)

    for (const { walker, foot } of people) {
      const size = foot.scale * PERSON_SIZE
      target.fillStyle = 'rgba(0, 0, 0, 0.35)'
      target.beginPath()
      target.ellipse(foot.x, foot.y, 13 * size, 6 * size, 0, 0, Math.PI * 2)
      target.fill()
      target.fillStyle = walker.color
      target.beginPath()
      target.ellipse(
        foot.x,
        foot.y - 19 * size,
        11 * size,
        17 * size,
        0,
        0,
        Math.PI * 2
      )
      target.fill()
      target.fillStyle = '#27272a'
      target.beginPath()
      target.arc(foot.x, foot.y - 40 * size, 7.5 * size, 0, Math.PI * 2)
      target.fill()
    }

    target.restore()

    const labelLeft = mirrorX ? left + TILE_WIDTH - 54 : left + 8
    const labelTop = top + TILE_HEIGHT / 2 - 10
    target.fillStyle = 'rgba(0, 0, 0, 0.55)'
    target.fillRect(labelLeft, labelTop, 46, 20)
    target.fillStyle = '#ffffff'
    target.font = '12px monospace'
    target.textAlign = 'left'
    target.textBaseline = 'middle'
    target.fillText(camera.name, labelLeft + 7, labelTop + 10)
  }

  const draw = () => {
    if (!context) return
    const elapsed = (performance.now() - startedAt) / 1000
    frameCount += 1

    for (const camera of CAMERAS) {
      drawTile(context, camera, elapsed)
    }

    context.fillStyle = '#000000'
    context.fillRect(TILE_WIDTH - 1, 0, 2, HEIGHT)
    context.fillRect(0, TILE_HEIGHT - 1, WIDTH, 2)

    const caption = `${label}  ${new Date().toLocaleTimeString('ko-KR')}`
    context.font = 'bold 15px sans-serif'
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    const captionWidth = context.measureText(caption).width + 26
    context.fillStyle = 'rgba(0, 0, 0, 0.72)'
    context.fillRect(
      WIDTH / 2 - captionWidth / 2,
      HEIGHT - 34,
      captionWidth,
      26
    )
    context.fillStyle = '#ffffff'
    context.fillText(caption, WIDTH / 2, HEIGHT - 20)

    context.font = '11px sans-serif'
    context.fillStyle = 'rgba(255, 255, 255, 0.5)'
    context.fillText(`MOCK · ${streamId} · ${frameCount}`, WIDTH / 2, 12)
  }

  draw()
  const timer = window.setInterval(draw, 1000 / FRAMES_PER_SECOND)
  const stream = canvas.captureStream(FRAMES_PER_SECOND)

  return {
    stream,
    stop: () => {
      window.clearInterval(timer)
      stream.getTracks().forEach(track => track.stop())
    },
  }
}
