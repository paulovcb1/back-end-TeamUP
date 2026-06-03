import { describe, it, expect, beforeAll } from 'vitest'
import { makeRequest } from '../helpers/request'
import { createUser, issueTokensForUser, createPost } from '../helpers/factories'

describe('Shares', () => {
  let sharerToken: string
  let postId: string

  beforeAll(async () => {
    const author = await createUser({ email: 'sharepostauthor@test.com', username: 'sharepostauthor' })
    const sharer = await createUser({ email: 'shareruser@test.com', username: 'shareruser' })
    const tokens = await issueTokensForUser(sharer.id, sharer.email)
    sharerToken = tokens.accessToken
    const post = await createPost(author.id, { title: 'Shareable Post' })
    postId = post.id
  })

  describe('POST /api/v1/posts/:id/share', () => {
    it('should share a post and return 201', async () => {
      const request = await makeRequest()
      const res = await request
        .post(`/api/v1/posts/${postId}/share`)
        .set('Authorization', `Bearer ${sharerToken}`)
        .send({})
      expect(res.status).toBe(201)
      expect(res.body).toHaveProperty('id')
      expect(res.body.postId).toBe(postId)
    })

    it('should share with an optional comment', async () => {
      const user = await createUser({ email: 'sharer2@test.com', username: 'sharer2' })
      const tokens = await issueTokensForUser(user.id, user.email)
      const request = await makeRequest()
      const res = await request
        .post(`/api/v1/posts/${postId}/share`)
        .set('Authorization', `Bearer ${tokens.accessToken}`)
        .send({ comment: 'Check this out!' })
      expect(res.status).toBe(201)
      expect(res.body.comment).toBe('Check this out!')
    })

    it('should return 409 on double share', async () => {
      const request = await makeRequest()
      const res = await request
        .post(`/api/v1/posts/${postId}/share`)
        .set('Authorization', `Bearer ${sharerToken}`)
        .send({})
      expect(res.status).toBe(409)
    })

    it('should return 401 without token', async () => {
      const request = await makeRequest()
      const res = await request.post(`/api/v1/posts/${postId}/share`).send({})
      expect(res.status).toBe(401)
    })

    it('should return 404 for unknown post', async () => {
      const request = await makeRequest()
      const res = await request
        .post('/api/v1/posts/nonexistentpost/share')
        .set('Authorization', `Bearer ${sharerToken}`)
        .send({})
      expect(res.status).toBe(404)
    })
  })
})
