# StockFlow - AI-Enhanced Inventory Management System

**A full-stack, AI-enhanced inventory management application featuring semantic product search, intelligent inventory assistance, containerized infrastructure, automated testing and continuous integration.**

[![StockFlow CI](https://github.com/IsmaHaseemdeen/StockFlow/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/IsmaHaseemdeen/StockFlow/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-24-339933?logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)
![Qdrant](https://img.shields.io/badge/Qdrant-Vector%20Database-DC244C)
![Ollama](https://img.shields.io/badge/Ollama-Local%20LLM-black)
![AI](https://img.shields.io/badge/AI-Semantic%20Search-8B5CF6)

[Overview](#overview) ·
[Features](#features) ·
[AI Capabilities](#ai-capabilities) ·
[Architecture](#architecture) ·
[Technology Stack](#technology-stack) ·
[Getting Started](#getting-started) ·
[Testing](#testing--continuous-integration) ·
[Screenshots](#screenshots)

![StockFlow inventory dashboard](screenshots/Dashboard1.png)

---

## Overview

StockFlow is a full-stack inventory management system designed to centralize product management, supplier records, stock movements, purchase and sales orders, financial reporting and intelligent inventory analysis.

The application addresses common inventory management challenges, including limited stock visibility, inconsistent inventory records, inefficient product discovery, stock shortages and controlled access to business operations.

Originally developed as a MERN stack application, StockFlow has been enhanced with containerized infrastructure, automated testing, continuous integration, vector-based semantic search and a locally hosted language model.

The project demonstrates the integration of traditional software engineering with practical AI capabilities while maintaining data integrity, security, maintainability and resource-efficient execution.

### Engineering highlights

| Area | Implementation |
|---|---|
| Full-stack development | React frontend, Express REST API and MongoDB Atlas |
| Semantic search | MiniLM embeddings, cosine similarity and Qdrant vector retrieval |
| Local AI integration | Ollama with Qwen2.5 1.5B |
| Grounded inventory assistant | Deterministic inventory calculations and validated AI-selected recommendations |
| Incremental vector indexing | Product fingerprints, change detection and stale vector removal |
| Containerization | Docker Compose, multi-stage builds, persistent volumes and Nginx reverse proxy |
| Automated testing | Backend unit and integration tests, frontend component tests and AI reliability tests |
| Continuous integration | GitHub Actions quality gates and Docker build verification |
| Application security | JWT authentication, bcrypt password hashing and role-based access |
| Frontend optimization | Route-based lazy loading and dynamic imports |
| Cost-efficient AI | Local embedding generation and language model inference without paid AI APIs |

---

## Features

### Core inventory management

| Module | Capabilities |
|---|---|
| Dashboard | Inventory KPIs, business analytics, recent activity and stock alerts |
| Product management | Product creation, updating, deletion, SKU validation, search and filtering |
| Categories | Centralized product classification |
| Supplier management | Supplier records and supplier status management |
| Stock management | Stock In/Out transactions, movement history and automatic quantity updates |
| Order management | Multi-product purchase and sales orders, completion and cancellation |
| Reports and analytics | Inventory valuation, financial analytics, visual reports and CSV exports |
| Authentication | Administrator and staff roles, protected routes and password management |
| Responsive interface | Desktop and mobile-friendly application layout |

### AI-enhanced features

| Feature | Capabilities |
|---|---|
| Smart Product Search | Natural language product discovery using semantic embeddings |
| Search relevance | Ranked results based on vector similarity |
| Search transparency | Optional similarity scores and result rankings |
| Incremental indexing | Re-index changed products without regenerating unchanged embeddings |
| Inventory Assistant | Natural language access to supported inventory insights |
| Inventory analysis | Stock availability, inventory valuation and inventory summaries |
| Restocking support | Minimum-stock-based replenishment suggestions |
| AI recommendations | Validated recommendation selection using a local language model |
| Graceful degradation | Standard recommendations when the local language model is unavailable |

---

## AI Capabilities

### 1. Smart Product Search

Traditional keyword search depends heavily on exact product names and matching terms.

StockFlow includes semantic product search, allowing users to discover potentially relevant products using natural language descriptions.

Example queries:

- Laptop accessories
- Home office equipment
- Document storage
- Printing supplies
- Accessories for laptops

![Smart Product Search](screenshots/SmartProductSearch.png)

#### Semantic search pipeline

```mermaid
flowchart LR
    A[User search query] --> B[MiniLM embedding model]
    B --> C[384-dimensional query vector]
    C --> D[Qdrant vector search]
    D --> E[Ranked product identifiers]
    E --> F[MongoDB product retrieval]
    F --> G[Current inventory information]
    G --> H[Ranked search results]
```

The application uses the `onnx-community/all-MiniLM-L6-v2-ONNX` embedding model through Hugging Face Transformers.js.

Product information is converted into normalized 384-dimensional embeddings and stored in Qdrant.

Product embeddings include relevant descriptive fields such as:

- Product name
- SKU
- Category
- Description
- Supplier
- Unit

Qdrant retrieves candidate products using cosine similarity. Current product details, quantities and prices are then retrieved from MongoDB.

This keeps operational inventory information separate from vector-based product discovery.

#### Search relevance and transparency

Users can optionally enable Search details to inspect result rankings and similarity scores.

![Semantic search details](screenshots/SemanticSearchDetails.png)

Similarity scores represent semantic closeness rather than confidence percentages or guaranteed relevance.

The application initially displays a limited number of results, allowing users to expand the result list when necessary.

#### Incremental vector indexing

The indexing pipeline generates a fingerprint from product content and the embedding model identifier.

During synchronization, the application:

1. Identifies newly created products.
2. Detects changes to existing product information.
3. Generates embeddings only for new or changed records.
4. Preserves unchanged vectors.
5. Removes vectors belonging to deleted products.

This reduces unnecessary embedding generation and maintains consistency between MongoDB and Qdrant.

#### Local indexing benchmark

The following results were observed during development using a demonstration inventory containing 200 products.

| Operation | Products indexed | Unchanged | Duration |
|---|---:|---:|---:|
| Initial indexing | 200 | 0 | 24.468 seconds |
| Unchanged-data synchronization | 0 | 200 | 1.435 seconds |

The unchanged-data synchronization was approximately 17 times faster than the initial indexing operation, representing a reduction of approximately 94% in elapsed time for this specific local run.

These results are development measurements rather than production performance guarantees.

---

### 2. Inventory Assistant

The Inventory Assistant provides a conversational-style interface for retrieving supported inventory information and reviewing practical recommendations.

It combines deterministic inventory calculations, semantic product retrieval and local language model integration.

![Inventory Assistant welcome page](screenshots/InventoryAssistantWelcomePage.png)

#### Supported questions

| Example question | Capability |
|---|---|
| Give me an inventory summary | Inventory overview |
| What is the total inventory value? | Cost-based inventory valuation |
| Which products are low stock? | Low-stock identification |
| Which products are out of stock? | Stockout identification |
| Which products need restocking? | Replenishment priorities |
| What accessories do we have for laptops? | Semantic product discovery |

#### Inventory assistant architecture

```mermaid
flowchart TD
    U[User question] --> I[Intent detection]
    I --> M[Inventory analysis]
    I --> S[Semantic product discovery]

    M --> D[(MongoDB Atlas)]
    S --> E[MiniLM embeddings]
    E --> Q[(Qdrant)]
    Q --> D

    D --> F[Deterministic facts and product records]

    F --> R[Recommendation selection]
    R --> O[Ollama - Qwen2.5 1.5B]
    O --> V[Strict output validation]

    V --> A[Approved recommendation]
    V --> B[Standard fallback recommendation]

    F --> UI[Inventory Assistant response]
    A --> UI
    B --> UI
```

#### Database-grounded inventory intelligence

Inventory statistics are calculated directly from MongoDB records using deterministic application logic.

Supported calculations include:

- Total product records
- Total stock quantity
- Products above minimum stock levels
- Low-stock products
- Out-of-stock products
- Products requiring restocking attention
- Inventory valuation at cost

Inventory valuation is calculated as:

```text
Inventory value = Sum of product cost price × current quantity
```

All financial values are displayed in Sri Lankan rupees (LKR).

#### Intelligent restocking support

The assistant identifies unavailable products and products at or below their configured minimum stock levels.

![Inventory restocking analysis](screenshots/InventoryAssistantRestockingRecommendations1.png)

![Inventory restocking recommendations](screenshots/InventoryAssistantRestockingRecommendations2.png)

Suggested replenishment quantities are calculated using:

```text
Suggested refill = max(0, minimum stock + 1 - current stock)
```

These suggestions provide a minimum-based replenishment starting point. They are not demand forecasts or optimized purchase quantities.

Final purchasing decisions should consider supplier lead times, sales demand and outstanding purchase orders.

#### Inventory summaries

The assistant presents inventory statistics, product availability and valuation using structured visual components.

![Inventory Assistant summary](screenshots/InventoryAssistantInventorySummary1.png)

![Inventory Assistant summary continuation](screenshots/InventoryAssistantInventorySummary2.png)

#### Local language model integration

StockFlow uses Ollama with the Qwen2.5 1.5B language model.

| Configuration | Implementation |
|---|---|
| Model | Qwen2.5 1.5B |
| Inference runtime | Ollama |
| Model hosting | Local computer |
| Download size | Approximately 986 MB |
| Context window configured | 2,048 tokens |
| Generation limit | 16 tokens |
| Recommendation selection | Strictly validated option identifiers |
| Paid AI API dependency | None |

The lightweight model was selected to support development on consumer hardware with approximately 8 GB RAM.

The backend limits simultaneous model generation requests and requests model unloading after inference to reduce resource consumption.

#### Hallucination mitigation and AI reliability

Initial testing identified numerical inconsistencies in unrestricted language model responses, including incorrect stock quantities and currency conversions.

To address this limitation, StockFlow separates factual inventory information from language model recommendations.

| Responsibility | Authoritative source |
|---|---|
| Product names and descriptions | MongoDB |
| Stock quantities | MongoDB |
| Product prices | MongoDB |
| Inventory calculations | Deterministic JavaScript logic |
| Product discovery | MiniLM and Qdrant |
| Recommendation selection | Ollama |
| Recommendation validation | Backend application logic |

The local language model selects from predefined inventory recommendations rather than generating unrestricted numerical answers.

The backend accepts only valid recommendation identifiers and maps them to approved recommendation text.

Invalid, truncated or unavailable model responses trigger a standard fallback recommendation.

The frontend also suppresses unrestricted model-generated answers.

This architecture prevents unsupported numerical claims from the language model from being displayed through the implemented recommendation pathway.

#### Read-only assistant design

The Inventory Assistant does not:

- Create or delete products.
- Modify inventory quantities.
- Execute arbitrary database queries.
- Automatically place purchase orders.
- Make autonomous financial decisions.

Inventory recommendations require human review.

Each question is processed independently. Conversation messages are retained in the current frontend session, but contextual multi-turn reasoning is not implemented.

---

## Architecture

```mermaid
flowchart LR
    U[Web Browser] --> F

    subgraph Docker["Docker Compose Environment"]
        F[React + Nginx]
        B[Node.js + Express API]
        E[MiniLM Embedding Service]
        Q[(Qdrant Vector Database)]

        F -->|REST API| B
        B --> E
        E -->|384-dimensional vectors| Q
        B --> Q
    end

    B -->|TLS connection| M[(MongoDB Atlas)]
    B -->|Local REST API| O[Ollama]
    O --> L[Qwen2.5 1.5B]
```

### Application layers

| Layer | Responsibility |
|---|---|
| Presentation | React components, responsive pages and visual reporting |
| Routing | React Router, protected navigation and lazy-loaded pages |
| API | Express REST endpoints and authentication middleware |
| Business logic | Inventory validation, stock operations and calculations |
| Data persistence | MongoDB Atlas and Mongoose |
| Vector retrieval | Qdrant collection and similarity search |
| AI orchestration | Embedding generation, intent detection and recommendation validation |
| Local inference | Ollama language model execution |
| Infrastructure | Docker Compose, Nginx, volumes and health checks |

### Infrastructure architecture

The Docker Compose environment contains three services:

- Frontend
- Backend
- Qdrant

MongoDB Atlas provides externally hosted database storage.

Ollama runs separately on the host computer and is accessed by the Dockerized backend through the host networking interface.

The frontend is served through Nginx, which also proxies API requests to the backend.

Persistent Docker volumes retain Qdrant vectors and downloaded embedding model files across container restarts.

---

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Routing | React Router |
| API communication | Axios |
| Data visualization | Recharts |
| Icons | Lucide React |
| Backend | Node.js 24, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs |
| AI embeddings | Hugging Face Transformers.js |
| Embedding model | all-MiniLM-L6-v2 ONNX |
| Vector database | Qdrant |
| Similarity search | Cosine similarity |
| Local language model | Qwen2.5 1.5B |
| Inference runtime | Ollama |
| Containerization | Docker, Docker Compose |
| Reverse proxy | Nginx |
| Backend testing | Node.js Test Runner, Node Assert, Supertest, MongoDB Memory Server |
| Frontend testing | Vitest, React Testing Library, Jest DOM, User Event, jsdom |
| Continuous integration | GitHub Actions |
| Code quality | ESLint, npm Audit, backend coverage reporting |
| Version control | Git, GitHub |

---

## Project Structure

```text
StockFlow/
|-- .github/
|   `-- workflows/
|       `-- ci.yml
|
|-- client/
|   |-- public/
|   |-- src/
|   |   |-- components/
|   |   |   |-- AppSidebar.jsx
|   |   |   |-- ProtectedRoute.jsx
|   |   |   `-- SemanticSearch.jsx
|   |   |-- context/
|   |   |-- layouts/
|   |   |-- pages/
|   |   |   `-- InventoryAssistant.jsx
|   |   |-- services/
|   |   |   |-- api.js
|   |   |   |-- aiService.js
|   |   |   `-- assistantService.js
|   |   |-- tests/
|   |   |   |-- semanticSearch.test.jsx
|   |   |   `-- inventoryAssistant.test.jsx
|   |   |-- utils/
|   |   `-- App.jsx
|   |-- Dockerfile
|   |-- .dockerignore
|   |-- .env.example
|   |-- nginx.conf
|   |-- vite.config.js
|   `-- package.json
|
|-- server/
|   |-- config/
|   |-- controllers/
|   |   |-- aiController.js
|   |   `-- assistantController.js
|   |-- middleware/
|   |-- models/
|   |-- routes/
|   |   `-- aiRoutes.js
|   |-- scripts/
|   |   `-- indexProducts.js
|   |-- services/
|   |   |-- embeddingService.js
|   |   |-- vectorService.js
|   |   |-- semanticSearchService.js
|   |   |-- ollamaService.js
|   |   `-- inventoryAssistantService.js
|   |-- tests/
|   |   |-- api.test.js
|   |   |-- integration.test.js
|   |   `-- assistant.test.js
|   |-- app.js
|   |-- server.js
|   |-- Dockerfile
|   |-- .dockerignore
|   |-- .env.example
|   `-- package.json
|
|-- postman/
|-- specs/
|-- screenshots/
|-- compose.yaml
`-- README.md
```

The structure above highlights the main application directories and AI-related implementation files.

---

## Getting Started

### Prerequisites

- Git
- Node.js 24 and npm
- MongoDB Atlas cluster and database credentials
- Docker and Docker Compose
- Ollama for local language model recommendations
- Internet connectivity for initial dependency and model downloads and MongoDB Atlas access

### 1. Clone the repository

```bash
git clone https://github.com/IsmaHaseemdeen/StockFlow.git
cd StockFlow
```

### 2. Configure environment variables

Create `server/.env` using `server/.env.example` as a reference.

```env
PORT=5000
CLIENT_URL=http://localhost:5173

MONGO_URI=YOUR_MONGODB_ATLAS_CONNECTION_STRING

JWT_SECRET=YOUR_SECURE_RANDOM_SIGNING_SECRET
JWT_EXPIRES_IN=8h

ADMIN_EMAIL=YOUR_ADMIN_EMAIL
ADMIN_PASSWORD=YOUR_ADMIN_PASSWORD

AI_ENABLED=true
QDRANT_URL=http://127.0.0.1:6333

ASSISTANT_ENABLED=true
OLLAMA_URL=http://127.0.0.1:11434
OLLAMA_MODEL=qwen2.5:1.5b
```

| Variable | Purpose |
|---|---|
| PORT | Backend server port |
| CLIENT_URL | Allowed frontend origin |
| MONGO_URI | MongoDB Atlas connection string |
| JWT_SECRET | Secure JWT signing secret |
| JWT_EXPIRES_IN | Authentication token lifetime |
| ADMIN_EMAIL | Administrator seed account email |
| ADMIN_PASSWORD | Administrator seed account password |
| AI_ENABLED | Enables semantic product search |
| QDRANT_URL | Vector database endpoint |
| ASSISTANT_ENABLED | Enables Inventory Assistant |
| OLLAMA_URL | Local Ollama API endpoint |
| OLLAMA_MODEL | Language model identifier |

Generate a secure JWT secret:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Add your current public IP address to the MongoDB Atlas IP access list.

Never commit actual environment files, credentials or signing secrets.

### 3. Install Ollama

Download Ollama from:

https://ollama.com/download

After installation, download the configured model:

```bash
ollama pull qwen2.5:1.5b
```

Verify installation:

```bash
ollama --version
ollama list
```

Test local inference:

```bash
ollama run qwen2.5:1.5b "Explain inventory management briefly."
```

Keep the Ollama service running while using AI-selected recommendations.

---

### Option A — Docker Compose execution

Recommended for running the complete containerized application.

From the repository root:

```bash
docker volume create stockflow_qdrant_data
docker compose config --quiet
docker compose up --build -d
docker compose ps
```

The application is available at:

http://localhost:8080

#### Service endpoints

| Service | Endpoint |
|---|---|
| StockFlow frontend | http://localhost:8080 |
| Frontend health check | http://localhost:8080/health |
| Backend health check | http://localhost:8080/api/health |
| Qdrant REST API | http://localhost:6333 |
| Qdrant dashboard | http://localhost:6333/dashboard |
| Ollama host API | http://localhost:11434 |

The backend is accessed through Nginx rather than being publicly exposed as an independent host port.

Docker Compose overrides the relevant backend environment variables for containerized execution.

The Dockerized backend uses:

```env
QDRANT_URL=http://qdrant:6333
OLLAMA_URL=http://host.docker.internal:11434
HF_CACHE_DIR=/app/.cache/huggingface
```

The Ollama host address is intended for Docker Desktop environments. Other Docker configurations may require different host networking settings.

#### Initialize the product vector index

After configuring the database and creating demonstration products:

```bash
docker compose exec backend npm run ai:index
```

This creates or synchronizes the Qdrant product collection.

The first execution may download the embedding model.

#### Verify Ollama connectivity

```bash
docker compose exec backend node -e "fetch('http://host.docker.internal:11434/api/tags',{signal:AbortSignal.timeout(10000)}).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}).then(console.log).catch(e=>{console.error(e);process.exitCode=1})"
```

The response should include the installed Qwen2.5 model.

#### Stop the application

```bash
docker compose down
```

Do not delete the persistent volumes unless you intentionally want to remove stored vectors and cached models.

---

### Option B — Native development

Native development allows the frontend and backend to run directly on the host operating system.

Ensure Docker and Ollama are available for the AI features.

Start Qdrant from the repository root:

```bash
docker volume create stockflow_qdrant_data
docker compose up -d qdrant
```

Backend:

```bash
cd server
npm ci
npm run dev
```

The backend is available at:

http://localhost:5000

Open a separate terminal from the repository root.

Frontend:

```bash
cd client
npm ci
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The development application is available at:

http://localhost:5173

To synchronize product embeddings:

```bash
cd server
npm run ai:index
```

Run the indexing command from the repository root or navigate to the server directory first.

Do not run competing Qdrant containers on the same host port.

---

### Demonstration data

StockFlow includes seed scripts for synthetic inventory records.

The demonstration dataset includes:

| Record type | Dataset size |
|---|---:|
| Products | 200 |
| Categories | 8 |
| Suppliers | 20 |
| Historical stock transactions | 500 |
| Purchase and sales orders | 150 |

Review the seed scripts before execution.

Use only a dedicated, disposable demonstration database.

From the server directory:

```bash
npm ci

npm run seed
npm run seed:categories
npm run seed:suppliers
npm run seed:transactions
npm run seed:orders
npm run seed:admin
```

The configured backend database name is `stockflow`.

Never run destructive seed operations against a database containing important business records.

Sign in using the administrator credentials configured in the local environment.

### Troubleshooting

| Issue | Suggested action |
|---|---|
| Backend container is unhealthy | Inspect backend logs and MongoDB connectivity |
| MongoDB connection fails | Check cluster availability, credentials and the current IP access list |
| Frontend does not start | Confirm the backend health check succeeds |
| Semantic search fails | Confirm Qdrant is running and the embedding model is available |
| First search is slow | Allow initial model download and vector synchronization |
| Ollama is unavailable | Confirm Ollama is running and the configured model is installed |
| Docker cannot reach Ollama | Verify host networking, service binding and local firewall configuration |
| Standard recommendation is displayed | The assistant may be using its safe fallback instead of local model selection |

Useful diagnostic commands:

```bash
docker compose ps
docker compose logs --tail=100 backend
docker compose logs --tail=100 qdrant
docker compose logs --tail=100 frontend
ollama list
```

Avoid exposing MongoDB, Qdrant or Ollama to unrestricted public network access.

---

## Testing & Continuous Integration

### Automated testing

StockFlow includes backend unit tests, database integration tests, frontend component tests and AI-specific reliability tests.

| Test area | Test cases |
|---|---:|
| Backend API | 13 |
| Backend database integration | 25 |
| Inventory Assistant unit tests | 19 |
| Frontend smoke tests | 2 |
| Authentication context | 8 |
| Protected routes | 4 |
| Login component | 8 |
| Smart Product Search | 12 |
| Inventory Assistant frontend | 11 |
| **Total** | **102** |

The frontend suite contains 45 tests, verified successfully during development.

The backend suite contains 57 planned or implemented test cases, including the final Inventory Assistant reliability tests.

Consult the latest GitHub Actions workflow for current passing results.

### Backend test coverage areas

- API health and availability
- Authentication and authorization
- Role-based permissions
- Database persistence
- Duplicate SKU validation
- Inventory quantity validation
- AI endpoint authentication
- Semantic search input validation
- Assistant input validation
- Inventory calculations
- Recommendation output validation
- Currency preservation
- Stock status accuracy

Backend database integration tests use an isolated temporary MongoDB instance rather than the production Atlas database.

### Frontend test coverage areas

- Component rendering
- Authentication state management
- Protected routes
- Login interactions
- Semantic search interactions
- Search result ranking visibility
- Search result expansion
- Assistant question submission
- Inventory result rendering
- Recommendation fallback behaviour
- Unvalidated answer suppression
- Error handling
- Conversation reset
- Currency formatting

AI-related frontend tests use mocked API responses, so they do not require a running language model or vector database.

### Run backend tests

```bash
cd server
npm ci

npm test
npm run test:coverage
npm audit
npm audit --omit=dev
```

### Run frontend tests

```bash
cd client
npm ci

npm test
npm run lint
npm run build
npm audit
npm audit --omit=dev
```

### Continuous integration pipeline

StockFlow uses GitHub Actions to automate application quality checks.

```mermaid
flowchart LR
    P[Push or Pull Request] --> B[Backend tests and audits]
    P --> F[Frontend tests lint and build]
    B --> D[Docker build verification]
    F --> D
    D --> R[CI result]
```

The workflow includes three main jobs:

| Job | Responsibilities |
|---|---|
| Backend Tests and Security | Syntax checks, automated tests, coverage and dependency audits |
| Frontend Tests and Build | Automated tests, ESLint, production build and dependency audits |
| Docker Build Verification | Compose validation and frontend/backend image builds |

The backend and frontend jobs run in parallel.

Docker verification executes after both application quality jobs succeed.

The CI environment uses:

- Node.js 24
- Ubuntu runners
- Lockfile-based dependency installation
- Dependency caching
- Read-only repository permissions
- Job timeouts
- Automated dependency security checks

Production MongoDB credentials are not required for automated tests.

The pipeline verifies Docker image builds but does not automatically publish images or deploy containers to a public hosting provider.

Workflow configuration:

[.github/workflows/ci.yml](.github/workflows/ci.yml)

Workflow history:

[GitHub Actions](https://github.com/IsmaHaseemdeen/StockFlow/actions)

---

## API Reference

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/login | Authenticate a user |
| GET | /api/auth/me | Retrieve authenticated user |
| PATCH | /api/auth/password | Update user password |

### Inventory management

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | API and database health |
| GET | /api/dashboard | Dashboard statistics |
| GET | /api/products | List products |
| GET | /api/products/:id | Retrieve product |
| POST | /api/products | Create product |
| PUT | /api/products/:id | Update product |
| DELETE | /api/products/:id | Delete zero-stock product as administrator |
| GET | /api/categories | List categories |
| GET | /api/suppliers | List suppliers |
| GET | /api/stock/transactions | Retrieve stock movements |
| POST | /api/stock/transactions | Record stock movement |
| GET | /api/orders | List orders |
| POST | /api/orders | Create order |
| PATCH | /api/orders/:id/complete | Complete order |
| PATCH | /api/orders/:id/cancel | Cancel order |

### AI endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | /api/ai/search | Semantic product discovery | Authenticated |
| POST | /api/ai/reindex | Synchronize product vector index | Administrator |
| POST | /api/ai/assistant | Retrieve inventory insights | Authenticated |

Protected API endpoints require:

```http
Authorization: Bearer <token>
```

#### Example semantic search request

```json
{
  "query": "Accessories for laptops",
  "limit": 20
}
```

The response contains ranked product records and similarity scores.

#### Example assistant request

```json
{
  "question": "Which products need restocking?"
}
```

The assistant response includes:

- Detected question intent
- Database-derived inventory summary
- Inventory metrics
- Relevant product records
- Validated recommendation
- Recommendation generation status
- Data source
- Currency
- Retrieval timestamp

Recommendation generation statuses include:

| Status | Meaning |
|---|---|
| ai_selected | Local model selected a valid approved recommendation |
| fallback | Standard recommendation used |
| data_only | Inventory information returned without a recommendation |

---

## Security & Engineering Decisions

### Authentication and authorization

- JWT-based authentication with expiring tokens.
- bcrypt password hashing.
- Administrator and staff roles.
- Protected frontend routes.
- Server-side authorization for restricted operations.
- Inactive account restrictions.
- Password hashes excluded from standard user queries.

### Data integrity

- Unique product SKU and user email constraints.
- Product category and supplier validation.
- Non-negative integer stock quantities.
- Controlled stock updates.
- Restrictions on deleting stocked products.
- Deterministic inventory calculations.

### AI reliability

- Read-only assistant API.
- Restricted question lengths and search result limits.
- Structured intent detection.
- Separation of factual data and model recommendations.
- Strict language model output validation.
- Standard fallback recommendations.
- Model generation concurrency control.
- Configured request timeouts.
- Limited recommendation generation length.

### Infrastructure security

- Non-root backend container.
- Production-only backend dependencies.
- Runtime environment configuration.
- Private Docker bridge network.
- Localhost-bound frontend and Qdrant ports.
- Exclusion of credentials and model caches from Git.
- Restricted MongoDB Atlas network access.

### Performance optimization

- Route-based React lazy loading.
- Multi-stage Docker builds.
- Persistent embedding model cache.
- Incremental vector indexing.
- Limited initial search result rendering.
- Lightweight local language model.
- Model unloading after generation.

These measures improve application maintainability and resource efficiency but do not represent a comprehensive production security certification.

---

## Screenshots

The following screenshots demonstrate StockFlow using simulated inventory records.

### Dashboard and analytics

![Dashboard analytics](screenshots/Dashboard2.png)

### Smart Product Search

![Semantic product discovery](screenshots/SmartProductSearch.png)

### Semantic relevance details

![Search relevance ranking](screenshots/SemanticSearchDetails.png)

### Inventory Assistant

![Assistant welcome interface](screenshots/InventoryAssistantWelcomePage.png)

### Intelligent restocking support

![Restocking analysis](screenshots/InventoryAssistantRestockingRecommendations1.png)

![Restocking recommendations](screenshots/InventoryAssistantRestockingRecommendations2.png)

### Inventory summaries

![Inventory summary](screenshots/InventoryAssistantInventorySummary1.png)

![Inventory summary continuation](screenshots/InventoryAssistantInventorySummary2.png)

### Product management

![Products page](screenshots/ProductsPage.png)

### Stock management and orders

![Stock management](screenshots/StockManagementPage.png)

![Purchase and sales orders](screenshots/OrdersPage.png)

### Reports and analytics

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

### Inventory reports

![Inventory reports](screenshots/Reports%26AnalyticsPage2.png)

### Account settings

![Settings](screenshots/SettingsPage.png)

</details>

---

## Engineering Challenges & Solutions

| Challenge | Solution |
|---|---|
| Exact keyword search limitations | Vector-based semantic product discovery |
| Repeated embedding generation | Fingerprint-based incremental indexing |
| Stale product vectors | Synchronization and deleted-vector removal |
| Language model hallucinations | Deterministic facts and controlled recommendation selection |
| Limited development hardware | Lightweight embeddings and local Qwen2.5 1.5B inference |
| Model availability failures | Standard recommendation fallback |
| Environment inconsistency | Docker Compose and reproducible builds |
| Database access restrictions | Controlled MongoDB Atlas IP access |
| Increasing frontend bundle size | Route-based lazy loading |
| Software regression risks | Automated testing and GitHub Actions quality gates |

---

## Development Roadmap

| Phase | Status |
|---|---|
| Application audit and stabilization | Implemented |
| Docker containerization | Implemented |
| Automated backend and frontend testing | Implemented |
| GitHub Actions continuous integration | Implemented |
| Semantic search and vector database integration | Implemented |
| Incremental vector indexing | Implemented |
| Local language model integration | Implemented |
| Grounded Inventory Assistant | Implemented |
| AI hallucination mitigation | Implemented |
| Frontend route-based optimization | Implemented |
| Portfolio documentation | Implemented |
| Public cloud deployment | Deferred |
| Continuous deployment | Future enhancement |

### Future enhancements

- Public cloud application hosting.
- Automated continuous deployment.
- Semantic retrieval quality benchmarks.
- Hybrid keyword and vector search.
- More flexible inventory question classification.
- Context-aware multi-turn assistant conversations.
- Demand forecasting and optimized replenishment.
- Full end-to-end browser automation.
- Expanded integration test coverage.
- Production monitoring and observability.
- Further security and performance hardening.

### Current limitations

The application is designed as a locally runnable portfolio project with an externally hosted MongoDB Atlas database.

Public application hosting and continuous deployment are not implemented.

Semantic search returns candidate products ranked by similarity and does not guarantee that every retrieved product is relevant.

The Inventory Assistant supports predefined inventory intents rather than unrestricted business questions.

The language model selects approved recommendations instead of generating unrestricted factual answers.

Restocking suggestions are based on minimum stock thresholds, not predictive demand forecasting.

The application requires appropriate database connectivity and sufficient local resources for embedding generation and language model inference.

---

## Author

**Isma Haseemdeen**

Computing graduate specializing in Software Engineering and currently pursuing a BSc (Hons) in Data Science.

Interests include:

- Full-stack software engineering
- Artificial intelligence
- Data science
- Machine learning
- Retrieval-augmented systems
- Cloud computing and DevOps
- Data-driven business applications

[GitHub Profile](https://github.com/IsmaHaseemdeen) ·
[StockFlow Repository](https://github.com/IsmaHaseemdeen/StockFlow)

---

**StockFlow - Combining practical software engineering with intelligent, data-driven inventory management.**
