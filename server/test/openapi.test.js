import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { app } from '../index.js'

test('exposes authentication endpoints in the OpenAPI document', async (t) => {
  const server = app.listen(0)
  await once(server, 'listening')
  t.after(() => new Promise((resolve) => server.close(resolve)))

  const response = await fetch(
    `http://127.0.0.1:${server.address().port}/openapi.json`,
  )
  const specification = await response.json()

  assert.equal(response.status, 200)
  assert.ok(specification.paths['/api/auth/register']?.post)
  assert.ok(specification.paths['/api/auth/login']?.post)
  assert.ok(specification.paths['/api/auth/login-admin']?.post)
  assert.ok(specification.paths['/api/auth/forgot-password']?.post)
  assert.ok(specification.paths['/api/auth/refresh']?.post)
  assert.ok(specification.paths['/api/auth/logout']?.post)
  assert.ok(specification.paths['/api/auth/me']?.get)
  assert.ok(specification.components.securitySchemes.refreshCookie)
})
