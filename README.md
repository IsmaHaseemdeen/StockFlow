# StockFlow

A containerized full-stack inventory management system built using the MERN stack, featuring automated testing, secure authentication, role-based authorization and cloud database integration.

StockFlow provides a centralized platform for managing products, suppliers, inventory movements, purchase orders, sales orders and business analytics.

The project demonstrates practical full-stack software engineering, REST API development, database management, containerization, automated testing, application security and DevOps engineering practices.

![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-24-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-Backend-000000?logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Containerized-2496ED?logo=docker&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-Testing-6E9F18?logo=vitest&logoColor=white)
![Tests](https://img.shields.io/badge/Tests-49%20Passed-brightgreen)
![Security](https://img.shields.io/badge/npm%20Audit-0%20Vulnerabilities-brightgreen)

---

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Technologies Used](#technologies-used)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Docker Deployment](#docker-deployment)
- [Automated Testing](#automated-testing)
- [Code Quality and Security](#code-quality-and-security)
- [Demonstration Data](#demonstration-data)
- [API Endpoints](#api-endpoints)
- [Security](#security)
- [Application Screenshots](#application-screenshots)
- [Development Roadmap](#development-roadmap)
- [Known Limitations](#known-limitations)
- [Author](#author)

---

## Project Overview

StockFlow is a full-stack inventory management application designed to centralize inventory operations and provide businesses with visibility into stock levels, supplier relationships, order processing and financial performance.

The application combines a responsive React frontend, an Express.js REST API and MongoDB Atlas to deliver an integrated inventory management experience.

StockFlow has been enhanced with Docker containerization, automated backend and frontend testing, isolated database integration testing, dependency security auditing and container health monitoring.

The project is being progressively extended to demonstrate modern software engineering, DevOps, cloud computing and AI engineering capabilities.

---

## Features

### Dashboard and Business Analytics

- Interactive inventory dashboard
- Inventory performance indicators
- Business reports and financial analytics
- Low stock and out-of-stock alerts
- CSV report exports

### Product and Inventory Management

- Product management with CRUD operations
- Product searching and filtering
- Unique SKU validation
- Category management
- Supplier management
- Stock In and Stock Out transactions
- Automatic stock quantity updates
- Stock movement history
- Prevention of negative stock quantities
- Restricted direct stock quantity modifications

### Order Management

- Purchase order management
- Sales order management
- Multi-product orders
- Order completion and cancellation
- Inventory updates through order processing

### Authentication and Authorization

- JWT-based authentication
- Secure password hashing
- Administrator and staff user roles
- Role-based backend authorization
- Protected frontend routes
- Session restoration and management
- Password management
- Inactive account restrictions

### DevOps and Infrastructure

- Dockerized frontend and backend services
- Multi-stage frontend Docker builds
- Docker Compose orchestration
- Nginx reverse proxy
- Private Docker bridge networking
- Automated container health checks
- Non-root backend container execution
- Environment-based secrets management
- MongoDB Atlas cloud database integration

### Automated Testing and Quality Assurance

- Backend API automated testing
- Isolated database integration testing
- Authentication and authorization testing
- Frontend component testing
- Protected route testing
- Login form and interaction testing
- Backend code coverage reporting
- ESLint code quality verification
- Dependency vulnerability auditing

---

## Technologies Used

### Frontend

| Technology | Purpose |
|---|---|
| React.js | Component-based user interface |
| Vite | Development environment and build tooling |
| Tailwind CSS | Responsive styling |
| React Router | Client-side routing |
| Axios | REST API communication |
| Recharts | Business analytics and data visualization |
| Lucide React | Application icons |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | REST API development |
| MongoDB Atlas | Cloud-hosted NoSQL database |
| Mongoose | Database modeling and validation |
| JSON Web Tokens | Authentication |
| bcryptjs | Secure password hashing |
| dotenv | Environment variable configuration |
| CORS | Cross-origin request configuration |

### DevOps and Infrastructure

| Technology | Purpose |
|---|---|
| Docker | Application containerization |
| Docker Compose | Multi-container orchestration |
| Nginx | Frontend hosting and API reverse proxy |
| Docker Bridge Network | Internal service communication |
| Docker Health Checks | Container health monitoring |
| Git | Version control |
| GitHub | Source code management |

### Testing and Code Quality

| Technology | Purpose |
|---|---|
| Node.js Test Runner | Backend automated testing |
| Node.js Assert | Backend test assertions |
| Supertest | REST API testing |
| MongoDB Memory Server | Isolated database integration testing |
| Vitest | Frontend automated testing |
| React Testing Library | React component testing |
| Testing Library Jest DOM | DOM-specific assertions |
| Testing Library User Event | User interaction simulation |
| jsdom | Browser-like testing environment |
| ESLint | Static code analysis |
| npm Audit | Dependency vulnerability detection |

---

## System Architecture

StockFlow follows a client-server architecture with separate frontend and backend services.

### Dockerized Architecture

```mermaid
flowchart TD
    A[User / Web Browser] -->|localhost:8080| B

    subgraph Docker["Docker Compose Network"]
        B["Frontend Container<br/>React + Nginx"]
        C["Backend Container<br/>Node.js + Express"]

        B -->|REST API Requests /api| C
        C -->|JSON Responses| B
    end

    C <-->|Database Operations over TLS| D[(MongoDB Atlas)]

    E["Frontend Health Check"] -.-> B
    F["Backend Health Check"] -.-> C
```

### Architecture Overview

- The React frontend is compiled into optimized production assets using a multi-stage Docker build.
- Nginx serves the frontend application and forwards API requests to the backend container.
- The Express backend handles authentication, business logic, input validation and database operations.
- MongoDB Atlas provides persistent cloud-hosted database storage.
- Docker Compose manages service configuration, networking and container lifecycle.
- The backend is not directly exposed to the host machine when using the provided Docker Compose configuration.
- The frontend container starts after the backend becomes healthy.

### Backend Application Architecture

```mermaid
flowchart TD
    A[Client API Request] --> B[Express Application]
    B --> C[Authentication Middleware]
    C --> D[Authorization Middleware]
    D --> E[API Routes]
    E --> F[Controllers]
    F --> G[Mongoose Models]
    G --> H[(MongoDB Atlas)]
```

The Express application configuration is separated from server startup.

- `app.js` contains middleware, routes and API configuration.
- `server.js` handles database connection, model initialization and server startup.

This separation allows automated tests to import the Express application without starting the production server or connecting to MongoDB Atlas.

---

## Project Structure

```text
StockFlow/
|-- client/
|   |-- public/
|   |-- src/
|   |   |-- components/
|   |   |-- context/
|   |   |   |-- AuthContext.js
|   |   |   |-- AuthProvider.jsx
|   |   |   `-- useAuth.js
|   |   |-- layouts/
|   |   |-- pages/
|   |   |-- services/
|   |   |-- utils/
|   |   `-- tests/
|   |       |-- setup.js
|   |       |-- setup.test.jsx
|   |       |-- auth.test.jsx
|   |       |-- protectedRoute.test.jsx
|   |       `-- login.test.jsx
|   |-- Dockerfile
|   |-- .dockerignore
|   |-- .env.example
|   |-- nginx.conf
|   |-- vite.config.js
|   |-- package-lock.json
|   `-- package.json
|
|-- server/
|   |-- config/
|   |-- controllers/
|   |-- middleware/
|   |-- models/
|   |-- routes/
|   |-- scripts/
|   |-- tests/
|   |   |-- api.test.js
|   |   `-- integration.test.js
|   |-- Dockerfile
|   |-- .dockerignore
|   |-- .env.example
|   |-- app.js
|   |-- server.js
|   |-- package-lock.json
|   `-- package.json
|
|-- screenshots/
|-- compose.yaml
|-- .gitignore
`-- README.md
```

---

## Getting Started

### Prerequisites

Ensure the following tools and services are available:

- Node.js 24
- npm
- Git
- MongoDB Atlas account
- Docker Desktop (for containerized execution)
- Docker Compose (for containerized execution)

### Clone the Repository

```bash
git clone https://github.com/IsmaHaseemdeen/StockFlow.git
cd StockFlow
```

To access the current cloud and AI engineering development branch:

```bash
git checkout feature/cloud-ai-upgrade
```

### Backend Setup

Navigate to the backend directory:

```bash
cd server
npm ci
```

Create a `.env` file using `server/.env.example` as a template.

Configure the following environment variables:

| Variable | Description |
|---|---|
| PORT | Backend server port |
| CLIENT_URL | Allowed frontend origin |
| MONGO_URI | MongoDB Atlas connection string |
| JWT_SECRET | Secure JWT signing secret |
| JWT_EXPIRES_IN | Authentication token expiration |
| ADMIN_EMAIL | Administrator seed email |
| ADMIN_PASSWORD | Administrator seed password |

Use a strong, randomly generated JWT secret containing at least 32 characters.

Ensure that your current public IP address is permitted in the MongoDB Atlas Network Access configuration.

Start the backend development server:

```bash
npm run dev
```

The backend is available at:

```text
http://localhost:5000
```

Verify backend and database connectivity:

```text
http://localhost:5000/api/health
```

### Frontend Setup

Open a separate terminal from the project root:

```bash
cd client
npm ci
```

Create a `.env` file containing:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend development server:

```bash
npm run dev
```

Open the application:

```text
http://localhost:5173
```

---

## Docker Deployment

StockFlow supports containerized execution using Docker and Docker Compose.

The Docker configuration provides a consistent application environment while simplifying service configuration, deployment preparation and local execution.

### Container Configuration

| Service | Technology | Port |
|---|---|---|
| Frontend | React and Nginx | 8080 (host), 80 (container) |
| Backend | Node.js and Express | 5000 (internal) |
| Database | MongoDB Atlas | External cloud service |

### Docker Features

- Separate frontend and backend Dockerfiles
- Multi-stage frontend production build
- Production-only backend dependency installation
- Nginx reverse proxy configuration
- Private Docker bridge network
- Automatic container restart policies
- Backend health-dependent frontend startup
- Runtime environment variable injection
- Non-root backend container user
- Sensitive file exclusion through `.dockerignore`

### Running with Docker

Ensure Docker Desktop is running.

Configure the `server/.env` file using `server/.env.example`.

Ensure MongoDB Atlas permits access from your current public IP address.

From the project root, validate the Docker Compose configuration:

```bash
docker compose config --quiet
```

Build and start the application:

```bash
docker compose up -d --build
```

Open the application:

```text
http://localhost:8080
```

The frontend is exposed locally through port 8080. API requests are forwarded internally by Nginx to the backend service.

### Container Monitoring

Check container status:

```bash
docker compose ps
```

View backend logs:

```bash
docker compose logs -f backend
```

View frontend logs:

```bash
docker compose logs -f frontend
```

### Health Monitoring

| Endpoint | Purpose |
|---|---|
| `/health` | Frontend container health |
| `/api/health` | Backend and database health |

Backend health verification:

```text
http://localhost:8080/api/health
```

Example successful response:

```json
{
  "message": "StockFlow backend is running",
  "status": "healthy",
  "database": "connected"
}
```

The backend health endpoint returns HTTP 503 when the database is disconnected.

### Rebuild Containers

After modifying application code or dependencies:

```bash
docker compose build
docker compose up -d --force-recreate
```

### Stop Containers

```bash
docker compose down
```

### Troubleshooting MongoDB Atlas Connectivity

If the backend container becomes unhealthy because it cannot connect to MongoDB Atlas:

1. Check the backend container logs.
2. Verify that the Atlas cluster is running.
3. Confirm that the current public IP address is permitted.
4. Verify the database connection configuration.
5. Restart the containers.

```bash
docker compose logs --tail=100 backend
docker compose down
docker compose up -d
```

Avoid exposing the database to unrestricted network access.

---

## Automated Testing

StockFlow includes a comprehensive initial automated testing suite covering backend API functionality, isolated database integration, authentication, authorization and frontend component behavior.

### Test Results

| Testing Category | Total Tests | Passed |
|---|---:|---:|
| Backend API Testing | 10 | 10 |
| Backend Database Integration Testing | 17 | 17 |
| Frontend Smoke Testing | 2 | 2 |
| Frontend Authentication Testing | 8 | 8 |
| Frontend Protected Route Testing | 4 | 4 |
| Frontend Login Component Testing | 8 | 8 |
| **Total** | **49** | **49** |

### Testing Summary

- Total automated tests: 49
- Backend automated tests: 27
- Frontend automated tests: 22
- Passed tests: 49
- Failed tests: 0
- Test pass rate: 100%

These results represent successful local verification on November 28, 2026.

### Testing Architecture

```mermaid
flowchart TD
    A[StockFlow Automated Testing] --> B[Backend Testing]
    A --> C[Frontend Testing]

    B --> D[Node.js Test Runner]
    D --> E[Supertest]
    E --> F[Express Application]
    F --> G[(Temporary MongoDB Database)]

    C --> H[Vitest]
    H --> I[React Testing Library]
    I --> J[jsdom]
    J --> K[Mock Authentication Services]
```

Backend integration tests connect to an isolated temporary MongoDB instance.

Frontend tests use mocked authentication services and browser-like environments to verify component behavior independently of the backend.

Automated tests do not use the application's MongoDB Atlas database or existing inventory records.

### Backend API Testing

Backend API tests verify:

- Public API endpoint behavior
- Database health handling
- Unauthenticated product access
- Unauthenticated category access
- Unauthenticated supplier access
- Unauthenticated dashboard access
- Unauthenticated stock access
- Unauthenticated order access
- Invalid JWT rejection
- Unknown endpoint handling

### Backend Database Integration Testing

Database integration tests verify:

- Temporary MongoDB connectivity
- Healthy database status
- Administrator authentication
- Staff authentication
- Incorrect password rejection
- Missing credentials validation
- Inactive account restrictions
- Authenticated profile retrieval
- Authenticated product retrieval
- Product creation and database persistence
- Duplicate SKU rejection
- Invalid category rejection
- Negative opening stock rejection
- Prevention of direct stock quantity changes
- Staff deletion restrictions
- Prevention of deletion when stock remains
- Administrator deletion of zero-stock products

### Run Backend Tests

```bash
cd server
npm test
```

Expected test summary:

```text
Tests: 27
Passed: 27
Failed: 0
```

Generate a backend code coverage report:

```bash
npm run test:coverage
```

### Backend Code Coverage

| Coverage Metric | Result |
|---|---:|
| Overall Line Coverage | 42.24% |
| Overall Branch Coverage | 78.82% |
| Overall Function Coverage | 42.86% |

Selected component line coverage:

| Backend Component | Line Coverage |
|---|---:|
| Express Application | 100.00% |
| Authentication Middleware | 92.45% |
| Authentication Controller | 59.52% |
| Product Controller | 58.54% |

The initial testing suite prioritizes authentication, authorization and core product management workflows.

Additional supplier, category, stock, dashboard and order workflows remain candidates for future test coverage improvements.

### Frontend Automated Testing

Frontend tests verify:

- React component rendering
- Browser session storage
- Initial authentication state
- Successful administrator login
- Failed login handling
- Existing session restoration
- Invalid session removal
- Staff role handling
- Logout and token removal
- Unauthorized event handling
- Protected route redirection
- Authenticated administrator access
- Authenticated staff access
- Authentication loading states
- Login form rendering
- Credential submission
- Invalid credential error messages
- Network error handling
- Password visibility toggling
- Required login field validation
- Submission loading states
- Authenticated user redirection

### Run Frontend Tests

```bash
cd client
npm test
```

Expected test summary:

```text
Test Files: 4 passed
Tests: 22 passed
```

Run tests in watch mode:

```bash
npm run test:watch
```

### Database Testing Isolation

MongoDB Memory Server provides a temporary MongoDB instance for automated backend integration testing.

The test environment uses:

- An isolated local MongoDB instance
- A dedicated `stockflow_test` database
- Synthetic test users
- Synthetic inventory records
- Test-specific JWT signing configuration
- Automatic database cleanup after testing

This prevents automated tests from modifying existing application data.

---

## Code Quality and Security

### Frontend Linting

```bash
cd client
npm run lint
```

### Production Build

```bash
cd client
npm run build
```

The production build generates optimized frontend assets in the `dist` directory.

### Backend Dependency Security Audit

```bash
cd server
npm audit
npm audit --omit=dev
```

### Frontend Dependency Security Audit

```bash
cd client
npm audit
npm audit --omit=dev
```

### Quality Verification Summary

| Quality Indicator | Status |
|---|---|
| Backend Automated Tests | 27/27 Passed |
| Frontend Automated Tests | 22/22 Passed |
| Frontend ESLint | Passed |
| Frontend Production Build | Passed |
| Backend Dependency Audit | Zero Reported Vulnerabilities |
| Frontend Dependency Audit | Zero Reported Vulnerabilities |
| Database Integration Testing | Passed |
| Docker Image Builds | Passed |
| Backend Container Health | Verified |
| MongoDB Atlas Connectivity | Verified |

Security audit results reflect the dependencies available at the time of verification and should be checked regularly.

---

## Demonstration Data

The project includes scripts for generating simulated inventory and business records.

| Data Category | Record Count |
|---|---:|
| Products | 200 |
| Product Categories | 8 |
| Suppliers | 20 |
| Historical Stock Transactions | 500 |
| Purchase and Sales Orders | 150 |

Run the seed scripts in the following order on a dedicated demonstration database:

```bash
cd server

npm run seed
npm run seed:categories
npm run seed:suppliers
npm run seed:transactions
npm run seed:orders
npm run seed:admin
```

All demonstration records are simulated and intended for development and portfolio purposes.

Review the database configuration and seed scripts before executing them. Seed operations should not be performed against a production database or a database containing important existing records.

---

## API Endpoints

### System Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API welcome message |
| GET | `/api/health` | Backend and database health |

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | User login |
| GET | `/api/auth/me` | Current authenticated user |
| PATCH | `/api/auth/password` | Change password |

### Dashboard

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard` | Dashboard statistics |

### Products

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products` | Retrieve products |
| GET | `/api/products/:id` | Retrieve a single product |
| POST | `/api/products` | Create product |
| PUT | `/api/products/:id` | Update product |
| DELETE | `/api/products/:id` | Delete product |

### Categories and Suppliers

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/categories` | Retrieve categories |
| GET | `/api/suppliers` | Retrieve suppliers |

### Stock Management

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/stock/transactions` | Retrieve stock history |
| POST | `/api/stock/transactions` | Record stock movement |

### Order Management

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/orders` | Retrieve orders |
| POST | `/api/orders` | Create order |
| PATCH | `/api/orders/:id/complete` | Complete order |
| PATCH | `/api/orders/:id/cancel` | Cancel order |

Inventory endpoints require authentication.

Authenticated requests include a JWT using the Authorization header:

```text
Authorization: Bearer YOUR_ACCESS_TOKEN
```

Administrator authorization is required for restricted deletion operations.

---

## Security

StockFlow incorporates security controls across the frontend, backend, database and container infrastructure.

### Authentication Security

- Password hashing using bcrypt
- JWT-based authentication
- HS256 JWT signature verification
- Configurable token expiration
- Protected frontend routes
- Inactive account restrictions
- Password field exclusion from standard database queries
- Secure password management

### Authorization and Data Validation

- Role-based backend permissions
- Administrator-only restricted deletion operations
- Backend input validation
- Unique email and SKU constraints
- Product category validation
- Supplier validation
- Prevention of negative stock quantities
- Restricted direct stock quantity updates
- Prevention of deleting products with remaining stock
- MongoDB transactions for stock operations

### Infrastructure Security

- Non-root backend container execution
- Environment-based credential management
- Runtime environment variable injection
- Sensitive file exclusion from Git
- Sensitive file exclusion from Docker build contexts
- Private container networking
- Localhost-bound frontend exposure
- Internal backend service communication
- Restricted MongoDB Atlas network access

### Testing and Dependency Security

- Automated authentication testing
- Automated authorization testing
- Automated input validation testing
- Isolated database integration testing
- Dependency vulnerability auditing
- Production dependency separation

Real credentials, MongoDB connection strings and JWT signing secrets must never be committed to source control.

---

## Application Screenshots

### Login Page

![Login Page](screenshots/LoginPage.png)

### Dashboard

![Dashboard Overview](screenshots/Dashboard1.png)

![Dashboard Analytics](screenshots/Dashboard2.png)

![Dashboard Activity](screenshots/Dashboard3.png)

### Product Management

#### Products Overview

![Products Page](screenshots/ProductsPage.png)

#### Add Product

![Add Product](screenshots/AddProducts.png)

#### Update Product

![Update Product](screenshots/UpdateProducts.png)

#### Product Filtering

![Product Filtering](screenshots/ProductsFiltering.png)

### Category Management

#### Categories Overview

![Categories Page](screenshots/CategoriesPage.png)

#### Add Category

![Add Category](screenshots/AddCategories.png)

#### Update Category

![Update Category](screenshots/UpdateCategories.png)

### Supplier Management

#### Suppliers Overview

![Suppliers Page](screenshots/SupplierPage.png)

#### Add Supplier

![Add Supplier](screenshots/AddSupplier.png)

#### Update Supplier

![Update Supplier](screenshots/UpdateSupplier.png)

### Stock Management

![Stock Management](screenshots/StockManagementPage.png)

### Purchase and Sales Orders

![Orders Page](screenshots/OrdersPage.png)

### Reports and Analytics

![Financial Analytics](screenshots/Reports%26AnalyticsPage1.png)

![Inventory Reports](screenshots/Reports%26AnalyticsPage2.png)

### Account Settings

![Settings Page](screenshots/SettingsPage.png)

---

## Development Roadmap

StockFlow is being progressively enhanced as a full-stack software engineering, DevOps, cloud computing and AI engineering portfolio project.

### Phase 1 - Application Audit and Stabilization

- [x] Existing application architecture review
- [x] Dependency vulnerability remediation
- [x] Backend security verification
- [x] Frontend code quality improvements
- [x] Authentication context refactoring
- [x] Application functionality verification
- [x] Production build verification

### Phase 2 - Docker Containerization and Automated Testing

- [x] Backend Docker configuration
- [x] Multi-stage frontend Docker configuration
- [x] Nginx reverse proxy
- [x] Docker Compose orchestration
- [x] Private container networking
- [x] Automated container health checks
- [x] Express application architecture refactoring
- [x] Backend API automated testing
- [x] Isolated database integration testing
- [x] Frontend automated testing
- [x] Authentication and authorization testing
- [x] Backend code coverage reporting
- [x] Docker image rebuild
- [x] MongoDB Atlas connectivity verification
- [ ] Final Docker regression verification and repository update

### Phase 3 - CI/CD with GitHub Actions

- [ ] Automated backend testing workflow
- [ ] Automated frontend testing workflow
- [ ] Automated ESLint verification
- [ ] Automated production build verification
- [ ] Dependency security checks
- [ ] Docker build verification
- [ ] Continuous integration pipeline
- [ ] Continuous deployment preparation

### Phase 4 - Cloud Deployment

- [ ] Cloud hosting environment configuration
- [ ] Containerized application deployment
- [ ] Cloud environment variable management
- [ ] Secure database connectivity
- [ ] Deployment health verification
- [ ] Application monitoring preparation
- [ ] Live application demonstration

### Phase 5 - AI Semantic Search and Vector Database

- [ ] Product embedding generation
- [ ] Vector database integration
- [ ] Semantic product search
- [ ] Natural language inventory queries
- [ ] Search relevance evaluation
- [ ] AI search frontend integration

### Phase 6 - AI-Powered Inventory Assistant

- [ ] Large language model integration
- [ ] Natural language inventory assistance
- [ ] Inventory data retrieval
- [ ] Context-aware inventory insights
- [ ] Stock and product-related assistance
- [ ] AI assistant frontend integration
- [ ] AI response evaluation and safety validation

### Phase 7 - Portfolio Finalization

- [ ] Final architecture documentation
- [ ] Complete application verification
- [ ] AI and cloud feature documentation
- [ ] Updated application screenshots
- [ ] Live demonstration preparation
- [ ] Portfolio presentation
- [ ] Final repository organization

---

## Engineering Skills Demonstrated

### Software Engineering

- Full-stack application development
- Component-based frontend architecture
- RESTful API development
- Modular backend architecture
- Database schema design
- Business logic implementation
- Authentication and authorization
- Input validation and error handling
- Application refactoring

### DevOps Engineering

- Docker containerization
- Multi-stage image builds
- Multi-container orchestration
- Reverse proxy configuration
- Container networking
- Health monitoring
- Environment configuration
- Dependency management
- Deployment preparation

### Software Testing and Quality Assurance

- Automated API testing
- Database integration testing
- React component testing
- Authentication testing
- Authorization testing
- Mocking and test isolation
- Test fixture management
- Code coverage analysis
- Static code analysis
- Dependency security auditing

### Database Engineering

- MongoDB database modeling
- Mongoose schema validation
- Database relationships
- Unique constraints
- Database transactions
- Cloud database integration
- Temporary database environments
- Test data isolation

---

## Known Limitations

StockFlow is an actively developed portfolio application.

The current limitations include:

- Automated testing focuses on core application functionality rather than exhaustive code coverage.
- Full end-to-end automated browser testing is not currently implemented.
- Additional stock, order, supplier, category and dashboard integration tests are planned as potential improvements.
- The production JavaScript bundle exceeds Vite's default 500 kB chunk size warning threshold.
- Further frontend performance optimization is pending.
- CI/CD automation is planned for Phase 3.
- Public cloud application deployment is planned for Phase 4.
- Semantic search and vector database integration are planned for Phase 5.
- AI-powered inventory assistance is planned for Phase 6.
- Further production security hardening and monitoring may be required before real-world business deployment.

---

## Project Status

**Active Development**

Application stabilization, Docker infrastructure and the initial automated testing suite have been implemented.

The project currently includes:

- 27 passing backend automated tests
- 22 passing frontend automated tests
- 49 passing automated tests in total
- Successful frontend linting
- Successful production builds
- Zero reported npm dependency vulnerabilities at the last verification
- Dockerized frontend and backend services
- MongoDB Atlas cloud database integration

Final Phase 2 verification and repository updates are in progress.

The next development phase focuses on continuous integration and continuous deployment using GitHub Actions.

---

## Author

### Isma Haseemdeen

Developed as a full-stack software engineering, DevOps, cloud computing and AI engineering portfolio project.

GitHub: [IsmaHaseemdeen](https://github.com/IsmaHaseemdeen)

Repository: [StockFlow](https://github.com/IsmaHaseemdeen/StockFlow)

---

StockFlow - Smarter Inventory Management through Modern Software Engineering.
