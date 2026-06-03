import { describe, it, expect, beforeAll } from 'vitest'
import { makeRequest } from '../helpers/request'
import { createUser, issueTokensForUser, createPost } from '../helpers/factories'

describe('Users', () => {
  let userId: string
  let accessToken: string

  beforeAll(async () => {
    const user = await createUser({ email: 'userstest@test.com', username: 'userstest' })
    userId = user.id
    const tokens = await issueTokensForUser(user.id, user.email)
    accessToken = tokens.accessToken
    await createPost(user.id)
  })

  describe('GET /api/v1/users/:id', () => {
    it('should return user profile', async () => {
      const request = await makeRequest()
      const res = await request.get(`/api/v1/users/${userId}`)
      expect(res.status).toBe(200)
      expect(res.body).toHaveProperty('id', userId)
      expect(res.body).not.toHaveProperty('passwordHash')
    })

    it('should return 404 for unknown user', async () => {
      const request = await makeRequest()
      const res = await request.get('/api/v1/users/nonexistentid123')
      expect(res.status).toBe(404)
    })
  })

  describe('GET /api/v1/users/:id/posts', () => {
    it('should return paginated posts', async () => {
      const request = await makeRequest()
      const res = await request.get(`/api/v1/users/${userId}/posts`)
      expect(res.status).toBe(200)
      expect(res.body).toHaveProperty('data')
      expect(res.body).toHaveProperty('pagination')
      expect(Array.isArray(res.body.data)).toBe(true)
    })
  })

  describe('GET /api/v1/users/:id/groups', () => {
    it('should return paginated groups', async () => {
      const request = await makeRequest()
      const res = await request.get(`/api/v1/users/${userId}/groups`)
      expect(res.status).toBe(200)
      expect(res.body).toHaveProperty('data')
    })
  })

  describe('PATCH /api/v1/users/me', () => {
    it('should update user profile', async () => {
      const request = await makeRequest()
      const res = await request
        .patch('/api/v1/users/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ bio: 'Updated bio text' })
      expect(res.status).toBe(200)
      expect(res.body.bio).toBe('Updated bio text')
    })

    it('should return 401 without token', async () => {
      const request = await makeRequest()
      const res = await request.patch('/api/v1/users/me').send({ bio: 'test' })
      expect(res.status).toBe(401)
    })
  })

  describe('DELETE /api/v1/users/me', () => {
    it('should delete account', async () => {
      const user = await createUser({ email: 'todelete@test.com', username: 'todelete' })
      const tokens = await issueTokensForUser(user.id, user.email)
      const request = await makeRequest()
      const res = await request
        .delete('/api/v1/users/me')
        .set('Authorization', `Bearer ${tokens.accessToken}`)
      expect(res.status).toBe(204)
    })

    it('should return 401 without token', async () => {
      const request = await makeRequest()
      const res = await request.delete('/api/v1/users/me')
      expect(res.status).toBe(401)
    })
  })
})
