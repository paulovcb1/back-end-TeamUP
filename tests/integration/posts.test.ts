import { describe, it, expect, beforeAll } from 'vitest'
import { makeRequest } from '../helpers/request'
import { createUser, issueTokensForUser, createPost } from '../helpers/factories'

describe('Posts', () => {
  let authorId: string
  let accessToken: string
  let postId: string

  beforeAll(async () => {
    const user = await createUser({ email: 'postauthor@test.com', username: 'postauthor' })
    authorId = user.id
    const tokens = await issueTokensForUser(user.id, user.email)
    accessToken = tokens.accessToken
    const post = await createPost(user.id, { title: 'Existing Test Post' })
    postId = post.id
  })

  describe('GET /api/v1/posts', () => {
    it('should return paginated posts', async () => {
      const request = await makeRequest()
      const res = await request.get('/api/v1/posts')
      expect(res.status).toBe(200)
      expect(res.body).toHaveProperty('data')
      expect(res.body).toHaveProperty('pagination')
      expect(Array.isArray(res.body.data)).toBe(true)
    })

    it('should filter by category', async () => {
      const request = await makeRequest()
      const res = await request.get('/api/v1/posts?category=TECNOLOGIA')
      expect(res.status).toBe(200)
      expect(res.body.data.every((p: { category: string }) => p.category === 'TECNOLOGIA')).toBe(true)
    })

    it('should sort by recent', async () => {
      const request = await makeRequest()
      const res = await request.get('/api/v1/posts?sort=recent')
      expect(res.status).toBe(200)
    })

    it('should search by keyword', async () => {
      const request = await makeRequest()
      const res = await request.get('/api/v1/posts?search=Existing+Test+Post')
      expect(res.status).toBe(200)
      expect(res.body.data.some((p: { title: string }) => p.title.includes('Existing Test Post'))).toBe(true)
    })
  })

  describe('GET /api/v1/posts/:id', () => {
    it('should return post details', async () => {
      const request = await makeRequest()
      const res = await request.get(`/api/v1/posts/${postId}`)
      expect(res.status).toBe(200)
      expect(res.body.id).toBe(postId)
    })

    it('should return 404 for unknown post', async () => {
      const request = await makeRequest()
      const res = await request.get('/api/v1/posts/nonexistentpost123')
      expect(res.status).toBe(404)
    })
  })

  describe('POST /api/v1/posts', () => {
    it('should create a post and auto-create a group', async () => {
      const request = await makeRequest()
      const res = await request
        .post('/api/v1/posts')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          title: 'Brand New Startup Idea',
          description: 'A detailed description of this amazing startup idea for testing.',
          problem: 'A real problem that needs to be solved in the market.',
          targetAudience: 'Young entrepreneurs',
          category: 'TECNOLOGIA',
          profilesNeeded: ['Developer', 'Designer'],
        })
      expect(res.status).toBe(201)
      expect(res.body).toHaveProperty('id')
      expect(res.body.title).toBe('Brand New Startup Idea')
      expect(res.body.userId).toBe(authorId)
    })

    it('should return 401 without token', async () => {
      const request = await makeRequest()
      const res = await request.post('/api/v1/posts').send({
        title: 'Test',
        description: 'Test desc',
        problem: 'Test problem',
        targetAudience: 'Test',
        category: 'TECNOLOGIA',
        profilesNeeded: ['Dev'],
      })
      expect(res.status).toBe(401)
    })

    it('should return 400 for invalid body', async () => {
      const request = await makeRequest()
      const res = await request
        .post('/api/v1/posts')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ title: 'X' })
      expect(res.status).toBe(400)
    })
  })

  describe('PATCH /api/v1/posts/:id', () => {
    it('should update own post', async () => {
      const request = await makeRequest()
      const res = await request
        .patch(`/api/v1/posts/${postId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ title: 'Updated Title' })
      expect(res.status).toBe(200)
      expect(res.body.title).toBe('Updated Title')
    })

    it('should return 403 when not author', async () => {
      const other = await createUser({ email: 'other@test.com', username: 'otheruser' })
      const otherTokens = await issueTokensForUser(other.id, other.email)
      const request = await makeRequest()
      const res = await request
        .patch(`/api/v1/posts/${postId}`)
        .set('Authorization', `Bearer ${otherTokens.accessToken}`)
        .send({ title: 'Hacked' })
      expect(res.status).toBe(403)
    })
  })

  describe('DELETE /api/v1/posts/:id', () => {
    it('should delete own post', async () => {
      const post = await createPost(authorId, { title: 'To Delete Post' })
      const request = await makeRequest()
      const res = await request
        .delete(`/api/v1/posts/${post.id}`)
        .set('Authorization', `Bearer ${accessToken}`)
      expect(res.status).toBe(204)
    })

    it('should return 403 when not author', async () => {
      const other = await createUser({ email: 'other2@test.com', username: 'otheruser2' })
      const otherTokens = await issueTokensForUser(other.id, other.email)
      const request = await makeRequest()
      const res = await request
        .delete(`/api/v1/posts/${postId}`)
        .set('Authorization', `Bearer ${otherTokens.accessToken}`)
      expect(res.status).toBe(403)
    })
  })
})
