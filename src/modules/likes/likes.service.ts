import { LikesRepository } from './likes.repository'
import { NotificationsService } from '../notifications/notifications.service'

export class LikesService {
  constructor(
    private readonly repo: LikesRepository,
    private readonly notificationsService: NotificationsService,
  ) {}

  async toggleLike(
    postId: string,
    userId: string,
    postAuthorId: string,
  ): Promise<{ liked: boolean }> {
    const existing = await this.repo.findByPostAndUser(postId, userId)

    if (existing) {
      await this.repo.delete(existing.id)
      await this.repo.decrementLikesCount(postId)
      return { liked: false }
    }

    await this.repo.create({ postId, userId })
    await this.repo.incrementLikesCount(postId)

    if (postAuthorId !== userId) {
      await this.notificationsService.notify({
        userId: postAuthorId,
        type: 'NEW_LIKE',
        title: 'New like on your post',
        body: 'Someone liked your post',
        metadata: { postId, likerId: userId },
      })
    }

    return { liked: true }
  }
}
