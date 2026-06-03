import { FastifyInstance } from 'fastify'
import { authenticate } from '../../shared/middleware/authenticate'
import { PostsRepository } from './posts.repository'
import { PostsService } from './posts.service'
import { PostsController } from './posts.controller'
import { GroupsRepository } from '../groups/groups.repository'
import { NotificationsRepository } from '../notifications/notifications.repository'
import { NotificationsService } from '../notifications/notifications.service'
import { SharesRepository } from '../shares/shares.repository'
import { SharesService } from '../shares/shares.service'
import { SharesController } from '../shares/shares.controller'

export async function postsRoutes(fastify: FastifyInstance): Promise<void> {
  const postsRepo = new PostsRepository()
  const groupsRepo = new GroupsRepository()
  const notificationsRepo = new NotificationsRepository()
  const notificationsService = new NotificationsService(notificationsRepo)
  const sharesRepo = new SharesRepository()
  const sharesService = new SharesService(sharesRepo, postsRepo, notificationsService)
  const sharesController = new SharesController(sharesService)

  const service = new PostsService(postsRepo, groupsRepo, notificationsService)
  const controller = new PostsController(service)

  fastify.get(
    '/posts',
    {
      schema: {
        tags: ['posts'],
        querystring: {
          type: 'object',
          properties: {
            page: { type: 'integer', default: 1 },
            limit: { type: 'integer', default: 20 },
            category: { type: 'string' },
            search: { type: 'string' },
            sort: { type: 'string', enum: ['recent', 'popular', 'mostCommented'] },
          },
        },
      },
    },
    controller.list.bind(controller),
  )

  fastify.get(
    '/posts/:id',
    {
      schema: {
        tags: ['posts'],
        params: {
          type: 'object',
          properties: { id: { type: 'string' } },
          required: ['id'],
        },
      },
    },
    controller.getOne.bind(controller),
  )

  fastify.post(
    '/posts',
    {
      preHandler: authenticate,
      schema: {
        tags: ['posts'],
        security: [{ bearerAuth: [] }],
        body: {
          type: 'object',
          required: ['title', 'description', 'problem', 'targetAudience', 'category', 'profilesNeeded'],
          properties: {
            title: { type: 'string' },
            description: { type: 'string' },
            problem: { type: 'string' },
            targetAudience: { type: 'string' },
            category: {
              type: 'string',
              enum: ['TECNOLOGIA', 'SAUDE', 'EDUCACAO', 'FINANCAS', 'SUSTENTABILIDADE', 'MARKETPLACE', 'OUTROS'],
            },
            profilesNeeded: { type: 'array', items: { type: 'string' } },
          },
        },
      },
    },
    controller.create.bind(controller),
  )

  fastify.patch(
    '/posts/:id',
    {
      preHandler: authenticate,
      schema: {
        tags: ['posts'],
        security: [{ bearerAuth: [] }],
        params: {
          type: 'object',
          properties: { id: { type: 'string' } },
          required: ['id'],
        },
      },
    },
    controller.update.bind(controller),
  )

  fastify.delete(
    '/posts/:id',
    {
      preHandler: authenticate,
      schema: {
        tags: ['posts'],
        security: [{ bearerAuth: [] }],
        params: {
          type: 'object',
          properties: { id: { type: 'string' } },
          required: ['id'],
        },
      },
    },
    controller.delete.bind(controller),
  )

  fastify.post(
    '/posts/:id/share',
    {
      preHandler: authenticate,
      schema: {
        tags: ['shares'],
        security: [{ bearerAuth: [] }],
        params: {
          type: 'object',
          properties: { id: { type: 'string' } },
          required: ['id'],
        },
        body: {
          type: 'object',
          properties: {
            comment: { type: 'string' },
          },
        },
        response: {
          201: { description: 'Share created successfully' },
          409: { description: 'Already shared this post' },
        },
      },
    },
    sharesController.share.bind(sharesController),
  )
}
