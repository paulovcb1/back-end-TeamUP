import supertest from 'supertest'
import { getApp } from './setup'

export async function makeRequest(): Promise<supertest.Agent> {
  const app = await getApp()
  return supertest(app.server) as supertest.Agent
}
