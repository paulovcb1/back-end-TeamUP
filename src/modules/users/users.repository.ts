import { User, Post, Group } from '@prisma/client'
import { prisma } from '../../config/database'
import { PaginationParams } from '../../shared/types'
import { UpdateUserDto } from './users.schemas'

export class UsersRepository {
  async findById(id: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { id } })
  }

  async update(id: string, data: UpdateUserDto & { avatarUrl?: string }): Promise<User> {
    return prisma.user.update({
      where: { id },
      data,
    })
  }

  async delete(id: string): Promise<void> {
    await prisma.user.delete({ where: { id } })
  }

  async findPostsByUserId(
    userId: string,
    params: PaginationParams,
  ): Promise<[Post[], number]> {
    const skip = (params.page - 1) * params.limit

    return prisma.$transaction([
      prisma.post.findMany({
        where: { userId },
        skip,
        take: params.limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.post.count({ where: { userId } }),
    ])
  }

  async findGroupsByUserId(
    userId: string,
    params: PaginationParams,
  ): Promise<[Group[], number]> {
    const skip = (params.page - 1) * params.limit

    const [members, total] = await prisma.$transaction([
      prisma.groupMember.findMany({
        where: { userId },
        include: { group: true },
        skip,
        take: params.limit,
        orderBy: { joinedAt: 'desc' },
      }),
      prisma.groupMember.count({ where: { userId } }),
    ])

    return [members.map((m) => m.group), total]
  }
}
