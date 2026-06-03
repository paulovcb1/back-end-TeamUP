import { FastifyRequest, FastifyReply } from 'fastify'
import { SharesService } from './shares.service'
import { createShareSchema } from './shares.schemas'
import { BadRequestError } from '../../shared/errors/http-errors'

export class SharesController {
  constructor(private readonly service: SharesService) {}

  async share(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const { id } = request.params as { id: string }
    const result = createShareSchema.safeParse(request.body ?? {})
    if (!result.success) throw BadRequestError(result.error.errors[0].message)
    const share = await this.service.sharePost(id, request.user.id, result.data)
    reply.status(201).send(share)
  }
}
