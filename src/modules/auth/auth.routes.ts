import { FastifyInstance } from 'fastify'
import { authenticate } from '../../shared/middleware/authenticate'
import { AuthRepository } from './auth.repository'
import { AuthService } from './auth.service'
import { AuthController } from './auth.controller'
import { redis } from '../../config/redis'

export async function authRoutes(fastify: FastifyInstance): Promise<void> {
  const repo = new AuthRepository()
  const service = new AuthService(repo, redis)
  const controller = new AuthController(service)

  fastify.post(
    '/register',
    {
      schema: {
        tags: ['auth'],
        body: {
          type: 'object',
          required: ['name', 'email', 'password', 'username'],
          properties: {
            name: { type: 'string' },
            email: { type: 'string', format: 'email' },
            password: { type: 'string', minLength: 8 },
            username: { type: 'string' },
            bio: { type: 'string' },
            skills: { type: 'array', items: { type: 'string' } },
            interests: { type: 'array', items: { type: 'string' } },
          },
        },
      },
    },
    controller.register.bind(controller),
  )

  fastify.post(
    '/login',
    {
      schema: {
        tags: ['auth'],
        body: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string' },
          },
        },
      },
    },
    controller.login.bind(controller),
  )

  fastify.post(
    '/refresh',
    {
      schema: {
        tags: ['auth'],
        body: {
          type: 'object',
          required: ['refreshToken'],
          properties: {
            refreshToken: { type: 'string' },
          },
        },
      },
    },
    controller.refresh.bind(controller),
  )

  fastify.post(
    '/logout',
    {
      preHandler: authenticate,
      schema: {
        tags: ['auth'],
        security: [{ bearerAuth: [] }],
      },
    },
    controller.logout.bind(controller),
  )

  fastify.get(
    '/me',
    {
      preHandler: authenticate,
      schema: {
        tags: ['auth'],
        security: [{ bearerAuth: [] }],
      },
    },
    controller.me.bind(controller),
  )
}
