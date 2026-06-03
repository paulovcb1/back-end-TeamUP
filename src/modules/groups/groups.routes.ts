import { FastifyInstance } from 'fastify'
import { authenticate } from '../../shared/middleware/authenticate'
import { GroupsRepository } from './groups.repository'
import { GroupsService } from './groups.service'
import { GroupsController } from './groups.controller'
import { NotificationsRepository } from '../notifications/notifications.repository'
import { NotificationsService } from '../notifications/notifications.service'

export async function groupsRoutes(fastify: FastifyInstance): Promise<void> {
  const repo = new GroupsRepository()
  const notificationsRepo = new NotificationsRepository()
  const notificationsService = new NotificationsService(notificationsRepo)
  const service = new GroupsService(repo, notificationsService)
  const controller = new GroupsController(service)

  fastify.get(
    '/:id',
    {
      schema: {
        tags: ['groups'],
        params: {
          type: 'object',
          properties: { id: { type: 'string' } },
          required: ['id'],
        },
      },
    },
    controller.getGroup.bind(controller),
  )

  fastify.post(
    '/:id/join',
    {
      preHandler: authenticate,
      schema: {
        tags: ['groups'],
        security: [{ bearerAuth: [] }],
        params: {
          type: 'object',
          properties: { id: { type: 'string' } },
          required: ['id'],
        },
      },
    },
    controller.join.bind(controller),
  )

  fastify.delete(
    '/:id/leave',
    {
      preHandler: authenticate,
      schema: {
        tags: ['groups'],
        security: [{ bearerAuth: [] }],
        params: {
          type: 'object',
          properties: { id: { type: 'string' } },
          required: ['id'],
        },
      },
    },
    controller.leave.bind(controller),
  )

  fastify.delete(
    '/:id/members/:userId',
    {
      preHandler: authenticate,
      schema: {
        tags: ['groups'],
        security: [{ bearerAuth: [] }],
        params: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            userId: { type: 'string' },
          },
          required: ['id', 'userId'],
        },
      },
    },
    controller.removeMember.bind(controller),
  )
}
