import { Group, GroupMember } from '@prisma/client'
import { GroupsRepository } from './groups.repository'
import { NotificationsService } from '../notifications/notifications.service'
import {
  NotFoundError,
  ConflictError,
  ForbiddenError,
} from '../../shared/errors/http-errors'

export class GroupsService {
  constructor(
    private readonly repo: GroupsRepository,
    private readonly notificationsService: NotificationsService,
  ) {}

  async getGroup(id: string): Promise<Group & { members: GroupMember[] }> {
    const group = await this.repo.findById(id)
    if (!group) throw NotFoundError('Group')
    return group
  }

  async joinGroup(groupId: string, userId: string): Promise<GroupMember> {
    const group = await this.repo.findById(groupId)
    if (!group) throw NotFoundError('Group')

    const existing = await this.repo.findMember(groupId, userId)
    if (existing) throw ConflictError('You are already a member of this group')

    const member = await this.repo.addMember({ groupId, userId, role: 'MEMBER' })

    const owner = await this.repo.findOwner(groupId)
    if (owner && owner.userId !== userId) {
      await this.notificationsService.notify({
        userId: owner.userId,
        type: 'NEW_GROUP_MEMBER',
        title: 'New group member',
        body: `Someone joined your group "${group.name}"`,
        metadata: { groupId, newMemberId: userId },
      })
    }

    return member
  }

  async leaveGroup(groupId: string, userId: string): Promise<void> {
    const group = await this.repo.findById(groupId)
    if (!group) throw NotFoundError('Group')

    const member = await this.repo.findMember(groupId, userId)
    if (!member) throw NotFoundError('Group membership')

    if (member.role === 'OWNER') {
      const members = await this.repo.findMembers(groupId)
      const otherMembers = members.filter((m) => m.userId !== userId)
      if (otherMembers.length > 0) {
        throw ForbiddenError('Owner cannot leave while there are other members. Transfer ownership first.')
      }
    }

    await this.repo.removeMember(groupId, userId)
  }

  async removeMember(
    groupId: string,
    requesterId: string,
    targetUserId: string,
  ): Promise<void> {
    const group = await this.repo.findById(groupId)
    if (!group) throw NotFoundError('Group')

    const requesterMember = await this.repo.findMember(groupId, requesterId)
    if (!requesterMember || requesterMember.role !== 'OWNER') {
      throw ForbiddenError('Only the group owner can remove members')
    }

    if (targetUserId === requesterId) {
      throw ForbiddenError('Owner cannot remove themselves. Use leave group instead.')
    }

    const targetMember = await this.repo.findMember(groupId, targetUserId)
    if (!targetMember) throw NotFoundError('Group member')

    await this.repo.removeMember(groupId, targetUserId)
  }
}
