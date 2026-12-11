import express from 'express'
import authenticate from '../middlewares/authenticate.js'
import authorize, { ROLES } from '../middlewares/authorize.js'
import validate from '../middlewares/validate.js'
import { createTransactionController } from '../controllers/transaction.controller.js'
import { createTransactionService } from '../services/transaction.service.js'
import { createAuthService } from '../services/auth.service.js'
import {
  createTransactionSchema,
  transactionIdParamsSchema,
  createTransactionRecapSchema,
} from '../validations/transaction.validation.js'

let prismaDbPromise

function getPrismaDb() {
  if (!prismaDbPromise) {
    prismaDbPromise = import('../prisma/db.ts')
      .then(({ db }) => db)
      .catch((error) => {
        prismaDbPromise = undefined
        throw error
      })
  }

  return prismaDbPromise
}

function createTransactionRouter(options = {}) {
  const getDb = options.getDb || getPrismaDb
  const authService = createAuthService({
    getDb,
    getAccessSecret: options.getAccessSecret || (() => process.env.JWT_SECRET),
    getRefreshSecret:
      options.getRefreshSecret || (() => process.env.JWT_REFRESH_SECRET),
  })
  const authenticateToken =
    options.authenticateAccessToken || authService.authenticateAccessToken
  const transactionService = createTransactionService({ getDb })
  const controller = createTransactionController(transactionService)
  const router = express.Router()

  /**
   * @openapi
   * /api/transactions:
   *   post:
   *     summary: Membuat transaksi penjualan
   *     tags: [Transaksi]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/CreateTransactionRequestDTO'
   *     responses:
   *       201:
   *         description: Transaksi beserta detail dan mutasi stok berhasil dibuat.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/CreateTransactionResponseDTO'
   *       400:
   *         description: Data transaksi atau pembayaran tidak valid.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ValidationErrorResponse'
   *       401:
   *         description: Access token tidak valid atau tidak ada.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ErrorResponse'
   *       403:
   *         description: Hanya pegawai yang dapat membuat transaksi.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ErrorResponse'
   *       404:
   *         description: Produk tidak ditemukan atau tidak aktif.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ErrorResponse'
   *       409:
   *         description: Stok tidak mencukupi.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ErrorResponse'
   */
  router.post(
    '/',
    authenticate(authenticateToken),
    authorize([ROLES.USER]),
    validate(createTransactionSchema),
    controller.createTransaction,
  )

  /**
   * @openapi
   * /api/transactions/{transactionId}/recap:
   *   post:
   *     summary: Mencatat rekap aktual untuk transaksi
   *     tags: [Transaksi]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: transactionId
   *         required: true
   *         schema: { type: integer, minimum: 1 }
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/CreateTransactionRecapRequestDTO'
   *     responses:
   *       201:
   *         description: Rekap transaksi berhasil dibuat.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/CreateTransactionRecapResponseDTO'
   *       400:
   *         description: Data rekap tidak valid.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ValidationErrorResponse'
   *       401:
   *         description: Access token tidak valid atau tidak ada.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ErrorResponse'
   *       403:
   *         description: Hanya pegawai yang dapat membuat rekap.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ErrorResponse'
   *       404:
   *         description: Transaksi tidak ditemukan.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ErrorResponse'
   *       409:
   *         description: Rekap untuk transaksi ini sudah ada.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ErrorResponse'
   */
  router.post(
    '/:transactionId/recap',
    authenticate(authenticateToken),
    authorize([ROLES.USER]),
    validate(transactionIdParamsSchema, 'params'),
    validate(createTransactionRecapSchema),
    controller.createTransactionRecap,
  )

  return router
}

export default createTransactionRouter
