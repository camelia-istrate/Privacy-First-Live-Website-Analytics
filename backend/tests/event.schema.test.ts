import { describe, expect, it } from 'vitest'
import { eventSchema } from '../src/events/event.schema.js'

const validEvent = {
  eventId: '550e8400-e29b-41d4-a716-446655440000',
  websiteId: 'demo-store',
  sessionId: '650e8400-e29b-41d4-a716-446655440000',
  eventType: 'page_view',
  path: '/products',
  referrerDomain: 'google.com',
  timestamp: '2026-11-26T10:00:00Z',
}

describe('eventSchema', () => {
  it('accepts a valid event', () => {
    expect(eventSchema.safeParse(validEvent).success).toBe(true)
  })

  it('accepts a null referrer domain', () => {
    expect(
      eventSchema.safeParse({ ...validEvent, referrerDomain: null }).success,
    ).toBe(true)
  })

  it('rejects invalid event and session UUIDs', () => {
    expect(
      eventSchema.safeParse({ ...validEvent, eventId: 'not-a-uuid' }).success,
    ).toBe(false)
    expect(
      eventSchema.safeParse({ ...validEvent, sessionId: 'not-a-uuid' }).success,
    ).toBe(false)
  })

  it('rejects unknown event types', () => {
    expect(
      eventSchema.safeParse({ ...validEvent, eventType: 'unknown_event' })
        .success,
    ).toBe(false)
  })

  it('rejects extra fields', () => {
    expect(
      eventSchema.safeParse({ ...validEvent, email: 'person@example.com' })
        .success,
    ).toBe(false)
  })

  it('rejects paths with query parameters or fragments', () => {
    expect(
      eventSchema.safeParse({ ...validEvent, path: '/products?email=a@b.com' })
        .success,
    ).toBe(false)
    expect(
      eventSchema.safeParse({ ...validEvent, path: '/products#details' })
        .success,
    ).toBe(false)
  })

  it('rejects email addresses and phone numbers in the path', () => {
    expect(
      eventSchema.safeParse({
        ...validEvent,
        path: '/contact/person@example.com',
      }).success,
    ).toBe(false)
    expect(
      eventSchema.safeParse({
        ...validEvent,
        path: '/contact/+40722123456',
      }).success,
    ).toBe(false)
  })

  it('rejects a full referrer URL', () => {
    expect(
      eventSchema.safeParse({
        ...validEvent,
        referrerDomain: 'https://google.com/search',
      }).success,
    ).toBe(false)
  })

  it('rejects timestamps that are not valid UTC ISO date-times', () => {
    expect(
      eventSchema.safeParse({
        ...validEvent,
        timestamp: '2026-11-26 10:00:00',
      }).success,
    ).toBe(false)
  })

  it('accepts a referrer domain without a URL', () => {
    expect(
      eventSchema.safeParse({
        ...validEvent,
        referrerDomain: 'google.com',
      }).success,
    ).toBe(true)
  })
})
