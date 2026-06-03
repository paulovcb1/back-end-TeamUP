import { buildApp } from './app'
import { env } from './config/env'
import { prisma } from './config/database'
import { redis } from './config/redis'

async function main() {
  const app = await buildApp()

  const gracefulShutdown = async (signal: string) => {
    app.log.info(`Received ${signal}. Shutting down gracefully...`)
    await app.close()
    await prisma.$disconnect()
    await redis.quit()
    process.exit(0)
  }

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'))
  process.on('SIGINT', () => gracefulShutdown('SIGINT'))

  await app.listen({ port: env.PORT, host: '0.0.0.0' })
}

main().catch((err) => {
  console.error('Fatal error during startup:', err)
  process.exit(1)
})
