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
]
