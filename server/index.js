const cors = require('cors')
const express = require('express')
const Joi = require('joi')

const app = express()
const port = process.env.PORT || 3000

const submissionSchema = Joi.object({
  name: Joi.string().trim().min(1).max(100).required(),
  email: Joi.string().trim().email({ tlds: { allow: false } }).required(),
  message: Joi.string().trim().min(10).max(500).required(),
})

app.use(cors())
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.post('/api/contact', (req, res) => {
  const { error, value } = submissionSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  })

  if (error) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message,
      })),
    })
  }

  return res.status(201).json({
    message: `Thanks, ${value.name}. We have received your message.`,
  })
})

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Server listening on port ${port}`)
  })
}

module.exports = { app }
