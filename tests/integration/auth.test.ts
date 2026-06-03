import { describe, it, expect, beforeAll } from 'vitest'
import { makeRequest } from '../helpers/request'
import { createUser, issueTokensForUser } from '../helpers/factories'

describe('Auth', () => {
  describe('POST /api/v1/auth/register', () => {
    it('should register a new user and return tokens', async () => {
      const request = await makeRequest()
      const res = await request.post('/api/v1/auth/register').send({
        name: 'New User',
        email: 'newuser@test.com',
        password: 'password123',
        username: 'newuser',
      })
      expect(res.status).toBe(201)
      expect(res.body).toHaveProperty('accessToken')
      expect(res.body).toHaveProperty('refreshToken')
      expect(res.body.user).not.toHaveProperty('passwordHash')
      expect(res.body.user.email).toBe('newuser@test.com')
    })

    it('should return 409 if email already exists', async () => {
      const request = await makeRequest()
      await request.post('/api/v1/auth/register').send({
        name: 'Dup User',
        email: 'dup@test.com',
        password: 'password123',
        username: 'dupuser1',
      })
      const res = await request.post('/api/v1/auth/register').send({
        name: 'Dup User2',
        email: 'dup@test.com',
        password: 'password123',
        username: 'dupuser2',
      })
      expect(res.status).toBe(409)
    })

    it('should return 409 if username already exists', async () => {
      const request = await makeRequest()
      await request.post('/api/v1/auth/register').send({
        name: 'User A',
        email: 'usera@test.com',
        password: 'password123',
        username: 'sharedname',
      })
      const res = await request.post('/api/v1/auth/register').send({
        name: 'User B',
        email: 'userb@test.com',
        password: 'password123',
        username: 'sharedname',
      })
      expect(res.status).toBe(409)
    })

    it('should return 400 for invalid body', async () => {
      const request = await makeRequest()
      const res = await request.post('/api/v1/auth/register').send({
        name: 'X',
        email: 'not-an-email',
        password: '123',
        username: 'x',
      })
      expect(res.status).toBe(400)
    })
  })

  describe('POST /api/v1/auth/login', () => {
    it('should login and return tokens', async () => {
      const request = await makeRequest()
      await request.post('/api/v1/auth/register').send({
        name: 'Login User',
        email: 'loginuser@test.com',
        password: 'password123',
        username: 'loginuser',
      })
      const res = await request.post('/api/v1/auth/login').send({
        email: 'loginuser@test.com',
        password: 'password123',
      })
      expect(res.status).toBe(200)
      expect(res.body).toHaveProperty('accessToken')
    })

    it('should return 401 for wrong password', async () => {
      const request = await makeRequest()
      await request.post('/api/v1/auth/register').send({
        name: 'Wrong Pass',
        email: 'wrongpass@test.com',
        password: 'correctpass',
        username: 'wrongpassuser',
      })
      const res = await request.post('/api/v1/auth/login').send({
        email: 'wrongpass@test.com',
        password: 'wrongpassword',
      })
      expect(res.status).toBe(401)
    })

    it('should return 401 for unknown email', async () => {
      const request = await makeRequest()
      const res = await request.post('/api/v1/auth/login').send({
        email: 'nobody@nowhere.com',
        password: 'password123',
      })
      expect(res.status).toBe(401)
    })
  })

  describe('POST /api/v1/auth/refresh', () => {
    it('should return new tokens with valid refresh token', async () => {
      const request = await makeRequest()
      const reg = await request.post('/api/v1/auth/register').send({
        name: 'Refresh User',
        email: 'refreshuser@test.com',
        password: 'password123',
        username: 'refreshuser',
      })
      const res = await request.post('/api/v1/auth/refresh').send({
        refreshToken: reg.body.refreshToken,
      })
      expect(res.status).toBe(200)
      expect(res.body).toHaveProperty('accessToken')
    })

    it('should return 401 for invalid refresh token', async () => {
      const request = await makeRequest()
      const res = await request.post('/api/v1/auth/refresh').send({
        refreshToken: 'invalid-token',
      })
      expect(res.status).toBe(401)
    })
  })

  describe('POST /api/v1/auth/logout', () => {
    it('should logout successfully', async () => {
      const request = await makeRequest()
      const reg = await request.post('/api/v1/auth/register').send({
        name: 'Logout User',
        email: 'logoutuser@test.com',
        password: 'password123',
        username: 'logoutuser',
      })
      const res = await request
        .post('/api/v1/auth/logout')
        .set('Authorization', `Bearer ${reg.body.accessToken}`)
      expect(res.status).toBe(200)
    })

    it('should return 401 without token', async () => {
      const request = await makeRequest()
      const res = await request.post('/api/v1/auth/logout')
      expect(res.status).toBe(401)
    })
  })

  describe('GET /api/v1/auth/me', () => {
    let accessToken: string

    beforeAll(async () => {
      const user = await createUser({ email: 'meuser@test.com', username: 'meuser' })
      const tokens = await issueTokensForUser(user.id, user.email)
      accessToken = tokens.accessToken
    })

    it('should return current user', async () => {
      const request = await makeRequest()
      const res = await request
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${accessToken}`)
      expect(res.status).toBe(200)
      expect(res.body.email).toBe('meuser@test.com')
      expect(res.body).not.toHaveProperty('passwordHash')
    })

    it('should return 401 without token', async () => {
      const request = await makeRequest()
      const res = await request.get('/api/v1/auth/me')
      expect(res.status).toBe(401)
    })
  })
})
