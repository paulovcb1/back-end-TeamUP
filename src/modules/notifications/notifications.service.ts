import { Notification } from '@prisma/client'
import { NotificationsRepository, CreateNotificationData } from './notifications.repository'
import { NotFoundError, ForbiddenError } from '../../shared/errors/http-errors'
import { PaginationParams, PaginatedResult } from '../../shared/types'
import { buildPaginatedResult } from '../../shared/utils/pagination'

export class NotificationsService {
  constructor(private readonly repo: NotificationsRepository) {}

  async notify(data: CreateNotificationData): Promise<void> {
    try {
      await this.repo.create(data)
    } catch (err) {
      console.error('Failed to create notification:', err)
    }
  }

  async getNotifications(
    userId: string,
    params: PaginationParams,
  ): Promise<PaginatedResult<Notification>> {
    const [items, total] = await this.repo.findByUserId(userId, params)
    return buildPaginatedResult(items, total, params)
  }

  async markAsRead(id: string, userId: string): Promise<Notification> {
    const notification = await this.repo.findById(id)
    if (!notification) throw NotFoundError('Notification')
    if (notification.userId !== userId) throw ForbiddenError()
    return this.repo.markAsRead(id, userId)
  }

  async markAllAsRead(userId: string): Promise<void> {
    await this.repo.markAllAsRead(userId)
  }
}
