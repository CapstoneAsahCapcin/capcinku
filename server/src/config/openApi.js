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
          CreateTransactionItemDTO: {
            type: 'object',
            additionalProperties: false,
            properties: {
              productId: { type: 'integer', minimum: 1 },
              quantity: { type: 'integer', minimum: 1 },
            },
            required: ['productId', 'quantity'],
          },
          CreateTransactionRequestDTO: {
            type: 'object',
            additionalProperties: false,
            properties: {
              items: {
                type: 'array',
                minItems: 1,
                maxItems: 100,
                items: { $ref: '#/components/schemas/CreateTransactionItemDTO' },
              },
              amountPaid: { type: 'number', minimum: 0, maximum: 9999999999.99 },
              paymentMethod: { type: 'string', enum: ['CASH', 'CASHLESS'] },
            },
            required: ['items', 'amountPaid', 'paymentMethod'],
          },
          TransactionDetailDTO: {
            type: 'object',
            properties: {
              id: { type: 'integer' },
              transactionId: { type: 'integer' },
              productId: { type: 'integer' },
              productName: { type: 'string' },
              quantity: { type: 'integer' },
              price: { type: 'string', pattern: '^-?\\d+(\\.\\d+)?$' },
              subtotal: { type: 'string', pattern: '^-?\\d+(\\.\\d+)?$' },
              createdAt: { type: 'string', format: 'date-time' },
            },
            required: [
              'id',
              'transactionId',
              'productId',
              'productName',
              'quantity',
              'price',
              'subtotal',
              'createdAt',
            ],
          },
          TransactionDTO: {
            type: 'object',
            properties: {
              id: { type: 'integer' },
              transactionNumber: { type: 'string' },
              userId: { type: 'integer' },
              totalPrice: { type: 'string', pattern: '^-?\\d+(\\.\\d+)?$' },
              amountPaid: { type: 'string', pattern: '^-?\\d+(\\.\\d+)?$' },
              changeAmount: { type: 'string', pattern: '^-?\\d+(\\.\\d+)?$' },
              paymentMethod: { type: 'string', enum: ['CASH', 'CASHLESS'] },
              status: { type: 'string', enum: ['COMPLETED', 'CANCELLED'] },
              createdAt: { type: 'string', format: 'date-time' },
              details: {
                type: 'array',
                items: { $ref: '#/components/schemas/TransactionDetailDTO' },
              },
            },
            required: [
              'id',
              'transactionNumber',
              'userId',
              'totalPrice',
              'amountPaid',
              'changeAmount',
              'paymentMethod',
              'status',
              'createdAt',
              'details',
            ],
          },
          CreateTransactionResponseDTO: {
            type: 'object',
            properties: {
              transaction: { $ref: '#/components/schemas/TransactionDTO' },
            },
            required: ['transaction'],
          },
          CreateTransactionRecapRequestDTO: {
            type: 'object',
            additionalProperties: false,
            properties: {
              actualMoneyInCash: { type: 'number', minimum: 0, maximum: 9999999999.99 },
              actualMoneyInCashless: { type: 'number', minimum: 0, maximum: 9999999999.99 },
              totalSales: { type: 'number', minimum: 0, maximum: 9999999999.99 },
              recordedCashPayment: { type: 'number', minimum: 0, maximum: 9999999999.99 },
              recordedCashlessPayment: { type: 'number', minimum: 0, maximum: 9999999999.99 },
              totalCincauSold: { type: 'number', minimum: 0, maximum: 9999999999.999 },
              note: { type: 'string', maxLength: 500, nullable: true },
            },
            required: [
              'actualMoneyInCash',
              'actualMoneyInCashless',
              'totalSales',
              'recordedCashPayment',
              'recordedCashlessPayment',
              'totalCincauSold',
            ],
          },
          TransactionRecapDTO: {
            type: 'object',
            properties: {
              id: { type: 'integer' },
              transactionId: { type: 'integer' },
              userId: { type: 'integer' },
              actualMoneyInCash: { type: 'string', pattern: '^-?\\d+(\\.\\d+)?$' },
              actualMoneyInCashless: { type: 'string', pattern: '^-?\\d+(\\.\\d+)?$' },
              totalSales: { type: 'string', pattern: '^-?\\d+(\\.\\d+)?$' },
              recordedCashPayment: { type: 'string', pattern: '^-?\\d+(\\.\\d+)?$' },
              recordedCashlessPayment: { type: 'string', pattern: '^-?\\d+(\\.\\d+)?$' },
              totalCincauSold: { type: 'string', pattern: '^-?\\d+(\\.\\d+)?$' },
              note: { type: 'string', nullable: true },
              createdAt: { type: 'string', format: 'date-time' },
            },
            required: [
              'id',
              'transactionId',
              'userId',
              'actualMoneyInCash',
              'actualMoneyInCashless',
              'totalSales',
              'recordedCashPayment',
              'recordedCashlessPayment',
              'totalCincauSold',
              'note',
              'createdAt',
            ],
          },
          CreateTransactionRecapResponseDTO: {
            type: 'object',
            properties: {
              recap: { $ref: '#/components/schemas/TransactionRecapDTO' },
            },
            required: ['recap'],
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