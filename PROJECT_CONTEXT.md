# Kramik - Project Context

## Kramik kya hai (What is Kramik)
Kramik is a comprehensive platform designed for educational management, particularly focused on tracking student progress, managing Individualized Education Programs (IEPs), interventions, and streamlining communication between stakeholders. It acts as an integrated workspace (including tools like IEP Manager, Intervention Assistant, Resource Studio, and Reporting Hub) to help educators and parents provide the best support for students.

## Vision
To create a seamless, premium, and highly efficient educational ecosystem that empowers teachers to focus on student growth rather than administrative overhead, while keeping parents informed and providing administrators with actionable insights.

## Users 
- **Admin:** Manages platform-wide settings, user accounts (teachers and parents), institutional data, and high-level analytical reports.
- **Teacher:** The primary user who interacts with students, manages IEPs, creates session plans, tracks daily progress, and utilizes classroom resources.
- **Parent:** Can view their child's progress, access reports, communicate with teachers, and stay updated on the child's educational journey.

## Tech Stack
- **Frontend Framework:** React 19 + TypeScript
- **Build Tool:** Vite 6
- **Routing:** React Router v7
- **Styling:** Tailwind CSS v4
- **Animations:** Framer Motion
- **Data Visualization:** Recharts
- **PDF Generation:** jsPDF + autoTable
- **Icons:** Lucide React

## Folder Structure
```text
src/
├── assets/         # Static assets (images, fonts)
├── components/     # Reusable UI components (buttons, cards, modals, layout)
├── context/        # React Context providers for global state
├── data/           # Mock data or standard static data files
├── hooks/          # Custom React hooks
├── lib/            # Third-party library configurations
├── pages/          # Full page components aligning with routes
├── styles/         # Global styles (CSS/Tailwind)
├── types/          # TypeScript interface and type definitions
├── utils/          # Helper functions and utilities
├── App.tsx         # Main application component and routing setup
└── main.tsx        # Application entry point
```

## Coding Style
- **TypeScript First:** Ensure strict typing for all props, states, and function returns.
- **Component-Driven:** Break down complex interfaces into smaller, reusable functional components.
- **Functional & Hooks:** Use modern React hooks (`useState`, `useEffect`, `useMemo`, `useCallback`) and avoid class components.
- **Styling:** Use Tailwind CSS utility classes strictly for styling to keep things consistent. Avoid writing custom CSS unless absolutely necessary.
- **Clean Architecture:** Keep business logic separated from UI components. Use custom hooks for complex logic.
- **Naming Conventions:** PascalCase for components (`MyComponent.tsx`), camelCase for functions and variables.

## Current TODO
- Fix and optimize widescreen layouts across core modules (IEP Manager, Resource Studio, etc.).
- Perfect the interactive performance and responsiveness of the application.
- Expand data visualization capabilities and export features (e.g., CSV/PDF exports).

## Features completed
- Initial project setup (React, Vite, TypeScript, Tailwind CSS).
- Basic routing structure (Home, Landing Page, Session Plan, etc.).
- Base UI framework integration with Lucide icons and Framer Motion.

## Features pending
- Finalize robust backend integration (API wiring).
- Comprehensive User Authentication and Role-Based Access Control (RBAC).
- Complete the "Teacher's Portal" workflow and "IEP management" end-to-end.
- Implement comprehensive notification system.

## Things never to modify
- **`vite.config.ts` & `tsconfig.json`:** Unless adding a specific necessary plugin or type dependency. Modifications can break the build process.
- **Package Manager lock files:** Always run `npm install` gracefully.
- Core standard design tokens built into the Tailwind setup (e.g., base color palette, unless an explicit design change is approved).
- **Core App Routing Structure (`App.tsx` router configuration pattern):** Should remain consistent, only append new routes following the established pattern.