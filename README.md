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

The repository contains validation and testing scripts under `backend/scripts/`.

These cover authentication, registration, SMTP delivery, reminders, and application validation.

Test results should be verified against actual execution before reporting a complete pass rate.

## Security

- Password hashing and JWT-based authentication.
- Hashed OTP storage.
- OTP expiry and resend controls.
- Environment-based secret management.
- Backend request validation.
- Nginx reverse proxy configuration.

Do not commit API keys, database passwords, SMTP credentials, JWT secrets, or real user information.

## Screenshots and Demo

Screenshots: To be added.

Live Website: To be added after public deployment.

Demo Video: To be added.

## Future Enhancements

- Web Push notifications.
- AWS ECS Fargate / EC2 deployment automation.
- Verifiable digital course certificates.
- Expanded analytics and reporting.

## License

No open-source license has been specified yet. All rights reserved by the project owner.
