;(function () {
  'use strict'

  const SESSION_TIMEOUT_MS = 30 * 60 * 1000
  const SESSION_STORAGE_KEY = 'privacyAnalytics.session'
  const ALLOWED_EVENT_TYPES = new Set([
    'page_view',
    'product_view',
    'add_to_cart',
    'remove_from_cart',
    'checkout_started',
    'purchase',
  ])

  let memorySession = null
  let configuration
  let lastTrackedPagePath = null

  function generateUuid() {
    if (!window.crypto || typeof window.crypto.randomUUID !== 'function') {
      throw new Error('Web Crypto API with crypto.randomUUID() is required')
    }

    return window.crypto.randomUUID()
  }

  function getConfiguration() {
    const script =
      document.currentScript ||
      document.querySelector('script[data-website-id][data-api-url]')

    const websiteId = script?.dataset.websiteId
    const apiUrl = script?.dataset.apiUrl

    if (!websiteId || !apiUrl) {
      throw new Error(
        'Tracker requires data-website-id and data-api-url attributes',
      )
    }

    return { websiteId, apiUrl }
  }

  function readStoredSession() {
    try {
      const rawValue = window.sessionStorage.getItem(SESSION_STORAGE_KEY)
      return rawValue ? JSON.parse(rawValue) : null
    } catch {
      return memorySession
    }
  }

  function writeStoredSession(session) {
    memorySession = session

    try {
      window.sessionStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify(session),
      )
    } catch {
      // Keep tracking available for this page if browser storage is blocked.
    }
  }

  function getSessionId(now) {
    const previousSession = readStoredSession()
    const isExpired =
      !previousSession ||
      typeof previousSession.id !== 'string' ||
      typeof previousSession.lastActivityAt !== 'number' ||
      now - previousSession.lastActivityAt >= SESSION_TIMEOUT_MS

    const session = isExpired
      ? { id: generateUuid(), lastActivityAt: now }
      : { ...previousSession, lastActivityAt: now }

    writeStoredSession(session)
    return session.id
  }

  function getReferrerDomain() {
    if (!document.referrer) {
      return null
    }

    try {
      const referrer = new URL(document.referrer)

      if (referrer.hostname === window.location.hostname) {
        return null
      }

      return referrer.hostname
    } catch {
      return null
    }
  }

  function normalizePath(pathname) {
    const path = pathname || '/'

    if (path === '/') {
      return '/'
    }

    return path.replace(/\/+$/, '') || '/'
  }

  function getPath() {
    // The collector rejects query strings and fragments.
    return normalizePath(window.location.pathname)
  }

  function track(eventType) {
    try {
      if (!ALLOWED_EVENT_TYPES.has(eventType)) {
        return
      }

      const now = Date.now()
      const payload = {
        eventId: generateUuid(),
        websiteId: configuration.websiteId,
        sessionId: getSessionId(now),
        eventType,
        path: getPath(),
        referrerDomain: getReferrerDomain(),
        timestamp: new Date(now).toISOString(),
      }

      window
        .fetch(configuration.apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          keepalive: true,
        })
        .catch(() => {
          // A tracking failure must not interrupt the host website.
        })
    } catch {
      // Tracking errors must not interrupt the host website.
    }
  }

  function trackPageView() {
    const path = getPath()

    // Avoid duplicate events for the same normalized route.
    if (path === lastTrackedPagePath) {
      return
    }

    lastTrackedPagePath = path
    track('page_view')
  }

  function watchHistoryMethod(methodName) {
    const originalMethod = window.history[methodName]

    window.history[methodName] = function (...args) {
      const result = originalMethod.apply(this, args)
      trackPageView()
      return result
    }
  }

  function startPageViewTracking() {
    // Track the initial page load.
    trackPageView()

    // pushState and replaceState do not trigger popstate.
    watchHistoryMethod('pushState')
    watchHistoryMethod('replaceState')

    // Track browser back and forward navigation.
    window.addEventListener('popstate', trackPageView)
  }

  try {
    configuration = getConfiguration()
    window.analytics = { track }
    startPageViewTracking()
  } catch {
    // Leave the host website running if the tracker is misconfigured.
  }
})()
