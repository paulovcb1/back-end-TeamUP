import { User, Post, Group, GroupMemberRole } from '@prisma/client'
import { prisma } from '../../src/config/database'
import { hashPassword } from '../../src/shared/utils/hash'
import { signAccessToken, signRefreshToken } from '../../src/shared/utils/jwt'
import { redis } from '../../src/config/redis'

let userCounter = 0

export async function createUser(overrides?: Partial<{
  name: string
  email: string
  password: string
  username: string
  bio: string
}>): Promise<User> {
  userCounter++
  const passwordHash = await hashPassword(overrides?.password ?? 'password123')
  return prisma.user.create({
    data: {
      name: overrides?.name ?? `Test User ${userCounter}`,
      email: overrides?.email ?? `test${userCounter}@example.com`,
      passwordHash,
      username: overrides?.username ?? `testuser${userCounter}`,
      bio: overrides?.bio,
      skills: [],
      interests: [],
    },
  })
}

export async function issueTokensForUser(
  userId: string,
  email: string,
): Promise<{ accessToken: string; refreshToken: string }> {
  const accessToken = signAccessToken({ id: userId, email })
  const refreshToken = signRefreshToken({ id: userId })
  await redis.set(`refresh:${userId}`, refreshToken, 'EX', 604800)
  return { accessToken, refreshToken }
}

export async function createPost(
  userId: string,
  overrides?: Partial<{
    title: string
    description: string
    problem: string
    targetAudience: string
    category: string
    profilesNeeded: string[]
  }>,
): Promise<Post> {
  const post = await prisma.post.create({
    data: {
      userId,
      title: overrides?.title ?? 'Test Post Title',
      description: overrides?.description ?? 'A test post description with enough length.',
      problem: overrides?.problem ?? 'A test problem statement with enough length.',
      targetAudience: overrides?.targetAudience ?? 'Test audience',
      category: (overrides?.category as 'TECNOLOGIA') ?? 'TECNOLOGIA',
      profilesNeeded: overrides?.profilesNeeded ?? ['Developer'],
    },
  })

  const group = await prisma.group.create({
    data: {
      postId: post.id,
      name: post.title,
      description: post.description,
      createdBy: userId,
    },
  })

  await prisma.groupMember.create({
    data: {
      groupId: group.id,
      userId,
      role: GroupMemberRole.OWNER,
    },
  })

  return post
}

export async function createGroup(postId: string, createdBy: string): Promise<Group> {
  return prisma.group.create({
    data: {
      postId,
      name: 'Test Group',
      description: 'A test group',
      createdBy,
    },
  })
}
