# SHEK'sLMS — Learning Management System

A full-stack Learning Management System designed for organizational training, course management, assessments, and learner progress tracking.

## Project Overview

SHEK'sLMS provides a centralized platform for managing online learning through separate portals for administrators, trainers, and learners.

## Key Features

- Role-based access control with four roles:
  - SUPER_ADMIN
  - ORG_ADMIN
  - TRAINER
  - LEARNER
- Email OTP verification and authentication.
- Course creation and management.
- Learner dashboards and progress tracking.
- Quizzes and examinations.
- AI-assisted learning using Google Gemini.
- Personalized study reminders and notifications.
- Learning streaks and badges.
- Organization management.
- Docker-based deployment with Nginx reverse proxy.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express, TypeScript |
| Database | MongoDB, Mongoose |
| Authentication | JWT, password hashing, SHA-256 OTP |
| Email | Nodemailer, SMTP |
| AI | Google Gemini API |
| Containerization | Docker, Docker Compose |
| Reverse Proxy | Nginx |

## System Architecture

```mermaid
flowchart TD
    A[React Frontend] --> B[Nginx Reverse Proxy]
    B --> C[Node.js Express Backend]
    C --> D[Authentication Module]
    C --> E[Course Management]
    C --> F[Assessment Module]
    C --> G[AI Integration]
    C --> H[Reminder Module]
    C --> I[MongoDB Database]
    C --> J[SMTP Email Service]
```

## Authentication and OTP Verification

The application supports email-based OTP verification.

1. User registers with account details.
2. Backend generates a six-digit OTP.
3. OTP is hashed using SHA-256 before storage.
4. Nodemailer sends the OTP through SMTP.
5. User submits the OTP for verification.
6. Backend validates the OTP and its expiry.
7. A JWT session is issued after successful verification.

Additional controls include OTP expiry, resend cooldown, and verification attempt limits.

## User Roles

| Role | Responsibilities |
|---|---|
| SUPER_ADMIN | Platform administration and organization management |
| ORG_ADMIN | Organization and learner management |
| TRAINER | Course and learning-content management |
| LEARNER | Course access, assessments, and progress tracking |

## Project Structure

```text
sheks-lms/
├── .github/
├── backend/
│   ├── prisma/
│   ├── scripts/
│   └── src/
├── frontend/
│   ├── public/
│   └── src/
├── nginx/
├── scripts/
├── Dockerfile.backend
├── Dockerfile.frontend
├── docker-compose.prod.yml
├── docker-compose.init.yml
└── README.md
```

## Installation and Setup

### Prerequisites

- Git
- Docker Desktop
- Docker Compose

### 1. Clone the repository

```bash
git clone https://github.com/shekannah/sheks-lms.git
cd sheks-lms
```

### 2. Configure environment variables

Copy the example configuration files.

Windows PowerShell:

```powershell
Copy-Item .env.production.example .env
Copy-Item frontend/.env.production.example frontend/.env
```

Configure the required database, JWT, SMTP, and AI API settings in the environment files.

Never upload populated environment files or credentials to GitHub.

### 3. Start the application

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

### 4. Verify containers

```bash
docker compose -f docker-compose.prod.yml ps
```

### 5. Check API health

```bash
curl http://localhost:8080/api/health
```

Local application:

http://localhost:8080

API health endpoint:

http://localhost:8080/api/health

## Testing

The repository contains validation and testing scripts under `backend/src/` and `backend/scripts/`:

- `cd backend && npx tsx src/test-api.ts` — Multi-tenancy, bcrypt, JWT, and Prisma verification.
- `cd backend && node scripts/verify_atlas_connectivity.mjs` — Read-only MongoDB Atlas DNS/TLS/auth check.
- `cd backend && node scripts/migrate_to_mongo_atlas.mjs --validate-only` — Offline 8-collection JSON store validation.

## Local Development

### 1. Install Dependencies

```bash
cd backend && npm install && npx prisma generate
cd ../frontend && npm install
```

### 2. Start Backend & Frontend

```bash
# Terminal 1 (Backend on port 5001)
cd backend && npm run build && npm start

# Terminal 2 (Frontend Vite dev server on port 5173)
cd frontend && npm run dev
```

## Environment Variables (Placeholders Only)

Never commit `.env` files or real credentials.

### Backend (`backend/.env`)

| Variable | Description | Example Placeholder |
|---|---|---|
| `PORT` | Server port (Render injects automatically) | `5001` |
| `NODE_ENV` | Runtime environment (`development` or `production`) | `production` |
| `MONGODB_URI` | MongoDB Atlas SRV connection string | `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/sheks_lms?retryWrites=true&w=majority` |
| `JWT_SECRET` | 64+ character JWT signing secret | `<GENERATE_64_CHAR_SECRET>` |
| `CLIENT_URL` | Frontend public origin (used for CORS & email links) | `https://<site>.netlify.app` |
| `FRONTEND_URL` | Additional allowed frontend origin | `https://<custom-domain>` |
| `GEMINI_API_KEY` | Google Gemini API key for AI Tutor | `<YOUR_GEMINI_API_KEY>` |
| `SMTP_HOST` / `SMTP_PORT` | SMTP host and port | `smtp.gmail.com` / `465` |
| `SMTP_USER` / `SMTP_PASS` | SMTP username and App Password | `<YOUR_EMAIL>` / `<APP_PASSWORD>` |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Razorpay payment credentials | `rzp_test_<KEY>` / `<SECRET>` |

### Frontend (`frontend/.env`)

| Variable | Description | Example Placeholder |
|---|---|---|
| `VITE_API_URL` | Public Render backend URL (no trailing slash) | `https://<service>.onrender.com` |

