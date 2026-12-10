type Subscriber = (message: string) => void

const subscribersByWebsite = new Map<string, Set<Subscriber>>()

export function subscribeToAnalytics(
  websiteId: string,
  subscriber: Subscriber,
) {
  const subscribers =
    subscribersByWebsite.get(websiteId) ?? new Set<Subscriber>()
  subscribers.add(subscriber)
  subscribersByWebsite.set(websiteId, subscribers)

  return () => {
    subscribers.delete(subscriber)
    if (
      subscribers.size === 0 &&
      subscribersByWebsite.get(websiteId) === subscribers
    ) {
      subscribersByWebsite.delete(websiteId)
    }
  }
}

export function publishAnalyticsUpdated(websiteId: string) {
  const message = `event: analytics_updated\ndata: ${JSON.stringify({ websiteId })}\n\n`

  for (const subscriber of subscribersByWebsite.get(websiteId) ?? []) {
    subscriber(message)
  }
}
