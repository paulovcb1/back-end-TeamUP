import { Group, GroupMember, GroupMemberRole } from '@prisma/client'
import { prisma } from '../../config/database'

export interface CreateGroupData {
  postId: string
  name: string
  description: string
  createdBy: string
}

export interface AddMemberData {
  groupId: string
  userId: string
  role: 'OWNER' | 'MEMBER'
}

export class GroupsRepository {
  async findById(id: string): Promise<(Group & { members: (GroupMember & { user: { id: string; name: string; username: string; avatarUrl: string | null } })[] }) | null> {
    return prisma.group.findUnique({
      where: { id },
      include: {
        members: {
          include: {
            user: { select: { id: true, name: true, username: true, avatarUrl: true } },
          },
        },
      },
    })
  }

  async createGroup(data: CreateGroupData): Promise<Group> {
    return prisma.group.create({
      data: {
        postId: data.postId,
        name: data.name,
        description: data.description,
        createdBy: data.createdBy,
      },
    })
  }

  async addMember(data: AddMemberData): Promise<GroupMember> {
    return prisma.groupMember.create({
      data: {
        groupId: data.groupId,
        userId: data.userId,
        role: data.role as GroupMemberRole,
      },
    })
  }

  async removeMember(groupId: string, userId: string): Promise<void> {
    await prisma.groupMember.deleteMany({
      where: { groupId, userId },
    })
  }

  async findMember(groupId: string, userId: string): Promise<GroupMember | null> {
    return prisma.groupMember.findUnique({
      where: { groupId_userId: { groupId, userId } },
    })
  }

  async findMembers(groupId: string): Promise<GroupMember[]> {
    return prisma.groupMember.findMany({ where: { groupId } })
  }

  async findOwner(groupId: string): Promise<GroupMember | null> {
    return prisma.groupMember.findFirst({
      where: { groupId, role: 'OWNER' },
    })
  }
}
