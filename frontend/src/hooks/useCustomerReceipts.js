import { useEffect, useState } from 'react'
import { useAuth } from '@clerk/react'
import { getCustomerReceipts } from '../services/api.js'

export function useCustomerReceipts() {
  const { getToken, isLoaded, isSignedIn } = useAuth()
  const [receipts, setReceipts] = useState(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    if (!isLoaded || !isSignedIn) {
      return undefined
    }

    let isCurrent = true
    const abortController = new AbortController()
    let timeoutId

    const loadReceipts = async () => {
      const timeout = new Promise((_, reject) => {
        timeoutId = setTimeout(() => {
          abortController.abort()
          reject(new Error('Receipt request timed out. Please retry.'))
        }, 15000)
      })

      try {
        const request = (async () => {
          const token = await getToken()
          if (!token) {
            throw new Error('Your sign-in session is unavailable. Please sign in again.')
          }
          return getCustomerReceipts(token, abortController.signal)
        })()
        const savedReceipts = await Promise.race([request, timeout])
        if (!Array.isArray(savedReceipts)) {
          throw new Error('The receipt response was invalid.')
        }
        if (isCurrent) {
          setReceipts(savedReceipts)
        }
      } catch (requestError) {
        if (isCurrent) {
          setError(
            abortController.signal.aborted
              ? 'Receipt request timed out. Please retry.'
              : requestError.message,
          )
        }
      } finally {
        clearTimeout(timeoutId)
        if (isCurrent) {
          setIsLoading(false)
        }
      }
    }

    loadReceipts()

    return () => {
      isCurrent = false
      clearTimeout(timeoutId)
      abortController.abort()
    }
  }, [getToken, isLoaded, isSignedIn, refreshKey])

  const retry = () => {
    setReceipts(null)
    setError('')
    setIsLoading(true)
    setRefreshKey((current) => current + 1)
  }

  return { receipts, error, isLoading, retry }
}
