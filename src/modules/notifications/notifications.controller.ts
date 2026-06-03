import { FastifyRequest, FastifyReply } from 'fastify'
import { NotificationsService } from './notifications.service'
import { parsePagination } from '../../shared/utils/pagination'

export class NotificationsController {
  constructor(private readonly service: NotificationsService) {}

  async list(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const params = parsePagination(request.query as Record<string, string>)
    const result = await this.service.getNotifications(request.user.id, params)
    reply.send(result)
  }

  async markRead(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const { id } = request.params as { id: string }
    const notification = await this.service.markAsRead(id, request.user.id)
    reply.send(notification)
  }

  async markAllRead(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    await this.service.markAllAsRead(request.user.id)
    reply.status(204).send()
  }
}
