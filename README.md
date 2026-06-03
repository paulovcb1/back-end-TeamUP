To run locally

# Start MongoDB + Redis
docker compose up mongo redis -d

# Copy env and push schema
cp .env.example .env
npm run db:push
npm run db:seed

# Start dev server
npm run dev
# → http://localhost:3333
# → http://localhost:3333/docs  (Swagger UI)
