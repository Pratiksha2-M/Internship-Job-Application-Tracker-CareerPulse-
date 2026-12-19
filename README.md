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

### Login & Registration
![Login and Registration](docs/screenshots/auth.png)

### Application Dashboard & Statistics
![Application Dashboard](docs/screenshots/dashboard.png)

### Add / Edit Application Modal
![Add Application Modal](docs/screenshots/modal.png)

---

## Code0 Extension Usage Log

Documented tasks completed using the [CodeZero AI IDE (Code0) VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) (`OpenRouter · free`):

| # | Task | What Code0 Helped With | What I Checked Myself | Final Result |
|---|------|------------------------|-----------------------|--------------|
| 1 | Input validation review (`server/src/middleware/validate.js`) | Analyzed validation logic and edge cases across user and application payloads | Reviewed existing field validators (`validateRegisterInput`, `validateLoginInput`, `validateApplicationInput`) and backend API tests | Existing validation rules confirmed |
| 2 | Application notes preview (`client/src/components/ApplicationList.jsx`) | Added `.notes-preview` under the role title displaying truncated `app.notes` (50 chars + `...`) when present | Checked JSX diff, conditional rendering for empty notes, and Vite production build | Notes preview renders cleanly in the table |
| 3 | Delete confirmation unit test (`client/src/tests/App.test.jsx`) | Added the `deletes an application via DeleteConfirmModal` test case with mocked `POST` and `DELETE` responses | Ran `npm run test:client` and verified assertions for modal prompt and row removal | All 3 frontend tests pass |
| 4 | Dashboard accessibility & empty-state handling (`client/src/components/StatsDashboard.jsx`) | Added `role="region"` + `aria-label` on stat cards, an accessible `role="note"` empty state when `total === 0`, and fixed a mismatched JSX closing tag | Inspected the diff, verified JSX structure, and ran `npm run test:client` + `npm run build` | Build and all tests pass without regressions |
