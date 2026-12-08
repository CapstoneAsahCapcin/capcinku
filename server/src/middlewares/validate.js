function validate(schema, location = 'body') {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[location], {
      abortEarly: false,
      stripUnknown: location === 'body',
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

    req[location] = value
    return next()
  }
}

export default validate
