import { useEffect } from 'react'
import { useAuth } from '@clerk/react'
import App from './App.jsx'
import { setAuthTokenProvider } from './services/api.js'

export function ClerkApp() {
  const { getToken } = useAuth()

  useEffect(() => {
    setAuthTokenProvider(getToken)
    return () => setAuthTokenProvider(undefined)
  }, [getToken])

  return <App />
}
