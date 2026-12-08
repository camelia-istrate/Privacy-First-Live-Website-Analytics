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
  ],
  paths: {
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
  },
  components: {
    schemas: {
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
