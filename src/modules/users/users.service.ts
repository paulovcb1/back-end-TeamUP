import { User, Post, Group } from '@prisma/client'
import path from 'path'
import fs from 'fs/promises'
import { UsersRepository } from './users.repository'
import { UpdateUserDto } from './users.schemas'
import { NotFoundError } from '../../shared/errors/http-errors'
import { PaginationParams, PaginatedResult } from '../../shared/types'
import { buildPaginatedResult } from '../../shared/utils/pagination'
import { env } from '../../config/env'

type SafeUser = Omit<User, 'passwordHash'>

export class UsersService {
  constructor(private readonly repo: UsersRepository) {}

  private omitPassword(user: User): SafeUser {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash, ...safeUser } = user
    return safeUser
  }

  async getProfile(id: string): Promise<SafeUser> {
    const user = await this.repo.findById(id)
    if (!user) throw NotFoundError('User')
    return this.omitPassword(user)
  }

  async updateProfile(id: string, dto: UpdateUserDto): Promise<SafeUser> {
    const user = await this.repo.findById(id)
    if (!user) throw NotFoundError('User')
    const updated = await this.repo.update(id, dto)
    return this.omitPassword(updated)
  }

  async uploadAvatar(
    id: string,
    fileBuffer: Buffer,
    filename: string,
  ): Promise<{ avatarUrl: string }> {
    const user = await this.repo.findById(id)
    if (!user) throw NotFoundError('User')

    await fs.mkdir(env.UPLOAD_DEST, { recursive: true })

    const ext = path.extname(filename)
    const newFilename = `${id}-${Date.now()}${ext}`
    const filePath = path.join(env.UPLOAD_DEST, newFilename)

    await fs.writeFile(filePath, fileBuffer)

    const avatarUrl = `/uploads/${newFilename}`
    await this.repo.update(id, { avatarUrl })

    return { avatarUrl }
  }

  async deleteAccount(id: string): Promise<void> {
    const user = await this.repo.findById(id)
    if (!user) throw NotFoundError('User')
    await this.repo.delete(id)
  }

  async getUserPosts(id: string, params: PaginationParams): Promise<PaginatedResult<Post>> {
    const user = await this.repo.findById(id)
    if (!user) throw NotFoundError('User')
    const [items, total] = await this.repo.findPostsByUserId(id, params)
    return buildPaginatedResult(items, total, params)
  }

  async getUserGroups(id: string, params: PaginationParams): Promise<PaginatedResult<Group>> {
    const user = await this.repo.findById(id)
    if (!user) throw NotFoundError('User')
    const [items, total] = await this.repo.findGroupsByUserId(id, params)
    return buildPaginatedResult(items, total, params)
  }
}
