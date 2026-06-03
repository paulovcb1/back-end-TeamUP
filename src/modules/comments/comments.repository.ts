import { Comment } from '@prisma/client'
import { prisma } from '../../config/database'
import { PaginationParams } from '../../shared/types'

export interface CreateCommentData {
  postId?: string
  groupId?: string
  userId: string
  content: string
  parentId?: string
}

const commentInclude = {
  user: { select: { id: true, name: true, username: true, avatarUrl: true } },
}

export class CommentsRepository {
  async create(data: CreateCommentData): Promise<Comment> {
    return prisma.comment.create({
      data: {
        postId: data.postId,
        groupId: data.groupId,
        userId: data.userId,
        content: data.content,
        parentId: data.parentId,
      },
      include: commentInclude,
    }) as Promise<Comment>
  }

  async findById(id: string): Promise<Comment | null> {
    return prisma.comment.findUnique({
      where: { id },
      include: commentInclude,
    }) as Promise<Comment | null>
  }

  async findByPostId(
    postId: string,
    params: PaginationParams,
  ): Promise<[Comment[], number]> {
    const skip = (params.page - 1) * params.limit

    return prisma.$transaction([
      prisma.comment.findMany({
        where: { postId, parentId: null },
        skip,
        take: params.limit,
        orderBy: { createdAt: 'asc' },
        include: {
          ...commentInclude,
          replies: { include: commentInclude },
        },
      }),
      prisma.comment.count({ where: { postId, parentId: null } }),
    ]) as Promise<[Comment[], number]>
  }

  async findByGroupId(
    groupId: string,
    params: PaginationParams,
  ): Promise<[Comment[], number]> {
    const skip = (params.page - 1) * params.limit

    return prisma.$transaction([
      prisma.comment.findMany({
        where: { groupId, parentId: null },
        skip,
        take: params.limit,
        orderBy: { createdAt: 'asc' },
        include: {
          ...commentInclude,
          replies: { include: commentInclude },
        },
      }),
      prisma.comment.count({ where: { groupId, parentId: null } }),
    ]) as Promise<[Comment[], number]>
  }

  async delete(id: string): Promise<void> {
    await prisma.comment.delete({ where: { id } })
  }

  async incrementPostCommentsCount(postId: string): Promise<void> {
    await prisma.$runCommandRaw({
      update: 'posts',
      updates: [
        {
          q: { _id: { $oid: postId } },
          u: { $inc: { comments_count: 1 } },
        },
      ],
    })
  }
}
