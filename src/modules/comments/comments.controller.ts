import { FastifyRequest, FastifyReply } from 'fastify'
import { CommentsService } from './comments.service'
import { createCommentSchema } from './comments.schemas'
import { BadRequestError } from '../../shared/errors/http-errors'
import { parsePagination } from '../../shared/utils/pagination'

export class CommentsController {
  constructor(private readonly service: CommentsService) {}

  async listPostComments(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const { postId } = request.params as { postId: string }
    const params = parsePagination(request.query as Record<string, string>)
    const result = await this.service.getPostComments(postId, params)
    reply.send(result)
  }

  async commentOnPost(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const { postId } = request.params as { postId: string }
    const result = createCommentSchema.safeParse(request.body)
    if (!result.success) throw BadRequestError(result.error.errors[0].message)
    const comment = await this.service.commentOnPost(postId, request.user.id, result.data)
    reply.status(201).send(comment)
  }

  async listGroupComments(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const { groupId } = request.params as { groupId: string }
    const params = parsePagination(request.query as Record<string, string>)
    const result = await this.service.getGroupComments(groupId, params)
    reply.send(result)
  }

  async commentOnGroup(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const { groupId } = request.params as { groupId: string }
    const result = createCommentSchema.safeParse(request.body)
    if (!result.success) throw BadRequestError(result.error.errors[0].message)
    const comment = await this.service.commentOnGroup(groupId, request.user.id, result.data)
    reply.status(201).send(comment)
  }

  async deleteComment(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const { id } = request.params as { id: string }
    await this.service.deleteComment(id, request.user.id)
    reply.status(204).send()
  }
}
