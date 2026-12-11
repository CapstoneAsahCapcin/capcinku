import { randomUUID } from 'node:crypto'
import AppError from '../exceptions/AppError.js'

function parseDecimal(value) {
  const match = /^([+-]?)(\d+)(?:\.(\d+))?$/.exec(String(value))
  if (!match) {
    throw new AppError('A stored decimal value is invalid', 500)
  }

  const fraction = match[3] || ''
  const sign = match[1] === '-' ? -1n : 1n
  return {
    units: sign * BigInt(`${match[2]}${fraction}`),
    scale: fraction.length,
  }
}

function decimalToString({ units, scale }) {
  const negative = units < 0n
  const digits = (negative ? -units : units).toString().padStart(scale + 1, '0')
  if (scale === 0) return `${negative ? '-' : ''}${digits}`

  const integer = digits.slice(0, -scale)
  const fraction = digits.slice(-scale).replace(/0+$/, '')
  return `${negative ? '-' : ''}${integer}${fraction ? `.${fraction}` : ''}`
}

function alignDecimals(left, right) {
  const scale = Math.max(left.scale, right.scale)
  return {
    left: left.units * 10n ** BigInt(scale - left.scale),
    right: right.units * 10n ** BigInt(scale - right.scale),
    scale,
  }
}

function addDecimals(left, right) {
  const aligned = alignDecimals(left, right)
  return { units: aligned.left + aligned.right, scale: aligned.scale }
}

function subtractDecimals(left, right) {
  const aligned = alignDecimals(left, right)
  return { units: aligned.left - aligned.right, scale: aligned.scale }
}

function multiplyDecimal(value, multiplier) {
  return { units: value.units * BigInt(multiplier), scale: value.scale }
}

function toMoneyCents(value) {
  const decimal = parseDecimal(value)
  if (decimal.units < 0n) {
    throw new AppError('Amounts must not be negative', 400)
  }

  if (decimal.scale <= 2) {
    return decimal.units * 10n ** BigInt(2 - decimal.scale)
  }

  const divisor = 10n ** BigInt(decimal.scale - 2)
  const remainder = decimal.units % divisor
  const rounded = decimal.units / divisor
  return rounded + (remainder * 2n >= divisor ? 1n : 0n)
}

function centsToString(cents) {
  const whole = cents / 100n
  const fraction = (cents % 100n).toString().padStart(2, '0')
  return `${whole}.${fraction}`
}

function createTransactionService({ getDb }) {
  return {
    async createTransaction({ userId, items, amountPaid, paymentMethod }) {
      const db = await getDb()

      return db.transaction(async (tx) => {
        const products = []
        let totalCents = 0n
        const inventoryUsage = new Map()

        for (const item of [...items].sort((a, b) => a.productId - b.productId)) {
          const product = await tx.orm.public.Product
            .where({ id: item.productId, isActive: true })
            .forNoKeyUpdate()
            .first()

          if (!product) {
            throw new AppError(`Product ${item.productId} is not available`, 404)
          }

          const priceCents = toMoneyCents(product.price)
          const subtotalCents = priceCents * BigInt(item.quantity)
          totalCents += subtotalCents
          products.push({ ...item, product, priceCents, subtotalCents })

          const recipes = await tx.orm.public.ProductRecipe
            .where({ productId: product.id })
            .all()

          for (const recipe of recipes) {
            const required = multiplyDecimal(
              parseDecimal(recipe.quantity),
              item.quantity,
            )
            const current = inventoryUsage.get(recipe.inventoryItemId)
            inventoryUsage.set(
              recipe.inventoryItemId,
              current ? addDecimals(current, required) : required,
            )
          }
        }

        const paidCents = toMoneyCents(amountPaid)
        if (paidCents < totalCents) {
          throw new AppError('Payment must cover the transaction total', 400)
        }
        if (paymentMethod === 'CASHLESS' && paidCents !== totalCents) {
          throw new AppError('Cashless payment must equal the transaction total', 400)
        }

        const inventoryUpdates = []
        for (const inventoryItemId of [...inventoryUsage.keys()].sort((a, b) => a - b)) {
          const item = await tx.orm.public.InventoryItem
            .where({ id: inventoryItemId })
            .forNoKeyUpdate()
            .first()
          const required = inventoryUsage.get(inventoryItemId)

          if (!item) {
            throw new AppError('A product recipe references missing inventory', 500)
          }

          const stock = parseDecimal(item.stock)
          const comparison = alignDecimals(stock, required)
          if (comparison.left < comparison.right) {
            throw new AppError(`Insufficient stock for ${item.name}`, 409)
          }

          inventoryUpdates.push({
            item,
            required,
            stockAfter: subtractDecimals(stock, required),
          })
        }

        const transaction = await tx.orm.public.Transaction.create({
          transactionNumber: `TRX-${randomUUID()}`,
          userId,
          totalPrice: centsToString(totalCents),
          amountPaid: centsToString(paidCents),
          changeAmount: centsToString(
            paymentMethod === 'CASH' ? paidCents - totalCents : 0n,
          ),
          paymentMethod,
          status: 'COMPLETED',
        })

        const details = []
        for (const item of products) {
          const detail = await tx.orm.public.TransactionDetail.create({
            transactionId: transaction.id,
            productId: item.product.id,
            quantity: item.quantity,
            price: centsToString(item.priceCents),
            subtotal: centsToString(item.subtotalCents),
          })
          details.push({ ...detail, productName: item.product.name })
        }

        for (const update of inventoryUpdates) {
          await tx.orm.public.InventoryItem
            .where({ id: update.item.id })
            .update({ stock: decimalToString(update.stockAfter) })
          await tx.orm.public.StockMovement.create({
            inventoryItemId: update.item.id,
            userId,
            transactionId: transaction.id,
            type: 'SALE',
            quantity: decimalToString({
              units: -update.required.units,
              scale: update.required.scale,
            }),
            stockBefore: decimalToString(parseDecimal(update.item.stock)),
            stockAfter: decimalToString(update.stockAfter),
          })
        }

        return { ...transaction, details }
      })
    },

    async createTransactionRecap({ transactionId, userId, ...recap }) {
      const db = await getDb()

      return db.transaction(async (tx) => {
        const transaction = await tx.orm.public.Transaction
          .where({ id: transactionId, userId })
          .forNoKeyUpdate()
          .first()

        if (!transaction) {
          throw new AppError('Transaction not found', 404)
        }

        const existingRecap = await tx.orm.public.DailyTransactionRecap
          .where({ transactionId })
          .first()
        if (existingRecap) {
          throw new AppError('A recap already exists for this transaction', 409)
        }

        return tx.orm.public.DailyTransactionRecap.create({
          transactionId,
          userId,
          actualMoneyInCash: centsToString(toMoneyCents(recap.actualMoneyInCash)),
          actualMoneyInCashless: centsToString(
            toMoneyCents(recap.actualMoneyInCashless),
          ),
          totalSales: centsToString(toMoneyCents(recap.totalSales)),
          recordedCashPayment: centsToString(
            toMoneyCents(recap.recordedCashPayment),
          ),
          recordedCashlessPayment: centsToString(
            toMoneyCents(recap.recordedCashlessPayment),
          ),
          totalCincauSold: decimalToString(parseDecimal(recap.totalCincauSold)),
          note: recap.note ?? null,
        })
      })
    },
  }
}

export { createTransactionService }
