# PollPulse

Full-stack polling app: Spring Boot + PostgreSQL + React (Vite + Tailwind + Recharts).

## Prerequisites
- Docker + Docker Compose

## Quick start (Docker)
```bash
# from project root
docker compose up --build
```
- Frontend: http://localhost:5173
- Backend API: http://localhost:8080/api
- PostgreSQL: localhost:5432 (db: pollpulse / user: pollpulse / pass: pollpulse)

## Local development
### Backend
```bash
cd backend
# if Maven wrapper fails, install Maven and run: mvn spring-boot:run
./mvnw spring-boot:run
```
Configuration: `backend/src/main/resources/application.yml`

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Set API base via `VITE_API_URL` env var if needed.

## API Endpoints

### Authentication
- POST /api/auth/register - Register a new user (username, email, password)
- POST /api/auth/login - Login (username, password)

### Polls
- POST /api/polls - Create a new poll (requires authentication)
- GET /api/polls - List all polls
- GET /api/polls/{id} - Get poll details
- POST /api/polls/{id}/vote - Vote on a poll
- POST /api/polls/{id}/close - Close a poll (requires authentication, owner only)

## Database Schema
See `backend/src/main/resources/schema.sql`.

