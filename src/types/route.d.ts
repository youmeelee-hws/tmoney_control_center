export interface RouteConfig {
  path: string
  element: React.ReactNode
  children?: RouteConfig[]
  id?: string
}
