import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { getWebsites, type Website } from '../features/websites/websitesApi'

const STORAGE_KEY = 'privacy-first-selected-website'
const DEFAULT_WEBSITE_ID = 'demo-store'

type WebsiteContextValue = {
  websites: Website[]
  selectedWebsite: Website | undefined
  selectedWebsiteId: string
  selectWebsite: (id: string) => void
  addWebsite: (website: Website) => void
  loading: boolean
  error: string | null
  reload: () => void
}

const WebsiteContext = createContext<WebsiteContextValue | null>(null)
const fallbackContext: WebsiteContextValue = {
  websites: [],
  selectedWebsite: undefined,
  selectedWebsiteId: DEFAULT_WEBSITE_ID,
  selectWebsite: () => undefined,
  addWebsite: () => undefined,
  loading: false,
  error: null,
  reload: () => undefined,
}

export function WebsiteProvider({ children }: { children: ReactNode }) {
  const [websites, setWebsites] = useState<Website[]>([])
  const [selectedWebsiteId, setSelectedWebsiteId] = useState(
    () => window.localStorage.getItem(STORAGE_KEY) || DEFAULT_WEBSITE_ID,
  )
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    getWebsites(controller.signal)
      .then((items) => {
        setWebsites(items)
        setError(null)
        const stored = window.localStorage.getItem(STORAGE_KEY)
        const candidate = stored || DEFAULT_WEBSITE_ID
        if (items.some((website) => website.id === candidate)) {
          setSelectedWebsiteId(candidate)
        } else if (items.length > 0) {
          setSelectedWebsiteId(items[0].id)
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setError('Could not load registered websites.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [reloadCount])

  function selectWebsite(id: string) {
    setSelectedWebsiteId(id)
    window.localStorage.setItem(STORAGE_KEY, id)
  }

  function addWebsite(website: Website) {
    setWebsites((current) => [website, ...current.filter(({ id }) => id !== website.id)])
    selectWebsite(website.id)
  }

  const value = {
    websites,
    selectedWebsite: websites.find(({ id }) => id === selectedWebsiteId),
    selectedWebsiteId,
    selectWebsite,
    addWebsite,
    loading,
    error,
    reload: () => setReloadCount((count) => count + 1),
  }

  return <WebsiteContext.Provider value={value}>{children}</WebsiteContext.Provider>
}

export function useWebsites() {
  const context = useContext(WebsiteContext)
  return context ?? fallbackContext
}
