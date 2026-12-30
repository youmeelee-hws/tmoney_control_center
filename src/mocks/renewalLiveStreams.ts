// 관제 리뉴얼 실시간 감시 화면용 가짜 영상 보관함
// 같은 영상을 여러 칸(큰 화면과 썸네일 등)에서 볼 때 canvas 하나를 같이 쓴다
import { createMockStream } from '@/mocks/mockStream'
import type { MockStreamHandle } from '@/mocks/mockStream'

type Entry = {
  handle: MockStreamHandle
  users: number
}

const entries = new Map<string, Entry>()

export function acquireRenewalStream(key: string, label: string): MediaStream {
  const existing = entries.get(key)
  if (existing) {
    existing.users += 1
    return existing.handle.stream
  }
  const handle = createMockStream(key, label)
  entries.set(key, { handle, users: 1 })
  return handle.stream
}

export function releaseRenewalStream(key: string) {
  const existing = entries.get(key)
  if (!existing) return
  existing.users -= 1
  if (existing.users <= 0) {
    existing.handle.stop()
    entries.delete(key)
  }
}
