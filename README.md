# Catalog Service

Node.js/Express microservice for catalog management (books, authors, subjects) using PostgreSQL and RabbitMQ.

## Features
- CRUD for books, authors, subjects
- Search books by title or author
- RabbitMQ events for catalog changes
- Docker-ready setup

## Prerequisites
- Node.js 18+
- PostgreSQL 16+
- RabbitMQ 3+
- Docker (optional)

## Local setup (no Docker)
1. Copy env file:
   - cp .env.example .env
2. Install dependencies:
   - npm install
3. Start PostgreSQL and RabbitMQ
4. Create schema (one-time):
   - Run SQL in db/init/001_init.sql
5. Run service:
   - npm run dev

Service listens on http://localhost:3000

## Docker setup
1. Build and run:
   - docker compose up --build
2. Stop:
   - docker compose down

RabbitMQ UI: http://localhost:15672 (guest/guest)

## API
Base path (via gateway): /catalog

### Health
- GET /health

### Books
- GET /books?limit=20&offset=0
- GET /books/:id
- POST /books
- PUT /books/:id
- DELETE /books/:id

### Authors
- GET /authors
- GET /authors/:id
- POST /authors
- PUT /authors/:id
- DELETE /authors/:id

### Subjects
- GET /subjects
- GET /subjects/:id
- POST /subjects
- PUT /subjects/:id
- DELETE /subjects/:id

### Search
- GET /search?q=keyword&limit=20&offset=0

## Env variables
See .env.example

## Notes
- Replace routing keys and exchange names to match the project RabbitMQ spec.
- Align gateway route prefix with your API gateway configuration.
