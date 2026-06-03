import { describe, it, expect, beforeAll } from 'vitest'
import { makeRequest } from '../helpers/request'
import { createUser, issueTokensForUser, createPost } from '../helpers/factories'
import { prisma } from '../../src/config/database'

describe('Comments', () => {
  let authorToken: string
  let postId: string
  let groupId: string

  beforeAll(async () => {
    const user = await createUser({ email: 'commentauthor@test.com', username: 'commentauthor' })
    const tokens = await issueTokensForUser(user.id, user.email)
    authorToken = tokens.accessToken
    const post = await createPost(user.id, { title: 'Comments Test Post' })
    postId = post.id
    const group = await prisma.group.findUnique({ where: { postId: post.id } })
    groupId = group!.id
  })

  describe('GET /api/v1/posts/:postId/comments', () => {
    it('should list post comments', async () => {
      const request = await makeRequest()
      const res = await request.get(`/api/v1/posts/${postId}/comments`)
      expect(res.status).toBe(200)
      expect(res.body).toHaveProperty('data')
    })

    it('should return 404 for unknown post', async () => {
      const request = await makeRequest()
      const res = await request.get('/api/v1/posts/nonexistent/comments')
      expect(res.status).toBe(404)
    })
  })

  describe('POST /api/v1/posts/:postId/comments', () => {
    it('should add a comment to a post', async () => {
      const request = await makeRequest()
      const res = await request
        .post(`/api/v1/posts/${postId}/comments`)
        .set('Authorization', `Bearer ${authorToken}`)
        .send({ content: 'This is a test comment.' })
      expect(res.status).toBe(201)
      expect(res.body.content).toBe('This is a test comment.')
      expect(res.body.postId).toBe(postId)
    })

    it('should add a reply with parentId', async () => {
      const request = await makeRequest()
      const parent = await request
        .post(`/api/v1/posts/${postId}/comments`)
        .set('Authorization', `Bearer ${authorToken}`)
        .send({ content: 'Parent comment.' })
      const res = await request
        .post(`/api/v1/posts/${postId}/comments`)
        .set('Authorization', `Bearer ${authorToken}`)
        .send({ content: 'Reply comment.', parentId: parent.body.id })
      expect(res.status).toBe(201)
      expect(res.body.parentId).toBe(parent.body.id)
    })

    it('should return 401 without token', async () => {
      const request = await makeRequest()
      const res = await request
        .post(`/api/v1/posts/${postId}/comments`)
        .send({ content: 'No auth comment.' })
      expect(res.status).toBe(401)
    })
  })

  describe('GET /api/v1/groups/:groupId/comments', () => {
    it('should list group comments', async () => {
      const request = await makeRequest()
      const res = await request.get(`/api/v1/groups/${groupId}/comments`)
      expect(res.status).toBe(200)
      expect(res.body).toHaveProperty('data')
    })
  })

  describe('POST /api/v1/groups/:groupId/comments', () => {
    it('should add a comment to a group', async () => {
      const request = await makeRequest()
      const res = await request
        .post(`/api/v1/groups/${groupId}/comments`)
        .set('Authorization', `Bearer ${authorToken}`)
        .send({ content: 'Group comment.' })
      expect(res.status).toBe(201)
      expect(res.body.groupId).toBe(groupId)
    })
  })

  describe('DELETE /api/v1/comments/:id', () => {
    it('should delete own comment', async () => {
      const request = await makeRequest()
      const created = await request
        .post(`/api/v1/posts/${postId}/comments`)
        .set('Authorization', `Bearer ${authorToken}`)
        .send({ content: 'To be deleted.' })
      const res = await request
        .delete(`/api/v1/comments/${created.body.id}`)
        .set('Authorization', `Bearer ${authorToken}`)
      expect(res.status).toBe(204)
    })

    it('should return 403 when not author', async () => {
      const other = await createUser({ email: 'commentother@test.com', username: 'commentother' })
      const otherTokens = await issueTokensForUser(other.id, other.email)
      const request = await makeRequest()
      const created = await request
        .post(`/api/v1/posts/${postId}/comments`)
        .set('Authorization', `Bearer ${authorToken}`)
        .send({ content: 'Protected comment.' })
      const res = await request
        .delete(`/api/v1/comments/${created.body.id}`)
        .set('Authorization', `Bearer ${otherTokens.accessToken}`)
      expect(res.status).toBe(403)
    })

    it('should return 404 for unknown comment', async () => {
      const request = await makeRequest()
      const res = await request
        .delete('/api/v1/comments/nonexistentcomment')
        .set('Authorization', `Bearer ${authorToken}`)
      expect(res.status).toBe(404)
    })
  })
})
