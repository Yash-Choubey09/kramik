# KRAMIK

**KRAMIK** is a comprehensive inclusive education and rehabilitation platform designed to simplify the management of special education programs for schools, therapists, educators, and parents. It provides a centralized digital workspace for planning individualized learning, monitoring developmental progress, managing educational resources, and fostering effective collaboration among all stakeholders.

The platform aims to reduce administrative workload while enabling personalized, data-driven interventions that improve learning outcomes for children with diverse educational and developmental needs.

---

# Vision

To empower inclusive education by providing an intelligent, accessible, and collaborative platform that enables every learner to progress at their own pace.

---

# Problem Statement

Managing special education programs often involves:

* Paper-based student records
* Scattered Individualized Education Plans (IEPs)
* Difficult progress tracking
* Limited parent-teacher communication
* Time-consuming session planning
* Inefficient resource management

These challenges reduce the time educators can spend on meaningful teaching and individualized support.

---

# Solution

KRAMIK digitizes the complete workflow of inclusive classrooms by providing an integrated platform where educators, therapists, administrators, and parents can collaborate efficiently.

The platform simplifies student management, learning plan creation, assessment, progress monitoring, and communication through a unified dashboard.

---

## Unified platform architecture

KRAMIK is delivered as one React/Vite application. The original TFT relational and deterministic quantum engine is loaded as the platform data layer, while the React interface supplies the unified responsive UI.

| Layer | Responsibility |
|---|---|
| React/Vite shell | Landing page, authenticated navigation, IEP workflows, resources, reports, and parent timeline |
| Multi-tenant engine | Institutions, users, classes, students, goals, sessions, role-aware access, and browser persistence |
| Quantum engine | Explainable prompt-fading, latency, independence, trajectory, and session-quality telemetry |
| Intervention assistant | Session blueprints generated from learner, goal, historical telemetry, accommodations, and teacher controls |

The deployable application is the `kramik` directory. The sibling `KRAMIK - TFT` directory is retained as the original standalone portal reference.

---

# Key Features

## Student Management

* Create and manage student profiles
* Store demographic and educational information
* Maintain individualized learning records

## Individualized Education Plans (IEPs)

* Create customized learning goals
* Define interventions and objectives
* Track milestone completion
* Review progress over time

## Progress Tracking

* Record daily observations
* Monitor developmental milestones
* Visualize learner progress
* Generate performance insights

## Assessment Management

* Conduct structured assessments
* Record evaluation results
* Compare progress across assessment cycles

## Session Planning

* Organize therapy and classroom sessions
* Plan learning activities
* Maintain structured intervention schedules

## Resource Management

* Store educational materials
* Organize worksheets and activities
* Access classroom resources from a centralized repository

## Parent Collaboration

* Share learner progress
* Improve communication between educators and parents
* Keep families informed about developmental updates

## Educator Dashboard

* Centralized overview of students
* Quick access to ongoing interventions
* Simplified classroom management

## Demo authentication

* Role-specific demo sign-in for school, educator, and family views
* Browser-persisted demo records and session state
* The current browser engine is for local exploration only; it is not production authentication or protected student-data storage

---

# Technology Stack

### Frontend

* React
* TypeScript
* Vite
* Tailwind CSS

### UI Components

* Project-specific React components and CSS design system
* Lucide Icons

### Data and services

* Seeded browser-side engine and `localStorage` for demonstration
* Optional Express/Gemini service in `server/`; it is separate from the static frontend deployment

### Deployment

* Vercel

---

# Project Structure

```
src/
 ├── components/
 ├── pages/
 ├── hooks/
 ├── integrations/
 ├── lib/
 ├── assets/
 └── styles/
```

---

# Installation

Clone the repository:

```bash
git clone https://github.com/your-username/kramik.git
```

Navigate into the project:

```bash
cd kramik
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Build for static deployment:

```bash
npm run build
```

Deploy the generated `dist/` directory to Vercel. The included `vercel.json` sends app routes to the SPA entry point so direct links and refreshes resolve correctly. For another static host, configure an equivalent SPA fallback to `/index.html`.

## Demo accounts

The seeded TFT workspace is available through the unified React login:

| Role | Email | Password |
|---|---|---|
| School admin | `admin@sunriseacademy.edu.in` | `admin123` |
| Educator | `ananya.sharma@sunriseacademy.edu.in` | `teacher123` |
| Parent | `meera.vance@gmail.com` | `parent123` |

Session, seeded demo accounts, and engine data are available in browser code and persisted in browser storage. **This build is suitable for a public UI/demo deployment only. Do not use it with real learner records or passwords.** Before a production launch for schools, replace the browser engine with server-backed authentication, tenant-enforced authorization, and encrypted server-side persistence; remove seeded credentials; and review privacy, retention, and access policies.

Build for production:

```bash
npm run build
```

---

# Deployment boundary

`npm run build` runs the TypeScript project build and produces the static site in `dist/`. Vercel can build with `npm run build` and publish `dist/`. The Express service is not included in that static deployment and must be deployed separately if it is used. Configure its origin, secrets, request limits, and CORS allowlist on the server; never put a Gemini key in a `VITE_*` variable.

The browser engine currently contains demo accounts and records, and performs role checks client-side. Static deployment does not make those records private. Treat the public build as a visual/product demo until the data and authentication boundary is moved server-side.

---

# Target Users

* Special Education Schools
* Inclusive Schools
* Educators
* Therapists
* School Administrators
* Parents
* Rehabilitation Centers
* NGOs working in Inclusive Education

---

# Future Roadmap

* AI-assisted activity recommendations
* Automated progress analytics
* Digital IEP generation
* Attendance and scheduling module
* Therapy session templates
* Mobile application
* Multilingual support
* Offline functionality
* Advanced reporting dashboard
* Accessibility enhancements
* Integration with assistive technologies

---

# Impact

KRAMIK reduces administrative effort, improves collaboration between educators and families, and enables consistent monitoring of individualized learning journeys. By digitizing essential educational workflows, the platform helps institutions deliver more personalized, efficient, and inclusive education.

---

# Contributing

Contributions are welcome.

1. Fork the repository
2. Create a new feature branch
3. Commit your changes
4. Push to your branch
5. Open a Pull Request

---

# License

This project is licensed under the MIT License.

---

# Contact

For suggestions, collaborations, or contributions, feel free to open an issue or submit a pull request.

---

### **KRAMIK — Empowering Inclusive Education Through Structured Learning, Collaboration, and Progress Tracking.**
