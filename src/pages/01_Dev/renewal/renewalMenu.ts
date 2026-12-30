import type { RenewalRole } from '@/mocks/renewalMockData'

// 「[티머니][관제] 정보 구조 v0.1」의 사이드 메뉴 구성을 옮긴 것

export const RENEWAL_BASE = '/dev/renewal'

export type RenewalMenuItem = {
  label: string
  path: string
  roles: RenewalRole[]
  screenTitle?: string
  children?: RenewalMenuItem[]
}

const ALL: RenewalRole[] = ['admin', 'engineer', 'supervisor', 'operator']
const UP_TO_SUPERVISOR: RenewalRole[] = ['admin', 'engineer', 'supervisor']
const UP_TO_ENGINEER: RenewalRole[] = ['admin', 'engineer']
const ADMIN_ONLY: RenewalRole[] = ['admin']

export const RENEWAL_MENU: RenewalMenuItem[] = [
  { label: '실시간 감시', path: 'live', roles: ALL },
  { label: '이력 조회', path: 'history', roles: UP_TO_SUPERVISOR },
  { label: '통계 분석', path: 'stats', roles: UP_TO_SUPERVISOR },
  {
    label: 'gate configuration',
    path: 'gate-configuration',
    roles: UP_TO_ENGINEER,
  },
  {
    label: '자원',
    path: 'resources',
    roles: ADMIN_ONLY,
    screenTitle: '자원 구성도',
    children: [
      { label: '게이트', path: 'resources/gates', roles: ADMIN_ONLY },
      { label: '엣지 장치', path: 'resources/edge-devices', roles: ADMIN_ONLY },
      { label: '엔진', path: 'resources/engines', roles: ADMIN_ONLY },
      {
        label: '엣지 장치 접속 키',
        path: 'resources/access-keys',
        roles: ADMIN_ONLY,
      },
    ],
  },
  { label: '계정 관리', path: 'accounts', roles: ADMIN_ONLY },
  { label: '유지보수', path: 'maintenance', roles: ADMIN_ONLY },
]

export const ROLE_HOME: Record<RenewalRole, string> = {
  admin: 'resources',
  engineer: 'gate-configuration',
  supervisor: 'live',
  operator: 'live',
}

export function renewalPath(path: string): string {
  return `${RENEWAL_BASE}/${path}`
}

export function findMenuByPathname(pathname: string): RenewalMenuItem | null {
  const relative = pathname.replace(RENEWAL_BASE, '').replace(/^\/+|\/+$/g, '')
  for (const item of RENEWAL_MENU) {
    if (item.path === relative) return item
    const child = item.children?.find(entry => entry.path === relative)
    if (child) return child
  }
  return null
}
