import path from 'node:path'
import { fileURLToPath } from "node:url";


function configureOpenApiDoc() {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  
  return {
    definition: {
      openapi: '3.0.0',
      info: {
        title: 'Capcinku API',
        version: '1.0.0',
      },
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
          refreshCookie: {
            type: 'apiKey',
            in: 'cookie',
            name: 'capcinku_refresh',
          },
        },
        schemas: {
          RegisterRequest: {
            type: 'object',
            additionalProperties: false,
            properties: {
              name: {
                type: 'string',
                minLength: 1,
                maxLength: 100,
                nullable: true,
              },
              email: { type: 'string', format: 'email', maxLength: 254 },
              password: { type: 'string', minLength: 8, maxLength: 128 },
            },
            required: ['email', 'password'],
          },
          LoginRequest: {
            type: 'object',
            additionalProperties: false,
            properties: {
              email: { type: 'string', format: 'email', maxLength: 254 },
              password: { type: 'string', minLength: 8, maxLength: 128 },
            },
            required: ['email', 'password'],
          },
          EmailRequest: {
            type: 'object',
            additionalProperties: false,
            properties: {
              email: { type: 'string', format: 'email', maxLength: 254 },
            },
            required: ['email'],
          },
          ChangeUserPasswordRequest: {
            type: 'object',
            additionalProperties: false,
            properties: {
              userId: { type: 'integer', minimum: 1 },
              newPassword: { type: 'string', minLength: 8, maxLength: 128 },
            },
            required: ['userId', 'newPassword'],
          },
          AuthUser: {
            type: 'object',
            properties: {
              id: { type: 'integer' },
              email: { type: 'string', format: 'email' },
              name: { type: 'string', nullable: true },
              role: { type: 'string', enum: ['admin', 'employee'] },
              advancedModeEnabled: { type: 'boolean' },
            },
            required: ['id', 'email', 'name', 'role', 'advancedModeEnabled'],
          },
          AuthSession: {
            type: 'object',
            properties: {
              accessToken: { type: 'string' },
              tokenType: { type: 'string', enum: ['Bearer'] },
              expiresIn: { type: 'integer', minimum: 1 },
              user: { $ref: '#/components/schemas/AuthUser' },
            },
            required: ['accessToken', 'tokenType', 'expiresIn', 'user'],
          },
          ForgotPasswordResponse: {
            type: 'object',
            properties: {
              message: { type: 'string' },
            },
            required: ['message'],
          },
          ValidationErrorResponse: {
            type: 'object',
            properties: {
              message: { type: 'string', enum: ['Validation failed'] },
              errors: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    field: { type: 'string' },
                    message: { type: 'string' },
                  },
                  required: ['field', 'message'],
                },
              },
            },
            required: ['message', 'errors'],
          },
          ErrorResponse: {
            type: 'object',
            properties: {
              message: { type: 'string' },
            },
            required: ['message'],
          },
        },
      },
    },
    apis: [path.join(__dirname, '../routes/**/*.js')],
  }
}

export default configureOpenApiDoc