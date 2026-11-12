const { after, before, test } = require('node:test')
const assert = require('node:assert/strict')
const { once } = require('node:events')

const { app } = require('../index')

let server
let baseUrl

before(async () => {
  server = app.listen(0)
  await once(server, 'listening')
  baseUrl = `http://127.0.0.1:${server.address().port}`
})

after(() => {
  server.close()
})

test('accepts valid contact submission', async () => {
  const response = await fetch(`${baseUrl}/api/contact`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: 'Alex',
      email: 'alex@example.com',
      message: 'I would like to learn more about your app.',
    }),
  })

  assert.equal(response.status, 201)
  const payload = await response.json()
  assert.match(payload.message, /Thanks, Alex/)
})

test('rejects invalid contact submission', async () => {
  const response = await fetch(`${baseUrl}/api/contact`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: '',
      email: 'invalid-email',
      message: 'short',
    }),
  })

  assert.equal(response.status, 400)
  const payload = await response.json()
  assert.equal(payload.message, 'Validation failed')
  assert.ok(Array.isArray(payload.errors))
  assert.ok(payload.errors.length >= 3)
})
