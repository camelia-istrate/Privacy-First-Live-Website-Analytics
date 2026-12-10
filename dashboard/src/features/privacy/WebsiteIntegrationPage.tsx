import { useState } from 'react'
import { API_BASE_URL } from '../../shared/apiClient'
import './privacy.css'

export default function WebsiteIntegrationPage() {
  const [websiteId, setWebsiteId] = useState('demo-store')
  const [copyMessage, setCopyMessage] = useState('')
  const trackerUrl = `${API_BASE_URL}/tracker.js`
  const eventsUrl = `${API_BASE_URL}/api/events`
  const isWebsiteIdValid = /^[a-zA-Z0-9-]{1,64}$/.test(websiteId)
  const snippetWebsiteId = isWebsiteIdValid ? websiteId : 'your-website-id'
  const snippet = `<script\n  defer\n  src="${trackerUrl}"\n  data-website-id="${snippetWebsiteId}"\n  data-api-url="${eventsUrl}"\n></script>`

  async function copySnippet() {
    if (!isWebsiteIdValid) {
      setCopyMessage(
        'Enter a website ID using up to 64 letters, numbers, or hyphens.',
      )
      return
    }

    try {
      await navigator.clipboard.writeText(snippet)
      setCopyMessage('Integration script copied.')
    } catch {
      setCopyMessage(
        'Could not copy automatically. Select and copy the script above.',
      )
    }
  }

  return (
    <div className="privacy-page">
      <header className="page-heading">
        <div className="page-heading-copy">
          <p className="page-kicker">Workspace</p>
          <h1 className="page-title">Website integration</h1>
          <p className="page-description">
            Connect a website by adding the tracking SDK to its HTML.
          </p>
        </div>
      </header>

      <section
        className="content-panel privacy-panel"
        aria-labelledby="integration-code-heading"
      >
        <div className="content-panel-heading">
          <div>
            <h2 id="integration-code-heading">Tracking script</h2>
            <p>
              Copy this snippet into the page template, before the closing body
              tag.
            </p>
          </div>
        </div>
        <label className="integration-field" htmlFor="website-id">
          Website ID
          <input
            id="website-id"
            value={websiteId}
            onChange={(event) => {
              setWebsiteId(event.target.value)
              setCopyMessage('')
            }}
            placeholder="your-website-id"
            aria-invalid={!isWebsiteIdValid}
            aria-describedby="website-id-help"
          />
        </label>
        <p className="integration-field-help" id="website-id-help">
          Use 1–64 letters, numbers, or hyphens, matching the registered website
          ID.
        </p>
        <pre className="integration-code">
          <code>{snippet}</code>
        </pre>
        <div className="integration-actions">
          <button
            className="integration-copy-button"
            type="button"
            onClick={() => void copySnippet()}
          >
            Copy script
          </button>
          {copyMessage && (
            <span role="status" aria-live="polite">
              {copyMessage}
            </span>
          )}
        </div>
      </section>

      <section
        className="content-panel privacy-panel"
        aria-labelledby="integration-steps-heading"
      >
        <div className="content-panel-heading">
          <div>
            <h2 id="integration-steps-heading">Setup instructions</h2>
            <p>
              Use the same website ID that is registered in the analytics
              backend.
            </p>
          </div>
        </div>
        <ol className="integration-steps">
          <li>
            <strong>Set the website ID.</strong> The default{' '}
            <code>demo-store</code> is for the included demo site; enter your
            registered website ID above for another site.
          </li>
          <li>
            <strong>Set the API URL.</strong> The script uses the dashboard's
            configured backend URL ({API_BASE_URL}). Update{' '}
            <code>VITE_API_BASE_URL</code> for your environment.
          </li>
          <li>
            <strong>Allow your website origin.</strong> Make the backend
            reachable from the website and configure its CORS policy to allow
            that origin.
          </li>
          <li>
            <strong>Add the snippet to your site.</strong> Place it in the
            shared HTML template so it loads on each page. The SDK sends page
            views and observes client-side route changes.
          </li>
          <li>
            <strong>Confirm events arrive.</strong> Open your site, then return
            to the Privacy Center and check the accepted event counter.
          </li>
        </ol>
        <p className="integration-custom-event">
          To track a supported interaction, call{' '}
          <code>window.analytics.track('add_to_cart')</code> in your website
          code. See the Privacy Center for the complete allowed event list.
        </p>
      </section>

      <aside className="integration-privacy-note">
        <strong>Privacy by design</strong>
        <span>
          The SDK sends the page path without query parameters or fragments and
          sends only the referrer hostname. The collector enforces the active
          validation and payload size rules shown in the Privacy Center.
        </span>
      </aside>
    </div>
  )
}
