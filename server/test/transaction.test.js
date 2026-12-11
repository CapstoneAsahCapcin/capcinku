import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import express from 'express'

import createTransactionRouter from '../src/routes/transaction.routes.js'
import errorHandler from '../src/middlewares/errorHandler.js'

function createTestApi({ role = 'employee' } = {}) {
  const records = {
    products: [{ id: 7, name: 'Cincau', price: '12.50', isActive: true }],
    productRecipes: [{ id: 1, productId: 7, inventoryItemId: 3, quantity: '0.25' }],
    inventoryItems: [{ id: 3, name: 'Cincau', stock: '2' }],
    transactions: [],
    transactionDetails: [],
    stockMovements: [],
    recaps: [],
  }
  const modelNames = {
    Product: 'products',
    ProductRecipe: 'productRecipes',
    InventoryItem: 'inventoryItems',
    Transaction: 'transactions',
    TransactionDetail: 'transactionDetails',
    StockMovement: 'stockMovements',
    DailyTransactionRecap: 'recaps',
  }
  const models = Object.fromEntries(
    Object.entries(modelNames).map(([modelName, recordName]) => {
      const collection = records[recordName]
      return [
        modelName,
        {
          where(criteria) {
            const matches = () =>
              collection.filter((record) =>
                Object.entries(criteria).every(
                  ([key, value]) => record[key] === value,
                ),
              )
            const query = {
              first: async () => matches()[0] || null,
              all: async () => matches(),
              forNoKeyUpdate: () => query,
              update: async (data) => {
                for (const record of matches()) Object.assign(record, data)
              },
            }
            return query
          },
          create: async (data) => {
            const record = {
              id: collection.reduce((highest, item) => Math.max(highest, item.id), 0) + 1,
              ...data,
            }
            collection.push(record)
            return record
          },
        },
      ]
    }),
  )

  const db = {
    orm: { public: models },
    transaction: async (callback) => {
      const snapshots = Object.fromEntries(
        Object.entries(records).map(([name, collection]) => [
          name,
          collection.map((record) => ({ ...record })),
        ]),
      )

      try {
        return await callback(db)
      } catch (error) {
        for (const [name, collection] of Object.entries(records)) {
          collection.splice(0, collection.length, ...snapshots[name])
        }
        throw error
      }
    },
  }

  const app = express()
  app.use(express.json())
  app.use(
    '/api/transactions',
    createTransactionRouter({
      getDb: async () => db,
      authenticateAccessToken: async (token) => {
        if (token === 'valid-token') return { id: 42, role }
        if (token === 'other-user-token') return { id: 99, role: 'employee' }
        throw new Error('Invalid token')
      },
    }),
  )
  app.use(errorHandler)
  const server = app.listen(0)

  return {
    app,
    records,
    server,
    ready: once(server, 'listening'),
  }
}

function transactionRequest(api, path, body, token = 'valid-token') {
  return fetch(`http://127.0.0.1:${api.server.address().port}/api/transactions${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })
}

test('creates a transaction, decrements stock, and records its recap', async (t) => {
  const api = createTestApi()
  await api.ready
  t.after(() => new Promise((resolve) => api.server.close(resolve)))

  const response = await transactionRequest(api, '', {
    items: [{ productId: 7, quantity: 2 }],
    amountPaid: 30,
    paymentMethod: 'CASH',
    userId: 999,
  })

  assert.equal(response.status, 201)
  const { transaction } = await response.json()
  assert.equal(transaction.userId, 42)
  assert.equal(transaction.totalPrice, '25.00')
  assert.equal(transaction.changeAmount, '5.00')
  assert.equal(transaction.details[0].subtotal, '25.00')
  assert.equal(api.records.inventoryItems[0].stock, '1.5')
  assert.equal(api.records.stockMovements[0].quantity, '-0.5')

  const anotherEmployeesRecap = await transactionRequest(
    api,
    `/${transaction.id}/recap`,
    {
      actualMoneyInCash: 25,
      actualMoneyInCashless: 0,
      totalSales: 25,
      recordedCashPayment: 25,
      recordedCashlessPayment: 0,
      totalCincauSold: 2,
    },
    'other-user-token',
  )
  assert.equal(anotherEmployeesRecap.status, 404)

  const recapResponse = await transactionRequest(
    api,
    `/${transaction.id}/recap`,
    {
      actualMoneyInCash: 25,
      actualMoneyInCashless: 0,
      totalSales: 25,
      recordedCashPayment: 25,
      recordedCashlessPayment: 0,
      totalCincauSold: 2,
      note: 'Tutup kasir',
      userId: 999,
    },
  )

  assert.equal(recapResponse.status, 201)
  const { recap } = await recapResponse.json()
  assert.equal(recap.userId, 42)
  assert.equal(recap.transactionId, transaction.id)
  assert.equal(recap.totalCincauSold, '2')

  const duplicateRecap = await transactionRequest(
    api,
    `/${transaction.id}/recap`,
    {
      actualMoneyInCash: 25,
      actualMoneyInCashless: 0,
      totalSales: 25,
      recordedCashPayment: 25,
      recordedCashlessPayment: 0,
      totalCincauSold: 2,
    },
  )
  assert.equal(duplicateRecap.status, 409)
})

test('rejects invalid payment and insufficient stock without creating a transaction', async (t) => {
  const api = createTestApi()
  await api.ready
  t.after(() => new Promise((resolve) => api.server.close(resolve)))

  const invalidPayment = await transactionRequest(api, '', {
    items: [{ productId: 7, quantity: 2 }],
    amountPaid: 20,
    paymentMethod: 'CASH',
  })
  assert.equal(invalidPayment.status, 400)
  assert.equal(api.records.transactions.length, 0)

  const insufficientStock = await transactionRequest(api, '', {
    items: [{ productId: 7, quantity: 9 }],
    amountPaid: 112.5,
    paymentMethod: 'CASH',
  })
  assert.equal(insufficientStock.status, 409)
  assert.equal(api.records.transactions.length, 0)
  assert.equal(api.records.inventoryItems[0].stock, '2')
})

test('rejects transaction requests from admins', async (t) => {
  const api = createTestApi({ role: 'admin' })
  await api.ready
  t.after(() => new Promise((resolve) => api.server.close(resolve)))

  const response = await transactionRequest(api, '', {
    items: [{ productId: 7, quantity: 1 }],
    amountPaid: 12.5,
    paymentMethod: 'CASH',
  })

  assert.equal(response.status, 403)
  assert.equal(api.records.transactions.length, 0)
})