## MongoDB Atlas Configuration & Migration

1. Provision an **M0 Free Tier** cluster in MongoDB Atlas.
2. Create a dedicated database user with `readWrite` role scoped to `sheks_lms`.
3. Configure Network Access (current IP for local migration; `0.0.0.0/0` for dynamic Render IPs).
4. Set `MONGODB_URI` in `backend/.env` and verify connectivity:
   ```bash
   cd backend
   node scripts/verify_atlas_connectivity.mjs
   node scripts/migrate_to_mongo_atlas.mjs --dry-run
   ```
5. Execute non-destructive migration across all 8 collections (`users`, `courses`, `enrollments`, `quizresults`, `auditlogs`, `contactinquiries`, `courseregistrations`, `payments`):
   ```bash
   node scripts/migrate_to_mongo_atlas.mjs
   ```

## API Reference

- **Health:** `GET /api/health`, `GET /api/v1/health`
- **Auth:** `POST /api/v1/auth/register`, `POST /api/v1/auth/verify-otp`, `POST /api/v1/auth/login`, `POST /api/v1/auth/forgot-password`, `POST /api/v1/auth/reset-password`
- **Courses:** `GET /api/v1/courses`, `POST /api/v1/courses` (RBAC), `POST /api/v1/courses/register`
- **Learner:** `GET /api/student/dashboard`, `POST /api/student/enroll`, `POST /api/student/quiz-submit`, `GET /api/v1/learner/reminders`
- **AI:** `POST /api/v1/ai/chat-assistant`, `POST /api/v1/ai/generate-quiz`, `POST /api/v1/ai/evaluate-interview`
- **Admin:** `GET /api/v1/admin/overview`, `GET /api/v1/admin/users`, `GET /api/v1/admin/audit-logs`
- **Payments & Contact:** `POST /api/v1/payments/create-order`, `POST /api/v1/payments/verify`, `POST /api/v1/contact/inquiry`

## Cloud Deployment (Netlify + Render)

- **Repository:** `https://github.com/Husenappa112/Shek-s_LMS_portal.git`
- **Project Contact:** `hhusenappa112@gmail.com`

### Frontend (Netlify)
- **Base directory:** `frontend`
- **Build command:** `npm run build`
- **Publish directory:** `dist`
- **SPA Routing:** `frontend/public/_redirects` (`/* /index.html 200`)
- **Env:** `VITE_API_URL=https://<render-backend>.onrender.com`

### Backend (Render)
- **Root directory:** `backend`
- **Build command:** `npx prisma generate && npm run build`
- **Start command:** `npm start`
- **Health check path:** `/api/health`
- **Env:** Set `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, `FRONTEND_URL`, `GEMINI_API_KEY`, SMTP, and Razorpay variables.

## Troubleshooting

- **CORS errors in production:** Ensure `CLIENT_URL` on Render matches the exact Netlify HTTPS URL (no wildcard `*` is used in production).
- **404 on Netlify page refresh:** Verify `frontend/public/_redirects` is copied into `frontend/dist/_redirects`.
- **Render startup crash:** In `NODE_ENV=production`, `MONGODB_URI` and a non-default `JWT_SECRET` are strictly required.
- **Render free-tier cold start:** Initial request after 15 minutes of inactivity may take ~50 seconds while the container wakes.

## Security

- Password hashing (`bcryptjs`) and JWT-based authentication.
- Hashed OTP storage (SHA-256) with expiry and resend controls.
- Express rate limiting (`express-rate-limit`), Helmet security headers, and strict production CORS allowlist.
- Centralized error handler that suppresses stack traces in production.

Do not commit API keys, database passwords, SMTP credentials, JWT secrets, or real user information.

## Production URLs & Demo

- **Live Website (Netlify):** *Pending cloud provisioning (`https://<site>.netlify.app`)*
- **Live API (Render):** *Pending cloud provisioning (`https://<service>.onrender.com/api/health`)*

## Future Enhancements

- Web Push notifications.
- AWS ECS Fargate / EC2 deployment automation.
- Verifiable digital course certificates.
- Expanded analytics and reporting.

## License

No open-source license has been specified yet. All rights reserved by the project owner.

## Application Screenshots

### ai_chatbot(1)

![ai_chatbot(1)](<screenshots/ai_chatbot(1).png>)

### ai_chatbot(2)

![ai_chatbot(2)](<screenshots/ai_chatbot(2).png>)

### Alaram_page(unique_feature)

![Alaram_page(unique_feature)](<screenshots/Alaram_page(unique_feature).png>)

### Certification_page

![Certification_page](<screenshots/Certification_page.png>)

### exam_page

![exam_page](<screenshots/exam_page.png>)

### Interview_page

![Interview_page](<screenshots/Interview_page.png>)

### Learner_Dashboard

![Learner_Dashboard](<screenshots/Learner_Dashboard.png>)

### Learner_Overall_Dashboard

![Learner_Overall_Dashboard](<screenshots/Learner_Overall_Dashboard.png>)

### login_page

![login_page](<screenshots/login_page.png>)

### organisation_page

![organisation_page](<screenshots/organisation_page.png>)

### otp_verification_page

![otp_verification_page](<screenshots/otp_verification_page.png>)

### quiz_page

![quiz_page](<screenshots/quiz_page.png>)

### register_page

![register_page](<screenshots/register_page.png>)

### super_admin_page

![super_admin_page](<screenshots/super_admin_page.png>)

### why_sheks-lms

![why_sheks-lms](<screenshots/why_sheks-lms.png>)


