import Joi from 'joi'

const idParams = (name) =>
  Joi.object({
    [name]: Joi.number().integer().positive().max(2147483647).required(),
  })

const recipeSchema = Joi.object({
  inventoryItemId: Joi.number().integer().positive().max(2147483647).required(),
  quantity: Joi.number().positive().max(9999999999.999).precision(3).required(),
}).required()

const productFields = {
  name: Joi.string().trim().min(1).max(100),
  price: Joi.number().min(0).max(9999999999.99).precision(2),
  isActive: Joi.boolean(),
  recipes: Joi.array().items(recipeSchema).min(1).max(100).unique('inventoryItemId'),
}

const createProductSchema = Joi.object({
  name: productFields.name.required(),
  price: productFields.price.required(),
  recipes: productFields.recipes.required(),
})

const updateProductSchema = Joi.object(productFields).min(1)

const createInventoryItemSchema = Joi.object({
  name: Joi.string().trim().min(1).max(100).required(),
  unit: Joi.string().trim().min(1).max(30).required(),
  shelfLifeDays: Joi.number().integer().min(1).max(36500).allow(null),
})

const updateInventoryItemSchema = Joi.object({
  name: Joi.string().trim().min(1).max(100),
  unit: Joi.string().trim().min(1).max(30),
  shelfLifeDays: Joi.number().integer().min(1).max(36500).allow(null),
}).min(1)

const restockSchema = Joi.object({
  quantity: Joi.number().positive().max(9999999999.999).precision(3).required(),
  receivedAt: Joi.date().iso(),
  expiresAt: Joi.date().iso().allow(null),
  notes: Joi.string().trim().max(500).allow(null),
})

const listMovementsSchema = Joi.object({
  inventoryItemId: Joi.number().integer().positive().max(2147483647),
  type: Joi.string().valid('RESTOCK', 'SALE', 'ADJUSTMENT', 'WASTE'),
  limit: Joi.number().integer().min(1).max(200).default(50),
})

const discardBatchSchema = Joi.object({
  quantity: Joi.number().positive().max(9999999999.999).precision(3).required(),
  notes: Joi.string().trim().max(500).allow(null),
})

export {
  createInventoryItemSchema,
  createProductSchema,
  discardBatchSchema,
  idParams,
  listMovementsSchema,
  restockSchema,
  updateInventoryItemSchema,
  updateProductSchema,
}
