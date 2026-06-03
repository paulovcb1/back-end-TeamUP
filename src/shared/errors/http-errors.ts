import { AppError } from './AppError'

export const NotFoundError = (resource: string) =>
  new AppError(`${resource} not found`, 404, 'NOT_FOUND')

export const UnauthorizedError = (message = 'Unauthorized') =>
  new AppError(message, 401, 'UNAUTHORIZED')

export const ForbiddenError = (message = 'Forbidden') =>
  new AppError(message, 403, 'FORBIDDEN')

export const ConflictError = (message: string) =>
  new AppError(message, 409, 'CONFLICT')

export const BadRequestError = (message: string) =>
  new AppError(message, 400, 'BAD_REQUEST')

export const UnprocessableError = (message: string) =>
  new AppError(message, 422, 'UNPROCESSABLE')
