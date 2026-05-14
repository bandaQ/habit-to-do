# To-Do + Habit Tracker

Full-stack MVP using:

- React + Vite
- Node.js + Express
- Sequelize
- SQLite by default, easy to switch to PostgreSQL/MySQL
- JWT authentication

## Run backend

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

Backend runs on:

```txt
http://localhost:5000
```

## Run frontend

```bash
cd client
npm install
npm run dev
```

Frontend runs on:

```txt
http://localhost:5173
```

## Demo flow

1. Register a user
2. Login
3. Add tasks
4. Add habits
5. Mark habits completed
6. View habit timeline

## Backend API

```txt
POST   /api/auth/register
POST   /api/auth/login

GET    /api/tasks
POST   /api/tasks
PUT    /api/tasks/:id
DELETE /api/tasks/:id

GET    /api/habits
POST   /api/habits
PUT    /api/habits/:id
DELETE /api/habits/:id

POST   /api/habits/:id/toggle-today
GET    /api/timeline?from=YYYY-MM-DD&to=YYYY-MM-DD
```
