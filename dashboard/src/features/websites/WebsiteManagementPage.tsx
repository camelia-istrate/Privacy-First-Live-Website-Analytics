import { useState, type FormEvent } from 'react'
import { ApiError } from '../../shared/apiClient'
import { useWebsites } from '../../shared/WebsiteContext'
import { createWebsite } from './websitesApi'
import '../privacy/privacy.css'

export default function WebsiteManagementPage() {
  const { websites, loading, error, reload, addWebsite } = useWebsites()
  const [name, setName] = useState('')
  const [domain, setDomain] = useState('')
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setFormError('')
    try {
      const website = await createWebsite({ name, domain })
      addWebsite(website)
      setName('')
      setDomain('')
    } catch (reason) {
      setFormError(reason instanceof ApiError && reason.status === 400
        ? 'Enter a name and a valid hostname, such as shop.example.com.'
        : 'Could not add this website. Check the API connection and try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="privacy-page website-management-page">
      <header className="page-heading"><div className="page-heading-copy">
        <p className="page-kicker">Workspace</p><h1 className="page-title">Website management</h1>
        <p className="page-description">Register websites and choose which one to explore in analytics.</p>
      </div></header>
      <section className="content-panel privacy-panel" aria-labelledby="add-website-heading">
        <div className="content-panel-heading"><div><h2 id="add-website-heading">Add a website</h2><p>Enter a display name and hostname for the site.</p></div></div>
        <form className="website-form" onSubmit={(event) => void submit(event)}>
          <label className="integration-field">Website name<input required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} placeholder="My website" /></label>
          <label className="integration-field">Domain<input required maxLength={253} value={domain} onChange={(event) => setDomain(event.target.value)} placeholder="www.example.com" /></label>
          <button className="integration-copy-button" type="submit" disabled={saving}>{saving ? 'Adding…' : 'Add website'}</button>
        </form>
        {formError && <p className="website-form-error" role="alert">{formError}</p>}
      </section>
      <section className="content-panel privacy-panel" aria-labelledby="registered-websites-heading">
        <div className="content-panel-heading"><div><h2 id="registered-websites-heading">Registered websites</h2><p>{websites.length} {websites.length === 1 ? 'website' : 'websites'} available in this workspace</p></div><button className="website-refresh-button" type="button" onClick={reload}>Refresh</button></div>
        {loading ? <p className="website-list-state">Loading websites…</p> : error ? <div className="website-list-state" role="alert"><p>{error}</p><button className="website-refresh-button" type="button" onClick={reload}>Try again</button></div> : websites.length === 0 ? <p className="website-list-state">No websites are registered yet. Add one above.</p> : (
          <div className="website-table-wrap"><table className="website-table"><thead><tr><th scope="col">Name</th><th scope="col">Domain</th><th scope="col">Website ID</th></tr></thead><tbody>{websites.map((website) => <tr key={website.id}><td>{website.name}</td><td><code>{website.domain}</code></td><td><code>{website.id}</code></td></tr>)}</tbody></table></div>
        )}
      </section>
    </div>
  )
}
