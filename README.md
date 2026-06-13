# Smart Student Learning & Placement Management System

A MERN stack capstone project for managing training institute learning, assignments, and placement activity.

## Features

- Role-based login and registration for Admin, Trainer, and Student
- Admin dashboard for users, courses, jobs, and applications
- Trainer course creation, assignment publishing, and student evaluation
- Student course enrollment, progress tracking, assignment submission, and job applications
- Express REST API with MongoDB models, JWT authentication, validation, and seed data
- React frontend using Hooks, Router, Context API, responsive UI, and demo-mode fallback

## Project Structure

```text
Backend/
  src/
    config/
    data/
    middleware/
    models/
    routes/
    utils/
Frontend/
  public/
  src/
    api/
    components/
    context/
    data/
```

## Demo Logins

The frontend works in demo mode if the backend is not running.

```text
Admin:   admin@smartlearn.dev / password123
Trainer: trainer@smartlearn.dev / password123
Student: student@smartlearn.dev / password123
```

## Run Frontend

```bash
cd Frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## Run Backend

```bash
cd Backend
npm install
copy .env.example .env
npm run seed
npm run dev
```

Update `Backend/.env` with your MongoDB connection string and JWT secret before seeding.

## API Overview

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/users`
- `GET /api/courses`
- `POST /api/courses`
- `POST /api/courses/:id/enroll`
- `GET /api/assignments`
- `POST /api/assignments`
- `POST /api/assignments/:id/submit`
- `PATCH /api/assignments/submissions/:submissionId/evaluate`
- `GET /api/jobs`
- `POST /api/jobs`
- `POST /api/jobs/:id/apply`
