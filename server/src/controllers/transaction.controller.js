function createTransactionController(transactionService) {
  return {
    createTransaction: async (req, res) => {
      const transaction = await transactionService.createTransaction({
        ...req.body,
        userId: req.user.id,
      })
      return res.status(201).json({ transaction })
    },

    createTransactionRecap: async (req, res) => {
      const recap = await transactionService.createTransactionRecap({
        ...req.body,
        transactionId: req.params.transactionId,
        userId: req.user.id,
      })
      return res.status(201).json({ recap })
    },
  }
}

export { createTransactionController }
