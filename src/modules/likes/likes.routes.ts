import { FastifyInstance } from 'fastify'
import { authenticate } from '../../shared/middleware/authenticate'
import { LikesRepository } from './likes.repository'
import { LikesService } from './likes.service'
import { LikesController } from './likes.controller'
import { NotificationsRepository } from '../notifications/notifications.repository'
import { NotificationsService } from '../notifications/notifications.service'

export async function likesRoutes(fastify: FastifyInstance): Promise<void> {
  const repo = new LikesRepository()
  const notificationsRepo = new NotificationsRepository()
  const notificationsService = new NotificationsService(notificationsRepo)
  const service = new LikesService(repo, notificationsService)
  const controller = new LikesController(service)

  fastify.post(
    '/posts/:postId/like',
    {
      preHandler: authenticate,
      schema: {
        tags: ['likes'],
        security: [{ bearerAuth: [] }],
        params: {
          type: 'object',
          properties: { postId: { type: 'string' } },
          required: ['postId'],
        },
      },
    },
    controller.toggle.bind(controller),
  )
}
