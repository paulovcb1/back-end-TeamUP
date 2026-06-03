import Fastify, { FastifyInstance } from 'fastify'
import cors from '@fastify/cors'
import helmet from '@fastify/helmet'
import multipart from '@fastify/multipart'
import swagger from '@fastify/swagger'
import swaggerUi from '@fastify/swagger-ui'
import { env } from './config/env'
import { errorHandler } from './shared/middleware/error-handler'
import { registerRequestLogger } from './shared/middleware/request-logger'
import rateLimiterPlugin from './shared/middleware/rate-limiter'

import { authRoutes } from './modules/auth/auth.routes'
import { usersRoutes } from './modules/users/users.routes'
import { postsRoutes } from './modules/posts/posts.routes'
import { groupsRoutes } from './modules/groups/groups.routes'
import { commentsRoutes } from './modules/comments/comments.routes'
import { likesRoutes } from './modules/likes/likes.routes'
import { sharesRoutes } from './modules/shares/shares.routes'
import { notificationsRoutes } from './modules/notifications/notifications.routes'

export async function buildApp(): Promise<FastifyInstance> {
  const fastify = Fastify({
    logger:
      env.NODE_ENV === 'development'
        ? { transport: { target: 'pino-pretty', options: { colorize: true } } }
        : env.NODE_ENV === 'test'
          ? false
          : true,
  })

  await fastify.register(helmet, { global: true })

  await fastify.register(cors, {
    origin: env.CORS_ORIGIN,
    credentials: true,
  })

  await fastify.register(multipart, {
    limits: {
      fileSize: env.MAX_FILE_SIZE_MB * 1024 * 1024,
    },
  })

  await fastify.register(rateLimiterPlugin)

  await fastify.register(swagger, {
    openapi: {
      openapi: '3.0.0',
      info: {
        title: 'TeamUp API',
        description: 'Social network for entrepreneurs and collaborators',
        version: '1.0.0',
      },
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
        },
      },
    },
  })

  await fastify.register(swaggerUi, {
    routePrefix: '/docs',
    uiConfig: {
      docExpansion: 'list',
    },
  })

  fastify.setErrorHandler(errorHandler)
  registerRequestLogger(fastify)

  fastify.get('/health', async () => ({
    status: 'ok',
    timestamp: new Date().toISOString(),
  }))

  await fastify.register(authRoutes, { prefix: `${env.API_PREFIX}/auth` })
  await fastify.register(usersRoutes, { prefix: `${env.API_PREFIX}/users` })
  await fastify.register(postsRoutes, { prefix: `${env.API_PREFIX}` })
  await fastify.register(groupsRoutes, { prefix: `${env.API_PREFIX}/groups` })
  await fastify.register(commentsRoutes, { prefix: `${env.API_PREFIX}` })
  await fastify.register(likesRoutes, { prefix: `${env.API_PREFIX}` })
  await fastify.register(sharesRoutes, { prefix: `${env.API_PREFIX}` })
  await fastify.register(notificationsRoutes, { prefix: `${env.API_PREFIX}/notifications` })

  return fastify
}
