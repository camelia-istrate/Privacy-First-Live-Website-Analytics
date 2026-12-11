import { allowedEventTypes } from '../events/event.schema.js'
import { MAX_EVENT_PAYLOAD_BYTES } from '../privacy/privacy.audit.js'

const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Privacy-First Live Website Analytics API',
    version: '1.0.0',
    description:
      'API for privacy-first website analytics, event collection, and reporting.',
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Local development server',
    },
  ],
  tags: [
    {
      name: 'Health',
      description: 'Backend service health',
    },
    {
      name: 'Events',
      description: 'Event collection',
    },
    {
      name: 'Privacy',
      description: 'Active privacy rules and aggregate collector audit counters',
    },
    {
      name: 'Websites',
      description: 'Register and list monitored websites',
    },
    {
      name: 'Funnels',
      description: 'Configure and calculate website-specific conversion funnels',
    },
  ],
  paths: {
    '/api/funnels': {
      get: {
        tags: ['Funnels'],
        summary: 'List funnels for a website',
        operationId: 'listFunnels',
        parameters: [
          {
            name: 'websiteId',
            in: 'query',
            required: true,
            schema: { type: 'string', maxLength: 64, pattern: '^[a-zA-Z0-9-]+$' },
          },
        ],
        responses: {
          '200': {
            description: 'Configured funnels',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/FunnelsResponse' },
              },
            },
          },
          '400': {
            description: 'Invalid website filter',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
      post: {
        tags: ['Funnels'],
        summary: 'Create a configured funnel',
        operationId: 'createFunnel',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/SaveFunnelRequest' },
            },
          },
        },
        responses: {
          '201': {
            description: 'Funnel created',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/FunnelResponse' },
              },
            },
          },
          '400': {
            description: 'Invalid funnel configuration',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
          '404': {
            description: 'Website not found',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/api/funnels/{funnelId}': {
      put: {
        tags: ['Funnels'],
        summary: 'Replace a funnel configuration',
        operationId: 'updateFunnel',
        parameters: [
          {
            name: 'funnelId',
            in: 'path',
            required: true,
            schema: { type: 'string', format: 'uuid' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/SaveFunnelRequest' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Funnel updated',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/FunnelResponse' },
              },
            },
          },
          '400': {
            description: 'Invalid funnel configuration',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
          '404': {
            description: 'Funnel not found for the specified website',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
      delete: {
        tags: ['Funnels'],
        summary: 'Delete a funnel configuration',
        operationId: 'deleteFunnel',
        parameters: [
          {
            name: 'funnelId',
            in: 'path',
            required: true,
            schema: { type: 'string', format: 'uuid' },
          },
          {
            name: 'websiteId',
            in: 'query',
            required: true,
            schema: { type: 'string', maxLength: 64, pattern: '^[a-zA-Z0-9-]+$' },
          },
        ],
        responses: {
          '200': { description: 'Funnel deleted' },
          '400': {
            description: 'Invalid funnel filter',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
          '404': {
            description: 'Funnel not found for the specified website',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/api/analytics/funnels/{funnelId}': {
      get: {
        tags: ['Analytics'],
        summary: 'Calculate a configured funnel',
        operationId: 'getConfiguredFunnelResults',
        parameters: [
          {
            name: 'funnelId',
            in: 'path',
            required: true,
            schema: { type: 'string', format: 'uuid' },
          },
          {
            name: 'websiteId',
            in: 'query',
            required: true,
            schema: { type: 'string', maxLength: 64, pattern: '^[a-zA-Z0-9-]+$' },
          },
          { name: 'from', in: 'query', schema: { type: 'string', format: 'date-time' } },
          { name: 'to', in: 'query', schema: { type: 'string', format: 'date-time' } },
        ],
        responses: {
          '200': {
            description: 'Configured funnel results for the selected period',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ConfiguredFunnelResultsResponse' },
              },
            },
          },
          '400': {
            description: 'Invalid funnel filters',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
          '404': {
            description: 'Funnel not found for the specified website',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/api/websites': {
      get: {
        tags: ['Websites'],
        summary: 'List registered websites',
        operationId: 'listWebsites',
        responses: {
          '200': {
            description: 'Registered websites',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/WebsitesResponse' },
              },
            },
          },
          '500': {
            description: 'Internal server error',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
      post: {
        tags: ['Websites'],
        summary: 'Register a website',
        operationId: 'createWebsite',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateWebsiteRequest' },
            },
          },
        },
        responses: {
          '201': {
            description: 'Website created',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/WebsiteResponse' },
              },
            },
          },
          '400': {
            description: 'Invalid website details',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
          '409': {
            description: 'Generated website identifier conflict',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
          '500': {
            description: 'Internal server error',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/api/analytics/realtime': {
      get: {
        tags: ['Analytics'],
        summary: 'Get activity observed in the last five minutes',
        description:
          'Uses the server receipt time and an exclusive upper time bound. Minute buckets use UTC and can include partial minutes.',
        operationId: 'getRealtimeStatistics',
        parameters: [
          {
            name: 'websiteId',
            in: 'query',
            schema: {
              type: 'string',
              default: 'demo-store',
              maxLength: 64,
              pattern: '^[a-zA-Z0-9-]+$',
            },
          },
        ],
        responses: {
          '200': {
            description:
              'Activity counts and the ten most recent events at most',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['success', 'data'],
                  properties: {
                    success: { type: 'boolean', enum: [true] },
                    data: {
                      type: 'object',
                      required: [
                        'activeSessions',
                        'totalEvents',
                        'eventsPerMinute',
                        'recentEvents',
                      ],
                      properties: {
                        activeSessions: { type: 'integer', minimum: 0 },
                        totalEvents: { type: 'integer', minimum: 0 },
                        eventsPerMinute: {
                          type: 'array',
                          items: {
                            type: 'object',
                            required: ['minute', 'count'],
                            properties: {
                              minute: { type: 'string', format: 'date-time' },
                              count: { type: 'integer', minimum: 0 },
                            },
                          },
                        },
                        recentEvents: {
                          type: 'array',
                          maxItems: 10,
                          items: {
                            type: 'object',
                            required: ['eventType', 'path', 'receivedAt'],
                            properties: {
                              eventType: {
                                type: 'string',
                                enum: allowedEventTypes,
                              },
                              path: { type: 'string' },
                              receivedAt: {
                                type: 'string',
                                format: 'date-time',
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Invalid website filter',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/api/analytics/live': {
      get: {
        tags: ['Analytics'],
        summary: 'Subscribe to analytics update notifications',
        description:
          'Opens a persistent SSE connection scoped to one website. The stream sends a heartbeat comment every 15 seconds.',
        operationId: 'subscribeToAnalytics',
        parameters: [
          {
            name: 'websiteId',
            in: 'query',
            schema: {
              type: 'string',
              default: 'demo-store',
              maxLength: 64,
              pattern: '^[a-zA-Z0-9-]+$',
            },
          },
        ],
        responses: {
          '200': {
            description: 'SSE stream with analytics_updated messages',
            content: {
              'text/event-stream': {
                schema: { type: 'string' },
                example:
                  'event: analytics_updated\ndata: {"websiteId":"demo-store"}\n\n',
              },
            },
          },
          '400': {
            description: 'Invalid website filter',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/api/privacy/status': {
      get: {
        tags: ['Privacy'],
        summary: 'Get active privacy configuration',
        description:
          'Returns the effective data retention period and the event collection rules enforced by the collector.',
        operationId: 'getPrivacyStatus',
        responses: {
          '200': {
            description: 'Active privacy configuration',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['success', 'data'],
                  properties: {
                    success: { type: 'boolean', enum: [true] },
                    data: {
                      type: 'object',
                      required: ['retention', 'collection'],
                      properties: {
                        retention: {
                          type: 'object',
                          required: ['days'],
                          properties: { days: { type: 'integer', minimum: 1 } },
                        },
                        collection: {
                          type: 'object',
                          required: [
                            'allowedEventTypes',
                            'maxPayloadBytes',
                            'path',
                            'referrer',
                          ],
                          properties: {
                            allowedEventTypes: {
                              type: 'array',
                              items: { type: 'string', enum: allowedEventTypes },
                            },
                            maxPayloadBytes: {
                              type: 'integer',
                              example: MAX_EVENT_PAYLOAD_BYTES,
                            },
                            path: {
                              type: 'object',
                              required: [
                                'queryParametersAllowed',
                                'fragmentsAllowed',
                                'emailAddressesAllowed',
                                'phoneNumbersAllowed',
                                'malformedEncodingAllowed',
                              ],
                              properties: {
                                queryParametersAllowed: {
                                  type: 'boolean',
                                  enum: [false],
                                },
                                fragmentsAllowed: {
                                  type: 'boolean',
                                  enum: [false],
                                },
                                emailAddressesAllowed: {
                                  type: 'boolean',
                                  enum: [false],
                                },
                                phoneNumbersAllowed: {
                                  type: 'boolean',
                                  enum: [false],
                                },
                                malformedEncodingAllowed: {
                                  type: 'boolean',
                                  enum: [false],
                                },
                              },
                            },
                            referrer: {
                              type: 'object',
                              required: [
                                'hostnameOnly',
                                'normalizedToLowercase',
                                'emailAddressesAllowed',
                                'phoneNumbersAllowed',
                              ],
                              properties: {
                                hostnameOnly: { type: 'boolean', enum: [true] },
                                normalizedToLowercase: {
                                  type: 'boolean',
                                  enum: [true],
                                },
                                emailAddressesAllowed: {
                                  type: 'boolean',
                                  enum: [false],
                                },
                                phoneNumbersAllowed: {
                                  type: 'boolean',
                                  enum: [false],
                                },
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/privacy/audit': {
      get: {
        tags: ['Privacy'],
        summary: 'Get aggregate collector audit counters',
        description:
          'Returns process-local counts for collector requests accepted with HTTP 201 and rejected with a 4xx response. Counts reset when the backend process restarts and contain no event payloads.',
        operationId: 'getPrivacyAudit',
        responses: {
          '200': {
            description: 'Aggregate collector audit counters',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['success', 'data'],
                  properties: {
                    success: { type: 'boolean', enum: [true] },
                    data: {
                      type: 'object',
                      required: [
                        'acceptedEvents',
                        'rejectedEvents',
                        'scope',
                        'storage',
                      ],
                      properties: {
                        acceptedEvents: { type: 'integer', minimum: 0 },
                        rejectedEvents: { type: 'integer', minimum: 0 },
                        scope: { type: 'string', enum: ['since_process_start'] },
                        storage: { type: 'string', enum: ['in_memory'] },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/analytics/funnel': {
      get: {
        tags: ['Analytics'],
        summary: 'Get the default conversion funnel',
        description:
          'Includes sessions started in [from, to) and their funnel events before to. Dates default to the last seven days. If only one date is supplied, the other is set seven days away.',
        operationId: 'getConversionFunnel',
        parameters: [
          {
            name: 'websiteId',
            in: 'query',
            schema: {
              type: 'string',
              default: 'demo-store',
              maxLength: 64,
              pattern: '^[a-zA-Z0-9-]+$',
            },
          },
          {
            name: 'from',
            in: 'query',
            schema: { type: 'string', format: 'date-time' },
          },
          {
            name: 'to',
            in: 'query',
            schema: { type: 'string', format: 'date-time' },
          },
        ],
        responses: {
          '200': {
            description:
              'Ordered funnel steps, drop-off percentages and overall conversion percentage',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['success', 'data'],
                  properties: {
                    success: { type: 'boolean', enum: [true] },
                    data: {
                      type: 'object',
                      required: ['steps', 'conversionRate'],
                      properties: {
                        steps: {
                          type: 'array',
                          items: {
                            type: 'object',
                            required: ['eventType', 'sessions', 'dropOffRate'],
                            properties: {
                              eventType: {
                                type: 'string',
                                enum: [
                                  'page_view',
                                  'product_view',
                                  'add_to_cart',
                                  'checkout_started',
                                  'purchase',
                                ],
                              },
                              sessions: { type: 'integer', minimum: 0 },
                              dropOffRate: {
                                type: 'number',
                                nullable: true,
                                description:
                                  'Percentage lost from the preceding step, or null when unavailable',
                              },
                            },
                          },
                        },
                        conversionRate: {
                          type: 'number',
                          nullable: true,
                          description:
                            'Percentage of entering sessions that completed the funnel, or null when no sessions entered',
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Invalid funnel filters',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
          '500': {
            description: 'Internal server error',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/api/analytics/paths': {
      get: {
        tags: ['Analytics'],
        summary: 'List the most frequent navigation paths',
        description:
          'Includes sessions started in [from, to) and their page views before to. Dates default to the last seven days. If only one date is supplied, the other is set seven days away.',
        operationId: 'getNavigationPaths',
        parameters: [
          {
            name: 'websiteId',
            in: 'query',
            schema: {
              type: 'string',
              default: 'demo-store',
              maxLength: 64,
              pattern: '^[a-zA-Z0-9-]+$',
            },
          },
          {
            name: 'from',
            in: 'query',
            schema: { type: 'string', format: 'date-time' },
          },
          {
            name: 'to',
            in: 'query',
            schema: { type: 'string', format: 'date-time' },
          },
          {
            name: 'limit',
            in: 'query',
            schema: { type: 'integer', minimum: 1, maximum: 100, default: 10 },
          },
        ],
        responses: {
          '200': {
            description:
              'Navigation paths in descending order of session count',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['success', 'data'],
                  properties: {
                    success: { type: 'boolean', enum: [true] },
                    data: {
                      type: 'object',
                      required: ['paths'],
                      properties: {
                        paths: {
                          type: 'array',
                          items: {
                            type: 'object',
                            required: [
                              'path',
                              'sessionCount',
                              'lastObservedPage',
                            ],
                            properties: {
                              path: {
                                type: 'array',
                                items: { type: 'string' },
                              },
                              sessionCount: { type: 'integer', minimum: 1 },
                              lastObservedPage: { type: 'string' },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Invalid navigation filters',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
          '500': {
            description: 'Internal server error',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/api/analytics/pageviews': {
      get: {
        tags: ['Analytics'],
        summary: 'Get daily page view counts over time',
        description:
          'Groups page view events by UTC calendar day within [from, to). Dates default to the last seven days. If only one date is supplied, the other is set seven days away. Days without page views are returned with a count of zero in chronological order.',
        operationId: 'getPageViewsOverTime',
        parameters: [
          {
            name: 'websiteId',
            in: 'query',
            schema: {
              type: 'string',
              default: 'demo-store',
              maxLength: 64,
              pattern: '^[a-zA-Z0-9-]+$',
            },
          },
          {
            name: 'from',
            in: 'query',
            schema: { type: 'string', format: 'date-time' },
          },
          {
            name: 'to',
            in: 'query',
            schema: { type: 'string', format: 'date-time' },
          },
        ],
        responses: {
          '200': {
            description: 'Daily page view counts in chronological order',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['success', 'data'],
                  properties: {
                    success: { type: 'boolean', enum: [true] },
                    data: {
                      type: 'array',
                      items: {
                        type: 'object',
                        required: ['date', 'pageViews'],
                        properties: {
                          date: {
                            type: 'string',
                            format: 'date',
                            description:
                              'UTC calendar date in YYYY-MM-DD format',
                          },
                          pageViews: { type: 'integer', minimum: 0 },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Invalid traffic filters',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
          '500': {
            description: 'Internal server error',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/api/analytics/pages': {
      get: {
        tags: ['Analytics'],
        summary: 'List the most viewed pages',
        description:
          'Groups page_view events by path within [from, to), ordered by page view count. Dates default to the last seven days. If only one date is supplied, the other is set seven days away.',
        operationId: 'getTopPages',
        parameters: [
          {
            name: 'websiteId',
            in: 'query',
            schema: {
              type: 'string',
              default: 'demo-store',
              maxLength: 64,
              pattern: '^[a-zA-Z0-9-]+$',
            },
          },
          {
            name: 'from',
            in: 'query',
            schema: { type: 'string', format: 'date-time' },
          },
          {
            name: 'to',
            in: 'query',
            schema: { type: 'string', format: 'date-time' },
          },
          {
            name: 'limit',
            in: 'query',
            schema: {
              type: 'integer',
              minimum: 1,
              maximum: 100,
              default: 10,
            },
          },
        ],
        responses: {
          '200': {
            description: 'Pages ordered by page view count, descending',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['success', 'data'],
                  properties: {
                    success: { type: 'boolean', enum: [true] },
                    data: {
                      type: 'object',
                      required: ['pages'],
                      properties: {
                        pages: {
                          type: 'array',
                          items: {
                            type: 'object',
                            required: ['path', 'pageViews'],
                            properties: {
                              path: { type: 'string' },
                              pageViews: { type: 'integer', minimum: 0 },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Invalid traffic filters',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/api/analytics/referrers': {
      get: {
        tags: ['Analytics'],
        summary: 'Get traffic sessions by referrer source',
        description:
          'Groups sessions started in [from, to) by their initial referrer domain. Sessions without a referrer domain are returned as Direct / Unknown. Percentages are on a 0 to 100 scale. Dates default to the last seven days. If only one date is supplied, the other is set seven days away.',
        operationId: 'getReferrerAnalytics',
        parameters: [
          {
            name: 'websiteId',
            in: 'query',
            schema: {
              type: 'string',
              default: 'demo-store',
              maxLength: 64,
              pattern: '^[a-zA-Z0-9-]+$',
            },
          },
          {
            name: 'from',
            in: 'query',
            schema: { type: 'string', format: 'date-time' },
          },
          {
            name: 'to',
            in: 'query',
            schema: { type: 'string', format: 'date-time' },
          },
        ],
        responses: {
          '200': {
            description: 'Session counts and percentages by traffic source',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['success', 'data'],
                  properties: {
                    success: { type: 'boolean', enum: [true] },
                    data: {
                      type: 'object',
                      required: ['referrers'],
                      properties: {
                        referrers: {
                          type: 'array',
                          items: {
                            type: 'object',
                            required: ['source', 'sessions', 'percentage'],
                            properties: {
                              source: {
                                type: 'string',
                                description:
                                  'Referrer domain, or Direct / Unknown when the domain is null',
                              },
                              sessions: { type: 'integer', minimum: 0 },
                              percentage: {
                                type: 'number',
                                minimum: 0,
                                maximum: 100,
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Invalid traffic filters',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
          '500': {
            description: 'Internal server error',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/api/analytics/overview': {
      get: {
        tags: ['Analytics'],
        summary: 'Get traffic overview statistics',
        description:
          'Counts page view events produced in [from, to) and sessions started in [from, to). Dates default to the last seven days. If only one date is supplied, the other is set seven days away.',
        operationId: 'getTrafficOverview',
        parameters: [
          {
            name: 'websiteId',
            in: 'query',
            schema: {
              type: 'string',
              default: 'demo-store',
              maxLength: 64,
              pattern: '^[a-zA-Z0-9-]+$',
            },
          },
          {
            name: 'from',
            in: 'query',
            schema: { type: 'string', format: 'date-time' },
          },
          {
            name: 'to',
            in: 'query',
            schema: { type: 'string', format: 'date-time' },
          },
        ],
        responses: {
          '200': {
            description: 'Page view and session counts for the selected period',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['success', 'data'],
                  properties: {
                    success: { type: 'boolean', enum: [true] },
                    data: {
                      type: 'object',
                      required: ['pageViews', 'sessions'],
                      properties: {
                        pageViews: { type: 'integer', minimum: 0 },
                        sessions: { type: 'integer', minimum: 0 },
                      },
                    },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Invalid traffic filters',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
          '500': {
            description: 'Internal server error',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/api/health': {
      get: {
        tags: ['Health'],
        summary: 'Check backend health',
        description: 'Returns the current health status of the backend API.',
        operationId: 'getHealth',
        responses: {
          '200': {
            description: 'Backend is healthy',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/HealthResponse',
                },
                example: {
                  success: true,
                  data: {
                    status: 'ok',
                  },
                },
              },
            },
          },
          '500': {
            description: 'Unexpected server error',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/ErrorResponse',
                },
                example: {
                  success: false,
                  error: {
                    code: 'INTERNAL_SERVER_ERROR',
                    message: 'Internal server error',
                  },
                },
              },
            },
          },
        },
      },
    },

    '/api/events': {
      post: {
        tags: ['Events'],
        summary: 'Collect an analytics event',
        description:
          'Accepts only the documented event fields. The JSON request body is limited to 8 KB; oversized payloads are rejected without returning their contents. Requests are limited to 120 per minute per client IP. CORS allows the local dashboard and demo website origins. CORS and websiteId validation do not authenticate event submissions.',
        operationId: 'collectEvent',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/EventPayload',
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Event accepted',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/EventAcceptedResponse',
                },
              },
            },
          },
          '400': {
            description: 'Invalid event payload or malformed JSON body',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
          '404': {
            description: 'Website not found',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
          '409': {
            description: 'Duplicate event or session website conflict',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
          '413': {
            description: 'Request body exceeds the 8 KB limit',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
          '429': {
            description: 'The client IP exceeded the event submission limit',
            headers: {
              'RateLimit': {
                description: 'Standard rate limit information',
                schema: { type: 'string' },
              },
              'RateLimit-Policy': {
                description: 'The active rate limit policy',
                schema: { type: 'string' },
              },
            },
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
          '500': {
            description: 'Unexpected server error',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
  },
  components: {
    schemas: {
      SaveFunnelRequest: {
        type: 'object',
        additionalProperties: false,
        required: ['websiteId', 'name', 'steps'],
        properties: {
          websiteId: { type: 'string', minLength: 1, maxLength: 64 },
          name: { type: 'string', minLength: 1, maxLength: 100 },
          steps: {
            type: 'array',
            minItems: 2,
            maxItems: 10,
            items: { $ref: '#/components/schemas/FunnelStepInput' },
          },
        },
      },
      FunnelStepInput: {
        type: 'object',
        additionalProperties: false,
        required: ['eventType'],
        properties: {
          eventType: {
            type: 'string',
            enum: [
              'page_view',
              'product_view',
              'add_to_cart',
              'remove_from_cart',
              'checkout_started',
              'purchase',
            ],
          },
        },
      },
      Funnel: {
        type: 'object',
        required: ['id', 'websiteId', 'name', 'createdAt', 'steps'],
        properties: {
          id: { type: 'string', format: 'uuid' },
          websiteId: { type: 'string' },
          name: { type: 'string' },
          createdAt: { type: 'string', format: 'date-time' },
          steps: {
            type: 'array',
            items: {
              allOf: [
                { $ref: '#/components/schemas/FunnelStepInput' },
                {
                  type: 'object',
                  required: ['position'],
                  properties: { position: { type: 'integer', minimum: 0 } },
                },
              ],
            },
          },
        },
      },
      FunnelResponse: {
        type: 'object',
        required: ['success', 'data'],
        properties: {
          success: { type: 'boolean', enum: [true] },
          data: { $ref: '#/components/schemas/Funnel' },
        },
      },
      FunnelsResponse: {
        type: 'object',
        required: ['success', 'data'],
        properties: {
          success: { type: 'boolean', enum: [true] },
          data: { type: 'array', items: { $ref: '#/components/schemas/Funnel' } },
        },
      },
      ConfiguredFunnelResultsResponse: {
        type: 'object',
        required: ['success', 'data'],
        properties: {
          success: { type: 'boolean', enum: [true] },
          data: {
            type: 'object',
            required: ['id', 'websiteId', 'name', 'steps', 'conversionRate'],
            properties: {
              id: { type: 'string', format: 'uuid' },
              websiteId: { type: 'string' },
              name: { type: 'string' },
              steps: {
                type: 'array',
                items: {
                  allOf: [
                    { $ref: '#/components/schemas/FunnelStepInput' },
                    {
                      type: 'object',
                      required: ['position', 'sessions', 'dropOffRate'],
                      properties: {
                        position: { type: 'integer', minimum: 0 },
                        sessions: { type: 'integer', minimum: 0 },
                        dropOffRate: { type: 'number', nullable: true },
                      },
                    },
                  ],
                },
              },
              conversionRate: { type: 'number', nullable: true },
            },
          },
        },
      },
      CreateWebsiteRequest: {
        type: 'object',
        additionalProperties: false,
        required: ['name', 'domain'],
        properties: {
          name: { type: 'string', minLength: 1, maxLength: 100 },
          domain: {
            type: 'string',
            maxLength: 253,
            example: 'shop.example.com',
            description:
              'Hostname only; URL schemes, ports, and paths are not accepted. The value is normalized to lowercase.',
          },
        },
      },
      Website: {
        type: 'object',
        required: ['id', 'name', 'domain', 'createdAt'],
        properties: {
          id: {
            type: 'string',
            maxLength: 64,
            example: 'site-shop-example-com-a1b2c3d4',
          },
          name: { type: 'string', example: 'Example Shop' },
          domain: { type: 'string', example: 'shop.example.com' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      WebsiteResponse: {
        type: 'object',
        required: ['success', 'data'],
        properties: {
          success: { type: 'boolean', example: true },
          data: { $ref: '#/components/schemas/Website' },
        },
      },
      WebsitesResponse: {
        type: 'object',
        required: ['success', 'data'],
        properties: {
          success: { type: 'boolean', example: true },
          data: {
            type: 'array',
            items: { $ref: '#/components/schemas/Website' },
          },
        },
      },
      HealthResponse: {
        type: 'object',
        required: ['success', 'data'],
        properties: {
          success: {
            type: 'boolean',
            example: true,
          },
          data: {
            type: 'object',
            required: ['status'],
            properties: {
              status: {
                type: 'string',
                example: 'ok',
              },
            },
          },
        },
      },
      EventPayload: {
        type: 'object',
        additionalProperties: false,
        required: [
          'eventId',
          'websiteId',
          'sessionId',
          'eventType',
          'path',
          'referrerDomain',
          'timestamp',
        ],
        properties: {
          eventId: {
            type: 'string',
            format: 'uuid',
            example: '550e8400-e29b-41d4-a716-446655440000',
          },
          websiteId: {
            type: 'string',
            minLength: 1,
            maxLength: 64,
            example: 'demo-store',
          },
          sessionId: {
            type: 'string',
            format: 'uuid',
            example: '650e8400-e29b-41d4-a716-446655440000',
          },
          eventType: {
            type: 'string',
            enum: [
              'page_view',
              'product_view',
              'add_to_cart',
              'remove_from_cart',
              'checkout_started',
              'purchase',
            ],
          },
          path: {
            type: 'string',
            minLength: 1,
            maxLength: 2048,
            example: '/products',
            description:
              'Relative route without query parameters, fragments, email addresses, or phone numbers.',
          },
          referrerDomain: {
            type: 'string',
            nullable: true,
            maxLength: 253,
            example: 'google.com',
            description: 'Hostname only; normalized to lowercase.',
          },
          timestamp: {
            type: 'string',
            format: 'date-time',
            example: '2026-11-26T10:00:00Z',
          },
        },
      },
      EventAcceptedResponse: {
        type: 'object',
        required: ['success', 'data'],
        properties: {
          success: {
            type: 'boolean',
            example: true,
          },
          data: {
            type: 'object',
            required: ['eventId', 'receivedAt'],
            properties: {
              eventId: {
                type: 'string',
                format: 'uuid',
                example: '550e8400-e29b-41d4-a716-446655440000',
              },
              receivedAt: {
                type: 'string',
                format: 'date-time',
                example: '2026-11-26T10:00:01Z',
              },
            },
          },
        },
      },
      ErrorResponse: {
        type: 'object',
        required: ['success', 'error'],
        properties: {
          success: {
            type: 'boolean',
            example: false,
          },
          error: {
            type: 'object',
            required: ['code', 'message'],
            properties: {
              code: {
                type: 'string',
                example: 'INTERNAL_SERVER_ERROR',
              },
              message: {
                type: 'string',
                example: 'Internal server error',
              },
            },
          },
        },
      },
    },
  },
} as const

export default openApiSpec
