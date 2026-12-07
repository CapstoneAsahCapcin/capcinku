import 'dotenv/config'

import cors from 'cors'
import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import Joi from 'joi'
import { Scalar } from '@scalar/express-api-reference'
import swaggerJsdoc from 'swagger-jsdoc'
import createAuthRouter from './src/routes/auth.routes.js'
import errorHandler from './src/middlewares/errorHandler.js'

const app = express()
const port = process.env.PORT || 3000
const __dirname = path.dirname(fileURLToPath(import.meta.url))

const submissionSchema = Joi.object({
  name: Joi.string().trim().min(1).max(100).required(),
  email: Joi.string().trim().email({ tlds: { allow: false } }).required(),
  message: Joi.string().trim().min(10).max(500).required(),
})

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials: true,
  }),
)
app.use(express.json())
app.use('/api/auth', createAuthRouter())

const options = {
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
    },
  },
  apis: [path.join(__dirname, 'src/routes/**/*.js')],
}

const openapiSpecification = swaggerJsdoc(options);
app.get('/openapi.json', (_req, res) => {
  res.json(openapiSpecification);
});

app.use(
  '/reference',
  Scalar({
    url: '/openapi.json',
  }),
)

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.use(errorHandler)

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  app.listen(port, () => {
    console.log(`Server listening on port ${port}`)
  })
}

export { app }
