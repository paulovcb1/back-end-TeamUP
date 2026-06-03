import { User } from '@prisma/client'
import { prisma } from '../../config/database'

export interface CreateUserData {
  name: string
  email: string
  passwordHash: string
  username: string
  bio?: string
  skills?: string[]
  interests?: string[]
}

export class AuthRepository {
  async findUserByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { email } })
  }

  async findUserById(id: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { id } })
  }

  async findUserByUsername(username: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { username } })
  }

  async createUser(data: CreateUserData): Promise<User> {
    return prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash: data.passwordHash,
        username: data.username,
        bio: data.bio,
        skills: data.skills ?? [],
        interests: data.interests ?? [],
      },
    })
  }
}
