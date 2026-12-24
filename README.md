# EyeROV Equipment Tracker

A full-stack equipment tracker built for the EyeROV R&D internship assignment. It lets operators manage equipment and see status changes across browser tabs in real time.

## Features
- Add, edit, delete and list equipment; search, filter and view status counts.
- Live updates and reconnection using Socket.IO.
- JWT login, hashed passwords, HttpOnly cookies and protected APIs and sockets.
- Responsive dashboard, automatic demo user seeding and persistent Docker storage.

## Tech Stack
React, TypeScript, Vite, Tailwind CSS, shadcn/ui, Lucide React, TanStack Query, Node.js, Express, MongoDB, Mongoose, Socket.IO, JWT, bcryptjs, Docker Compose and Nginx.

## Run with Docker
Clone the repository, open its root directory and start Docker Desktop. Copy the environment template:

```powershell
Copy-Item backend/.env.example backend/.env
```

For macOS/Linux: `cp backend/.env.example backend/.env`. Configure `backend/.env`:

```dotenv
PORT=5000
MONGODB_URI=mongodb://localhost:27017/equipment_tracker
JWT_SECRET=replace_with_a_random_secret
DEMO_NAME=Demo Operator
DEMO_EMAIL=operator@example.com
DEMO_PASSWORD=replace_with_your_demo_password
APP_ORIGINS=http://localhost:5173,http://localhost:8080
COOKIE_SECURE=false
```

Use a random JWT secret (32+ characters) and a demo password (8+ characters). Never commit the actual .env file.

```bash
docker compose up --build -d
docker compose ps
```

Open [http://localhost:8080](http://localhost:8080) and log in with your configured demo credentials. The account is seeded automatically in Docker’s separate, persistent MongoDB database. If the demo button uses different credentials, enter yours manually.

## Run Locally
Requires Node.js 22.12+, npm and MongoDB. Set the MongoDB URI in .env.
- Backend: `cd backend`, `npm ci`, `npm run seed`, `npm run dev`.
- Frontend: `cd frontend`, `npm ci`, `npm run dev`.
- Open [http://localhost:5173](http://localhost:5173). The API runs on port 5000.

## API Endpoints
Base path: `/api`. Equipment endpoints require login.

| Method | Endpoint | Action |
| --- | --- | --- |
| POST | /auth/login | Sign in |
| GET | /auth/me | Current user |
| POST | /auth/logout | Sign out |
| GET | /equipment | List |
| POST | /equipment | Create |
| PATCH | /equipment/:id | Edit |
| DELETE | /equipment/:id | Delete |
| GET | /health | Health check |

Equipment stores ID, name, type, status and timestamps. Valid statuses: `operational`, `maintenance`, `offline`. Users have a unique email, name and password hash. Example: `{"name":"Underwater Camera","type":"Camera","status":"operational"}`.

## How It Works
React calls Express through Nginx (Vite proxy locally). After saving to MongoDB, the server emits `equipment:created`, `equipment:updated` or `equipment:deleted`. TanStack Query refetches records on events and reconnection.

## Testing
Run `npm run build` in both packages. Check login, authorization, CRUD, validation, search, filters, counts and responsive UI. Open two side-by-side windows, change equipment in one and verify the other updates live. Test reconnection and data persistence after `docker compose down` and `docker compose up -d`. Avoid `down -v` unless deleting data intentionally. Use `docker compose logs backend` to troubleshoot.

## Scope
Designed for local evaluation with one backend and shared inventory, not robot control. Registration, RBAC, persistent token revocation and guaranteed event delivery are out of scope. Public deployment requires HTTPS, database authentication and additional session security.

## Screenshots
<!-- Add actual application screenshots here. -->

## Author
M Jayendra · [GitHub](https://github.com/jayendra123123) · [Portfolio](https://jayendraa.netlify.app/)
