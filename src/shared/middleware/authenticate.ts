import { FastifyRequest, FastifyReply } from 'fastify'
import { verifyAccessToken } from '../utils/jwt'
import { UnauthorizedError } from '../errors/http-errors'

export async function authenticate(request: FastifyRequest, _reply: FastifyReply): Promise<void> {
  const authHeader = request.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw UnauthorizedError('Missing or invalid authorization header')
  }

  const token = authHeader.slice(7)
  const payload = verifyAccessToken(token)
  request.user = { id: payload.id, email: payload.email }
}
