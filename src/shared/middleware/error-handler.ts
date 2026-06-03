import { FastifyError, FastifyRequest, FastifyReply } from 'fastify'
import { AppError } from '../errors/AppError'

export function errorHandler(
  error: FastifyError | AppError | Error,
  _request: FastifyRequest,
  reply: FastifyReply,
): void {
  if (error instanceof AppError) {
    reply.status(error.statusCode).send({
      error: {
        code: error.code,
        message: error.message,
      },
    })
    return
  }

  const fastifyError = error as FastifyError
  if (fastifyError.validation) {
    reply.status(422).send({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
        details: fastifyError.validation,
      },
    })
    return
  }

  if (fastifyError.statusCode === 400) {
    reply.status(400).send({
      error: {
        code: 'BAD_REQUEST',
        message: error.message,
      },
    })
    return
  }

  reply.log.error(error)
  reply.status(500).send({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Internal server error',
    },
  })
}
