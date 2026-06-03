import { Like } from '@prisma/client'
import { prisma } from '../../config/database'

export class LikesRepository {
  async findByPostAndUser(postId: string, userId: string): Promise<Like | null> {
    return prisma.like.findUnique({
      where: { postId_userId: { postId, userId } },
    })
  }

  async create(data: { postId: string; userId: string }): Promise<Like> {
    return prisma.like.create({ data })
  }

  async delete(id: string): Promise<void> {
    await prisma.like.delete({ where: { id } })
  }

  async incrementLikesCount(postId: string): Promise<void> {
    await prisma.$runCommandRaw({
      update: 'posts',
      updates: [
        {
          q: { _id: { $oid: postId } },
          u: { $inc: { likes_count: 1 } },
        },
      ],
    })
  }

  async decrementLikesCount(postId: string): Promise<void> {
    await prisma.$runCommandRaw({
      update: 'posts',
      updates: [
        {
          q: { _id: { $oid: postId } },
          u: { $inc: { likes_count: -1 } },
        },
      ],
    })
  }
}
