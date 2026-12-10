import { useEffect, useState } from 'react'
import {
  getPrivacyAudit,
  getPrivacyStatus,
  type PrivacyAudit,
  type PrivacyStatus,
} from './privacyApi'
import './privacy.css'

const eventLabels: Record<string, string> = {
  page_view: 'Page view',
  product_view: 'Product view',
  add_to_cart: 'Add to cart',
  remove_from_cart: 'Remove from cart',
  checkout_started: 'Checkout started',
  purchase: 'Purchase',
}

function formatBytes(bytes: number) {
  return bytes >= 1024 ? `${bytes / 1024} KB` : `${bytes} bytes`
}

type PrivacyPageState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | {
      status: 'loaded'
      data: { status: PrivacyStatus; audit: PrivacyAudit | null }
    }

export default function PrivacyCenterPage() {
  const [reloadKey, setReloadKey] = useState(0)
  const [pageState, setPageState] = useState<PrivacyPageState>({
    status: 'loading',
  })

  useEffect(() => {
    const controller = new AbortController()

    void Promise.all([
      getPrivacyStatus(controller.signal),
      getPrivacyAudit(controller.signal).catch(() => null),
    ]).then(
      ([status, audit]) => {
        if (!controller.signal.aborted) {
          setPageState({ status: 'loaded', data: { status, audit } })
        }
      },
      () => {
        if (!controller.signal.aborted) {
          setPageState({
            status: 'error',
            message:
              'Could not load privacy settings. Check the API connection and try again.',
          })
        }
      },
    )

    return () => controller.abort()
  }, [reloadKey])

  if (pageState.status === 'loading') {
    return (
      <div className="state-panel" role="status">
        <div className="state-panel-content">
          <span className="loading-indicator" aria-hidden="true" />
          <p>Loading privacy settings</p>
        </div>
      </div>
    )
  }

  if (pageState.status === 'error') {
    return (
      <div className="state-panel is-error" role="alert">
        <div className="state-panel-content">
          <span className="state-icon" aria-hidden="true">
            !
          </span>
          <h2>Privacy settings unavailable</h2>
          <p>{pageState.message}</p>
          <button
            className="state-retry-button"
            type="button"
            onClick={() => {
              setPageState({ status: 'loading' })
              setReloadKey((key) => key + 1)
            }}
          >
            Try again
          </button>
        </div>
      </div>
    )
  }

  const { data } = pageState
  const { collection, retention } = data.status
  const pathRules = [
    ['Query parameters', collection.path.queryParametersAllowed],
    ['URL fragments', collection.path.fragmentsAllowed],
    ['Email addresses in paths', collection.path.emailAddressesAllowed],
    ['Phone numbers in paths', collection.path.phoneNumbersAllowed],
    ['Malformed path encoding', collection.path.malformedEncodingAllowed],
  ] as const
  const referrerRules = [
    ['Hostname only', collection.referrer.hostnameOnly],
    ['Lowercase hostname', collection.referrer.normalizedToLowercase],
    ['Email addresses', collection.referrer.emailAddressesAllowed],
    ['Phone numbers', collection.referrer.phoneNumbersAllowed],
  ] as const

  return (
    <div className="privacy-page">
      <header className="page-heading">
        <div className="page-heading-copy">
          <p className="page-kicker">Workspace</p>
          <h1 className="page-title">Privacy center</h1>
          <p className="page-description">
            Review the collection rules and retention settings applied to your
            analytics.
          </p>
        </div>
      </header>

      <section className="privacy-summary-grid" aria-label="Privacy summary">
        <article className="privacy-summary-card">
          <span className="privacy-card-label">Data retention</span>
          <strong>{retention.days} days</strong>
          <p>Events older than this period are removed automatically.</p>
        </article>
        <article className="privacy-summary-card">
          <span className="privacy-card-label">Payload limit</span>
          <strong>{formatBytes(collection.maxPayloadBytes)}</strong>
          <p>Requests above this size are rejected by the collector.</p>
        </article>
        <article className="privacy-summary-card">
          <span className="privacy-card-label">Allowed event types</span>
          <strong>{collection.allowedEventTypes.length}</strong>
          <p>Only the event types listed below are accepted.</p>
        </article>
      </section>

      <section
        className="content-panel privacy-panel"
        aria-labelledby="events-heading"
      >
        <div className="content-panel-heading">
          <div>
            <h2 id="events-heading">Collected event types</h2>
            <p>Events accepted by this analytics setup</p>
          </div>
        </div>
        <ul className="privacy-event-list">
          {collection.allowedEventTypes.map((type) => (
            <li key={type}>
              <span className="privacy-rule-indicator" aria-hidden="true">
                ✓
              </span>
              {eventLabels[type] ?? type}
            </li>
          ))}
        </ul>
      </section>

      <div className="privacy-rules-grid">
        <section
          className="content-panel privacy-panel"
          aria-labelledby="path-rules-heading"
        >
          <div className="content-panel-heading">
            <div>
              <h2 id="path-rules-heading">Page path rules</h2>
              <p>Paths are checked before they are stored.</p>
            </div>
          </div>
          <ul className="privacy-rule-list">
            {pathRules.map(([label, allowed]) => (
              <li key={label}>
                <span>{label}</span>
                <strong className={allowed ? 'is-allowed' : 'is-blocked'}>
                  {allowed ? 'Allowed' : 'Blocked'}
                </strong>
              </li>
            ))}
          </ul>
        </section>
        <section
          className="content-panel privacy-panel"
          aria-labelledby="referrer-rules-heading"
        >
          <div className="content-panel-heading">
            <div>
              <h2 id="referrer-rules-heading">Referrer rules</h2>
              <p>Only a normalized hostname is retained.</p>
            </div>
          </div>
          <ul className="privacy-rule-list">
            {referrerRules.map(([label, enabled]) => (
              <li key={label}>
                <span>{label}</span>
                <strong className={enabled ? 'is-allowed' : 'is-blocked'}>
                  {enabled ? 'Yes' : 'No'}
                </strong>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section
        className="content-panel privacy-panel"
        aria-labelledby="audit-heading"
      >
        <div className="content-panel-heading">
          <div>
            <h2 id="audit-heading">Collector activity</h2>
            <p>Aggregate request counts held in memory by the backend.</p>
          </div>
        </div>
        {data.audit ? (
          <>
            <div className="privacy-audit-grid">
              <div>
                <span>Accepted events</span>
                <strong>{data.audit.acceptedEvents.toLocaleString()}</strong>
              </div>
              <div>
                <span>Rejected requests</span>
                <strong>{data.audit.rejectedEvents.toLocaleString()}</strong>
              </div>
            </div>
            <p className="privacy-footnote">
              Counts are {data.audit.scope.replaceAll('_', ' ')} and reset when
              the backend restarts. Rejected payloads are not stored. Counter
              storage: {data.audit.storage}.
            </p>
          </>
        ) : (
          <p className="privacy-footnote" role="status">
            Audit counters are not available from the current backend.
          </p>
        )}
      </section>
    </div>
  )
}
