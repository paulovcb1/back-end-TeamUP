import { FastifyRequest, FastifyReply } from 'fastify'
import { UsersService } from './users.service'
import { updateUserSchema } from './users.schemas'
import { BadRequestError } from '../../shared/errors/http-errors'
import { parsePagination } from '../../shared/utils/pagination'

export class UsersController {
  constructor(private readonly service: UsersService) {}

  async getProfile(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const { id } = request.params as { id: string }
    const user = await this.service.getProfile(id)
    reply.send(user)
  }

  async getUserPosts(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const { id } = request.params as { id: string }
    const params = parsePagination(request.query as Record<string, string>)
    const result = await this.service.getUserPosts(id, params)
    reply.send(result)
  }

  async getUserGroups(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const { id } = request.params as { id: string }
    const params = parsePagination(request.query as Record<string, string>)
    const result = await this.service.getUserGroups(id, params)
    reply.send(result)
  }

  async updateProfile(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const result = updateUserSchema.safeParse(request.body)
    if (!result.success) throw BadRequestError(result.error.errors[0].message)
    const user = await this.service.updateProfile(request.user.id, result.data)
    reply.send(user)
  }

  async uploadAvatar(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const file = await request.file()
    if (!file) throw BadRequestError('No file provided')
    const buffer = await file.toBuffer()
    const result = await this.service.uploadAvatar(request.user.id, buffer, file.filename)
    reply.send(result)
  }

  async deleteAccount(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    await this.service.deleteAccount(request.user.id)
    reply.status(204).send()
  }
}
