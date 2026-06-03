import { Comment } from '@prisma/client'
import { CommentsRepository } from './comments.repository'
import { CreateCommentDto } from './comments.schemas'
import { NotificationsService } from '../notifications/notifications.service'
import { NotFoundError, ForbiddenError } from '../../shared/errors/http-errors'
import { PaginationParams, PaginatedResult } from '../../shared/types'
import { buildPaginatedResult } from '../../shared/utils/pagination'
import { prisma } from '../../config/database'

export class CommentsService {
  constructor(
    private readonly repo: CommentsRepository,
    private readonly notificationsService: NotificationsService,
  ) {}

  async getPostComments(
    postId: string,
    params: PaginationParams,
  ): Promise<PaginatedResult<Comment>> {
    const post = await prisma.post.findUnique({ where: { id: postId } })
    if (!post) throw NotFoundError('Post')

    const [items, total] = await this.repo.findByPostId(postId, params)
    return buildPaginatedResult(items, total, params)
  }

  async commentOnPost(
    postId: string,
    userId: string,
    dto: CreateCommentDto,
  ): Promise<Comment> {
    const post = await prisma.post.findUnique({ where: { id: postId } })
    if (!post) throw NotFoundError('Post')

    const comment = await this.repo.create({
      postId,
      userId,
      content: dto.content,
      parentId: dto.parentId,
    })

    await this.repo.incrementPostCommentsCount(postId)

    if (post.userId !== userId) {
      await this.notificationsService.notify({
        userId: post.userId,
        type: 'NEW_COMMENT',
        title: 'New comment on your post',
        body: `Someone commented on your post "${post.title}"`,
        metadata: { postId, commentId: comment.id, commenterId: userId },
      })
    }

    return comment
  }

  async getGroupComments(
    groupId: string,
    params: PaginationParams,
  ): Promise<PaginatedResult<Comment>> {
    const group = await prisma.group.findUnique({ where: { id: groupId } })
    if (!group) throw NotFoundError('Group')

    const [items, total] = await this.repo.findByGroupId(groupId, params)
    return buildPaginatedResult(items, total, params)
  }

  async commentOnGroup(
    groupId: string,
    userId: string,
    dto: CreateCommentDto,
  ): Promise<Comment> {
    const group = await prisma.group.findUnique({ where: { id: groupId } })
    if (!group) throw NotFoundError('Group')

    return this.repo.create({
      groupId,
      userId,
      content: dto.content,
      parentId: dto.parentId,
    })
  }

  async deleteComment(id: string, userId: string): Promise<void> {
    const comment = await this.repo.findById(id)
    if (!comment) throw NotFoundError('Comment')
    if (comment.userId !== userId) throw ForbiddenError('You can only delete your own comments')
    await this.repo.delete(id)
  }
}
