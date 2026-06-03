import { Share } from '@prisma/client'
import { SharesRepository } from './shares.repository'
import { PostsRepository } from '../posts/posts.repository'
import { NotificationsService } from '../notifications/notifications.service'
import { CreateShareDto } from './shares.schemas'
import { NotFoundError, ConflictError } from '../../shared/errors/http-errors'

export class SharesService {
  constructor(
    private readonly sharesRepo: SharesRepository,
    private readonly postsRepo: PostsRepository,
    private readonly notificationsService: NotificationsService,
  ) {}

  async sharePost(postId: string, userId: string, dto: CreateShareDto): Promise<Share> {
    const post = await this.postsRepo.findById(postId)
    if (!post) throw NotFoundError('Post')

    const existing = await this.sharesRepo.findByPostAndUser(postId, userId)
    if (existing) throw ConflictError('You already shared this post')

    const share = await this.sharesRepo.create({
      postId,
      userId,
      comment: dto.comment,
    })

    await this.postsRepo.incrementSharesCount(postId)

    if (post.userId !== userId) {
      await this.notificationsService.notify({
        userId: post.userId,
        type: 'NEW_SHARE',
        title: 'Your post was shared',
        body: `Someone shared your post "${post.title}"`,
        metadata: { postId, sharerId: userId, shareId: share.id },
      })
    }

    return share
  }
}
