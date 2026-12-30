import React from 'react'
import { Navigate } from 'react-router-dom'
import { useRenewal } from '@/contexts/RenewalContext'
import { renewalPath, ROLE_HOME } from './renewalMenu'

const RenewalHome: React.FC = () => {
  const { role } = useRenewal()
  return <Navigate to={renewalPath(ROLE_HOME[role])} replace />
}

export default RenewalHome
