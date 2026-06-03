import { FastifyRequest, FastifyReply } from 'fastify'
import { LikesService } from './likes.service'
import { NotFoundError } from '../../shared/errors/http-errors'
import { prisma } from '../../config/database'

export class LikesController {
  constructor(private readonly service: LikesService) {}

  async toggle(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const { postId } = request.params as { postId: string }
    const post = await prisma.post.findUnique({ where: { id: postId } })
    if (!post) throw NotFoundError('Post')
    await this.service.toggleLike(postId, request.user.id, post.userId)
    reply.status(204).send()
  }
}
