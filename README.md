# 🩺 MediConnect | Full-Stack Healthcare Appointment Platform

**Connecting patients, doctors, and administrators through a unified healthcare experience.**

MediConnect is a full-stack web application for discovering doctors, managing clinics and availability, booking medical appointments, making online payments, and keeping users informed. The solution combines a **React + Vite frontend** with an **ASP.NET Core backend**, **SQL Server** persistence, and **Stripe Checkout** integration.

> **Repository:** [MediConnect-FullStack](https://github.com/abdelrahman-alhusseiny/MediConnect-FullStack)  
> **Project type:** Full-stack web application / portfolio and team project

---

## Contents

1. [Overview](#overview)
2. [Core Features](#core-features)
3. [Roles and Workflows](#roles-and-workflows)
4. [Technology Stack](#technology-stack)
5. [System Architecture](#system-architecture)
6. [Repository Structure](#repository-structure)
7. [Getting Started](#getting-started)
8. [Configuration](#configuration)
9. [Running Locally](#running-locally)
10. [Stripe Payments](#stripe-payments)
11. [Deployment Notes](#deployment-notes)
12. [Troubleshooting](#troubleshooting)
13. [Roadmap](#roadmap)
14. [Team](#team)
15. [Security and Disclaimer](#security-and-disclaimer)

---

## Overview

Finding a suitable doctor and securing a convenient appointment should be straightforward. MediConnect brings doctor discovery, clinic scheduling, appointment management, payments, ratings, and notifications into a single digital workflow.

The platform serves distinct user roles, each with purpose-built screens and permissions. The React interface communicates with ASP.NET Core API endpoints, while the backend manages domain rules and persists data in SQL Server.

### Goals

- Make appointments easier to discover, request, and manage.
- Help doctors organize clinics, schedules, and bookings.
- Provide administrators with tools to manage platform data.
- Support secure checkout and payment-status tracking.
- Showcase practical frontend/backend integration and role-based software design.

---

## Core Features

### Authentication and Access

- Account registration and sign-in flows.
- Role-based patient, doctor, and administrator experiences.
- Protected operations based on authenticated user context.

### Doctor and Clinic Discovery

- Doctor listing and details pages.
- Specialty/department-based information.
- Clinic details and consultation fees.
- Doctor ratings and patient feedback.

### Scheduling and Appointments

- Clinic schedules and available appointment options.
- Patient appointment booking and appointment views.
- Appointment status and history information.
- Scheduling and booking validation in the backend.

### Online Payment

- Integration with Stripe-hosted Checkout.
- Payment initiation for eligible appointments.
- Stripe Checkout Session tracking.
- Payment-state updates and webhook-related processing.

### Notifications and Management

- User-facing notifications about relevant activity.
- Doctor-side clinic and schedule management.
- Administrator management workflows for users, doctors, and departments.

> The feature summary reflects the discussed MediConnect implementation. The exact API surface and some flows depend on the version of the backend and frontend checked out from this repository.

---

## Roles and Workflows

| Role              | Main capabilities                                                                                                   |
| ----------------- | ------------------------------------------------------------------------------------------------------------------- |
| **Patient**       | Explore doctors and clinics, book appointments, access appointment history, pay online, and submit ratings/reviews. |
| **Doctor**        | Manage professional information, clinics and schedules, and review appointment-related activity.                    |
| **Administrator** | Manage platform users, doctors, departments, and administrative records.                                            |

### Typical patient journey

1. Register or sign in.
2. Find a doctor and inspect available clinic information.
3. Select a suitable schedule and book an appointment.
4. Review the appointment and initiate payment when eligible.
5. Complete the Stripe-hosted checkout.
6. Return to the application to see payment/appointment information.
7. View notifications or submit a doctor review where allowed.

---

## Technology Stack

| Area        | Technologies                                                           |
| ----------- | ---------------------------------------------------------------------- |
| Frontend    | React, JavaScript/JSX, Vite, HTML, CSS                                 |
| Backend     | C#, ASP.NET Core MVC / Web API                                         |
| Data access | Entity Framework Core, LINQ                                            |
| Database    | Microsoft SQL Server                                                   |
| Identity    | ASP.NET Core Identity and role-based authorization                     |
| Payments    | Stripe Checkout and webhook handling                                   |
| Integration | HTTP REST API endpoints, JSON                                          |
| Hosting     | ASP.NET Core-compatible backend hosting; Vercel for the React frontend |
| Tooling     | Git, GitHub, Visual Studio / VS Code, npm, .NET CLI                    |

Specific framework/package versions should be read from `package.json`, the backend `.csproj` files, and package references.

---

## System Architecture

The system consists of several cooperating parts:

1. **React presentation layer**: pages, forms, dashboards, browser navigation and API requests.
2. **ASP.NET Core HTTP/API layer**: receives requests, checks identity and permissions, and coordinates application behavior.
3. **Domain and persistence layer**: business entities, relational mapping and SQL Server persistence via EF Core.
4. **External payment provider**: Stripe hosts the payment checkout and notifies the application of payment events.

### Example interaction

- React sends an authorized appointment request to an ASP.NET Core endpoint.
- The backend validates the appointment and reads or writes SQL Server records.
- For an eligible online payment, the backend creates a Stripe Checkout Session.
- The frontend uses the returned Checkout URL to navigate to Stripe.
- Payment completion is reconciled with the backend's payment records.

---

## Repository Structure

```text
MediConnect-FullStack/
├── MediConnect (Backend)/     # ASP.NET Core projects, APIs, entities, migrations
├── MediConnect (Frontend)/    # React + Vite web application
├── MediConnectDb.png          # Database design image
├── README.md                  # This documentation
└── .gitignore
```

Some solution/project folders inside the backend may vary. Open the `.sln` or appropriate `.csproj` file to identify the startup project.

### Database overview

The principal domain concepts include **users, patients, doctors, departments, clinics, schedules, appointments, payments, reviews, and notifications**. Relationships and exact columns are defined by the entity classes and EF Core migrations.

![MediConnect database diagram](MediConnectDb.png)

---

## Getting Started

### Prerequisites

- Git
- Node.js and npm compatible with the frontend's Vite version
- .NET SDK matching the backend project target framework
- SQL Server (LocalDB or a SQL Server instance compatible with the configuration)
- Visual Studio or Visual Studio Code
- Stripe test-mode credentials if testing online payment

### 1. Clone the repository

```bash
 git clone https://github.com/abdelrahman-alhusseiny/MediConnect-FullStack.git
 cd MediConnect-FullStack
```

### 2. Prepare the backend

Open `MediConnect (Backend)` in Visual Studio, find the runnable ASP.NET Core project, and restore NuGet packages.

Alternatively, from the **backend startup project directory**:

```bash
 dotnet restore
 dotnet run
```

Supply a valid SQL Server connection string and other required application settings before starting. If the solution splits migrations and the startup application across projects, use the appropriate `--project` and `--startup-project` options with EF tooling.

### 3. Prepare the database

If EF Core migrations are included, use the backend project and database context associated with those migrations. For example, from an appropriately configured project directory:

```bash
 dotnet ef database update
```

If the command is not available, install or restore the EF Core CLI tool at a version compatible with the project's EF Core packages. Use the existing migrations; do not generate a fresh initial migration just to start an existing application.

### 4. Install frontend dependencies

From the repository root:

```bash
 cd "MediConnect (Frontend)"
 npm install
 npm run dev
```

Vite typically reports a local URL such as `http://localhost:5173/`. Open the URL given in the terminal.

---

## Configuration

### Backend configuration

The backend requires its actual application settings, which can include:

- SQL Server connection string.
- Authentication/Identity settings.
- Stripe secret key and webhook signing secret.
- URLs used for payment success and cancellation.
- Allowed CORS origins, if frontend and backend are hosted on different origins.

**Keep real credentials out of GitHub.** Prefer .NET user secrets for local secrets and hosting-provider environment variables for deployed secrets. Names of configuration keys must match the actual backend source.

### Frontend configuration

In this project, frontend requests may use a relative `/api/` path supported by a Vite development proxy. Confirm the current configuration in `vite.config.js`.

For a deployed frontend, a Vite development proxy **does not** handle traffic. Configure either:

- An HTTPS backend API base URL, used consistently by frontend requests; **or**
- A hosting-layer reverse proxy/rewrite for relative `/api/` routes.

Do not mix a hardcoded HTTP API URL into an HTTPS-hosted page: browsers may block it as mixed content.

### Vercel notes

If using Vercel rewrites, inspect the checked-in `vercel.json` and confirm its destination points to the intended backend deployment. Keep the backend address configurable when deploying to a new environment.

> **Authentication caution:** A proxied deployment can require additional care with cookie paths, domains, `Secure`, `SameSite`, and anti-forgery protection. Validate sign-in, sign-out, and protected requests end-to-end.

---

## Running Locally

Run the backend and frontend simultaneously:

**Terminal 1 (backend startup project):**

```bash
 dotnet run
```

**Terminal 2 (frontend):**

```bash
 npm run dev
```

Check the active backend listening URL in the .NET console. Configure the frontend development proxy so its `/api/` calls reach that address, or use the deployed API if deliberately testing against the hosted backend.

For a production frontend bundle:

```bash
 npm run build
```

The generated frontend output is normally placed in `dist/`.

---

## Stripe Payments

The discussed checkout flow is:

1. A patient opens an eligible appointment.
2. The backend prepares the payment record as required by the application's payment lifecycle.
3. The payment-processing endpoint creates a Stripe Checkout Session.
4. The backend returns a Checkout URL and stores a Session ID.
5. The browser navigates to Stripe Checkout.
6. Payment events and post-checkout state are processed by the backend.

### Integration considerations

- Set the Stripe secret key on the **server only**.
- Validate appointment ownership, payment status, amount and currency in backend code.
- Ensure payment records exist before setting their Stripe Session IDs.
- Configure success/cancel URLs for the actual frontend origin.
- Verify webhook signatures and avoid treating a browser redirect as payment proof.
- Use Stripe test mode and test cards in development; do not commit secret keys.

The API methods and routes used for payment are documented in the corresponding ASP.NET Core controllers.

---

## Deployment Notes

### Frontend

- Configure Vercel to build from `MediConnect (Frontend)` if using this monorepo.
- Install dependencies and run the package's build script.
- Deploy the Vite build output (`dist`).
- Configure SPA route fallback so direct links and browser refreshes work on React routes.
- Add production API configuration and test all role-based routes.

### Backend

- Publish the ASP.NET Core startup project to an appropriate server.
- Configure production SQL Server connectivity, secrets, logging and allowed origins.
- Protect authentication cookies, payment configuration and database credentials.
- Register a publicly accessible HTTPS endpoint for Stripe webhooks where required.
- Apply reviewed EF Core migrations through an appropriate deployment process.

### Before sharing a live demonstration

- Sign in using each role.
- Open doctor and clinic pages.
- Create and review an appointment.
- Test the payment flow in Stripe test mode.
- Test page refresh on deep React routes.
- Verify notifications/reviews and account logout.

---

## Troubleshooting

| Symptom                                                 | Suggested check                                                                                                    |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| React runs locally but deployed `/api/...` returns 404  | Check production API URL or host rewrite; Vite `server.proxy` only serves local development.                       |
| Browser console reports `Mixed Content`                 | Use an HTTPS API origin or same-origin server-side proxy.                                                          |
| Login succeeds locally but fails after deployment       | Inspect request URL, cookies, CORS and reverse-proxy configuration.                                                |
| Stripe payment endpoint returns HTTP 500                | Inspect backend exception logs; check payment record, navigation properties, amount/currency and session creation. |
| React route works by navigation but refresh returns 404 | Configure SPA fallback/rewrite.                                                                                    |
| `dotnet ef` fails                                       | Check EF CLI installation, DbContext selection, startup project, SQL connection and migrations.                    |

---

## Roadmap

Potential future enhancements (not claimed as currently implemented):

- Telemedicine and video consultations.
- Digital prescriptions and patient medical records.
- Mobile app experience.
- Real-time messaging and expanded notification channels.
- AI-assisted specialty or doctor discovery.
- Expanded testing, observability and deployment automation.

---

## Team

**MediConnect Development Team**

| Team member                         | Project role / focus                 |
| ----------------------------------- | ------------------------------------ |
| Abdelrahman Mahmoud Alhusseiny Taha | Team Leader & Lead Backend Developer |
| Belal Akram Taha Hussuin            | Lead Frontend Developer              |
| Salma Mohamed Ezzat Morsi           | UI/UX Design & Frontend Support      |
| Moataz Mohamed Hassan Mohamed       | Quality Assurance & Testing          |
| Mohamed Shaban Mohamed Ahmed        | Documentation & Business Analysis    |

These are the previously proposed presentation roles; align the final published credits with each member's actual contributions.

---

## Security and Disclaimer

MediConnect is a software portfolio/team project and should not be treated as a clinically validated medical system. Demonstration records should be synthetic; do not publish real patient information.

Before production use, independently review privacy, authentication, authorization, security, payment reconciliation, reliability and applicable healthcare regulatory requirements.

**Never commit:** database passwords, Stripe secret keys, webhook secrets, private signing keys, real patient records, or development credential dumps.

---

## Author and Contact

**Abdelrahman Mahmoud Alhusseiny Taha**  
Full-Stack / ASP.NET Core Developer  
[GitHub Profile](https://github.com/abdelrahman-alhusseiny)

---

**Built with care by the MediConnect team.**
