import { config } from 'dotenv'
import path from 'path'

// Load test env before anything else
config({ path: path.resolve(process.cwd(), '.env.test') })

import { buildApp } from '../../src/app'
import { prisma } from '../../src/config/database'
import { FastifyInstance } from 'fastify'

let appInstance: FastifyInstance

export async function getApp(): Promise<FastifyInstance> {
  if (!appInstance) {
    appInstance = await buildApp()
    await appInstance.ready()
  }
  return appInstance
}

export async function closeApp(): Promise<void> {
  if (appInstance) {
    await appInstance.close()
  }
  await prisma.$disconnect()
}

export async function clearDatabase(): Promise<void> {
  await prisma.notification.deleteMany()
  await prisma.like.deleteMany()
  await prisma.share.deleteMany()
  await prisma.comment.deleteMany()
  await prisma.groupMember.deleteMany()
  await prisma.group.deleteMany()
  await prisma.post.deleteMany()
  await prisma.user.deleteMany()
}

beforeAll(async () => {
  await getApp()
  await clearDatabase()
})

afterAll(async () => {
  await clearDatabase()
  await closeApp()
})
