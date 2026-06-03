import { FastifyInstance } from 'fastify'
import { authenticate } from '../../shared/middleware/authenticate'
import { CommentsRepository } from './comments.repository'
import { CommentsService } from './comments.service'
import { CommentsController } from './comments.controller'
import { NotificationsRepository } from '../notifications/notifications.repository'
import { NotificationsService } from '../notifications/notifications.service'

export async function commentsRoutes(fastify: FastifyInstance): Promise<void> {
  const repo = new CommentsRepository()
  const notificationsRepo = new NotificationsRepository()
  const notificationsService = new NotificationsService(notificationsRepo)
  const service = new CommentsService(repo, notificationsService)
  const controller = new CommentsController(service)

  fastify.get(
    '/posts/:postId/comments',
    {
      schema: {
        tags: ['comments'],
        params: {
          type: 'object',
          properties: { postId: { type: 'string' } },
          required: ['postId'],
        },
      },
    },
    controller.listPostComments.bind(controller),
  )

  fastify.post(
    '/posts/:postId/comments',
    {
      preHandler: authenticate,
      schema: {
        tags: ['comments'],
        security: [{ bearerAuth: [] }],
        params: {
          type: 'object',
          properties: { postId: { type: 'string' } },
          required: ['postId'],
        },
        body: {
          type: 'object',
          required: ['content'],
          properties: {
            content: { type: 'string' },
            parentId: { type: 'string' },
          },
        },
      },
    },
    controller.commentOnPost.bind(controller),
  )

  fastify.get(
    '/groups/:groupId/comments',
    {
      schema: {
        tags: ['comments'],
        params: {
          type: 'object',
          properties: { groupId: { type: 'string' } },
          required: ['groupId'],
        },
      },
    },
    controller.listGroupComments.bind(controller),
  )

  fastify.post(
    '/groups/:groupId/comments',
    {
      preHandler: authenticate,
      schema: {
        tags: ['comments'],
        security: [{ bearerAuth: [] }],
        params: {
          type: 'object',
          properties: { groupId: { type: 'string' } },
          required: ['groupId'],
        },
        body: {
          type: 'object',
          required: ['content'],
          properties: {
            content: { type: 'string' },
            parentId: { type: 'string' },
          },
        },
      },
    },
    controller.commentOnGroup.bind(controller),
  )

  fastify.delete(
    '/comments/:id',
    {
      preHandler: authenticate,
      schema: {
        tags: ['comments'],
        security: [{ bearerAuth: [] }],
        params: {
          type: 'object',
          properties: { id: { type: 'string' } },
          required: ['id'],
        },
      },
    },
    controller.deleteComment.bind(controller),
  )
}
