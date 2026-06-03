import { Share } from '@prisma/client'
import { prisma } from '../../config/database'

export class SharesRepository {
  async create(data: { postId: string; userId: string; comment?: string }): Promise<Share> {
    return prisma.share.create({
      data: {
        postId: data.postId,
        userId: data.userId,
        comment: data.comment,
      },
    })
  }

  async findByPostAndUser(postId: string, userId: string): Promise<Share | null> {
    return prisma.share.findUnique({
      where: { postId_userId: { postId, userId } },
    })
  }
}
