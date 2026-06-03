import { Notification, NotificationType } from '@prisma/client'
import { prisma } from '../../config/database'
import { PaginationParams } from '../../shared/types'

export interface CreateNotificationData {
  userId: string
  type: NotificationType
  title: string
  body: string
  metadata?: Record<string, unknown>
}

export class NotificationsRepository {
  async create(data: CreateNotificationData): Promise<Notification> {
    return prisma.notification.create({
      data: {
        userId: data.userId,
        type: data.type,
        title: data.title,
        body: data.body,
        metadata: (data.metadata as unknown as import('@prisma/client').Prisma.InputJsonValue) ?? undefined,
      },
    })
  }

  async findByUserId(
    userId: string,
    params: PaginationParams,
  ): Promise<[Notification[], number]> {
    const skip = (params.page - 1) * params.limit

    return prisma.$transaction([
      prisma.notification.findMany({
        where: { userId },
        skip,
        take: params.limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.notification.count({ where: { userId } }),
    ])
  }

  async findById(id: string): Promise<Notification | null> {
    return prisma.notification.findUnique({ where: { id } })
  }

  async markAsRead(id: string, _userId: string): Promise<Notification> {
    return prisma.notification.update({
      where: { id },
      data: { read: true },
    })
  }

  async markAllAsRead(userId: string): Promise<void> {
    await prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true },
    })
  }
}
