import { describe, it, expect, beforeAll } from 'vitest'
import { makeRequest } from '../helpers/request'
import { createUser, issueTokensForUser, createPost } from '../helpers/factories'
import { prisma } from '../../src/config/database'

describe('Groups', () => {
  let ownerToken: string
  let groupId: string

  beforeAll(async () => {
    const owner = await createUser({ email: 'groupowner@test.com', username: 'groupowner' })
    const tokens = await issueTokensForUser(owner.id, owner.email)
    ownerToken = tokens.accessToken
    const post = await createPost(owner.id)
    const group = await prisma.group.findUnique({ where: { postId: post.id } })
    groupId = group!.id
  })

  describe('GET /api/v1/groups/:id', () => {
    it('should return group details with members', async () => {
      const request = await makeRequest()
      const res = await request.get(`/api/v1/groups/${groupId}`)
      expect(res.status).toBe(200)
      expect(res.body).toHaveProperty('id', groupId)
      expect(res.body).toHaveProperty('members')
      expect(Array.isArray(res.body.members)).toBe(true)
    })

    it('should return 404 for unknown group', async () => {
      const request = await makeRequest()
      const res = await request.get('/api/v1/groups/nonexistentgroup')
      expect(res.status).toBe(404)
    })
  })

  describe('POST /api/v1/groups/:id/join', () => {
    it('should let a new member join', async () => {
      const member = await createUser({ email: 'joiner@test.com', username: 'joiner' })
      const tokens = await issueTokensForUser(member.id, member.email)
      const request = await makeRequest()
      const res = await request
        .post(`/api/v1/groups/${groupId}/join`)
        .set('Authorization', `Bearer ${tokens.accessToken}`)
      expect(res.status).toBe(201)
      expect(res.body).toHaveProperty('groupId', groupId)
    })

    it('should return 409 if already a member', async () => {
      const member = await createUser({ email: 'alreadymember@test.com', username: 'alreadymember' })
      const tokens = await issueTokensForUser(member.id, member.email)
      const request = await makeRequest()
      await request
        .post(`/api/v1/groups/${groupId}/join`)
        .set('Authorization', `Bearer ${tokens.accessToken}`)
      const res = await request
        .post(`/api/v1/groups/${groupId}/join`)
        .set('Authorization', `Bearer ${tokens.accessToken}`)
      expect(res.status).toBe(409)
    })

    it('should return 401 without token', async () => {
      const request = await makeRequest()
      const res = await request.post(`/api/v1/groups/${groupId}/join`)
      expect(res.status).toBe(401)
    })
  })

  describe('DELETE /api/v1/groups/:id/leave', () => {
    it('should let a member leave', async () => {
      const member = await createUser({ email: 'leaver@test.com', username: 'leaver' })
      const tokens = await issueTokensForUser(member.id, member.email)
      const request = await makeRequest()
      await request
        .post(`/api/v1/groups/${groupId}/join`)
        .set('Authorization', `Bearer ${tokens.accessToken}`)
      const res = await request
        .delete(`/api/v1/groups/${groupId}/leave`)
        .set('Authorization', `Bearer ${tokens.accessToken}`)
      expect(res.status).toBe(204)
    })

    it('should return 403 if owner tries to leave with other members', async () => {
      const request = await makeRequest()
      const res = await request
        .delete(`/api/v1/groups/${groupId}/leave`)
        .set('Authorization', `Bearer ${ownerToken}`)
      expect(res.status).toBe(403)
    })
  })

  describe('DELETE /api/v1/groups/:id/members/:userId', () => {
    it('should let owner remove a member', async () => {
      const member = await createUser({ email: 'toberemoved@test.com', username: 'toberemoved' })
      const tokens = await issueTokensForUser(member.id, member.email)
      const request = await makeRequest()
      await request
        .post(`/api/v1/groups/${groupId}/join`)
        .set('Authorization', `Bearer ${tokens.accessToken}`)
      const res = await request
        .delete(`/api/v1/groups/${groupId}/members/${member.id}`)
        .set('Authorization', `Bearer ${ownerToken}`)
      expect(res.status).toBe(204)
    })

    it('should return 403 if non-owner tries to remove', async () => {
      const member = await createUser({ email: 'nonowner@test.com', username: 'nonowner' })
      const member2 = await createUser({ email: 'target@test.com', username: 'target' })
      const tokens = await issueTokensForUser(member.id, member.email)
      const tokens2 = await issueTokensForUser(member2.id, member2.email)
      const request = await makeRequest()
      await request
        .post(`/api/v1/groups/${groupId}/join`)
        .set('Authorization', `Bearer ${tokens.accessToken}`)
      await request
        .post(`/api/v1/groups/${groupId}/join`)
        .set('Authorization', `Bearer ${tokens2.accessToken}`)
      const res = await request
        .delete(`/api/v1/groups/${groupId}/members/${member2.id}`)
        .set('Authorization', `Bearer ${tokens.accessToken}`)
      expect(res.status).toBe(403)
    })
  })
})
