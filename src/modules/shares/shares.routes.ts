import { FastifyInstance } from 'fastify'

// The share route (POST /posts/:id/share) is registered in posts.routes.ts
// to keep it co-located under the /posts prefix.
// This file exists to satisfy the import in app.ts.
export async function sharesRoutes(_fastify: FastifyInstance): Promise<void> {
  // intentionally empty — routes registered in posts.routes.ts
}
