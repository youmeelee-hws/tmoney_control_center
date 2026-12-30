import { RouteConfig } from '@/types/route'
import DevLayout from '@/layouts/DevLayout'
import NewLayout from '@/layouts/NewLayout'
import NewLayout2 from '@/layouts/NewLayout2'
import DevTestPage from '@/pages/01_Dev/DevTestPage'
import SamplePage from '@/pages/01_Dev/SamplePage'
import SamplePage2 from '@/pages/01_Dev/SamplePage2'
import SamplePage3 from '@/pages/01_Dev/SamplePage3'
import TestApi from '@/pages/01_Dev/TestApi'
import TestStreaming from '@/pages/01_Dev/TestStreaming'
import StatsSamplePage1 from '@/pages/01_Dev/StatsSamplePage1'
import StatsSamplePage2 from '@/pages/01_Dev/StatsSamplePage2'
import StatsSamplePage3 from '@/pages/01_Dev/StatsSamplePage3'
import RenewalLayout from '@/layouts/RenewalLayout'
import RenewalHome from '@/pages/01_Dev/renewal/RenewalHome'
import RenewalPlaceholderPage from '@/pages/01_Dev/renewal/RenewalPlaceholderPage'
import ResourceMapPage from '@/pages/01_Dev/renewal/ResourceMapPage'
import GateConfigurationPage from '@/pages/01_Dev/renewal/GateConfigurationPage'
import AccountsPage from '@/pages/01_Dev/renewal/AccountsPage'
import RenewalLivePage from '@/pages/01_Dev/renewal/RenewalLivePage'
import RenewalSetupPage from '@/pages/01_Dev/renewal/RenewalSetupPage'

export const devRoutes: RouteConfig[] = [
  {
    path: '/dev',
    element: <DevLayout />,
    children: [
      { path: '', element: <DevTestPage /> },
      { path: 'api-test', element: <TestApi /> },
      { path: 'streaming-test', element: <TestStreaming /> },
      { path: 'stats-sample1', element: <StatsSamplePage1 /> },
      { path: 'stats-sample2', element: <StatsSamplePage2 /> },
      { path: 'stats-sample3', element: <StatsSamplePage3 /> },
    ],
  },
  {
    path: '/dev',
    element: <NewLayout />,
    children: [
      { path: 'sample1', element: <SamplePage /> },
      { path: 'sample2', element: <SamplePage2 /> },
    ],
  },
  {
    path: '/dev',
    element: <NewLayout2 />,
    children: [
      { path: 'sample3', element: <SamplePage3 /> },
    ],
  },
  { path: '/dev/renewal-setup', element: <RenewalSetupPage /> },
  {
    path: '/dev/renewal',
    element: <RenewalLayout />,
    children: [
      { path: '', element: <RenewalHome /> },
      { path: 'live', element: <RenewalLivePage /> },
      { path: 'history', element: <RenewalPlaceholderPage title="이력 조회" /> },
      { path: 'stats', element: <RenewalPlaceholderPage title="통계 분석" /> },
      { path: 'gate-configuration', element: <GateConfigurationPage /> },
      { path: 'resources', element: <ResourceMapPage /> },
      {
        path: 'resources/gates',
        element: <RenewalPlaceholderPage parent="자원" title="게이트" />,
      },
      {
        path: 'resources/edge-devices',
        element: <RenewalPlaceholderPage parent="자원" title="엣지 장치" />,
      },
      {
        path: 'resources/engines',
        element: <RenewalPlaceholderPage parent="자원" title="엔진" />,
      },
      {
        path: 'resources/access-keys',
        element: (
          <RenewalPlaceholderPage parent="자원" title="엣지 장치 접속 키" />
        ),
      },
      { path: 'accounts', element: <AccountsPage /> },
      { path: 'maintenance', element: <RenewalPlaceholderPage title="유지보수" /> },
    ],
  },
]
