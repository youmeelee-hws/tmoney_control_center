import React, { createContext, useContext } from 'react'
import type { Station } from '@/api/devImageBackendApi'

export type StationContextType = {
  selectedStation: string
  setSelectedStation: (stationId: string) => void
  stations: Station[]
}

export const StationContext = createContext<StationContextType | null>(null)

export const useStationContext = () => {
  const context = useContext(StationContext)
  if (!context) {
    throw new Error(
      'useStationContext must be used within StationContext.Provider'
    )
  }
  return context
}
