import { FastifyInstance } from 'fastify'
import { authenticate } from '../../shared/middleware/authenticate'
import { UsersRepository } from './users.repository'
import { UsersService } from './users.service'
import { UsersController } from './users.controller'

export async function usersRoutes(fastify: FastifyInstance): Promise<void> {
  const repo = new UsersRepository()
  const service = new UsersService(repo)
  const controller = new UsersController(service)

  fastify.get(
    '/:id',
    {
      schema: {
        tags: ['users'],
        params: {
          type: 'object',
          properties: { id: { type: 'string' } },
          required: ['id'],
        },
      },
    },
    controller.getProfile.bind(controller),
  )

  fastify.get(
    '/:id/posts',
    {
      schema: {
        tags: ['users'],
        params: {
          type: 'object',
          properties: { id: { type: 'string' } },
          required: ['id'],
        },
      },
    },
    controller.getUserPosts.bind(controller),
  )

  fastify.get(
    '/:id/groups',
    {
      schema: {
        tags: ['users'],
        params: {
          type: 'object',
          properties: { id: { type: 'string' } },
          required: ['id'],
        },
      },
    },
    controller.getUserGroups.bind(controller),
  )

  fastify.patch(
    '/me',
    {
      preHandler: authenticate,
      schema: {
        tags: ['users'],
        security: [{ bearerAuth: [] }],
        body: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            bio: { type: 'string' },
            skills: { type: 'array', items: { type: 'string' } },
            interests: { type: 'array', items: { type: 'string' } },
          },
        },
      },
    },
    controller.updateProfile.bind(controller),
  )

  fastify.patch(
    '/me/avatar',
    {
      preHandler: authenticate,
      schema: {
        tags: ['users'],
        security: [{ bearerAuth: [] }],
        consumes: ['multipart/form-data'],
      },
    },
    controller.uploadAvatar.bind(controller),
  )

  fastify.delete(
    '/me',
    {
      preHandler: authenticate,
      schema: {
        tags: ['users'],
        security: [{ bearerAuth: [] }],
      },
    },
    controller.deleteAccount.bind(controller),
  )
}
