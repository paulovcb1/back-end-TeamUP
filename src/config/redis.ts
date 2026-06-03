import { env } from './env'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let Redis: any
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let redisInstance: any

if (env.NODE_ENV === 'test') {
  // Use ioredis-mock in test environment to avoid needing a real Redis
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const RedisMock = require('ioredis-mock')
  redisInstance = new RedisMock()
} else {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  Redis = require('ioredis')
  redisInstance = new Redis(env.REDIS_URL)

  redisInstance.on('error', (err: Error) => {
    console.error('Redis connection error:', err)
  })
}

export const redis = redisInstance
