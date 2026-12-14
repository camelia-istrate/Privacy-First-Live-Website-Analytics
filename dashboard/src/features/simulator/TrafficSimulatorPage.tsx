import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ApiError } from '../../shared/apiClient'
import { useWebsites } from '../../shared/WebsiteContext'
import {
  createWebsite,
  getWebsites,
  type Website,
} from '../websites/websitesApi'
import { sendSimulatorEvent, type SimulatorEvent } from './trafficSimulatorApi'
import './trafficSimulator.css'

const SIMULATOR_WEBSITE_NAME = 'Traffic Simulator'
const SIMULATOR_WEBSITE_DOMAIN = 'traffic-simulator.local'
const MIN_EVENT_INTERVAL_MS = 1100
const MAX_SESSIONS_PER_RUN = 20

type JourneyTemplate = {
  chance: number
  events: SimulatorEvent[]
}

const journeyTemplates: JourneyTemplate[] = [
  {
    chance: 15,
    events: [{ eventType: 'page_view', path: '/' }],
  },
  {
    chance: 30,
    events: [
      { eventType: 'page_view', path: '/' },
      { eventType: 'page_view', path: '/products' },
      { eventType: 'page_view', path: '/products/clay-vase' },
      { eventType: 'product_view', path: '/products/clay-vase' },
    ],
  },
  {
    chance: 25,
    events: [
      { eventType: 'page_view', path: '/' },
      { eventType: 'product_view', path: '/products/clay-vase' },
      { eventType: 'add_to_cart', path: '/products/clay-vase' },
      { eventType: 'page_view', path: '/cart' },
      { eventType: 'remove_from_cart', path: '/cart' },
    ],
  },
  {
    chance: 20,
    events: [
      { eventType: 'page_view', path: '/' },
      { eventType: 'product_view', path: '/products/clay-vase' },
      { eventType: 'add_to_cart', path: '/products/clay-vase' },
      { eventType: 'checkout_started', path: '/checkout' },
    ],
  },
  {
    chance: 10,
    events: [
      { eventType: 'page_view', path: '/' },
      { eventType: 'product_view', path: '/products/clay-vase' },
      { eventType: 'add_to_cart', path: '/products/clay-vase' },
      { eventType: 'checkout_started', path: '/checkout' },
      { eventType: 'purchase', path: '/checkout' },
      { eventType: 'page_view', path: '/confirmation' },
    ],
  },
]

const referrerOptions = [
  null,
  null,
  'google.com',
  'instagram.com',
  'newsletter.example',
]

type SimulationStatus = 'idle' | 'running' | 'complete' | 'stopped' | 'error'

function createJourney() {
  const choice = Math.random() * 100
  let cumulativeChance = 0

  for (const template of journeyTemplates) {
    cumulativeChance += template.chance
    if (choice < cumulativeChance) return template.events
  }

  return journeyTemplates[journeyTemplates.length - 1].events
}

function shuffleJourneys(journeys: SimulatorEvent[][]) {
  for (let index = journeys.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    const journey = journeys[index]
    journeys[index] = journeys[swapIndex]
    journeys[swapIndex] = journey
  }
  return journeys
}

function createJourneys(count: number) {
  if (count < journeyTemplates.length) {
    return Array.from({ length: count }, createJourney)
  }

  const guaranteedExamples = journeyTemplates.map(({ events }) => events)
  const additionalJourneys = Array.from(
    { length: count - guaranteedExamples.length },
    createJourney,
  )
  return shuffleJourneys([...guaranteedExamples, ...additionalJourneys])
}

function wait(milliseconds: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException('Simulation stopped', 'AbortError'))
      return
    }

    const timer = window.setTimeout(() => {
      signal.removeEventListener('abort', handleAbort)
      resolve()
    }, milliseconds)

    function handleAbort() {
      window.clearTimeout(timer)
      signal.removeEventListener('abort', handleAbort)
      reject(new DOMException('Simulation stopped', 'AbortError'))
    }

    signal.addEventListener('abort', handleAbort, { once: true })
  })
}

function getErrorMessage(error: unknown) {
  if (error instanceof ApiError && error.status === 429) {
    return 'The event collector is rate limiting requests. Wait a minute before starting another simulation.'
  }

  return 'The simulation could not finish. Events already accepted by the collector remain in the simulator website.'
}

