# SHEK'sLMS — Cloud-Native Enterprise Learning Management System

> High-Performance Multi-Tenant Learning Management System (LMS) inspired by TalentLMS and modern 2026 AI-driven online training platforms.

---

## 🌟 Leadership & Architecture
* **Lead Architect & Super Admin:** **Shekanna H**
* **Direct Contact:** **+91 7022615394**
* **Official Email:** `shekanna@shekslms.com`
* **Headquarters:** Bengaluru, Karnataka, India

---

## 🚀 Key Modules & Capabilities

### 1. Four Tailored Role Portals
1. **Super Admin (Shekanna H):** Multi-tenant organization provisioning (`Acme`, `CloudScale`, `Zenith`, `Apex`, `NovaTech`), database schema isolation, system health metrics, user access directory, and immutable security audit trails.
2. **Organization Admin:** Corporate training governance, departmental reporting, CSV bulk exports, and compliance tracking.
3. **Trainer / Instructor (Ananya Iyer):** Visual course builder, multimedia content manager, automated AI course synthesizer, capstone grading studio, and learner progress monitors.
4. **Learner (Shekanna H):** Course catalog, distraction-free course player, interactive quizzes with auto-grading, continuous learning streaks, technical mock interview scheduler (with Google Meet integration), scheduled examinations hall, and industrial capstone code defense submissions.

### 2. Modern 2026 AI Features
* **AI Course & Quiz Creator:** Synthesizes complete multi-module enterprise curricula with lessons, learning objectives, and multiple-choice quizzes using Google Gemini AI.
* **In-Player AI Assistant:** Provides contextual Q&A with exact lesson and regulatory source citations.
* **Global Floating AI Chatbot:** 24/7 assistant answering queries regarding syllabi, capstone project pedagogy, batch timings, and architect contacts.
* **Skills & Competency Matrix:** Visual team capability gauges comparing current proficiencies against corporate target benchmarks, identifying capability gaps, and recommending targeted curricula.
* **Training Intelligence:** Machine-learning telemetry detecting learners at risk of falling behind before examination deadlines with automated study nudges.
* **Interactive Scenario Simulator:** Step-by-step incident response practice (e.g. Executive Whaling Attacks, Distributed Cache Stampede Trade-offs) with instant AI evaluation and compliance risk scoring.

### 3. Industrial Capstone Pedagogy
Every course includes a 4–6 week Industrial Capstone Project taught through a 4-stage engineering pedagogy:
1. **Specification & Architecture Blueprint**
2. **GitHub Repository & Automated CI/CD Pipeline**
3. **1-on-1 Mentor Code Review & Static Analysis**
4. **Live Architectural Defense & Cryptographic Certificate Issuance**

---

## 🏗️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS, Lucide React |
| **Backend** | Node.js, Express.js, TypeScript, Helmet, CORS, Rate Limiting |
| **Database & ORM** | SQLite / PostgreSQL, Prisma ORM |
| **AI Engine** | Google Gemini API (`@google/genai`) with fallback synthesizer |
| **Security** | Stateless JWT tokens, bcrypt password hashing, Multi-Tenant Data Isolation |

---

## 🏃 Running the Application

### 1. Backend Server
```bash
cd sheks-lms/backend
npm install
npm run dev
```
* The API server runs at **`http://localhost:5000`**.
* Alternatively, run the compiled production build: `npm start` (or `npm run dev:node`).

### 2. Frontend Application
```bash
cd sheks-lms/frontend
npm install
npm run dev
```
* Open **`http://localhost:5173/`** or **`http://localhost:5174/`** in your browser.

---

## 🔑 Demo Access Credentials

All demo personas share the password: `Password@123`

| Role | Person | Email | Organization |
|---|---|---|---|
| **Super Admin** | Shekanna H | `shekanna@shekslms.com` | Global Platform Control |
| **Org Admin** | CloudScale Admin | `admin@cloudscale.com` | CloudScale Technologies |
| **Trainer** | Ananya Iyer | `ananya@cloudscale.com` | CloudScale Technologies |
| **Learner** | Shekanna H | `hhusenappa112@gmail.com` | SHEK's Global Platform |

---

## 📄 License & Attribution
Architected and developed by **Shekanna H** (+91 7022615394). All rights reserved.
