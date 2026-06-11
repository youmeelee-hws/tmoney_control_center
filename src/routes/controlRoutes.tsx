import { Navigate } from 'react-router-dom'
import { RouteConfig } from '@/types/route'
import ControlCenterLayout from '@/layouts/ControlCenterLayout'
import LiveMonitoringPage from '@/pages/control/LiveMonitoringPage'
import PlaybackPage from '@/pages/01_Dev/PlaybackPage'

export const controlRoutes: RouteConfig[] = [
  {
    path: '/control',
    element: <ControlCenterLayout />,
    children: [
      {
        path: '',
        element: <Navigate to="live" replace />,
      },
      {
        path: 'live',
        element: <LiveMonitoringPage />,
      },
      {
        path: 'playback',
        element: <PlaybackPage />,
      },
    ],
  },
]
