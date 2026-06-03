import { z } from 'zod'

const postCategoryValues = [
  'TECNOLOGIA',
  'SAUDE',
  'EDUCACAO',
  'FINANCAS',
  'SUSTENTABILIDADE',
  'MARKETPLACE',
  'OUTROS',
] as const

export const createPostSchema = z.object({
  title: z.string().min(3).max(100),
  description: z.string().min(10).max(2000),
  problem: z.string().min(10).max(1000),
  targetAudience: z.string().min(3).max(200),
  category: z.enum(postCategoryValues),
  profilesNeeded: z.array(z.string().min(1)).min(1).max(10),
})

export type CreatePostDto = z.infer<typeof createPostSchema>

export const updatePostSchema = createPostSchema.partial()
export type UpdatePostDto = z.infer<typeof updatePostSchema>

export const listPostsQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(20),
  category: z.enum(postCategoryValues).optional(),
  search: z.string().optional(),
  sort: z.enum(['recent', 'popular', 'mostCommented']).default('recent'),
})

export type ListPostsQuery = z.infer<typeof listPostsQuerySchema>
