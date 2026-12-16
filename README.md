# TripSphere

### Full-Stack Travel Reservation and Hotel Management Platform

TripSphere is a full-stack travel reservation platform designed to simplify hotel discovery, room availability management, dynamic pricing, reservations, simulated payments, and property administration.

I developed this project to demonstrate practical software engineering concepts, including transactional database management, REST API development, Python-based pricing services, authentication, role-based authorization, automated testing, containerization, and application deployment.

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma)
![Redis](https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)
![Tailscale](https://img.shields.io/badge/Tailscale-000000?style=for-the-badge&logo=tailscale)

---

## Live Demo

| Resource | Link |
|---|---|
| Live Website | [Open TripSphere](https://tripsphere.tail744475.ts.net) |
| GitHub Repository | [PrincePandey31/TripSphere](https://github.com/PrincePandey31/TripSphere) |
| GitHub Actions | [View Workflows](https://github.com/PrincePandey31/TripSphere/actions) |
| API Documentation | [OpenAPI Specification](docs/api/openapi.json) |
| Postman Collection | [Download Collection](docs/api/TripSphere.postman_collection.json) |

> TripSphere is an educational platform using synthetic hotel inventory and simulated payments. No real hotel reservations or financial transactions are processed. The live demonstration is hosted through Tailscale Funnel and depends on the host machine being online.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Project Objectives](#project-objectives)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [User Roles](#user-roles)
- [Demo Accounts](#demo-accounts)
- [Hotel Catalog](#hotel-catalog)
- [Reservation Lifecycle](#reservation-lifecycle)
- [Dynamic Pricing Engine](#dynamic-pricing-engine)
- [Recommendation System](#recommendation-system)
- [Database Architecture](#database-architecture)
- [Project Structure](#project-structure)
- [Development Phases](#development-phases)
- [Installation and Setup](#installation-and-setup)
- [Environment Configuration](#environment-configuration)
- [How to Use TripSphere](#how-to-use-tripsphere)
- [REST API Documentation](#rest-api-documentation)
- [Payment Processing](#payment-processing)
- [Security Architecture](#security-architecture)
- [Testing and Quality Assurance](#testing-and-quality-assurance)
- [CI/CD Pipeline](#cicd-pipeline)
- [Docker Infrastructure](#docker-infrastructure)
- [Deployment](#deployment)
- [Backup and Recovery](#backup-and-recovery)
- [Monitoring and Incident Management](#monitoring-and-incident-management)
- [Troubleshooting](#troubleshooting)
- [Assessment Coverage](#assessment-coverage)
- [Project Status](#project-status)
- [Future Enhancements](#future-enhancements)
- [Author](#author)

---

## Project Overview

TripSphere provides a centralized platform for travelers to discover available hotel rooms, compare prices, reserve accommodation, and manage their travel itineraries.

The application also provides dedicated functionality for property managers, customer support agents, and administrators.

The project focuses on solving common problems found in reservation systems:

- Double booking of hotel rooms.
- Inconsistent room availability.
- Expired reservations blocking inventory.
- Incorrect payment confirmation.
- Unauthorized access to reservation information.
- Inconsistent pricing calculations.
- Lack of operational monitoring and recovery procedures.

TripSphere addresses these problems using PostgreSQL transactions, structured inventory management, signed payment simulation, role-based access control, and automated quality checks.

---

## Project Objectives

- Develop a complete full-stack travel reservation platform.
- Design scalable and maintainable REST APIs.
- Prevent overlapping reservations for the same physical room.
- Implement temporary inventory holds and expiration handling.
- Build a Python-based dynamic pricing engine.
- Implement rule-based hotel recommendations.
- Provide secure authentication and role-based authorization.
- Implement simulated payment and refund processing.
- Create separate traveler and property management dashboards.
- Containerize application services using Docker.
- Automate testing using GitHub Actions.
- Implement database backup and disaster recovery procedures.
- Deploy the application through a public HTTPS endpoint.

---

## Key Features

### Travel Discovery

- Destination-based hotel search.
- Check-in and checkout date selection.
- Guest capacity validation.
- Budget-based filtering.
- Available room recommendations.
- Hotel and room details.
- Dynamic pricing calculations.
- Room availability summaries.

### Reservation Management

- Temporary inventory holds.
- Date-based room availability.
- Unique reservation references.
- Pending reservation creation.
- Reservation confirmation.
- Reservation cancellation.
- Expired hold processing.
- Booking history.
- Traveler itinerary management.

### Payment Management

- Simulated successful payments.
- Simulated declined payments.
- Signed payment responses.
- Payment amount validation.
- Duplicate payment prevention.
- Payment history.
- Cancellation fee calculation.
- Simulated refund processing.
- Payment reconciliation.

### Property Management

- Property-specific management access.
- Hotel information management.
- Room-type management.
- Base-rate modification.
- Assigned reservation monitoring.
- Property inventory and booking visibility.

### Administration

- Administrative audit records.
- Payment reconciliation.
- Mock provider inventory comparison.
- Reservation monitoring.
- User-role enforcement.
- Operational visibility.

### Infrastructure

- Docker-based service isolation.
- PostgreSQL persistent storage.
- Redis integration.
- Nginx reverse proxy.
- Automated database migrations.
- Container health checks.
- GitHub Actions workflows.
- Public HTTPS demonstration.
- Database backup and recovery.
- Service incident simulation.

---

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS |
| State and Data Fetching | TanStack Query |
| Backend | Node.js, Express, TypeScript |
| Input Validation | Zod |
| Python Service | FastAPI, Pydantic, Uvicorn |
| Database | PostgreSQL |
| ORM | Prisma |
| Cache and Coordination | Redis, ioredis |
| Authentication | JWT, scrypt password hashing |
| Authorization | Role-Based Access Control |
| Backend Testing | Vitest, Supertest |
| Python Testing | Pytest |
| Browser Testing | Playwright |
| API Documentation | OpenAPI, Postman |
| Containerization | Docker, Docker Compose |
| Reverse Proxy | Nginx |
| CI/CD | GitHub Actions |
| Public Deployment | Tailscale Funnel |
| Version Control | Git and GitHub |
| Development Environment | VS Code, Windows PowerShell |

The recommendation system uses deterministic ranking rules. No locally hosted language model, Ollama installation, or paid AI API is required.

---

## System Architecture

TripSphere follows a modular, service-oriented architecture that separates frontend presentation, backend business logic, database persistence, and Python-based pricing services.

```mermaid
flowchart TD
    U[Traveler / Manager / Support / Admin]
    T[Tailscale Funnel]
    N[Nginx Reverse Proxy]
    W[Next.js Frontend]
    A[Express REST API]
    P[(PostgreSQL Database)]
    R[(Redis)]
    F[FastAPI Travel Engine]
    PR[Dynamic Pricing Engine]
    RE[Recommendation Engine]
    PA[Payment Simulator]
    NO[Local Notification Previews]

    U --> T
    T --> N
    N --> W
    W --> A
    A --> P
    A --> R
    A --> F
    F --> PR
    F --> RE
    F --> PA
    PA --> A
    A --> NO
```

### Architecture Responsibilities

#### Frontend

The Next.js application provides the user interface, hotel search, authentication screens, booking workflows, and role-specific dashboards.

The browser communicates with the backend through an allowlisted API bridge.

#### Express Backend

The backend handles:

- Authentication.
- Authorization.
- Reservation management.
- Inventory allocation.
- Payment processing.
- Database transactions.
- Property management.
- Administrative operations.

#### FastAPI Engine

The Python service handles:

- Dynamic price calculation.
- Seasonal pricing.
- Demand-based pricing.
- Discount calculation.
- Hotel recommendation ranking.
- Cancellation fee calculation.
- Signed synthetic payment outcomes.

#### PostgreSQL

PostgreSQL serves as the authoritative source of truth for users, properties, rooms, reservations, payments, and inventory.

#### Redis

Redis supports rate limiting and background service coordination.

#### Nginx

Nginx provides reverse proxy functionality and routes browser requests to the application.

---

## User Roles

| Role | Responsibilities |
|---|---|
| Traveler | Search hotels, reserve rooms, manage bookings, view itineraries and payment history |
| Property Manager | Manage assigned hotel properties, edit room prices and monitor reservations |
| Support Agent | Investigate permitted reservation and payment-related issues |
| Administrator | Access authorized administrative operations, audit records and reconciliation |

Role permissions are enforced on the backend rather than relying exclusively on frontend visibility.

---

## Demo Accounts

The private Phase 7 environment supports the following seeded demonstration accounts.

| Role | Email | Password |
|---|---|---|
| Traveler | traveler@tripsphere.example | Configured during seeding |
| Property Manager | manager@tripsphere.example | Configured during seeding |
| Support Agent | support@tripsphere.example | Configured during seeding |
| Administrator | admin@tripsphere.example | Configured during seeding |

Demo passwords are configured locally during the account-seeding process and are not committed to GitHub.

The Phase 7 and Phase 8 environments use separate databases.

For the public website, travelers can register using a non-demo email address. Privileged accounts require authorized provisioning.

Public manager login and the optional deployed payment simulation update require final verification.

### Demo Websites

| Environment | URL |
|---|---|
| Public Demo | https://tripsphere.tail744475.ts.net |
| Phase 8 Local | http://127.0.0.1:3226 |
| Phase 7 Private Sandbox | http://127.0.0.1:3216 |
| Development Frontend | http://127.0.0.1:3206 |

---

## Hotel Catalog

TripSphere includes synthetic hotel properties for demonstrating reservation workflows.

| Property | Destination | Standard Room | Deluxe Room |
|---|---|---:|---:|
| Lakeview Retreat | Bhopal | ₹2,400/night | ₹3,500/night |
| Amber Courtyard | Jaipur | ₹3,200/night | ₹4,300/night |
| Coastal Haven | Goa | ₹3,800/night | ₹4,900/night |

### Initial Catalog

- 3 synthetic hotel properties.
- 6 room types.
- 12 physical rooms in the original seed configuration.
- Standard and Deluxe room categories.
- Date-based inventory.
- Configurable nightly rates.

### Room Capacity

| Room Type | Maximum Guests |
|---|---:|
| Standard | 2 |
| Deluxe | 3 |

All properties are fictional and intended for testing and demonstration.

---

## Reservation Lifecycle

```mermaid
flowchart TD
    A[Search Available Hotels]
    B[Select Room]
    C[Create Inventory Hold]
    D[Create Pending Reservation]
    E[Simulate Payment]
    F{Payment Result}
    G[Confirmed Reservation]
    H[Failed Payment]
    I[Release Inventory]
    J[View Itinerary]
    K[Cancel Reservation]
    L[Calculate Applicable Refund]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F -->|Success| G
    F -->|Declined| H
    H --> I
    G --> J
    J --> K
    K --> L
    C -->|Hold Expired| I
```

### Booking Statuses

| Status | Description |
|---|---|
| PENDING_PAYMENT | Reservation created but payment has not succeeded |
| CONFIRMED | Valid successful payment outcome applied |
| FAILED | Reservation failed or expired according to booking rules |
| CANCELLED | Reservation cancelled |

### Inventory Consistency

TripSphere uses a physical-room and date-based inventory model.

A room must be available for every night between the selected check-in and checkout dates.

Reservation operations use PostgreSQL transactions and transaction-scoped advisory locks to reduce concurrency-related inconsistencies.

Important rules include:

- One physical room cannot be allocated to overlapping confirmed reservations.
- Temporary holds expire after the configured hold period.
- Failed payments must not confirm reservations.
- Expired holds cannot be confirmed through late payments.
- Duplicate payment responses must not create duplicate confirmations.
- Cancellation releases eligible inventory.
- Checkout dates are excluded from occupied nights.

The default inventory hold duration is 10 minutes.

The current locking strategy prioritizes correctness and simplicity over maximum booking throughput.

---

## Dynamic Pricing Engine

The dynamic pricing engine is implemented using Python and FastAPI.

It calculates hotel prices based on:

- Base nightly rate.
- Number of nights.
- Seasonal demand.
- Occupancy or demand indicators.
- Length of stay.
- Discounts.
- Taxes.
- Property-specific cancellation policies.

### Default Pricing Rules

| Rule | Value |
|---|---|
| Peak Season | December and January |
| Peak Season Surcharge | 15% |
| Demand Surcharge | 10% when applicable |
| Demand Threshold | 75% |
| Long Stay Discount | 5% |
| Long Stay Threshold | 5 nights |
| Default Tax | 12% |

### Pricing Formula

```text
Base Amount = Nightly Rate × Number of Nights

Subtotal = Base Amount
         + Seasonal Surcharge
         + Demand Surcharge

Discounted Amount = Subtotal - Applicable Discount

Tax = Discounted Amount × Tax Rate

Final Amount = Discounted Amount + Tax
```

Decimal arithmetic is used to reduce floating-point inaccuracies in monetary calculations.

Prices displayed during search are indicative. The backend captures the applicable server-calculated amount when creating a hold.

### Example Calculation

For a Standard room at Lakeview Retreat:

```text
Base Rate:          ₹2,400
Number of Nights:   2
Base Amount:        ₹4,800
Seasonal Surcharge: ₹720
Subtotal:           ₹5,520
Tax (12%):          ₹662.40

Final Amount:       ₹6,182.40
```

This example assumes the seasonal surcharge applies and no additional demand surcharge or discount applies.

---

## Recommendation System

TripSphere includes a rule-based recommendation engine implemented in Python.

The recommendation engine considers:

- Room availability.
- Guest capacity.
- Total booking price.
- User budget.
- Capacity suitability.
- Number of available rooms.

### Recommendation Weights

| Factor | Weight |
|---|---:|
| Relative Price | 60% |
| Capacity Fit | 25% |
| Availability | 15% |

The engine filters unsuitable rooms before calculating recommendation scores.

Available options can be sorted by:

- Recommended.
- Lowest total price.
- Most available.

The recommendation engine is deterministic and does not use a trained machine-learning model.

---

## Database Architecture

The database is implemented using PostgreSQL and Prisma ORM.

```mermaid
erDiagram
    USER ||--o{ AUTH_SESSION : has
    USER ||--o{ PROPERTY_STAFF : assigned
    PROPERTY ||--o{ PROPERTY_STAFF : managed_by
    PROPERTY ||--o{ ROOM_TYPE : offers
    PROPERTY ||--o{ CANCELLATION_POLICY : defines
    ROOM_TYPE ||--o{ RATE_PLAN : uses
    CANCELLATION_POLICY ||--o{ RATE_PLAN : governs
    ROOM_TYPE ||--o{ ROOM : contains
    ROOM ||--o{ INVENTORY_NIGHT : availability
    USER ||--o{ INVENTORY_HOLD : creates
    ROOM ||--o{ INVENTORY_HOLD : allocated
    INVENTORY_HOLD ||--o| RESERVATION : checkout
    USER ||--o{ RESERVATION : books
    ROOM ||--o{ RESERVATION : reserved
    RESERVATION ||--o{ GUEST : includes
    RESERVATION ||--o{ PAYMENT : records
    PAYMENT ||--o{ REFUND : generates
```

### Main Database Entities

| Entity | Description |
|---|---|
| User | Stores account information and user roles |
| AuthSession | Stores refresh-session information |
| Property | Stores hotel details |
| PropertyStaff | Associates managers with properties |
| RoomType | Stores room categories, rates and capacity |
| Room | Represents individual physical rooms |
| InventoryNight | Tracks physical room availability for each date |
| InventoryHold | Stores temporary room allocations |
| RatePlan | Stores pricing configuration |
| CancellationPolicy | Stores cancellation conditions |
| Reservation | Stores booking information |
| Guest | Stores reservation guest records |
| Payment | Stores simulated payment transactions |
| Refund | Stores simulated refund information |
| AuditEvent | Stores administrative and security-related events |

Database relationships, constraints, indexes and migrations are maintained through Prisma.

The authoritative database schema is available at:

```text
apps/backend/prisma/schema.prisma
```

---

## Project Structure

```text
TripSphere/
│
├── .github/
│   └── workflows/
│       └── phase7.yml
│
├── apps/
│   ├── backend/
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   └── migrations/
│   │   ├── scripts/
│   │   ├── src/
│   │   │   ├── security.ts
│   │   │   ├── booking.ts
│   │   │   ├── payments.ts
│   │   │   ├── payment-signature.ts
│   │   │   ├── phase2.ts
│   │   │   ├── phase3.ts
│   │   │   ├── phase6.ts
│   │   │   ├── phase6-worker.ts
│   │   │   └── server.ts
│   │   ├── tests/
│   │   └── package.json
│   │
│   └── frontend/
│       ├── app/
│       ├── lib/
│       ├── tests/
│       └── package.json
│
├── services/
│   └── travel-engine/
│       ├── app/
│       ├── tests/
│       └── requirements.txt
│
├── infrastructure/
│   ├── docker/
│   │   ├── node.Dockerfile
│   │   └── engine.Dockerfile
│   └── nginx/
│       └── phase7.conf
│
├── tests/
│   └── phase7-browser/
│       ├── booking.spec.mjs
│       ├── playwright.config.mjs
│       └── package.json
│
├── scripts/
│   ├── phase1/
│   ├── phase2/
│   ├── phase3/
│   ├── phase4/
│   ├── phase5/
│   ├── phase6/
│   ├── phase7/
│   └── phase8/
│       ├── setup.ps1
│       ├── start.ps1
│       ├── stop.ps1
│       ├── seed-catalog.ps1
│       ├── check-live.ps1
│       ├── backup.ps1
│       ├── restore-drill.ps1
│       ├── monitor.ps1
│       ├── incident-drill.ps1
│       ├── business-regression.ps1
│       ├── release-check.ps1
│       ├── publish-preview.ps1
│       └── set-origin.ps1
│
├── docs/
│   ├── api/
│   │   ├── openapi.json
│   │   └── TripSphere.postman_collection.json
│   ├── assessments/
│   ├── runbooks/
│   │   └── incident-response.md
│   └── phase8-submission.md
│
├── compose.yml
├── compose.phase7.yml
├── compose.phase8.yml
├── .dockerignore
├── .gitignore
├── .env.example
├── package.json
├── package-lock.json
└── README.md
```

Generated environment files, dependency directories, database backups, and private operational evidence are excluded from version control.

---

## Development Phases

The project was developed incrementally across eight major phases.

| Phase | Development Area | Deliverables |
|---|---|---|
| Phase 1 | Foundation | Workspace, database, catalog and service configuration |
| Phase 2 | Authentication | JWT, sessions, roles and account management |
| Phase 3 | Reservation Engine | Inventory holds, booking transactions and cancellation |
| Phase 4 | Python Services | Dynamic pricing, availability and recommendations |
| Phase 5 | Frontend | Traveler portal and management dashboards |
| Phase 6 | Integrations | Signed simulated payments, refunds and reconciliation |
| Phase 7 | Testing and DevOps | Docker, Playwright, CI/CD, OpenAPI and Postman |
| Phase 8 | Deployment | HTTPS preview, monitoring, backup and incident recovery |

All eight development packages have been delivered. Final release verification and assessment evidence remain separate from development package completion.

---

## Installation and Setup

### Prerequisites

Before running TripSphere, install:

- Git.
- Node.js 22.12 or newer.
- npm.
- Python 3.12 recommended.
- Docker Desktop.
- Docker Compose.
- Windows PowerShell.
- Visual Studio Code.
- Google Chrome for local browser testing.

Ensure Docker Desktop is running before starting the containerized environment.

### Clone the Repository

```powershell
git clone -b feature/production-deployment https://github.com/PrincePandey31/TripSphere.git

cd TripSphere
```

The complete implementation may still reside on the deployment feature branch rather than the main branch.

### Install Node.js Dependencies

```powershell
npm install --include=optional
```

### Create Python Virtual Environment

```powershell
python -m venv .venv
```

Activate the virtual environment:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install Python dependencies:

```powershell
python -m pip install -r services/travel-engine/requirements.txt
```

### Private Demonstration Environment

Configure Phase 7:

```powershell
powershell -NoProfile `
    -ExecutionPolicy Bypass `
    -File .\scripts\phase7\setup.ps1 `
    -LocalSandbox
```

Build and start the services:

```powershell
powershell -NoProfile `
    -ExecutionPolicy Bypass `
    -File .\scripts\phase7\start.ps1
```

Generate demo accounts and hotel data:

```powershell
powershell -NoProfile `
    -ExecutionPolicy Bypass `
    -File .\scripts\phase7\seed-demo.ps1
```

Choose a private password containing at least 12 characters.

Run live verification:

```powershell
powershell -NoProfile `
    -ExecutionPolicy Bypass `
    -File .\scripts\phase7\check-live.ps1
```

Open:

```text
http://127.0.0.1:3216
```

### Production-Like Environment

Configure Phase 8:

```powershell
powershell -NoProfile `
    -ExecutionPolicy Bypass `
    -File .\scripts\phase8\setup.ps1
```

Start the application:

```powershell
powershell -NoProfile `
    -ExecutionPolicy Bypass `
    -File .\scripts\phase8\start.ps1
```

Generate the hotel catalog:

```powershell
powershell -NoProfile `
    -ExecutionPolicy Bypass `
    -File .\scripts\phase8\seed-catalog.ps1
```

Verify application availability:

```powershell
powershell -NoProfile `
    -ExecutionPolicy Bypass `
    -File .\scripts\phase8\check-live.ps1
```

Open:

```text
http://127.0.0.1:3226
```

Phase 8 uses a separate database, Redis storage, and environment configuration.

### Local Development

The original host-based development environment can run services independently.

Start the configured development database and Redis before starting the services.

Generate Prisma Client:

```powershell
npm run db:generate
```

Start the Express backend:

```powershell
npm run dev:api
```

Start the Next.js frontend in another terminal:

```powershell
npm run dev:web
```

Start the Python engine:

```powershell
powershell -NoProfile `
    -ExecutionPolicy Bypass `
    -File .\scripts\phase6\start-engine.ps1
```

### Service Ports

| Service | Development Port |
|---|---:|
| Next.js Frontend | 3206 |
| Express Backend | 5206 |
| FastAPI Engine | 8206 |
| PostgreSQL | 5548 |
| Redis | 6398 |
| Phase 7 Nginx Proxy | 3216 |
| Phase 8 Nginx Proxy | 3226 |

Within Docker, the database and application services remain on the private container network.

---

## Environment Configuration

TripSphere uses independent environment configurations for development, testing, and deployment.

### Environment Files

```text
.env
.env.phase7
.env.phase8
```

### Important Variables

| Variable | Description |
|---|---|
| DATABASE_URL | PostgreSQL database connection |
| REDIS_URL | Redis connection |
| JWT_SECRET | JWT signing secret |
| PHASE6_SECRET | Synthetic payment signing secret |
| TRAVEL_ENGINE_URL | Internal FastAPI service address |
| PHASE4_PRICING | Pricing integration configuration |
| API_INTERNAL_URL | Internal backend address |
| WEB_ORIGIN | Expected frontend origin |
| PHASE7_DB_PASSWORD | Docker database password |
| PHASE7_JWT_SECRET | Docker JWT signing secret |
| PHASE7_PAYMENT_SECRET | Docker payment signing secret |
| PHASE7_WEB_PORT | Local proxy port |
| PHASE7_API_MODE | API runtime configuration |
| PHASE7_SANDBOX | Local sandbox configuration |
| PHASE8_WEB_ORIGIN | Public deployment origin |

The setup scripts generate independent secrets for each environment.

An optional demonstration update introduces `PHASE8_DEMO_PAYMENTS` and `TRIPSPHERE_DEMO_PAYMENTS` for restricted synthetic payment demonstrations.

Never commit database passwords, JWT secrets, payment signing keys, or privileged credentials to GitHub.

---

## How to Use TripSphere

### Traveler Workflow

1. Open the TripSphere website.
2. Create a traveler account or sign in using seeded private demo credentials.
3. Navigate to the Explore section.
4. Select a destination.
5. Enter check-in and checkout dates.
6. Select the number of guests.
7. Enter an optional budget.
8. Click Search stays.
9. Review hotel recommendations.
10. Select an available room.
11. Create an inventory hold.
12. Review the calculated price.
13. Create a pending reservation.
14. Complete a simulated payment in the enabled demonstration environment.
15. Open the Traveler Portal.
16. View booking history and itinerary.
17. Cancel the reservation if required.

### Example Hotel Search

| Field | Example |
|---|---|
| Destination | Bhopal |
| Guests | 2 |
| Duration | 2 nights |
| Budget | ₹10,000 |
| Room Type | Standard |
| Property | Lakeview Retreat |

Select future dates within the available seeded inventory period.

### Property Manager Workflow

1. Sign in using an authorized property manager account.
2. Open the property management dashboard.
3. View assigned hotel properties.
4. Inspect available room types.
5. Update property descriptions.
6. Modify room prices.
7. Inspect assigned reservations.
8. Verify pricing changes using a fresh traveler search.

The original demo manager is assigned to Lakeview Retreat in Bhopal.

### Support Agent Workflow

- Inspect authorized reservation information.
- Review booking references and statuses.
- Inspect payment information.
- Investigate payment mismatches.
- Assist with permitted reservation operations.

### Administrator Workflow

- Inspect administrative audit records.
- Review authorized management information.
- Monitor reservation activity.
- Run local reconciliation operations.
- Compare synthetic provider inventory.
- Investigate operational inconsistencies.

---

## REST API Documentation

TripSphere provides a versioned REST API.

### Development Base URL

```text
http://127.0.0.1:5206
```

### Browser API Bridge

```text
/api/travel/
```

The browser bridge only forwards approved API paths and methods.

### Health Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /health | Application liveness |
| GET | /ready | Application readiness |

### Authentication Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/v1/auth/register | Register traveler |
| POST | /api/v1/auth/login | Authenticate user |
| POST | /api/v1/auth/refresh | Refresh access token |
| POST | /api/v1/auth/logout | End session |
| GET | /api/v1/auth/me | Get authenticated user |

### Property Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/v1/properties | List hotel properties |
| GET | /api/v1/properties/{id} | Get property details |
| GET | /api/v1/properties/{id}/availability | Check room availability |

### Travel Engine Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/v1/travel/quote | Calculate indicative price |
| GET | /api/v1/travel/recommendations | Get recommended stays |
| GET | /api/v1/travel/geocode | Synthetic destination lookup |

### Inventory Hold Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/v1/holds | Create inventory hold |
| DELETE | /api/v1/holds/{id} | Release inventory hold |
| POST | /api/v1/holds/{id}/checkout | Create pending reservation |

### Reservation Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/v1/reservations | List permitted reservations |
| GET | /api/v1/reservations/{reference} | Get reservation details |
| POST | /api/v1/reservations/{reference}/cancel | Cancel reservation |

### Payment Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/v1/reservations/{reference}/sandbox-payment | Simulate payment |
| GET | /api/v1/reservations/{reference}/payments | Payment and refund history |
| POST | /api/v1/webhooks/sandbox | Signed synthetic callback |
| POST | /api/v1/sandbox/reservations/{reference}/payment | Legacy sandbox payment |

### Property Management Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/v1/management/properties | Get assigned properties |
| PATCH | /api/v1/management/properties/{id} | Update assigned property |
| PATCH | /api/v1/management/room-types/{id} | Update room type |

### Administration and Support Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/v1/notifications | View user notifications |
| GET | /api/v1/admin/audit | View audit records |
| POST | /api/v1/admin/reconcile | Run local reconciliation |
| GET | /api/v1/support/payment-mismatches | Review payment inconsistencies |
| POST | /api/v1/admin/inventory-compare | Compare mock inventory |

### API Documentation Files

```text
docs/api/openapi.json
docs/api/TripSphere.postman_collection.json
```

The project documents 31 API operations.

Some endpoints are restricted to administrators, authenticated users, internal services, or sandbox environments.

### Postman Usage

1. Open Postman.
2. Select Import.
3. Import the TripSphere Postman collection.
4. Configure the development base URL.
5. Authenticate using a permitted account.
6. Execute requests with the required access token.

The OpenAPI specification can also be imported into an OpenAPI-compatible documentation viewer.

---

## Payment Processing

The payment system uses simulated transactions for educational demonstration.

No actual financial information is collected and no real money is transferred.

```mermaid
sequenceDiagram
    participant T as Traveler
    participant W as Frontend
    participant A as Express API
    participant D as PostgreSQL
    participant E as FastAPI Engine

    T->>W: Select simulated payment
    W->>A: Submit payment request
    A->>D: Validate reservation and ownership
    A->>E: Request simulated outcome
    E-->>A: Signed payment response
    A->>A: Verify signature and amount
    A->>D: Update payment and reservation transactionally
    D-->>A: Transaction result
    A-->>W: Updated reservation status
    W-->>T: Display payment outcome
```

### Payment Security

- Server-calculated payment amount.
- Signed synthetic payment responses.
- HMAC signature verification.
- Reservation ownership validation.
- Currency validation.
- Duplicate payment protection.
- Expired hold validation.
- Transaction-based reservation confirmation.
- Payment and refund history.

### Refund Processing

Refund amounts depend on the reservation's cancellation policy.

Default cancellation rules include:

- Free cancellation at least 24 hours before check-in.
- A 50% late cancellation fee where applicable.
- Property-specific policies may override defaults.

Refunds are simulated and do not represent actual bank or gateway transactions.

The complete default sandbox workflow is intended for the private demonstration environment. Public demo payment functionality requires the separate demo-mode update and verification.

---

## Security Architecture

Security is enforced across application services.

### Authentication

TripSphere uses:

- JWT access tokens.
- Refresh sessions.
- Hashed refresh tokens.
- Session revocation.
- scrypt password hashing.
- Credential validation.

### Authorization

Role-based access control restricts operations according to the authenticated user's assigned role.

Authorization is enforced through backend checks for:

- User identity.
- Reservation ownership.
- Property assignment.
- Management permissions.
- Administrative privileges.

### API Security

- Request validation using Zod.
- Python validation using Pydantic.
- Request size and input constraints.
- Rate limiting.
- Security headers.
- Safe error responses.
- Request identifiers.
- Restricted API bridge.
- Payment signature verification.

### Database Security

- Prisma ORM.
- PostgreSQL transactions.
- Unique constraints.
- Controlled database migrations.
- Password hashing.
- Private database network.
- Independent environment credentials.

### Security Auditing

Run Node.js security audits:

```powershell
npm audit
```

Production dependency audit:

```powershell
npm audit --omit=dev
```

Python dependency audit:

```powershell
python -m pip_audit
```

Docker security scanning:

```powershell
docker scout cves local://tripsphere-phase8-node:local

docker scout cves local://tripsphere-phase8-engine:local
```

Earlier security audits identified dependency and container vulnerabilities. Dependency remediation was performed during development, but a completely clean final audit has not yet been established.

The application should not be treated as production-ready solely because HTTPS and authentication are enabled.

---

## Testing and Quality Assurance

TripSphere includes backend, frontend, Python, integration, and browser testing.

### Previously Verified Local Test Results

| Test Category | Result |
|---|---|
| Backend Automated Tests | 32/32 passed |
| Frontend Contract Tests | 8/8 passed |
| Python Tests | 18/18 passed |
| Total Local Automated Tests | 58/58 passed |
| Backend TypeScript | Passed |
| Frontend TypeScript | Passed |
| API Documentation Validation | 31 operations verified |

These results were recorded before subsequent dependency and deployment updates. The final revision requires regression verification.

### Backend Tests

```powershell
npm test
```

### TypeScript Verification

```powershell
npm run typecheck
```

### Frontend Contract Tests

```powershell
node --experimental-strip-types --test apps/frontend/tests/contracts.test.mjs
```

### Python Tests

```powershell
Push-Location services/travel-engine

..\..\.venv\Scripts\python.exe -m pytest -q

Pop-Location
```

### Production Build

```powershell
npm run build
```

### Database Verification

```powershell
npm run db:verify
```

### Documentation Verification

```powershell
node scripts/phase7/verify-docs.mjs
```

### Full Regression Verification

```powershell
powershell -NoProfile `
    -ExecutionPolicy Bypass `
    -File .\scripts\phase7\verify.ps1
```

### Playwright Browser Testing

```powershell
powershell -NoProfile `
    -ExecutionPolicy Bypass `
    -File .\scripts\phase7\browser.ps1
```

### Test Scenarios

The supplied test suites cover:

- Authentication validation.
- Password hashing.
- Unauthorized access rejection.
- Role escalation prevention.
- Room availability validation.
- Invalid date rejection.
- Inventory hold restrictions.
- Booking concurrency.
- Reservation expiration.
- Payment signature validation.
- Duplicate payment handling.
- Dynamic pricing.
- Cancellation policies.
- Frontend API contracts.
- Browser-based booking workflows.

Final full integration and browser test success remains to be verified.

---

## CI/CD Pipeline

TripSphere uses GitHub Actions to automate application quality checks.

Workflow configuration:

```text
.github/workflows/phase7.yml
```

```mermaid
flowchart TD
    A[Git Push or Pull Request]
    B[Install Dependencies]
    C[Generate Prisma Client]
    D[Database Migration]
    E[Unit and Contract Tests]
    F[Integration Tests]
    G[TypeScript Verification]
    H[Security Audits]
    I[Frontend Build]
    J[Docker Image Build]
    K[Container Health Checks]
    L[Playwright Browser Tests]
    M[Review and Release Decision]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    H --> I
    I --> J
    J --> K
    K --> L
    L --> M
```

### CI Jobs

| Job | Responsibility |
|---|---|
| quality | Dependencies, tests, migrations, TypeScript, audits and build |
| container-browser | Docker builds, container startup and browser testing |

The quality job must succeed before the dependent container-browser job executes.

An earlier workflow passed the quality job but failed the browser-testing step. Final successful CI verification for the deployed revision remains outstanding.

View workflow results:

https://github.com/PrincePandey31/TripSphere/actions

---

## Docker Infrastructure

The application is containerized using Docker Compose.

### Main Services

| Service | Responsibility |
|---|---|
| postgres | Persistent relational database |
| redis | Cache and service coordination |
| engine | Python FastAPI travel engine |
| migrate | Database migration execution |
| api | Express backend |
| web | Next.js frontend |
| proxy | Nginx reverse proxy |

### Phase 8 Infrastructure

```mermaid
flowchart TD
    B[Browser]
    T[Tailscale Funnel]

    subgraph Docker[TripSphere Docker Environment]
        N[Nginx Proxy]
        W[Next.js Web]
        A[Express API]
        E[FastAPI Engine]
        P[(PostgreSQL)]
        R[(Redis)]
        V[Persistent Database Volume]

        N --> W
        W --> A
        A --> E
        A --> P
        A --> R
        P --> V
    end

    B --> T
    T --> N
```

### View Running Containers

```powershell
docker compose `
    --env-file .env.phase8 `
    -p tripsphere-phase8 `
    -f compose.phase7.yml `
    -f compose.phase8.yml `
    ps -a
```

### View Application Logs

```powershell
docker compose `
    --env-file .env.phase8 `
    -p tripsphere-phase8 `
    -f compose.phase7.yml `
    -f compose.phase8.yml `
    logs --tail 100
```

### Backend Logs

```powershell
docker compose `
    --env-file .env.phase8 `
    -p tripsphere-phase8 `
    -f compose.phase7.yml `
    -f compose.phase8.yml `
    logs -f api
```

### Stop Application

```powershell
powershell -NoProfile `
    -ExecutionPolicy Bypass `
    -File .\scripts\phase8\stop.ps1
```

Persistent database volumes are preserved during normal shutdown.

Avoid deleting volumes unless the intention is to permanently remove the corresponding environment's database.

---

## Deployment

TripSphere has been demonstrated through Tailscale Funnel with HTTPS connectivity.

### Public URL

https://tripsphere.tail744475.ts.net

### Deployment Architecture

```text
Public Browser
      |
      v
Tailscale Funnel HTTPS
      |
      v
TripSphere Tailscale Docker Node
      |
      v
Nginx Reverse Proxy
      |
      v
Next.js Frontend
      |
      v
Express Backend
      |
      +-------- PostgreSQL
      |
      +-------- Redis
      |
      +-------- Python FastAPI Engine
```

A separate Tailscale Docker node was used to avoid interfering with existing Tailscale deployments and occupied public ports.

### Check Tailscale Deployment

```powershell
docker exec tripsphere-tailscale tailscale status
```

```powershell
docker exec tripsphere-tailscale tailscale funnel status
```

### Verify Local Website

```powershell
curl.exe -I http://127.0.0.1:3226
```

### Verify Public Website

```powershell
curl.exe -I https://tripsphere.tail744475.ts.net
```

### Verify Public API

```powershell
curl.exe -i https://tripsphere.tail744475.ts.net/api/travel/properties
```

### Deployment Requirements

- Host machine must remain online.
- Docker Desktop must remain running.
- Application containers must remain healthy.
- Tailscale authentication must remain valid.
- Tailscale Funnel must remain enabled.
- The configured frontend origin must match the deployment URL.

The Tailscale container shares the proxy network namespace. Restarting or recreating Nginx may require reconnecting the Tailscale container.

### Production Release Verification

The Phase 8 release gate checks:

- Successful CI results for the current revision.
- Clean source state.
- Matching image revision information.
- Dependency audits.
- Container security findings.
- Backup evidence.
- Recovery evidence.
- Incident simulation results.
- Business regression results.

Run the release verification script with an appropriate successful workflow run ID:

```powershell
$runId = Read-Host "Successful CI run ID"

powershell -NoProfile `
    -ExecutionPolicy Bypass `
    -File .\scripts\phase8\release-check.ps1 `
    -RunId $runId
```

The current public deployment is an educational HTTPS demonstration rather than a fully approved production release.

---

## Backup and Recovery

TripSphere includes database backup and restoration procedures.

### Create Database Backup

```powershell
powershell -NoProfile `
    -ExecutionPolicy Bypass `
    -File .\scripts\phase8\backup.ps1
```

Backups are stored in:

```text
.phase8-backups/
```

### Backup Features

- PostgreSQL custom-format backup.
- Timestamped backup files.
- SHA-256 integrity verification.
- Isolated backup storage.
- Exclusion from Git version control.

### Verify Database Restoration

```powershell
powershell -NoProfile `
    -ExecutionPolicy Bypass `
    -File .\scripts\phase8\restore-drill.ps1
```

### Recovery Workflow

```mermaid
flowchart TD
    A[Create Database Backup]
    B[Generate SHA-256 Checksum]
    C[Verify Backup Integrity]
    D[Create Temporary Recovery Database]
    E[Restore Backup]
    F[Verify Restored Records]
    G[Record Recovery Evidence]
    H[Remove Temporary Database]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
```

The recovery drill is designed to verify restored data without overwriting the active application database.

Database backups are not automatically encrypted or replicated off-site.

---

## Monitoring and Incident Management

TripSphere includes local application monitoring and controlled incident simulation scripts.

### Health Monitoring

```powershell
powershell -NoProfile `
    -ExecutionPolicy Bypass `
    -File .\scripts\phase8\monitor.ps1 `
    -Samples 5 `
    -IntervalSeconds 15
```

### Monitoring Information

- HTTP response status.
- Application response latency.
- Backend readiness.
- FastAPI service health.
- PostgreSQL health.
- Redis health.
- Reverse proxy availability.
- Timestamped operational evidence.

### Monitoring Reports

```text
.phase8-evidence/monitor.csv
```

### Incident Simulation

Run only in an isolated offline demonstration environment.

```powershell
powershell -NoProfile `
    -ExecutionPolicy Bypass `
    -File .\scripts\phase8\incident-drill.ps1 `
    -ConfirmOfflineDrill
```

### Incident Scenarios

| Scenario | Recovery Objective |
|---|---|
| Redis interruption | Restore cache service and API readiness |
| FastAPI interruption | Restore travel engine connectivity |
| Database recovery | Restore and validate data from backup |
| Dependency failure | Identify affected services and restore health |

### Business Regression Verification

```powershell
powershell -NoProfile `
    -ExecutionPolicy Bypass `
    -File .\scripts\phase8\business-regression.ps1 `
    -ConfirmLocalDevelopment
```

The regression procedure checks the existing reservation and payment-related test suites.

### Incident Runbook

```text
docs/runbooks/incident-response.md
```

Actual recovery results and durations must be obtained from executed drills and generated evidence.

---

## Troubleshooting

### API Service Is Not Running

Check the container status:

```powershell
docker compose `
    --env-file .env.phase8 `
    -p tripsphere-phase8 `
    -f compose.phase7.yml `
    -f compose.phase8.yml `
    ps -a
```

Inspect application logs before attempting database seeding.

### Invalid Credentials

Check that:

- The account exists in the correct environment.
- The correct password is being used.
- The account role is configured correctly.
- The session has not expired.

Phase 7 and Phase 8 do not share account databases.

### Use a Non-Demo Email Address

Normal registration cannot use the reserved `@tripsphere.example` domain.

Use a separate non-demo email address for traveler registration.

### Local Sandbox Disabled

The baseline Phase 8 environment disables payment simulation.

Use the private Phase 7 sandbox for complete payment demonstrations, or verify the separately supplied restricted demo-payment update.

### Linux Native Dependency Error

Docker and GitHub Actions require Linux-compatible native packages.

Previously encountered packages include:

- `@rollup/rollup-linux-x64-gnu`
- `lightningcss-linux-x64-gnu`
- `@tailwindcss/oxide-linux-x64-gnu`

Verify matching platform-specific dependencies in the committed npm lockfile.

### Docker Python Download Timeout

Retry the Python engine build independently and inspect network connectivity.

The engine Dockerfile includes increased pip download timeout and retry options where applied.

### Reservation Hold Expired

Create a new reservation hold.

Expired reservations must not be forcibly confirmed.

### Public Website Is Unavailable

Check:

1. Local application port.
2. Docker container health.
3. Tailscale node authentication.
4. Funnel status.
5. Public endpoint connectivity.

### Cloudflare DNS Error

Earlier Cloudflare Quick Tunnel attempts returned NXDOMAIN despite a connected tunnel.

Tailscale Funnel was selected as an alternative deployment method.

### GitHub Actions Failure

Open the workflow logs and identify the exact failing step.

Resolve the underlying issue before approving a production release.

---

## Assessment Coverage

The project was structured around 15 engineering assessment areas.

| Assessment | Module | Implementation |
|---|---|---|
| 01 | Travel Frontend | Hotel search, traveler and role-based portals |
| 02 | Booking APIs | REST API development and validation |
| 03 | Database | PostgreSQL, Prisma and migrations |
| 04 | Security | Authentication, authorization and security controls |
| 05 | Python Pricing | Dynamic pricing calculations |
| 06 | FastAPI Search | Recommendation and availability services |
| 07 | Reservation Consistency | Transactional booking and inventory management |
| 08 | Integrations | Synthetic payments, refunds and mock integrations |
| 09 | Docker | Containerized application infrastructure |
| 10 | Git Collaboration | Feature branches and pull requests |
| 11 | CI/CD | GitHub Actions quality gates |
| 12 | Reservation Testing | Automated test suites |
| 13 | API Documentation | OpenAPI and Postman |
| 14 | Deployment | Production-like stack and HTTPS demonstration |
| 15 | Incident Simulation | Backup, recovery and controlled outage procedures |

Implementation coverage does not imply that every assessment has been fully verified or approved.

---

## Project Status

| Component | Status |
|---|---|
| Development Phases | 8/8 delivered |
| Frontend and Hotel Discovery | Observed working |
| Hotel Catalog | Observed working |
| Traveler Registration | Observed working |
| Dynamic Pricing | Observed working |
| Pending Reservation Creation | Observed working |
| Authentication and RBAC | Implemented |
| Reservation Consistency | Implemented |
| Payment Simulation | Implemented for sandbox use |
| Public Demo Payment Update | Final verification pending |
| Public Manager Login | Final verification pending |
| API Documentation | 31 operations documented |
| Earlier Local Automated Tests | 58/58 passed |
| Docker Infrastructure | Implemented |
| Tailscale HTTPS | Previously verified |
| Database Backup | Scripts provided |
| Disaster Recovery | Scripts provided |
| Monitoring | Implemented |
| Incident Simulation | Scripts provided |
| Final Browser CI | Verification pending |
| Final Security Audit | Verification pending |
| Production Release | Not yet approved |

---

## Project Limitations

- Hotel data and inventory are synthetic.
- Payments and refunds are simulated.
- No real financial transactions are processed.
- External hotel-provider integrations are mocked.
- Notification functionality uses local previews rather than verified SMTP delivery.
- Recommendations are rule-based rather than trained machine learning.
- The public deployment depends on the host machine.
- The global booking lock limits maximum transaction throughput.
- Monitoring does not include a hosted alerting platform.
- Backups are not automatically encrypted or replicated off-site.
- Final browser, security, recovery, and production release evidence requires verification.

---

## Future Enhancements

Potential future improvements include:

- Real hotel-provider API integration.
- Production payment gateway integration.
- Machine-learning-based personalized recommendations.
- AI-powered travel itinerary generation.
- Natural-language destination search.
- Email and SMS notification services.
- Granular inventory locking.
- Multi-property operational analytics.
- Advanced reporting dashboards.
- Customer review functionality.
- Loyalty and reward management.
- Multi-currency support.
- Kubernetes deployment.
- Permanent cloud hosting.
- Prometheus and Grafana monitoring.
- Automated encrypted off-site backups.
- Improved mobile responsiveness.
- Expanded browser and performance testing.
- Stronger production security controls.

---

## Skills Demonstrated

Through this project, I worked with the following software engineering concepts:

- Full-stack application development.
- REST API design.
- Backend architecture.
- Python service development.
- PostgreSQL database design.
- ORM and database migrations.
- Transaction management.
- Concurrent reservation handling.
- Authentication and authorization.
- Dynamic pricing algorithms.
- Rule-based recommendation systems.
- Signed payment integration.
- Automated software testing.
- Docker containerization.
- Reverse proxy configuration.
- CI/CD pipeline development.
- API documentation.
- Application deployment.
- Database backup and recovery.
- Incident management.
- Git-based version control.
- Security vulnerability remediation.

---

## Author

### Prince Pandey

B.Tech in Computer Science and Engineering — Artificial Intelligence

Medi-Caps University, Indore

Interested in:

- Python Development
- Backend Development
- Artificial Intelligence
- Machine Learning
- Data Engineering
- Full-Stack Development
- Software Engineering

### Connect

- GitHub: [PrincePandey31](https://github.com/PrincePandey31)
- Project Repository: [TripSphere](https://github.com/PrincePandey31/TripSphere)
- Live Project: [TripSphere Website](https://tripsphere.tail744475.ts.net)

---

## Disclaimer

TripSphere is an educational and portfolio project developed to demonstrate practical software engineering and travel reservation system architecture.

All hotel properties, room inventory, booking scenarios, payments, and refunds are synthetic and intended for demonstration.

The project does not provide actual hotel booking services, process real financial transactions, or represent a fully approved commercial travel platform.

---

**Developed by Prince Pandey**

**TripSphere — Discover. Reserve. Experience.**

If you find this project interesting, consider giving the repository a star.
