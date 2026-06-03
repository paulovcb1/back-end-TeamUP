import { User } from '@prisma/client'
import { AuthRepository } from './auth.repository'
import { RegisterDto, LoginDto, RefreshDto } from './auth.schemas'
import { hashPassword, comparePassword } from '../../shared/utils/hash'
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../../shared/utils/jwt'
import { ConflictError, UnauthorizedError, NotFoundError } from '../../shared/errors/http-errors'

type SafeUser = Omit<User, 'passwordHash'>

export class AuthService {
  constructor(
    private readonly repo: AuthRepository,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    private readonly redis: any,
  ) {}

  private async storeRefreshToken(userId: string, token: string): Promise<void> {
    const sevenDaysInSeconds = 7 * 24 * 60 * 60
    await this.redis.set(`refresh:${userId}`, token, 'EX', sevenDaysInSeconds)
  }

  private omitPassword(user: User): SafeUser {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash, ...safeUser } = user
    return safeUser
  }

  async register(
    dto: RegisterDto,
  ): Promise<{ accessToken: string; refreshToken: string; user: SafeUser }> {
    const existingEmail = await this.repo.findUserByEmail(dto.email)
    if (existingEmail) throw ConflictError('Email already in use')

    const existingUsername = await this.repo.findUserByUsername(dto.username)
    if (existingUsername) throw ConflictError('Username already taken')

    const passwordHash = await hashPassword(dto.password)
    const user = await this.repo.createUser({
      name: dto.name,
      email: dto.email,
      passwordHash,
      username: dto.username,
      bio: dto.bio,
      skills: dto.skills,
      interests: dto.interests,
    })

    const accessToken = signAccessToken({ id: user.id, email: user.email })
    const refreshToken = signRefreshToken({ id: user.id })
    await this.storeRefreshToken(user.id, refreshToken)

    return { accessToken, refreshToken, user: this.omitPassword(user) }
  }

  async login(
    dto: LoginDto,
  ): Promise<{ accessToken: string; refreshToken: string; user: SafeUser }> {
    const user = await this.repo.findUserByEmail(dto.email)
    if (!user) throw UnauthorizedError('Invalid credentials')

    const valid = await comparePassword(dto.password, user.passwordHash)
    if (!valid) throw UnauthorizedError('Invalid credentials')

    const accessToken = signAccessToken({ id: user.id, email: user.email })
    const refreshToken = signRefreshToken({ id: user.id })
    await this.storeRefreshToken(user.id, refreshToken)

    return { accessToken, refreshToken, user: this.omitPassword(user) }
  }

  async refresh(
    dto: RefreshDto,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const payload = verifyRefreshToken(dto.refreshToken)

    const storedToken = await this.redis.get(`refresh:${payload.id}`)
    if (!storedToken || storedToken !== dto.refreshToken) {
      throw UnauthorizedError('Invalid or expired refresh token')
    }

    const user = await this.repo.findUserById(payload.id)
    if (!user) throw UnauthorizedError('User not found')

    const accessToken = signAccessToken({ id: user.id, email: user.email })
    const refreshToken = signRefreshToken({ id: user.id })
    await this.storeRefreshToken(user.id, refreshToken)

    return { accessToken, refreshToken }
  }

  async logout(userId: string): Promise<void> {
    await this.redis.del(`refresh:${userId}`)
  }

  async me(userId: string): Promise<SafeUser> {
    const user = await this.repo.findUserById(userId)
    if (!user) throw NotFoundError('User')
    return this.omitPassword(user)
  }
}
