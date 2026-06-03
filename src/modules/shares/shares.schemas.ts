import { z } from 'zod'

export const createShareSchema = z.object({
  comment: z.string().max(500).optional(),
})

export type CreateShareDto = z.infer<typeof createShareSchema>
