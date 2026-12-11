import AppError from '../exceptions/AppError.js'
import {
  addDecimals,
  alignDecimals,
  decimalToString,
  parseDecimal,
  subtractDecimals,
} from '../utils/decimal.js'

function sumDecimals(values) {
  return values.reduce(
    (total, value) => addDecimals(total, parseDecimal(value)),
    { units: 0n, scale: 0 },
  )
}

function compareDecimals(left, right) {
  const aligned = alignDecimals(left, right)
  if (aligned.left === aligned.right) return 0
  return aligned.left < aligned.right ? -1 : 1
}

function buildExpirationDate(receivedAt, shelfLifeDays) {
  if (shelfLifeDays === null || shelfLifeDays === undefined) return null
  return new Date(receivedAt.getTime() + shelfLifeDays * 24 * 60 * 60 * 1000)
}

function createInventoryService({ getDb }) {
  async function getProductRecipes(db, productId) {
    const recipes = await db.orm.public.ProductRecipe
      .where({ productId })
      .all()

    return Promise.all(
      recipes.map(async (recipe) => {
        const inventoryItem = await db.orm.public.InventoryItem
          .where({ id: recipe.inventoryItemId })
          .first()
        return { ...recipe, inventoryItem }
      }),
    )
  }

  async function validateRecipes(tx, recipes) {
    for (const recipe of recipes) {
      const item = await tx.orm.public.InventoryItem
        .where({ id: recipe.inventoryItemId })
        .first()
      if (!item) {
        throw new AppError(
          `Inventory item ${recipe.inventoryItemId} was not found`,
          404,
        )
      }
    }
  }

  async function replaceRecipes(tx, productId, recipes) {
    await validateRecipes(tx, recipes)
    await tx.orm.public.ProductRecipe.where({ productId }).deleteAll()
    for (const recipe of recipes) {
      await tx.orm.public.ProductRecipe.create({
        productId,
        inventoryItemId: recipe.inventoryItemId,
        quantity: String(recipe.quantity),
      })
    }
  }

  return {
    async listProducts() {
      const db = await getDb()
      const products = await db.orm.public.Product
        .orderBy((product) => product.name.asc())
        .all()

      return Promise.all(
        products.map(async (product) => ({
          ...product,
          recipes: await getProductRecipes(db, product.id),
        })),
      )
    },

    async createProduct({ name, price, recipes }) {
      const db = await getDb()
      return db.transaction(async (tx) => {
        const product = await tx.orm.public.Product.create({
          name,
          price: String(price),
        })
        await replaceRecipes(tx, product.id, recipes)
        return {
          ...product,
          recipes: await getProductRecipes(tx, product.id),
        }
      })
    },

    async updateProduct({ productId, ...changes }) {
      const db = await getDb()
      return db.transaction(async (tx) => {
        const product = await tx.orm.public.Product
          .where({ id: productId })
          .forNoKeyUpdate()
          .first()
        if (!product) throw new AppError('Product not found', 404)

        const { recipes, ...productChanges } = changes
        const updatedProduct =
          Object.keys(productChanges).length > 0
            ? await tx.orm.public.Product
                .where({ id: productId })
                .update(
                  productChanges.price === undefined
                    ? productChanges
                    : { ...productChanges, price: String(productChanges.price) },
                )
            : product

        if (recipes) await replaceRecipes(tx, productId, recipes)

        return {
          ...updatedProduct,
          recipes: await getProductRecipes(tx, productId),
        }
      })
    },

    async listInventoryItems() {
      const db = await getDb()
      return db.orm.public.InventoryItem
        .orderBy((item) => item.name.asc())
        .all()
    },

    async createInventoryItem({ name, unit, shelfLifeDays }) {
      const db = await getDb()
      return db.orm.public.InventoryItem.create({
        name,
        unit,
        shelfLifeDays: shelfLifeDays ?? null,
      })
    },

    async updateInventoryItem({ inventoryItemId, ...changes }) {
      const db = await getDb()
      const item = await db.orm.public.InventoryItem
        .where({ id: inventoryItemId })
        .first()
      if (!item) throw new AppError('Inventory item not found', 404)

      return db.orm.public.InventoryItem
        .where({ id: inventoryItemId })
        .update(changes)
    },

    async restock({
      inventoryItemId,
      quantity,
      receivedAt: receivedAtValue,
      expiresAt: expiresAtValue,
      notes,
      userId,
    }) {
      const db = await getDb()
      const amount = parseDecimal(String(quantity))
      if (amount.units <= 0n) {
        throw new AppError('Restock quantity must be greater than zero', 400)
      }

      return db.transaction(async (tx) => {
        const item = await tx.orm.public.InventoryItem
          .where({ id: inventoryItemId })
          .forNoKeyUpdate()
          .first()
        if (!item) throw new AppError('Inventory item not found', 404)

        const receivedAt = receivedAtValue ? new Date(receivedAtValue) : new Date()
        const expiresAt =
          expiresAtValue === null
            ? null
            : expiresAtValue
              ? new Date(expiresAtValue)
              : buildExpirationDate(receivedAt, item.shelfLifeDays)
        if (expiresAt && expiresAt.getTime() < receivedAt.getTime()) {
          throw new AppError('Expiration must not precede the received date', 400)
        }

        const stockBefore = parseDecimal(item.stock)
        const stockAfter = addDecimals(stockBefore, amount)
        const batch = await tx.orm.public.InventoryBatch.create({
          inventoryItemId,
          quantityReceived: decimalToString(amount),
          quantityRemaining: decimalToString(amount),
          receivedAt,
          expiresAt,
        })
        await tx.orm.public.InventoryItem
          .where({ id: inventoryItemId })
          .update({ stock: decimalToString(stockAfter) })
        const movement = await tx.orm.public.StockMovement.create({
          inventoryItemId,
          inventoryBatchId: batch.id,
          userId,
          type: 'RESTOCK',
          quantity: decimalToString(amount),
          stockBefore: decimalToString(stockBefore),
          stockAfter: decimalToString(stockAfter),
          notes: notes ?? null,
        })

        return { batch, movement }
      })
    },

    async listMovements({ inventoryItemId, type, limit }) {
      const db = await getDb()
      let movements = db.orm.public.StockMovement
      if (inventoryItemId !== undefined) {
        movements = movements.where({ inventoryItemId })
      }
      if (type !== undefined) movements = movements.where({ type })

      const rows = await movements
        .orderBy((movement) => movement.createdAt.desc())
        .limit(limit)
        .all()
      return Promise.all(
        rows.map(async (movement) => ({
          ...movement,
          inventoryItem: await db.orm.public.InventoryItem
            .where({ id: movement.inventoryItemId })
            .first(),
        })),
      )
    },

    async getExpiryReport() {
      const db = await getDb()
      return db.transaction(
        async (tx) => {
          const now = Date.now()
          const items = await tx.orm.public.InventoryItem
            .orderBy((item) => item.name.asc())
            .all()
          const report = await Promise.all(
            items.map(async (item) => {
              const batches = await tx.orm.public.InventoryBatch
                .where({ inventoryItemId: item.id })
                .all()
              const remainingBatches = batches.filter(
                (batch) =>
                  compareDecimals(parseDecimal(batch.quantityRemaining), {
                    units: 0n,
                    scale: 0,
                  }) > 0,
              )
              const expired = remainingBatches.filter(
                (batch) =>
                  batch.expiresAt !== null &&
                  new Date(batch.expiresAt).getTime() <= now,
              )
              const usable = remainingBatches.filter(
                (batch) =>
                  batch.expiresAt === null ||
                  new Date(batch.expiresAt).getTime() > now,
              )
              const batchStock = sumDecimals(
                remainingBatches.map((batch) => batch.quantityRemaining),
              )
              const untrackedDifference = subtractDecimals(
                parseDecimal(item.stock),
                batchStock,
              )
              if (untrackedDifference.units < 0n) {
                throw new AppError(
                  `Batch balances exceed aggregate stock for ${item.name}; reconcile inventory`,
                  409,
                )
              }
              const unknownExpiryStock =
                untrackedDifference.units > 0n
                  ? untrackedDifference
                  : { units: 0n, scale: 0 }
              const usableStock = sumDecimals(
                usable.map((batch) => batch.quantityRemaining),
              )

              return {
                inventoryItemId: item.id,
                name: item.name,
                unit: item.unit,
                expiredStock: decimalToString(
                  sumDecimals(expired.map((batch) => batch.quantityRemaining)),
                ),
                usableStock: decimalToString(usableStock),
                unknownExpiryStock: decimalToString(unknownExpiryStock),
                notExpiredStock: decimalToString(usableStock),
                batches: remainingBatches.map((batch) => ({
                  ...batch,
                  status:
                    batch.expiresAt === null
                      ? 'NO_EXPIRY'
                      : new Date(batch.expiresAt).getTime() <= now
                        ? 'EXPIRED'
                        : 'USABLE',
                })),
              }
            }),
          )

          return {
            asOf: new Date(now).toISOString(),
            items: report,
            totals: {
              expiredStock: decimalToString(
                sumDecimals(report.map((item) => item.expiredStock)),
              ),
              usableStock: decimalToString(
                sumDecimals(report.map((item) => item.usableStock)),
              ),
              unknownExpiryStock: decimalToString(
                sumDecimals(report.map((item) => item.unknownExpiryStock)),
              ),
              notExpiredStock: decimalToString(
                sumDecimals(report.map((item) => item.notExpiredStock)),
              ),
            },
          }
        },
        { isolationLevel: 'RepeatableRead' },
      )
    },

    async discardBatch({ batchId, quantity, notes, userId }) {
      const db = await getDb()
      const amount = parseDecimal(String(quantity))
      if (amount.units <= 0n) {
        throw new AppError('Discard quantity must be greater than zero', 400)
      }

      return db.transaction(async (tx) => {
        const batchReference = await tx.orm.public.InventoryBatch
          .where({ id: batchId })
          .first()
        if (!batchReference) throw new AppError('Inventory batch not found', 404)

        const item = await tx.orm.public.InventoryItem
          .where({ id: batchReference.inventoryItemId })
          .forNoKeyUpdate()
          .first()
        const batch = await tx.orm.public.InventoryBatch
          .where({ id: batchId })
          .forNoKeyUpdate()
          .first()
        if (!item || !batch) throw new AppError('Inventory batch not found', 404)
        const remaining = parseDecimal(batch.quantityRemaining)
        if (compareDecimals(amount, remaining) > 0) {
          throw new AppError('Discard quantity exceeds the batch quantity', 409)
        }

        const stockBefore = parseDecimal(item.stock)
        if (compareDecimals(amount, stockBefore) > 0) {
          throw new AppError('Discard quantity exceeds total inventory stock', 409)
        }
        const stockAfter = subtractDecimals(stockBefore, amount)
        const quantityRemaining = subtractDecimals(remaining, amount)
        await tx.orm.public.InventoryBatch
          .where({ id: batchId })
          .update({ quantityRemaining: decimalToString(quantityRemaining) })
        await tx.orm.public.InventoryItem
          .where({ id: item.id })
          .update({ stock: decimalToString(stockAfter) })
        return tx.orm.public.StockMovement.create({
          inventoryItemId: item.id,
          inventoryBatchId: batchId,
          userId,
          type: 'WASTE',
          quantity: decimalToString({
            units: -amount.units,
            scale: amount.scale,
          }),
          stockBefore: decimalToString(stockBefore),
          stockAfter: decimalToString(stockAfter),
          notes: notes ?? null,
        })
      })
    },
  }
}

export { createInventoryService }
