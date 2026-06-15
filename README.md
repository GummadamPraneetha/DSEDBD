#  Modular Component Showcase Application

A full-stack system that showcases reusable UI components and allows users to explore, test, and interact with them.

## 🏗️ Architecture

```
Frontend (React + Vite :5173)
    ↓
API Gateway (FastAPI :8000)
    ↓
Backend (Spring Boot :8080)
    ↓
PostgreSQL (:5432)  +  MongoDB (:27017)
```

## 🚀 Quick Start

### Prerequisites
- **Java 17+** (for Spring Boot backend)
- **Python 3.10+** (for FastAPI gateway)
- **Node.js 18+** (for React frontend)
- **PostgreSQL 16** (relational data)
- **MongoDB 7** (documents + search)
- Or **Docker + Docker Compose** (recommended)

### Option 1: Docker Compose (Recommended)

```bash
docker-compose up -d
```

Services will be available at:
- Frontend: http://localhost:5173
- API Gateway: http://localhost:8000 (Swagger: http://localhost:8000/docs)
- Backend: http://localhost:8080
- PostgreSQL: localhost:5432
- MongoDB: localhost:27017

### Option 2: Manual Setup

#### 1. Databases
```bash
# Start PostgreSQL and run schema
psql -U postgres -f database/postgres/init.sql

# Start MongoDB and run init
mongosh < database/mongodb/init.js
```

#### 2. Backend (Spring Boot)
```bash
cd backend
./mvnw spring-boot:run
```

#### 3. Gateway (FastAPI)
```bash
cd gateway
pip install -r requirements.txt
python main.py
```

#### 4. Frontend (React)
```bash
cd frontend
npm install
npm run dev
```

## 📁 Project Structure

```
ResuableComponents/
├── frontend/              # React 18 + Vite
│   └── src/
│       ├── components/    # Reusable UI components
│       ├── pages/         # Route pages
│       ├── context/       # Auth context
│       └── api/           # API client (Axios)
│
├── gateway/               # FastAPI API Gateway
│   ├── routers/           # Route handlers (proxy)
│   ├── services/          # Search + proxy logic
│   ├── middleware/         # CORS, logging, rate limit
│   └── main.py            # Entry point
│
├── backend/               # Spring Boot 3
│   └── src/main/java/com/showcase/
│       ├── controller/    # REST controllers
│       ├── service/       # Business logic
│       ├── repository/    # JPA + Mongo repos
│       ├── model/         # Entities + documents
│       ├── security/      # JWT + RBAC
│       └── config/        # Security, CORS
│
├── database/
│   ├── postgres/init.sql  # SQL schema + seed
│   └── mongodb/init.js    # Collections + seed
│
└── docker-compose.yml     # Full stack orchestration
```

## 🔐 Authentication & Authorization

| Role         | Permissions                              |
|-------------|------------------------------------------|
| **VIEWER**  | Browse, search, rate components          |
| **CONTRIBUTOR** | + Create/edit own components         |
| **ADMIN**   | + Delete any component, manage users     |

### Default Credentials

| User | Password | Role |
|------|----------|------|
| `admin` | `admin123` | ADMIN |
| `contributor1` | `admin123` | CONTRIBUTOR |
| `viewer1` | `admin123` | VIEWER |

## 🔗 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/register` | Register |
| POST | `/api/auth/refresh` | Refresh token |

### Components
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/components` | — | List (paginated) |
| GET | `/api/components/featured` | — | Top 10 |
| GET | `/api/components/{id}` | — | Detail |
| POST | `/api/components` | CONTRIBUTOR+ | Create |
| PUT | `/api/components/{id}` | CONTRIBUTOR+ | Update |
| DELETE | `/api/components/{id}` | ADMIN | Delete |

### Search
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/search` | Text/keyword search |

### Categories & Users
Full CRUD available — see Swagger docs at `/docs`.

## 🗄️ Database Schema

### PostgreSQL
- `users` — username, email, password_hash, role
- `categories` — name, slug, icon, display_order
- `components` — name, code_snippet, preview_html, props_schema, tags
- `component_ratings` — rating (1-5), review

### MongoDB
- `component_descriptions` — rich docs, usage guides, API reference, examples
- `component_embeddings` — vector embeddings for semantic search
- `usage_logs` — analytics (views, copies, searches)
