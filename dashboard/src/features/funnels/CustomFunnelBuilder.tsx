import { useEffect, useState, type FormEvent } from 'react'
import {
  createCustomFunnel,
  deleteCustomFunnel,
  getCustomFunnels,
  updateCustomFunnel,
  type CustomFunnel,
  type FunnelEventType,
} from './funnelApi'
import { useWebsites } from '../../shared/WebsiteContext'
import { ErrorState, LoadingState } from '../../shared/components'
import type { TrafficPeriod } from '../traffic/useTrafficOverview'
import CustomFunnelResultsPanel from './CustomFunnelResultsPanel'
import './funnel.css'

const eventOptions: { value: FunnelEventType; label: string }[] = [
  { value: 'page_view', label: 'Page view' },
  { value: 'product_view', label: 'Product view' },
  { value: 'add_to_cart', label: 'Add to cart' },
  { value: 'remove_from_cart', label: 'Remove from cart' },
  { value: 'checkout_started', label: 'Checkout started' },
  { value: 'purchase', label: 'Purchase' },
]

const initialSteps: FunnelEventType[] = ['page_view', 'product_view']

export default function CustomFunnelBuilder({
  period,
}: {
  period: TrafficPeriod
}) {
  const { selectedWebsiteId } = useWebsites()
  const [funnels, setFunnels] = useState<CustomFunnel[]>([])
  const [selectedFunnelId, setSelectedFunnelId] = useState<string | null>(null)
  const [editingFunnelId, setEditingFunnelId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [steps, setSteps] = useState<FunnelEventType[]>(initialSteps)
  const [loadedRequest, setLoadedRequest] = useState<{
    websiteId: string
    retryCount: number
  } | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [retryCount, setRetryCount] = useState(0)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    getCustomFunnels(selectedWebsiteId, controller.signal)
      .then((items) => {
        if (controller.signal.aborted) return
        setFunnels(items)
        setLoadedRequest({ websiteId: selectedWebsiteId, retryCount })
        setLoadError(false)
        setSelectedFunnelId(items[0]?.id ?? null)
        setEditingFunnelId(null)
        setName('')
        setSteps(initialSteps)
        setActionError(null)
        setNotice(null)
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setLoadedRequest({ websiteId: selectedWebsiteId, retryCount })
          setLoadError(true)
        }
      })

    return () => controller.abort()
  }, [selectedWebsiteId, retryCount])

  function startNewFunnel() {
    setEditingFunnelId(null)
    setName('')
    setSteps(initialSteps)
    setActionError(null)
    setNotice(null)
  }

  function startEditing(funnel: CustomFunnel) {
    setEditingFunnelId(funnel.id)
    setSelectedFunnelId(funnel.id)
    setName(funnel.name)
    setSteps(funnel.steps.map(({ eventType }) => eventType))
    setActionError(null)
    setNotice(null)
  }

  function updateStep(position: number, eventType: FunnelEventType) {
    setSteps((current) =>
      current.map((step, index) => (index === position ? eventType : step)),
    )
  }

  function moveStep(position: number, direction: -1 | 1) {
    const target = position + direction
    setSteps((current) => {
      if (target < 0 || target >= current.length) return current
      const reordered = [...current]
      const currentStep = reordered[position]
      reordered[position] = reordered[target]
      reordered[target] = currentStep
      return reordered
    })
  }

  function removeStep(position: number) {
    setSteps((current) =>
      current.length <= 2
        ? current
        : current.filter((_, index) => index !== position),
    )
  }

  async function saveFunnel(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (name.trim().length === 0 || steps.length < 2 || steps.length > 10)
      return

    setSaving(true)
    setActionError(null)
    setNotice(null)
    const input = {
      websiteId: selectedWebsiteId,
      name: name.trim(),
      steps: steps.map((eventType) => ({ eventType })),
    }

    try {
      const saved = editingFunnelId
        ? await updateCustomFunnel(editingFunnelId, input)
        : await createCustomFunnel(input)

      setFunnels((current) =>
        editingFunnelId
          ? current.map((funnel) => (funnel.id === saved.id ? saved : funnel))
          : [saved, ...current],
      )
      setSelectedFunnelId(saved.id)
      setEditingFunnelId(saved.id)
      setName(saved.name)
      setSteps(saved.steps.map(({ eventType }) => eventType))
      setNotice(editingFunnelId ? 'Funnel changes saved.' : 'Funnel created.')
    } catch {
      setActionError(
        'Could not save this funnel. Check the API connection and try again.',
      )
    } finally {
      setSaving(false)
    }
  }

  async function removeFunnel(funnel: CustomFunnel) {
    if (!window.confirm(`Delete the funnel “${funnel.name}”?`)) return

    setDeletingId(funnel.id)
    setActionError(null)
    setNotice(null)
    try {
      await deleteCustomFunnel(funnel.id, selectedWebsiteId)
      const remaining = funnels.filter(({ id }) => id !== funnel.id)
      setFunnels(remaining)
      setSelectedFunnelId((current) =>
        current === funnel.id ? (remaining[0]?.id ?? null) : current,
      )
      if (editingFunnelId === funnel.id) startNewFunnel()
      setNotice('Funnel deleted.')
    } catch {
      setActionError(
        'Could not delete this funnel. Check the API connection and try again.',
      )
    } finally {
      setDeletingId(null)
    }
  }

  if (
    loadedRequest?.websiteId !== selectedWebsiteId ||
    loadedRequest.retryCount !== retryCount
  ) {
    return <LoadingState label="Loading custom funnels" />
  }

  if (loadError) {
    return (
      <ErrorState
        message="Could not load saved funnels. Check the API connection and try again."
        onRetry={() => setRetryCount((count) => count + 1)}
      />
    )
  }

  const selectedFunnel = funnels.find(({ id }) => id === selectedFunnelId)

  return (
    <section
      className="custom-funnel-builder"
      aria-labelledby="custom-funnel-title"
    >
      <div className="custom-funnel-heading">
        <div>
          <p className="section-eyebrow">Your configuration</p>
          <h2 id="custom-funnel-title">Custom funnels</h2>
          <p>
            Choose an ordered sequence of events to measure a conversion
            journey.
          </p>
        </div>
        <button
          className="button-secondary"
          type="button"
          disabled={saving}
          onClick={startNewFunnel}
        >
          Create a funnel
        </button>
      </div>

      <div className="custom-funnel-layout">
        <div className="custom-funnel-sidebar">
          <section
            className="content-panel"
            aria-labelledby="saved-funnels-title"
          >
            <h3 id="saved-funnels-title">Saved funnels</h3>
            {funnels.length === 0 ? (
              <p className="custom-funnel-empty-list">
                No custom funnels for this website yet.
              </p>
            ) : (
              <ul className="saved-funnel-list">
                {funnels.map((funnel) => (
                  <li
                    className={`saved-funnel${funnel.id === selectedFunnelId ? ' is-selected' : ''}`}
                    key={funnel.id}
                  >
                    <button
                      className="saved-funnel-select"
                      type="button"
                      disabled={saving}
                      aria-pressed={funnel.id === selectedFunnelId}
                      onClick={() => setSelectedFunnelId(funnel.id)}
                    >
                      <strong>{funnel.name}</strong>
                      <span>{funnel.steps.length} steps</span>
                    </button>
                    <div className="saved-funnel-actions">
                      <button
                        type="button"
                        disabled={saving || deletingId !== null}
                        onClick={() => startEditing(funnel)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={saving || deletingId !== null}
                        onClick={() => void removeFunnel(funnel)}
                      >
                        {deletingId === funnel.id ? 'Deleting…' : 'Delete'}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <form className="content-panel funnel-editor" onSubmit={saveFunnel}>
            <div className="funnel-editor-heading">
              <h3>{editingFunnelId ? 'Edit funnel' : 'Create a funnel'}</h3>
              {editingFunnelId && (
                <button
                  className="text-button"
                  type="button"
                  disabled={saving}
                  onClick={startNewFunnel}
                >
                  Start another
                </button>
              )}
            </div>
            <label className="funnel-name-field">
              <span>Funnel name</span>
              <input
                type="text"
                value={name}
                maxLength={100}
                required
                disabled={saving}
                onChange={(event) => setName(event.target.value)}
                placeholder="For example, Product purchase"
              />
            </label>

            <fieldset className="funnel-step-editor">
              <legend>Ordered event steps</legend>
              <ol className="funnel-step-list">
                {steps.map((eventType, position) => (
                  <li className="funnel-step-row" key={position}>
                    <span className="funnel-step-number">{position + 1}</span>
                    <label
                      className="visually-hidden"
                      htmlFor={`funnel-step-${position}`}
                    >
                      Event for step {position + 1}
                    </label>
                    <select
                      id={`funnel-step-${position}`}
                      value={eventType}
                      disabled={saving}
                      onChange={(event) =>
                        updateStep(
                          position,
                          event.target.value as FunnelEventType,
                        )
                      }
                    >
                      {eventOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <div className="funnel-step-actions">
                      <button
                        type="button"
                        aria-label={`Move step ${position + 1} up`}
                        disabled={saving || position === 0}
                        onClick={() => moveStep(position, -1)}
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        aria-label={`Move step ${position + 1} down`}
                        disabled={saving || position === steps.length - 1}
                        onClick={() => moveStep(position, 1)}
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove step ${position + 1}`}
                        disabled={saving || steps.length <= 2}
                        onClick={() => removeStep(position)}
                      >
                        ×
                      </button>
                    </div>
                  </li>
                ))}
              </ol>
              <button
                className="button-secondary add-funnel-step"
                type="button"
                disabled={saving || steps.length >= 10}
                onClick={() => setSteps((current) => [...current, 'page_view'])}
              >
                Add step ({steps.length}/10)
              </button>
            </fieldset>

            {actionError && (
              <p className="funnel-feedback is-error" role="alert">
                {actionError}
              </p>
            )}
            {notice && (
              <p className="funnel-feedback is-success" role="status">
                {notice}
              </p>
            )}
            <button
              className="button-primary funnel-save-button"
              type="submit"
              disabled={saving || name.trim().length === 0 || steps.length < 2}
            >
              {saving
                ? 'Saving…'
                : editingFunnelId
                  ? 'Save changes'
                  : 'Save funnel'}
            </button>
          </form>
        </div>

        <section
          className="content-panel custom-funnel-results"
          aria-labelledby="custom-results-title"
        >
          <div className="custom-results-heading">
            <div>
              <h3 id="custom-results-title">Funnel results</h3>
              <p>Results use the selected website and reporting period.</p>
            </div>
            {selectedFunnel && (
              <span className="selected-funnel-name">
                {selectedFunnel.name}
              </span>
            )}
          </div>
          {selectedFunnel ? (
            <CustomFunnelResultsPanel
              funnelId={selectedFunnel.id}
              websiteId={selectedWebsiteId}
              period={period}
            />
          ) : (
            <p className="custom-funnel-empty-results">
              Save a funnel to see its results here.
            </p>
          )}
        </section>
      </div>
    </section>
  )
}
