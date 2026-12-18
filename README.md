# CareerPulse — Internship & Job Application Tracker (MERN)

A full-stack **MERN** (MongoDB, Express.js, React, Node.js) web application that helps students and job seekers organize, track, search, filter, and analyze their internship and job applications.

## Features

1. **User Registration & Login**: JWT-based authentication with `bcryptjs` password hashing and protected routes.
2. **Add Job & Internship Applications**: Track company, role, type (`Internship` / `Job`), status, work mode (`Remote` / `Hybrid` / `Onsite`), location, applied date, stipend/salary, job URL, and notes.
3. **Status Tracking**: Track applications across `Applied`, `Interview`, `Selected`, and `Rejected` (including quick inline status updates directly in the dashboard table).
4. **Edit & Delete Applications**: Full edit modal and delete confirmation dialog, scoped per authenticated user.
5. **Search & Filter**: Search by company, role, location, or notes; filter by status (`All`, `Applied`, `Interview`, `Selected`, `Rejected`) and type (`All`, `Internship`, `Job`); sort by newest, oldest, or company name.
6. **Dashboard Statistics**: Real-time counts for Total, Applied, Interview, Selected, and Rejected applications, internship vs. job breakdown, interview/selection rates, and a visual pipeline distribution bar.
7. **Validation & Error Handling**: Client-side form validation plus centralized backend validation and structured error responses (`400`, `401`, `404`, `409`, `500`).

---

## Tech Stack

- **Frontend**: React 19, Vite, Lucide Icons, custom responsive CSS
- **Backend**: Node.js, Express.js, Helmet, CORS, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`
- **Database**: MongoDB with Mongoose ODM
- **Testing**:
  - Backend: Node.js built-in test runner (`node --test`), `supertest`, `mongodb-memory-server`
  - Frontend: Vitest, React Testing Library, `jsdom`

---

## Project Structure

```text
internship-job-tracker/
├── package.json
├── README.md
├── server/
│   ├── .env.example
│   ├── package.json
│   ├── src/
│   │   ├── app.js
│   │   ├── server.js
│   │   ├── config/db.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   └── applicationController.js
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   ├── errorHandler.js
│   │   │   └── validate.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   └── Application.js
│   │   └── routes/
│   │       ├── authRoutes.js
│   │       └── applicationRoutes.js
│   └── tests/
│       └── api.test.js
└── client/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── api/client.js
        ├── context/AuthContext.jsx
        ├── components/
        │   ├── ApplicationList.jsx
        │   ├── ApplicationModal.jsx
        │   ├── DeleteConfirmModal.jsx
        │   ├── FilterBar.jsx
        │   ├── Navbar.jsx
        │   └── StatsDashboard.jsx
        ├── pages/
        │   ├── AuthPage.jsx
        │   └── DashboardPage.jsx
        └── tests/
            ├── setup.js
            └── App.test.jsx
```

---

## Setup & Installation

### 1. Prerequisites
- Node.js v20+ and npm
- MongoDB (local MongoDB Community Server or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)

### 2. Install Dependencies
From the project root (`internship-job-tracker`):

```bash
npm run install:all
```

### 3. Configure Environment Variables
Create `server/.env` from `server/.env.example`:

```bash
cp server/.env.example server/.env
```

Update `server/.env`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/internship_tracker
JWT_SECRET=your_long_random_secret_key
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
USE_IN_MEMORY_DB=false
```

> **Tip**: If you want to preview the app locally before setting up MongoDB Atlas or a local MongoDB daemon, you can temporarily set `USE_IN_MEMORY_DB=true` in `server/.env` during development. For real persistence, use your MongoDB URI with `USE_IN_MEMORY_DB=false`.

### 4. Run the Application

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api/health`

### 5. Run Tests

```bash
# Run both backend and frontend test suites
npm test

# Or run individually
npm run test:server
npm run test:client
```

---

## API Reference

### Auth
- `POST /api/auth/register` — Create account (`name`, `email`, `password`)
- `POST /api/auth/login` — Sign in (`email`, `password`)
- `GET /api/auth/me` — Get current authenticated user (requires `Authorization: Bearer <token>`)

### Applications (Protected)
- `GET /api/applications` — List user's applications + stats (`?search=&status=&type=&sort=`)
- `GET /api/applications/stats` — Get dashboard statistics
- `POST /api/applications` — Create application
- `PUT /api/applications/:id` — Full update application
- `PATCH /api/applications/:id` — Partial update (e.g., quick status change)
- `DELETE /api/applications/:id` — Delete application

---

## Screenshots

> Add screenshots of your running application in `docs/screenshots/` and link them below before pushing to GitHub:
> - `docs/screenshots/auth.png` — Login & Registration view
> - `docs/screenshots/dashboard.png` — Dashboard statistics & application pipeline
> - `docs/screenshots/modal.png` — Add / Edit application modal

---

## Code0 Extension Usage Log

> **Important**: Document 3–5 tasks where you used the [Code0 VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) directly in VS Code, including what Code0 helped with, what you verified yourself, and the final outcome.

| # | Task | What Code0 Helped With | What I Checked Myself | Final Result |
|---|------|------------------------|-----------------------|--------------|
| 1 | *(e.g., Add CSV export or notes preview)* | *(Describe prompt/suggestion from Code0)* | *(Describe edge cases, types, UI behavior checked)* | *(Merged / tested outcome)* |
| 2 | *(e.g., Backend validation edge cases)* | *(Describe Code0 assistance)* | *(Verified via `npm run test:server`)* | *(Result)* |
| 3 | *(e.g., UI accessibility / keyboard support)* | *(Describe Code0 assistance)* | *(Verified via browser & `npm run test:client`)* | *(Result)* |
