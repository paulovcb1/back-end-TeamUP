import { z } from 'zod'

export const groupParamSchema = z.object({
  id: z.string().min(1),
})

export const removeMemberParamSchema = z.object({
  id: z.string().min(1),
  userId: z.string().min(1),
})
