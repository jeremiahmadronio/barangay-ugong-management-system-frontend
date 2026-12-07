/** Hook for accessing authentication state, current user, and login/logout actions from AuthContext. */
import { useContext } from 'react'
import { AuthContext } from '@/context/AuthContext'

export const useAuth = () => {
  return useContext(AuthContext)
}
