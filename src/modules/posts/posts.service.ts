import { Post } from '@prisma/client'
import { PostsRepository, CreatePostData } from './posts.repository'
import { CreatePostDto, UpdatePostDto, ListPostsQuery } from './posts.schemas'
import { GroupsRepository } from '../groups/groups.repository'
import { NotificationsService } from '../notifications/notifications.service'
import { NotFoundError, ForbiddenError } from '../../shared/errors/http-errors'
import { PaginatedResult } from '../../shared/types'
import { buildPaginatedResult, parsePagination } from '../../shared/utils/pagination'

export class PostsService {
  constructor(
    private readonly postsRepo: PostsRepository,
    private readonly groupsRepo: GroupsRepository,
    private readonly notificationsService: NotificationsService,
  ) {}

  async listPosts(query: ListPostsQuery): Promise<PaginatedResult<Post>> {
    const params = parsePagination(query)
    const [items, total] = await this.postsRepo.findMany(query)
    return buildPaginatedResult(items, total, params)
  }

  async getPost(id: string): Promise<Post> {
    const post = await this.postsRepo.findById(id)
    if (!post) throw NotFoundError('Post')
    return post
  }

  async createPost(userId: string, dto: CreatePostDto): Promise<Post> {
    const postData: CreatePostData = { ...dto, userId }
    const post = await this.postsRepo.create(postData)

    const group = await this.groupsRepo.createGroup({
      postId: post.id,
      name: post.title,
      description: post.description,
      createdBy: userId,
    })

    await this.groupsRepo.addMember({
      groupId: group.id,
      userId,
      role: 'OWNER',
    })

    return post
  }

  async updatePost(id: string, userId: string, dto: UpdatePostDto): Promise<Post> {
    const post = await this.postsRepo.findById(id)
    if (!post) throw NotFoundError('Post')
    if (post.userId !== userId) throw ForbiddenError('You can only edit your own posts')
    return this.postsRepo.update(id, dto)
  }

  async deletePost(id: string, userId: string): Promise<void> {
    const post = await this.postsRepo.findById(id)
    if (!post) throw NotFoundError('Post')
    if (post.userId !== userId) throw ForbiddenError('You can only delete your own posts')
    await this.postsRepo.delete(id)
  }
}
