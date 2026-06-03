import { FastifyInstance } from 'fastify'
import { authenticate } from '../../shared/middleware/authenticate'
import { NotificationsRepository } from './notifications.repository'
import { NotificationsService } from './notifications.service'
import { NotificationsController } from './notifications.controller'

export async function notificationsRoutes(fastify: FastifyInstance): Promise<void> {
  const repo = new NotificationsRepository()
  const service = new NotificationsService(repo)
  const controller = new NotificationsController(service)

  fastify.get(
    '/',
    {
      preHandler: authenticate,
      schema: {
        tags: ['notifications'],
        security: [{ bearerAuth: [] }],
        querystring: {
          type: 'object',
          properties: {
            page: { type: 'integer', default: 1 },
            limit: { type: 'integer', default: 20 },
          },
        },
      },
    },
    controller.list.bind(controller),
  )

  fastify.patch(
    '/read-all',
    {
      preHandler: authenticate,
      schema: {
        tags: ['notifications'],
        security: [{ bearerAuth: [] }],
      },
    },
    controller.markAllRead.bind(controller),
  )

  fastify.patch(
    '/:id/read',
    {
      preHandler: authenticate,
      schema: {
        tags: ['notifications'],
        security: [{ bearerAuth: [] }],
        params: {
          type: 'object',
          properties: { id: { type: 'string' } },
          required: ['id'],
        },
      },
    },
    controller.markRead.bind(controller),
  )
}
