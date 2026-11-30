# StockFlow — Inventory Management System

**A full-stack inventory management application with containerized infrastructure, automated testing and continuous integration.**

[![StockFlow CI](https://github.com/IsmaHaseemdeen/StockFlow/actions/workflows/ci.yml/badge.svg?branch=feature%2Fcloud-ai-upgrade)](https://github.com/IsmaHaseemdeen/StockFlow/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-24-339933?logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)
![Tests](https://img.shields.io/badge/Tests-49%20passing-brightgreen)

[Features](#features) · [Architecture](#architecture) · [Technology Stack](#technology-stack) · [Getting Started](#getting-started) · [Testing & CI](#testing--continuous-integration) · [Screenshots](#screenshots) · [Roadmap](#roadmap)

![StockFlow inventory dashboard](screenshots/Dashboard1.png)

## Overview

StockFlow centralizes product management, supplier records, stock movements, purchase and sales orders, and financial reporting in a single responsive application. It addresses common inventory management challenges, including stock visibility, inconsistent records, low-stock monitoring and controlled access to business operations.

Developed as a software engineering portfolio project, StockFlow combines a MERN application with reproducible Docker builds, isolated database integration tests and a GitHub Actions quality pipeline.

### Engineering highlights

| Area | Achievement |
|---|---|
| Full-stack development | React frontend, Express REST API and MongoDB Atlas |
| Automated testing | 49 passing tests: 27 backend and 22 frontend |
| Continuous integration | Three successful CI jobs on the first run, completed in 60 seconds |
| Containerization | Two services orchestrated with Docker Compose, Nginx reverse proxy and health checks |
| Application security | JWT authentication, bcrypt password hashing, role-based permissions and input validation |
| Code quality | Successful ESLint and production build verification; zero reported npm vulnerabilities at the last local audit |

## Features

| Module | Capabilities |
|---|---|
| Dashboard | Inventory KPIs, low-stock alerts, activity and business analytics |
| Products | CRUD operations, unique SKU validation, search and filtering |
| Categories & suppliers | Centralized classification and supplier records |
| Stock management | Stock In/Out transactions, movement history and automatic quantity updates |
| Orders | Multi-product purchase and sales orders, completion and cancellation |
| Reporting | Financial and inventory analytics, CSV exports |
| Authentication | Administrator and staff roles, protected routes, session restoration and password management |

## Architecture

```mermaid
flowchart LR
    U[Web browser] -->|localhost:8080| F
    subgraph Docker[Docker Compose network]
        F[React + Nginx]
        B[Node.js + Express]
        F -->|REST API /api| B
    end
    B -->|TLS| D[(MongoDB Atlas)]
```

- **Frontend:** React production assets are built in a multi-stage Dockerfile and served by Nginx.
- **Backend:** Express routes, middleware, controllers and Mongoose models handle API requests and business rules.
- **Database:** MongoDB Atlas provides persistent cloud-hosted storage; transactions support stock operations.
- **Networking:** Nginx proxies API requests to the backend on a dedicated Docker bridge network. Only the frontend is published to localhost.
- **Reliability:** Both services have health checks; frontend startup depends on backend health.
- **Testability:** `app.js` exports the Express application independently of `server.js`, which handles database initialization and startup.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS, React Router, Axios, Recharts, Lucide React |
| Backend | Node.js 24, Express.js, Mongoose |
| Database | MongoDB Atlas |
| Authentication | JWT (HS256), bcryptjs |
| DevOps | Docker, Docker Compose, Nginx, GitHub Actions |
| Backend testing | Node.js Test Runner, Node Assert, Supertest, MongoDB Memory Server |
| Frontend testing | Vitest, React Testing Library, Jest DOM, User Event, jsdom |
| Quality | ESLint, npm Audit, backend coverage reporting |

## Project Structure

```text
StockFlow/
|-- .github/workflows/ci.yml
|-- client/
|   |-- public/
|   |-- src/
|   |   |-- components/
|   |   |-- context/
|   |   |-- layouts/
|   |   |-- pages/
|   |   |-- services/
|   |   |-- utils/
|   |   `-- tests/
|   |-- Dockerfile
|   |-- .dockerignore
|   |-- .env.example
|   |-- nginx.conf
|   |-- vite.config.js
|   `-- package.json
|-- server/
|   |-- config/
|   |-- controllers/
|   |-- middleware/
|   |-- models/
|   |-- routes/
|   |-- scripts/
|   |-- tests/
|   |-- app.js
|   |-- server.js
|   |-- Dockerfile
|   |-- .dockerignore
|   |-- .env.example
|   `-- package.json
|-- screenshots/
|-- compose.yaml
`-- README.md
```

## Getting Started

### Prerequisites

- Git, Node.js 24 and npm
- MongoDB Atlas cluster and database credentials
- Docker with Docker Compose (for containerized execution)

The enhanced version is currently maintained on the `feature/cloud-ai-upgrade` branch.

```bash
git clone -b feature/cloud-ai-upgrade https://github.com/IsmaHaseemdeen/StockFlow.git
cd StockFlow
```

### Environment configuration

Create `server/.env` from `server/.env.example` and configure the following variables:

| Variable | Purpose |
|---|---|
| `PORT` | Backend port; use `5000` locally |
| `CLIENT_URL` | Frontend origin; use `http://localhost:5173` for native development |
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Random signing secret of at least 32 characters |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `8h` |
| `ADMIN_EMAIL` | Administrator email for the seed script |
| `ADMIN_PASSWORD` | Administrator password for the seed script |

Generate a local JWT secret with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Allow your current public IP in Atlas Network Access. Never commit actual `.env` files or credentials.

### Option 1 — Run with Docker (recommended)

From the repository root, with Docker running and `server/.env` configured:

```bash
docker compose config --quiet
docker compose up -d --build
docker compose ps
```

Open **[http://localhost:8080](http://localhost:8080)**. Compose sets the frontend origin and backend port for containerized execution.

| Endpoint | Purpose |
|---|---|
| `http://localhost:8080/health` | Nginx health check |
| `http://localhost:8080/api/health` | API and database health |

The backend health endpoint returns HTTP 200 when connected and HTTP 503 when disconnected.

```bash
docker compose logs --tail=100 backend
docker compose down
```

If Atlas connectivity fails, check cluster availability, credentials and the IP access list before restarting services. Avoid unrestricted database network access.

### Option 2 — Native development

Backend, from the repository root:

```bash
cd server
npm ci
npm run dev
```

Frontend, in a separate terminal from the repository root:

```bash
cd client
npm ci
```

Create `client/.env` with:

```env
VITE_API_URL=http://localhost:5000/api
```

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The API is available at `http://localhost:5000`.

### Demonstration data

The seed scripts provide synthetic data for portfolio demonstrations: 200 products, 8 categories, 20 suppliers, 500 historical stock transactions and 150 purchase/sales orders.

On a **dedicated, disposable demonstration database only**, review the seed scripts and configure the administrator credentials before running:

```bash
cd server
npm ci
npm run seed
npm run seed:categories
npm run seed:suppliers
npm run seed:transactions
npm run seed:orders
npm run seed:admin
```

Do not run these scripts against a database containing important records. The configured backend database name is `stockflow`; use a separate demonstration cluster or otherwise ensure isolation. Sign in using the administrator credentials configured for the seed script.

## Testing & Continuous Integration

### Automated tests

| Test suite | Passed |
|---|---:|
| Backend API | 10/10 |
| Backend database integration | 17/17 |
| Frontend smoke tests | 2/2 |
| Authentication context | 8/8 |
| Protected routes | 4/4 |
| Login component | 8/8 |
| **Total** | **49/49** |

Backend tests cover API health, authentication, role-based access, duplicate SKUs, product persistence and stock validation. Integration tests use a temporary local MongoDB instance with synthetic records, not the application’s Atlas database. Frontend tests use mocked authentication and jsdom to verify session handling, route protection and login interactions.

Run from the respective directories after `npm ci`:

```bash
# server/
npm test
npm run test:coverage
npm audit
npm audit --omit=dev
```

```bash
# client/
npm test
npm run lint
npm run build
npm audit
npm audit --omit=dev
```

### Backend coverage baseline

| Metric | Coverage |
|---|---:|
| Lines | 42.24% |
| Branches | 78.82% |
| Functions | 42.86% |
| Authentication middleware lines | 92.45% |

These are local verification results, not coverage thresholds enforced by CI. The suite prioritizes authentication and core product workflows rather than exhaustive coverage.

### GitHub Actions pipeline

```mermaid
flowchart LR
    P[Push or pull request] --> B[Backend tests and security]
    P --> F[Frontend tests and build]
    B --> D[Docker build verification]
    F --> D
    D --> R[CI result]
```

The workflow at [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on pushes and pull requests for the configured branches. Backend and frontend jobs execute in parallel; Docker verification runs only after both succeed.

| Job | First successful run |
|---|---:|
| Backend Tests and Security | 17 s |
| Frontend Tests and Build | 28 s |
| Docker Build Verification | 26 s |
| **Overall workflow** | **60 s — 3/3 jobs passed** |

First verified CI commit: [`7fbb20d`](https://github.com/IsmaHaseemdeen/StockFlow/commit/7fbb20d). [View workflow history](https://github.com/IsmaHaseemdeen/StockFlow/actions).

CI uses Node.js 24, Ubuntu runners, lockfile-based installs, npm caching, read-only repository permissions and job timeouts. Moderate or higher dependency vulnerabilities fail the relevant audit step. Production database credentials are not required. The workflow verifies image builds but does not publish images or deploy live containers.

## API Reference

Selected REST endpoints:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | API and database health |
| POST | `/api/auth/login` | Authenticate user |
| GET | `/api/auth/me` | Retrieve current user |
| PATCH | `/api/auth/password` | Change password |
| GET | `/api/dashboard` | Dashboard statistics |
| GET | `/api/products` | List products |
| GET | `/api/products/:id` | Retrieve product |
| POST | `/api/products` | Create product |
| PUT | `/api/products/:id` | Update product |
| DELETE | `/api/products/:id` | Delete zero-stock product (admin) |
| GET | `/api/categories` | List categories |
| GET | `/api/suppliers` | List suppliers |
| GET | `/api/stock/transactions` | Stock history |
| POST | `/api/stock/transactions` | Record stock movement |
| GET | `/api/orders` | List orders |
| POST | `/api/orders` | Create order |
| PATCH | `/api/orders/:id/complete` | Complete order |
| PATCH | `/api/orders/:id/cancel` | Cancel order |

Protected endpoints require `Authorization: Bearer <token>`.

## Security & Engineering Decisions

- **Authentication:** bcrypt password hashing, expiring HS256 JWTs, inactive account restrictions and exclusion of password hashes from standard user queries.
- **Authorization:** server-side administrator permissions for restricted deletion operations; protected frontend navigation.
- **Data integrity:** unique email/SKU constraints, category and supplier validation, non-negative integer stock quantities and restrictions on direct quantity updates and deletion of stocked products.
- **Infrastructure:** non-root backend container, production-only backend dependencies, runtime environment configuration and exclusion of sensitive files from Git and Docker build contexts.
- **Quality gates:** isolated integration tests, automated linting, dependency audits and Docker build checks.

## Screenshots

The screenshots below show the application using simulated inventory records.

### Dashboard & analytics

![Dashboard analytics](screenshots/Dashboard2.png)

### Product management

![Products page](screenshots/ProductsPage.png)

### Stock management & orders

![Stock management](screenshots/StockManagementPage.png)

![Purchase and sales orders](screenshots/OrdersPage.png)

### Reports

![Financial analytics](screenshots/Reports%26AnalyticsPage1.png)

<details>
<summary>View additional application screenshots</summary>

### Authentication

![Login page](screenshots/LoginPage.png)

### Dashboard activity

![Dashboard activity](screenshots/Dashboard3.png)

### Product operations

![Add product](screenshots/AddProducts.png)
![Update product](screenshots/UpdateProducts.png)
![Product filtering](screenshots/ProductsFiltering.png)

### Categories

![Categories](screenshots/CategoriesPage.png)
![Add category](screenshots/AddCategories.png)
![Update category](screenshots/UpdateCategories.png)

### Suppliers

![Suppliers](screenshots/SupplierPage.png)
![Add supplier](screenshots/AddSupplier.png)
![Update supplier](screenshots/UpdateSupplier.png)

### Inventory reports & account settings

![Inventory reports](screenshots/Reports%26AnalyticsPage2.png)
![Account settings](screenshots/SettingsPage.png)

</details>

## Roadmap

| Phase | Status |
|---|---|
| 1. Application audit and stabilization | Complete |
| 2. Docker containerization and automated testing | Complete |
| 3. GitHub Actions continuous integration | Implemented and verified |
| 4. Cloud application deployment and continuous deployment | Planned next |
| 5. AI semantic product search and vector database | Planned |
| 6. AI-powered inventory assistant | Planned |
| 7. Portfolio finalization | Planned |

### Current limitations

Public application hosting and continuous deployment are not yet implemented. AI features are planned, not currently available. Additional business workflow coverage, full end-to-end browser tests, frontend bundle optimization and further production security hardening remain future improvements.

## Author

**Isma Haseemdeen** — Software engineering portfolio project spanning full-stack development, database engineering, automated quality assurance and DevOps.

[GitHub profile](https://github.com/IsmaHaseemdeen) · [Repository](https://github.com/IsmaHaseemdeen/StockFlow) · [Enhanced development branch](https://github.com/IsmaHaseemdeen/StockFlow/tree/feature/cloud-ai-upgrade)
