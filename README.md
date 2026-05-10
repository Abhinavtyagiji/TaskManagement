# Task Management Application (MEAN)

Simple machine-test implementation using:
- MongoDB
- Express + JWT
- Angular
- Node.js

## Features

- User registration and login with JWT authentication
- Role-based authorization with `Manager`, `Team Lead`, and `Employee`
- Task CRUD (create, read, update, delete)
- Task status filter (`pending`, `completed`)
- Assignment rules:
  - Manager: can assign to anyone
  - Team Lead: can assign to own team members or self
  - Employee: can assign only to self
- Manager dashboard:
  - Shows all team leads under manager
  - Shows tasks grouped by each team lead

## Project Structure

```
TaskManagement/
  backend/
  frontend/
```

## Backend Setup

1. Go to backend folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Update `.env` file:
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   ```
4. Run backend:
   ```bash
   npm run dev
   ```

Backend runs on: `http://localhost:5000`

## Frontend Setup

1. Open new terminal and go to frontend folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run Angular app:
   ```bash
   npm start
   ```

Frontend runs on: `http://localhost:4200`

## Notes About Roles and Team Hierarchy

- During registration, user selects role.
- If role is `Team Lead`, a manager must be selected.
- If role is `Employee`, a team lead must be selected.
- Team lead membership is tracked using `teamLeadId`.

## API Endpoints (Backend)

- Auth
  - `POST /api/auth/register`
  - `POST /api/auth/login`
  - `GET /api/auth/register-options`

- Tasks (protected)
  - `GET /api/tasks`
  - `POST /api/tasks`
  - `PUT /api/tasks/:id`
  - `DELETE /api/tasks/:id`

- Users (protected)
  - `GET /api/users` (manager only)
  - `GET /api/users/assignable`
  - `GET /api/users/manager-dashboard` (manager only)