export default function TrafficSimulatorPage() {
  const { addWebsite } = useWebsites()
  const [sessionCount, setSessionCount] = useState(5)
  const [eventIntervalMs, setEventIntervalMs] = useState(1500)
  const [status, setStatus] = useState<SimulationStatus>('idle')
  const [sessionsCompleted, setSessionsCompleted] = useState(0)
  const [totalSessions, setTotalSessions] = useState(0)
  const [eventsSent, setEventsSent] = useState(0)
  const [totalEvents, setTotalEvents] = useState(0)
  const [simulatorWebsite, setSimulatorWebsite] = useState<Website | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const controllerRef = useRef<AbortController | null>(null)

  useEffect(() => () => controllerRef.current?.abort(), [])

  async function getOrCreateSimulatorWebsite(signal: AbortSignal) {
    const availableWebsites = await getWebsites(signal)
    let website = availableWebsites.find(
      ({ domain }) => domain.toLowerCase() === SIMULATOR_WEBSITE_DOMAIN,
    )

    if (!website) {
      website = await createWebsite({
        name: SIMULATOR_WEBSITE_NAME,
        domain: SIMULATOR_WEBSITE_DOMAIN,
      })
    }

    addWebsite(website)
    return website
  }

  async function startSimulation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (
      controllerRef.current ||
      sessionCount < 1 ||
      sessionCount > MAX_SESSIONS_PER_RUN ||
      eventIntervalMs < MIN_EVENT_INTERVAL_MS ||
      eventIntervalMs > 10000
    ) {
      return
    }

    const controller = new AbortController()
    controllerRef.current = controller
    const journeys = createJourneys(sessionCount)
    const plannedEvents = journeys.reduce(
      (total, journey) => total + journey.length,
      0,
    )

    setStatus('running')
    setSessionsCompleted(0)
    setTotalSessions(sessionCount)
    setEventsSent(0)
    setTotalEvents(plannedEvents)
    setSimulatorWebsite(null)
    setErrorMessage(null)

    try {
      const website = await getOrCreateSimulatorWebsite(controller.signal)
      setSimulatorWebsite(website)

      let completedEventCount = 0
      for (
        let sessionIndex = 0;
        sessionIndex < journeys.length;
        sessionIndex += 1
      ) {
        const journey = journeys[sessionIndex]
        const sessionId = crypto.randomUUID()
        const referrerDomain =
          referrerOptions[Math.floor(Math.random() * referrerOptions.length)]

        for (const simulatedEvent of journey) {
          await sendSimulatorEvent(
            website.id,
            sessionId,
            simulatedEvent,
            referrerDomain,
            controller.signal,
          )
          completedEventCount += 1
          setEventsSent(completedEventCount)

          if (completedEventCount < plannedEvents) {
            await wait(eventIntervalMs, controller.signal)
          }
        }

        setSessionsCompleted(sessionIndex + 1)
      }

      setStatus('complete')
    } catch (error) {
      if (controller.signal.aborted) {
        setStatus('stopped')
      } else {
        setErrorMessage(getErrorMessage(error))
        setStatus('error')
      }
    } finally {
      if (controllerRef.current === controller) controllerRef.current = null
    }
  }

  function stopSimulation() {
    controllerRef.current?.abort()
  }

  const isRunning = status === 'running'
  const progress =
    totalEvents === 0 ? 0 : Math.round((eventsSent / totalEvents) * 100)

  return (
    <div className="traffic-simulator-page">
      <header className="page-heading">
        <div className="page-heading-copy">
          <p className="page-kicker">Demo tools</p>
          <h1 className="page-title">Traffic simulator</h1>
          <p className="page-description">
            Generate sample visitor journeys, from quick visits to completed
            purchases, without repeatedly navigating the store.
          </p>
        </div>
      </header>

      <section
        className="content-panel simulator-intro"
        aria-labelledby="simulator-intro-title"
      >
        <div className="content-panel-heading">
          <div>
            <h2 id="simulator-intro-title">Create synthetic activity</h2>
            <p>
              Events go through the normal collector and are stored under a
              separate simulator website.
            </p>
          </div>
        </div>

        <form
          className="simulator-controls"
          onSubmit={(submitEvent) => void startSimulation(submitEvent)}
        >
          <label className="simulator-field">
            <span>Number of sessions</span>
            <input
              type="number"
              min={1}
              max={MAX_SESSIONS_PER_RUN}
              step={1}
              value={sessionCount}
              disabled={isRunning}
              onChange={(inputEvent) =>
                setSessionCount(Number(inputEvent.target.value))
              }
            />
            <small>
              Choose between 1 and {MAX_SESSIONS_PER_RUN} sessions per run.
            </small>
          </label>
          <label className="simulator-field">
            <span>Delay between events (milliseconds)</span>
            <input
              type="number"
              min={MIN_EVENT_INTERVAL_MS}
              max={10000}
              step={100}
              value={eventIntervalMs}
              disabled={isRunning}
              onChange={(inputEvent) =>
                setEventIntervalMs(Number(inputEvent.target.value))
              }
            />
            <small>
              At least {MIN_EVENT_INTERVAL_MS} ms to keep requests below the
              collector limit.
            </small>
          </label>
          <div className="simulator-actions">
            <button
              className="simulator-start-button"
              type="submit"
              disabled={
                isRunning ||
                sessionCount < 1 ||
                sessionCount > MAX_SESSIONS_PER_RUN ||
                eventIntervalMs < MIN_EVENT_INTERVAL_MS ||
                eventIntervalMs > 10000
              }
            >
              {isRunning ? 'Simulation running…' : 'Start simulation'}
            </button>
            {isRunning && (
              <button
                className="simulator-stop-button"
                type="button"
                onClick={stopSimulation}
              >
                Stop
              </button>
            )}
          </div>
        </form>
      </section>

      <section
        className="content-panel simulator-progress"
        aria-labelledby="simulator-progress-title"
        aria-live="polite"
      >
        <div className="content-panel-heading">
          <div>
            <h2 id="simulator-progress-title">Simulation progress</h2>
            <p>
              {status === 'running' &&
                `Completed ${sessionsCompleted} of ${totalSessions} sessions and sent ${eventsSent} of ${totalEvents} events.`}
              {status === 'complete' &&
                `Finished ${sessionsCompleted} sessions and sent ${eventsSent} events.`}
              {status === 'stopped' &&
                `Stopped after ${sessionsCompleted} of ${totalSessions} sessions and ${eventsSent} of ${totalEvents} events.`}
              {status === 'error' &&
                'The simulation stopped before all planned activity was sent.'}
              {status === 'idle' &&
                'Start a simulation to generate varied sample journeys.'}
            </p>
          </div>
          {simulatorWebsite && (
            <span className="simulator-website-badge">
              {simulatorWebsite.name}
            </span>
          )}
        </div>

        <div
          className="simulator-progress-track"
          role="progressbar"
          aria-label="Simulation event progress"
          aria-valuemin={0}
          aria-valuemax={totalEvents || 1}
          aria-valuenow={eventsSent}
        >
          <span style={{ width: `${progress}%` }} />
        </div>
        <div className="simulator-progress-meta">
          <span>{progress}%</span>
          {simulatorWebsite && <code>{simulatorWebsite.id}</code>}
        </div>

        {errorMessage && (
          <p className="simulator-error" role="alert">
            {errorMessage}
          </p>
        )}
        {status === 'stopped' && eventsSent > 0 && (
          <p className="simulator-note" role="status">
            Some generated events are already saved. They remain available in
            the simulator website's analytics.
          </p>
        )}
        {status === 'complete' && (
          <p className="simulator-note" role="status">
            The dashboard website selector now points to the simulator website.
            Open Traffic Overview, Navigation Paths, Conversion Funnels, or Live
            Activity to inspect the generated data.
          </p>
        )}
      </section>

      <section
        className="content-panel simulator-journeys"
        aria-labelledby="journey-types-title"
      >
        <div className="content-panel-heading">
          <div>
            <h2 id="journey-types-title">Journey types</h2>
            <p>
              Each run mixes these paths so the analytics contain both drop-offs
              and conversions.
            </p>
          </div>
        </div>
        <ul>
          <li>
            <strong>Quick visit</strong>
            <span>One page view, then the visitor leaves.</span>
          </li>
          <li>
            <strong>Product browsing</strong>
            <span>Visits the home page and product pages.</span>
          </li>
          <li>
            <strong>Cart abandonment</strong>
            <span>Adds a product to the cart, then removes it.</span>
          </li>
          <li>
            <strong>Checkout abandonment</strong>
            <span>Starts checkout without completing a purchase.</span>
          </li>
          <li>
            <strong>Completed purchase</strong>
            <span>Follows the purchase steps through confirmation.</span>
          </li>
        </ul>
      </section>
    </div>
  )
}
