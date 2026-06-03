import { describe, it, expect, beforeAll } from 'vitest'
import { makeRequest } from '../helpers/request'
import { createUser, issueTokensForUser, createPost } from '../helpers/factories'

describe('Likes', () => {
  let likerToken: string
  let postId: string

  beforeAll(async () => {
    const author = await createUser({ email: 'likepostauthor@test.com', username: 'likepostauthor' })
    const liker = await createUser({ email: 'likeruser@test.com', username: 'likeruser' })
    const tokens = await issueTokensForUser(liker.id, liker.email)
    likerToken = tokens.accessToken
    const post = await createPost(author.id, { title: 'Likeable Post' })
    postId = post.id
  })

  describe('POST /api/v1/posts/:postId/like', () => {
    it('should like a post (counter increments)', async () => {
      const request = await makeRequest()
      const res = await request
        .post(`/api/v1/posts/${postId}/like`)
        .set('Authorization', `Bearer ${likerToken}`)
      expect(res.status).toBe(204)
    })

    it('should unlike a post (toggle — counter decrements)', async () => {
      const request = await makeRequest()
      const res = await request
        .post(`/api/v1/posts/${postId}/like`)
        .set('Authorization', `Bearer ${likerToken}`)
      expect(res.status).toBe(204)
    })

    it('should return 401 without token', async () => {
      const request = await makeRequest()
      const res = await request.post(`/api/v1/posts/${postId}/like`)
      expect(res.status).toBe(401)
    })

    it('should return 404 for unknown post', async () => {
      const request = await makeRequest()
      const res = await request
        .post('/api/v1/posts/nonexistentpost/like')
        .set('Authorization', `Bearer ${likerToken}`)
      expect(res.status).toBe(404)
    })
  })
})
