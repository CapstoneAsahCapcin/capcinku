import AppError from '../exceptions/AppError.js'

const ALLOWED_ROLES = new Set(['admin', 'employee'])

function authorize(roles) {
  if (!Array.isArray(roles) || roles.length === 0 || roles.some((role) => !ALLOWED_ROLES.has(role))) {
    throw new TypeError('authorize requires one or more valid roles')
  }

  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401))
    }

    if (!roles.includes(req.user.role)) {
      return next(new AppError('Forbidden', 403))
    }

    return next()
  }
}

export default authorize
