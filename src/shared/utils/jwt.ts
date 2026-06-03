import jwt from 'jsonwebtoken'
import { env } from '../../config/env'
import { UnauthorizedError } from '../errors/http-errors'

export function signAccessToken(payload: { id: string; email: string }): string {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN } as jwt.SignOptions)
}

export function signRefreshToken(payload: { id: string }): string {
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
  } as jwt.SignOptions)
}

export function verifyAccessToken(token: string): { id: string; email: string } {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as { id: string; email: string }
    return decoded
  } catch {
    throw UnauthorizedError('Invalid or expired access token')
  }
}

export function verifyRefreshToken(token: string): { id: string } {
  try {
    const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET) as { id: string }
    return decoded
  } catch {
    throw UnauthorizedError('Invalid or expired refresh token')
  }
}
