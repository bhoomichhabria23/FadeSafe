import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ClerkProvider } from '@clerk/react'
import './index.css'
import { ClerkApp } from './ClerkApp.jsx'
import { ClerkSetupRequired } from './ClerkSetupRequired.jsx'

const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {publishableKey ? (
      <ClerkProvider publishableKey={publishableKey}>
        <ClerkApp />
      </ClerkProvider>
    ) : (
      <ClerkSetupRequired />
    )}
  </StrictMode>,
)
