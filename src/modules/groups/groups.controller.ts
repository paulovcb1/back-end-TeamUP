import { FastifyRequest, FastifyReply } from 'fastify'
import { GroupsService } from './groups.service'

export class GroupsController {
  constructor(private readonly service: GroupsService) {}

  async getGroup(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const { id } = request.params as { id: string }
    const group = await this.service.getGroup(id)
    reply.send(group)
  }

  async join(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const { id } = request.params as { id: string }
    const member = await this.service.joinGroup(id, request.user.id)
    reply.status(201).send(member)
  }

  async leave(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const { id } = request.params as { id: string }
    await this.service.leaveGroup(id, request.user.id)
    reply.status(204).send()
  }

  async removeMember(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const { id, userId } = request.params as { id: string; userId: string }
    await this.service.removeMember(id, request.user.id, userId)
    reply.status(204).send()
  }
}
