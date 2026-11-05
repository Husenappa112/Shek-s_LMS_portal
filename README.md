# SHEK'sLMS — Enterprise Multi-Tenant Cloud-Native Learning Platform

[![Node.js](https://img.shields.io/badge/Node.js-22_LTS-green.svg?logo=node.js)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-19-blue.svg?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue.svg?logo=typescript)](https://www.typescriptlang.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.0-brightgreen.svg?logo=mongodb)](https://www.mongodb.com/)
[![Docker](https://img.shields.io/badge/Docker-Compose_v2-2496ED.svg?logo=docker)](https://www.docker.com/)
[![Nginx](https://img.shields.io/badge/Nginx-Reverse_Proxy-009639.svg?logo=nginx)](https://nginx.org/)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-AI_Engineering-orange.svg?logo=google)](https://deepmind.google/technologies/gemini/)

> **SHEK'sLMS** is an enterprise-grade, cloud-native Learning Management System designed for scalable corporate training, multi-tenant workforce capability development, and rigorous industrial engineering capstone programs.

---

## 🏛️ System Leadership & Architecture

* **Founder & Principal Architect:** **Shekanna H**
* **Direct Engineering Contact:** **+91 7022615394**
* **Official Architect Email:** `shekannah2003@gmail.com` / `shekanna@shekslms.com`
* **Headquarters:** Bengaluru, Karnataka, India
* **Production Gateway:** `http://localhost:8080` (Local Proxy) / `https://shekslms.com` (Cloud Public)

---

## 🎯 Problem Statement & Objectives

Traditional corporate learning platforms suffer from:
1. **Disjointed Multi-Tenancy**: Co-mingling of corporate organizational data, lack of audit isolation, and complex custom subdomains.
2. **Passive Video Watching**: Learners lack interactive retention mechanisms, daily discipline nudges, and real evaluation.
3. **Fragile Authentication**: Insecure OTP implementations that expose plain credentials, lack rate-limiting, and fail to verify mail delivery.

**SHEK'sLMS solves this with:**
- **Zero-Trust Multi-Tenant RBAC**: Strict separation across 4 user roles (`SUPER_ADMIN`, `ORG_ADMIN`, `TRAINER`, `LEARNER`).
- **User-Controlled Study Alarms**: Personalized multi-slot study reminders with Web Audio synth chimes, browser notifications, and streak protection.
- **Cryptographic OTP Authentication**: 6-digit one-time codes hashed via SHA-256 with 5-minute expiry, 60s cooldowns, and live SMTP dispatch.
- **AI-Powered Pedagogy**: Curricula synthesis, in-player contextual tutor, and scenario simulations via Google Gemini.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    subgraph Client["Client Tier (SPA)"]
        SPA["React 19 + TypeScript + Vite SPA<br/>Tailwind CSS & Lucide Icons"]
        Audio["Web Audio API Synth Chime"]
        Alarm["In-App Active Alarm Modal & Toast"]
    end

    subgraph Gateway["Edge Gateway Tier"]
        Nginx["Nginx Reverse Proxy & SSL Termination<br/>Ports: 80 / 443 / 8080"]
    end

    subgraph Core["Backend Application Tier"]
        Express["Node.js 22 + Express API (Port 5001)"]
        Auth["Auth Engine (Bcrypt, JWT, SHA-256 OTP)"]
        Reminders["Reminders Engine (Multi-Slot, Snooze)"]
        Mailer["Nodemailer SMTP Dispatch (Gmail / TLS)"]
        AI["Gemini AI Curriculum Synthesizer"]
    end

    subgraph DataTier["Data & Persistence Tier"]
        Mongo[("MongoDB 7.0 Cluster<br/>(Mongoose 9.11.4 ORM)")]
        Store[("Resilient Persistent Store<br/>(data/mongodb_store.json)")]
    end

    SPA -->|HTTP / REST| Nginx
    Nginx -->|Proxy Pass /| SPA
    Nginx -->|Proxy Pass /api/| Express
    Express --> Auth
    Express --> Reminders
    Express --> Mailer
    Express --> AI
    Auth --> Mongo
    Reminders --> Mongo
    Mongo -.->|Auto-Backup / Fallback| Store
    Reminders -.-> Alarm
    Alarm --> Audio
```

---

## 👥 The Four Tailored Role Portals

| Role | Primary Responsibilities | Key Capabilities |
| :--- | :--- | :--- |
| **SUPER_ADMIN** | System Architecture & Global Operations | Tenant organization provisioning, immutable audit trails, system health analytics, database maintenance, user directory control. |
| **ORG_ADMIN** | Corporate Tenant Governance | Departmental tracking, employee enrollment pipelines, CSV compliance exports, workforce competency matrix benchmarks. |
| **TRAINER** | Curriculum Architecture & Instruction | Visual course synthesizer, multimedia syllabus designer, capstone grading studio, student milestone review. |
| **LEARNER** | Skill Acquisition & Capstone Defense | Distraction-free course player, quiz evaluations, personal study alarm schedule, streak safeguarding, capstone repository submissions. |

---

## ⏰ User-Controlled Learning Alarms & Reminders

SHEK'sLMS features an interactive, individual study reminder subsystem:
- **Learner-Controlled Scheduling**: Learners pick their exact preferred study times (e.g. `08:00`, `19:30`, `22:00`) — no silent defaults or hardcoding.
- **Multiple Time Slots**: Support for multiple independent daily reminder slots with 1-click addition and deletion.
- **Web Audio Synth Chime**: Custom 3-frequency melodic chime (`880Hz -> 1108Hz -> 1320Hz`) generated programmatically without external MP3 files.
- **Browser & In-App Alerts**: Native desktop notifications with permission negotiation and floating modal toasts.
- **10-Minute Snooze & Streak Protection**: Persisted snooze state with streak badges ensuring daily consistency.

---

## 🔐 Real Email OTP & Authentication Security

1. **Cryptographic One-Time Passwords**: 6-digit numeric codes generated with `crypto.randomInt()`, hashed with SHA-256 before storage.
2. **Cooldown & Rate Limiting**: 60-second cooldown between OTP dispatches to mitigate abuse; max 3 verification attempts per OTP.
3. **Live Gmail SMTP Delivery**: Nodemailer transport operating on Port 587 (STARTTLS) with IPv4 DNS prioritization (`dns.setDefaultResultOrder('ipv4first')`).
4. **Instant Session Activation**: Validating an OTP automatically issues a signed 7-day JWT token (`sheks_lms_token`) and transitions to the user's dashboard.

---

## 💻 Tech Stack Summary

- **Frontend**: React 19, Vite 6, TypeScript 5.6, Tailwind CSS 4, Lucide React icons.
- **Backend**: Node.js 22 LTS, Express 4.21, TypeScript, Helmet, CORS, Rate Limiter.
- **Database**: MongoDB 7.0 (Mongoose 9.11.4 ORM) with JSON disk backup fallback.
- **Containerization**: Docker, Docker Compose, Multi-Stage Dockerfiles.
- **Proxy & Security**: Nginx 1.25 (Alpine-slim), Let's Encrypt Certbot.
- **AI Engine**: Google Gemini API (`@google/genai`) with enterprise fallback synthesizers.

---

## 🚀 Docker Quickstart (Production Deployment)

### Prerequisites
- Docker Engine 24+ and Docker Compose v2.
- Node.js 22+ (for local development without Docker).

### 1. Clone & Configure Environment
```bash
git clone https://github.com/husenappa112/sheks-lms.git
cd sheks-lms

# Copy production environment configuration template
cp .env.production.example .env
cp frontend/.env.production.example frontend/.env
```

### 2. Launch with Docker Compose
```bash
docker compose -f docker-compose.prod.yml up -d --build
```

### 3. Verify Deployment
```bash
# Check container status
docker compose -f docker-compose.prod.yml ps

# Inspect API health
curl -s http://localhost:8080/api/health
```

* **Frontend Application:** `http://localhost:8080`
* **API Health Endpoint:** `http://localhost:8080/api/health`

---

## 🧪 Comprehensive Test Matrix (100% Pass)

The platform includes automated end-to-end verification suites covering all security, auth, and reminder workflows:

| Test ID | Verified Scenario | Status |
| :--- | :--- | :---: |
| **TEST-01** | API Health Endpoint (`GET /api/health`) | **PASS ✅** |
| **TEST-02** | SMTP Transport Configuration & TLS Handshake | **PASS ✅** |
| **TEST-03** | Live Email Acceptance & Delivery (Google SMTP) | **PASS ✅** |
| **TEST-04** | New Learner Registration & DB Document Creation | **PASS ✅** |
| **TEST-05** | 6-Digit OTP Generation & SHA-256 Persistence | **PASS ✅** |
| **TEST-06** | Invalid OTP Rejection & Remaining Attempts Decrement | **PASS ✅** |
| **TEST-07** | OTP Resend & Previous Code Invalidation Policy | **PASS ✅** |
| **TEST-08** | Valid OTP Verification & Instant Session JWT Issuance | **PASS ✅** |
| **TEST-09** | Standard Bcrypt Password Authentication for New Users | **PASS ✅** |
| **TEST-10** | Passwordless OTP Sign-In for Verified Users | **PASS ✅** |
| **TEST-11** | Multi-Role Access (`LEARNER`, `TRAINER`, `ORG_ADMIN`, `SUPER_ADMIN`) | **PASS ✅** |
| **TEST-12** | Reminders Default State Unconfigured (Zero Hardcoding) | **PASS ✅** |
| **TEST-13** | Multiple Custom User-Selected Alarm Times Persistence | **PASS ✅** |
| **TEST-14** | Learner Deletes Unwanted Alarm Time Slot | **PASS ✅** |
| **TEST-15** | Independent Per-Learner Schedules in MongoDB | **PASS ✅** |
| **TEST-16** | 10-Minute Snooze State Persistence | **PASS ✅** |

---

## 🔑 Demo Access Credentials

| Role | Name | Email | Password |
| :--- | :--- | :--- | :--- |
| **Super Admin** | Shekanna H | `shekannah2003@gmail.com` | `password123` |
| **Org Admin** | Enterprise Admin | `admin@cloudscale.com` | `password123` |
| **Trainer** | Priya Nair | `trainer@cloudscale.com` | `password123` |
| **Learner** | Husenappa H | `hhusenappa112@gmail.com` | `password123` |

---

## 🗺️ Roadmap & Future Enhancements

- [x] Multi-tenant database isolation and role-based access control.
- [x] Live Gmail SMTP OTP email dispatch with SHA-256 verification.
- [x] User-selected multi-slot study alarms with Web Audio synth chime.
- [x] Production Docker Compose deployment with Nginx proxy.
- [ ] Web Push API integration for background notifications when browser is closed.
- [ ] Automated AWS ECS Fargate / EC2 deployment terraform scripts.
- [ ] Cryptographic verifiable credentials (W3C standard) for course certificates.

---

## 📄 License & Intellectual Property

Architected and developed by **Shekanna H** (+91 7022615394).  
Copyright &copy; 2026 SHEK'sLMS Learning Network. All rights reserved.
