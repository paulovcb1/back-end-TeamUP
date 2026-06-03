import { Post, PostCategory, Prisma } from '@prisma/client'
import { prisma } from '../../config/database'
import { ListPostsQuery, CreatePostDto, UpdatePostDto } from './posts.schemas'

export interface CreatePostData extends CreatePostDto {
  userId: string
}

export class PostsRepository {
  async create(data: CreatePostData): Promise<Post> {
    return prisma.post.create({
      data: {
        userId: data.userId,
        title: data.title,
        description: data.description,
        problem: data.problem,
        targetAudience: data.targetAudience,
        category: data.category as PostCategory,
        profilesNeeded: data.profilesNeeded,
      },
    })
  }

  async findById(id: string): Promise<Post | null> {
    return prisma.post.findUnique({
      where: { id },
      include: { user: { select: { id: true, name: true, username: true, avatarUrl: true } } },
    }) as Promise<Post | null>
  }

  async findMany(params: ListPostsQuery): Promise<[Post[], number]> {
    const skip = (params.page - 1) * params.limit

    const where: Prisma.PostWhereInput = {}

    if (params.category) {
      where.category = params.category as PostCategory
    }

    if (params.search) {
      where.OR = [
        { title: { contains: params.search, mode: 'insensitive' } },
        { description: { contains: params.search, mode: 'insensitive' } },
      ]
    }

    let orderBy: Prisma.PostOrderByWithRelationInput
    switch (params.sort) {
      case 'popular':
        orderBy = { likesCount: 'desc' }
        break
      case 'mostCommented':
        orderBy = { commentsCount: 'desc' }
        break
      default:
        orderBy = { createdAt: 'desc' }
    }

    return prisma.$transaction([
      prisma.post.findMany({
        where,
        skip,
        take: params.limit,
        orderBy,
        include: { user: { select: { id: true, name: true, username: true, avatarUrl: true } } },
      }),
      prisma.post.count({ where }),
    ]) as Promise<[Post[], number]>
  }

  async update(id: string, data: UpdatePostDto): Promise<Post> {
    return prisma.post.update({
      where: { id },
      data: data as Prisma.PostUpdateInput,
    })
  }

  async delete(id: string): Promise<void> {
    await prisma.post.delete({ where: { id } })
  }

  async incrementSharesCount(postId: string): Promise<void> {
    await prisma.$runCommandRaw({
      update: 'posts',
      updates: [
        {
          q: { _id: { $oid: postId } },
          u: { $inc: { shares_count: 1 } },
        },
      ],
    })
  }
}
