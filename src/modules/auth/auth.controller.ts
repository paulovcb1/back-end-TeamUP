import { FastifyRequest, FastifyReply } from 'fastify'
import { AuthService } from './auth.service'
import { registerSchema, loginSchema, refreshSchema } from './auth.schemas'
import { BadRequestError } from '../../shared/errors/http-errors'

export class AuthController {
  constructor(private readonly service: AuthService) {}

  async register(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const result = registerSchema.safeParse(request.body)
    if (!result.success) throw BadRequestError(result.error.errors[0].message)
    const data = await this.service.register(result.data)
    reply.status(201).send(data)
  }

  async login(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const result = loginSchema.safeParse(request.body)
    if (!result.success) throw BadRequestError(result.error.errors[0].message)
    const data = await this.service.login(result.data)
    reply.send(data)
  }

  async refresh(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const result = refreshSchema.safeParse(request.body)
    if (!result.success) throw BadRequestError(result.error.errors[0].message)
    const data = await this.service.refresh(result.data)
    reply.send(data)
  }

  async logout(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    await this.service.logout(request.user.id)
    reply.status(200).send({ message: 'Logged out successfully' })
  }

  async me(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const user = await this.service.me(request.user.id)
    reply.send(user)
  }
}
