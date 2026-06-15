# ⚡ ComponentHub Architecture & Documentation

Welcome to the internal documentation for **ComponentHub**. This document provides a comprehensive overview of the system's architecture, folder structures, database diagrams, and the AI-powered Semantic Search engine.

---

## 🏗️ 1. System Architecture (High Level)

ComponentHub is a modern microservices-style application consisting of three primary services orchestrated via Docker Compose:

1. **Frontend (Vite + React)**: The user-facing application built with React, featuring a sleek, dark-mode glassmorphism UI.
2. **API Gateway (FastAPI + Python)**: The entry point for all API traffic. It handles Machine Learning tasks (like AI semantic search) natively in Python, and acts as a transparent reverse proxy forwarding all standard CRUD/Auth requests to the Java backend.
3. **Backend (Spring Boot + Java)**: The core business logic server. It handles authentication, user management, and transactional component metadata.

### System Flow
```mermaid
graph TD
    Client[Browser / React Frontend] -->|HTTP /api/*| Gateway[FastAPI API Gateway]
    
    Gateway -->|/api/search| ML[Sentence-Transformers ML]
    ML -->|Vector Math| MongoDB[(MongoDB<br>NoSQL Text & Vectors)]
    
    Gateway -.->|Proxy /api/auth & /api/components| Backend[Spring Boot Backend]
    
    Backend -->|JPA / Hibernate| Postgres[(PostgreSQL<br>Relational Data)]
    Backend -->|Metadata/Docs| MongoDB
```

---

## 📂 2. Folder Structure Explained

### `/frontend`
The presentation layer built with **React 19** and **Vite**.
- `src/api/`: Axios client wrappers configured to talk to the Gateway on port 8000.
- `src/components/`: Reusable UI elements (Buttons, Navbar, Footer, ComponentCards).
- `src/context/`: React Context providers (like `AuthContext` for managing JWT tokens and roles).
- `src/pages/`: Full-screen views (Dashboard, Explore, Component Detail).
- *Styling*: Uses pure Vanilla CSS featuring modern variables, glassmorphism (`backdrop-filter`), and CSS animations.

### `/gateway`
The API Gateway and AI Engine built with **FastAPI** (Python).
- `main.py`: The entry point. It intercepts `/api/search` for semantic processing and uses `proxy_service.py` to transparently forward all other `/api/*` traffic to the Java backend.
- `services/search_service.py`: Contains the `all-MiniLM-L6-v2` AI model loading and Cosine Similarity math for semantic search.
- `index_existing.py`: A utility script to loop through existing components, generate their AI embeddings, and save them to MongoDB.

### `/backend`
The core business logic built with **Spring Boot 3** (Java 17).
- `controller/`: REST API endpoints for Auth and Components.
- `service/`: Business logic (JWT generation, password hashing via BCrypt).
- `model/`: JPA Entities mapping to PostgreSQL tables.
- `security/`: Spring Security configurations ensuring only authorized roles (ADMIN, CONTRIBUTOR) can perform specific actions.

### `/database`
Contains initialization scripts for Docker.
- `postgres/init.sql`: Sets up the schema and seeds the default users (`admin`, `contributor1`, `viewer1`) with bcrypt-hashed passwords.
- `mongodb/init.js`: Sets up collections for storing unstructured data (large markdown files) and AI vectors.

---

## 🗄️ 3. Entity Relationship (ER) Diagrams

ComponentHub uses a **Polyglot Persistence** architecture, utilizing PostgreSQL for strict, transactional relationships, and MongoDB for flexible, unstructured data and high-dimensional AI vectors.

### PostgreSQL (Relational)
Stores users, roles, and strict component metadata (author relationships, status).

```mermaid
erDiagram
    USERS {
        bigserial id PK
        varchar username
        varchar email
        varchar password_hash
        varchar role "ADMIN, CONTRIBUTOR, VIEWER"
    }
    
    COMPONENTS {
        bigserial id PK
        varchar name
        varchar framework
        varchar status "DRAFT, PUBLISHED"
        bigint author_id FK
    }

    RATINGS {
        bigserial id PK
        int score
        bigint user_id FK
        bigint component_id FK
    }

    USERS ||--o{ COMPONENTS : "creates"
    USERS ||--o{ RATINGS : "gives"
    COMPONENTS ||--o{ RATINGS : "receives"
```

### MongoDB (NoSQL & Vectors)
Stores heavy documentation and mathematical vectors.

```mermaid
erDiagram
    component_descriptions {
        ObjectId _id
        int component_id "Maps to Postgres Component ID"
        string code_snippet
        string preview_html
        string usage_guide "Markdown"
        string api_reference "Markdown"
        array keywords
    }
    
    component_embeddings {
        ObjectId _id
        int component_id "Maps to Postgres Component ID"
        string text_content "Combined string used for AI context"
        array embedding "384-dimensional float array"
    }
    
    component_descriptions ||--|| component_embeddings : "1:1 AI Vectorization"
```

---

## 🧠 4. AI Embeddings & Semantic Search

The search engine does not rely on simple keyword matching. It actually "understands" the meaning of what the user types.

### How it Works:
1. **The Model**: The Gateway loads the `sentence-transformers/all-MiniLM-L6-v2` model. This is a lightweight, highly efficient NLP (Natural Language Processing) model.
2. **Vectorization**: When a component is created, its title, description, and tags are combined into a single string. The model converts this string into an **Embedding** (a mathematical array containing exactly 384 floating-point numbers). This vector represents the "conceptual meaning" of the component.
3. **The Search**: 
   - When a user searches for *"gaming"*, the Gateway converts the word *"gaming"* into a 384-dimensional vector.
   - It retrieves all component vectors from MongoDB.
   - It performs a mathematical **Cosine Similarity** calculation between the search vector and all component vectors.
   - Vectors that point in the same direction in 384-dimensional space are conceptually similar.
4. **Result**: Even if the word "gaming" isn't in the title of the "Cyberpunk Glitch Button", the AI knows the concepts are mathematically related and returns it as a match!

---

## 🔐 5. Authentication Flow

1. **Login**: User submits credentials to the Frontend.
2. **Proxy**: Frontend sends `POST /api/auth/login` to the Gateway (Port 8000).
3. **Forward**: Gateway transparently forwards the request to the Backend (Port 8080).
4. **Validation**: Backend checks PostgreSQL, compares the Bcrypt password hash, and generates a **JWT (JSON Web Token)**.
5. **Return**: The JWT is passed back through the Gateway to the Frontend, where it is stored in `localStorage` and attached to the `Authorization: Bearer <token>` header of all future requests.
