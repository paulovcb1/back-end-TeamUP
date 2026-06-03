import { FastifyRequest, FastifyReply } from 'fastify'
import { PostsService } from './posts.service'
import { createPostSchema, updatePostSchema, listPostsQuerySchema } from './posts.schemas'
import { BadRequestError } from '../../shared/errors/http-errors'

export class PostsController {
  constructor(private readonly service: PostsService) {}

  async list(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const query = listPostsQuerySchema.parse(request.query)
    const result = await this.service.listPosts(query)
    reply.send(result)
  }

  async getOne(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const { id } = request.params as { id: string }
    const post = await this.service.getPost(id)
    reply.send(post)
  }

  async create(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const result = createPostSchema.safeParse(request.body)
    if (!result.success) throw BadRequestError(result.error.errors[0].message)
    const post = await this.service.createPost(request.user.id, result.data)
    reply.status(201).send(post)
  }

  async update(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const { id } = request.params as { id: string }
    const result = updatePostSchema.safeParse(request.body)
    if (!result.success) throw BadRequestError(result.error.errors[0].message)
    const post = await this.service.updatePost(id, request.user.id, result.data)
    reply.send(post)
  }

  async delete(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const { id } = request.params as { id: string }
    await this.service.deletePost(id, request.user.id)
    reply.status(204).send()
  }
}
