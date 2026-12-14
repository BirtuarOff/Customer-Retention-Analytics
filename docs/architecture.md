\# System Architecture — Customer Retention Analytics



\## 1. Architecture Overview



Customer Retention Analytics is a web-based application designed to manage customer records and analyze customer retention and churn indicators.



The application follows a three-tier architecture consisting of:



1\. \*\*Presentation layer\*\* — React and TypeScript frontend.

2\. \*\*Application layer\*\* — FastAPI backend providing REST API endpoints and business logic.

3\. \*\*Data layer\*\* — PostgreSQL relational database for persistent storage.



The services are deployed locally using Docker Compose.



\## 2. Technology Stack



| Layer | Technology | Responsibility |

|---|---|---|

| Frontend | React 18, TypeScript | User interface and interaction |

| Build tool | Vite | Frontend development and build |

| Backend | Python, FastAPI | REST API and application logic |

| ORM | SQLAlchemy | Database operations |

| Validation | Pydantic | Request data validation |

| Authentication | JWT, Passlib, bcrypt | Authentication and password hashing |

| Data processing | Pandas | CSV import and processing |

| Database | PostgreSQL 16 | Persistent data storage |

| Containers | Docker, Docker Compose | Application deployment |



\## 3. Component Architecture



The frontend communicates with the backend through HTTP requests. The backend validates requests, checks authentication and authorization, processes business logic, and accesses PostgreSQL through SQLAlchemy.



```mermaid

flowchart TB

&#x20;   U\[User]

&#x20;   subgraph Frontend\["Presentation Layer"]

&#x20;       UI\[React User Interface]

&#x20;       AUTH\[Authentication Interface]

&#x20;       DASH\[Dashboard and Analytics]

&#x20;       CUST\[Customer Management]

&#x20;       REP\[Reports Interface]

&#x20;   end



&#x20;   subgraph Backend\["Application Layer — FastAPI"]

&#x20;       API\[REST API]

&#x20;       JWT\[JWT Authentication]

&#x20;       RBAC\[Role-Based Access Control]

&#x20;       LOGIC\[Business Logic]

&#x20;       CSV\[CSV Import Service]

&#x20;       ANALYTICS\[Analytics Calculations]

&#x20;   end



&#x20;   subgraph Database\["Data Layer"]

&#x20;       ORM\[SQLAlchemy ORM]

&#x20;       DB\[(PostgreSQL 16)]

&#x20;   end



&#x20;   U --> UI

&#x20;   UI --> AUTH

&#x20;   UI --> DASH

&#x20;   UI --> CUST

&#x20;   UI --> REP

&#x20;   AUTH --> API

&#x20;   DASH --> API

&#x20;   CUST --> API

&#x20;   REP --> API

&#x20;   API --> JWT

&#x20;   API --> RBAC

&#x20;   API --> LOGIC

&#x20;   LOGIC --> CSV

&#x20;   LOGIC --> ANALYTICS

&#x20;   LOGIC --> ORM

&#x20;   ORM --> DB

```



\## 4. Main Application Components



\### 4.1 Frontend



The frontend is implemented using React and TypeScript. It provides the user interface for authentication, customer management, analytics, CSV upload, and report management.



Vite is used as the frontend development and build tool.



\### 4.2 Backend API



The backend is implemented using FastAPI. It exposes REST endpoints for:



\- User registration and login.

\- Current user information.

\- Customer record management.

\- Customer retention and churn analytics.

\- CSV dataset import.

\- Report creation and retrieval.

\- Administrator user management.

\- Application health checking.



\### 4.3 Authentication and Authorization



The application uses JSON Web Tokens (JWT) for authentication.



After successful login, the backend issues a token with a 12-hour expiration period. Protected endpoints require a valid Bearer token.



Two roles are implemented:



\- \*\*Administrator (`admin`)\*\* — can import CSV data, delete customer records, and view registered users.

\- \*\*Analyst (`analyst`)\*\* — can access customer information, analytics, and reports.



Passwords are hashed using bcrypt through Passlib.



\### 4.4 Analytics Module



The analytics module calculates descriptive indicators from customer records stored in the database.



The main indicators include:



\- Total number of customers.

\- Number of customers who churned.

\- Retention rate.

\- Churn rate.

\- Total monthly charges.

\- Average customer tenure.

\- Churn breakdown by contract type.



The application provides descriptive analytics. It does not currently implement a trained machine-learning model for individual churn prediction.



\### 4.5 CSV Import Module



The CSV import module uses Pandas to read customer datasets.



The backend checks the file extension and verifies the presence of required columns:



\- `customerID`

\- `tenure`

\- `Contract`

\- `MonthlyCharges`

\- `TotalCharges`

\- `Churn`



Existing customer records are updated by customer ID, while new records are inserted into the database.



CSV upload is restricted to administrator users.



\## 5. Database Architecture



PostgreSQL is used as the primary relational database.



SQLAlchemy provides the ORM layer between the FastAPI application and the database.



The application defines three main tables:



\- `users` — stores user accounts and roles.

\- `customers` — stores customer information and churn status.

\- `reports` — stores reports and their owner identifiers.



The `reports.owner\_id` field references `users.id` through a foreign key.



\## 6. Deployment Architecture



Docker Compose manages three application services:



1\. \*\*db\*\* — PostgreSQL 16 database.

2\. \*\*backend\*\* — FastAPI application.

3\. \*\*frontend\*\* — React frontend served from its container.



The database uses a Docker named volume called `postgres\_data` to persist its data.



The backend waits for the database health check before starting.



The application exposes the following local ports:



| Service | Local address |

|---|---|

| Frontend | `http://localhost:5173` |

| Backend API | `http://localhost:8000` |

| API documentation | `http://localhost:8000/docs` |

| PostgreSQL | `localhost:5432` |



\### Deployment Diagram



```mermaid

flowchart TB

&#x20;   USER\[User Browser]



&#x20;   subgraph HOST\["Local Host — Docker Compose"]

&#x20;       subgraph FRONT\["Frontend Container"]

&#x20;           REACT\[React Application]

&#x20;       end



&#x20;       subgraph API\["Backend Container"]

&#x20;           FASTAPI\[FastAPI REST API]

&#x20;           ORM\[SQLAlchemy]

&#x20;       end



&#x20;       subgraph DATABASE\["Database Container"]

&#x20;           POSTGRES\[(PostgreSQL 16)]

&#x20;           VOLUME\[(postgres\_data volume)]

&#x20;       end

&#x20;   end



&#x20;   USER -->|HTTP :5173| REACT

&#x20;   REACT -->|HTTP API :8000| FASTAPI

&#x20;   FASTAPI --> ORM

&#x20;   ORM -->|SQL connection :5432| POSTGRES

&#x20;   POSTGRES --> VOLUME

```



\## 7. Architecture Decisions and Trade-offs



\### Three-tier architecture



The frontend, backend, and database are separated into independent components. This improves maintainability and makes it easier to update individual parts of the application.



\### REST API



REST endpoints provide a clear interface between the frontend and backend. FastAPI also generates interactive API documentation through Swagger UI.



\### PostgreSQL



A relational database is suitable for structured customer, user, and report records. It supports persistent storage and SQL queries for analytics.



\### Docker Compose



Docker Compose simplifies local deployment by starting the frontend, backend, and database together.



\### Descriptive analytics



The current implementation focuses on calculating churn and retention indicators from stored records. Machine-learning prediction is outside the implemented project scope.



\## 8. Current Limitations



The current application is designed as a local demonstration and academic project.



The following improvements would be needed before production deployment:



\- Use secure environment-specific secrets.

\- Enable HTTPS.

\- Add database migration management.

\- Introduce API rate limiting.

\- Add audit logging.

\- Configure automated database backups.

\- Apply file-size limits and additional CSV validation.

\- Conduct formal performance and load testing.



\## 9. Conclusion



Customer Retention Analytics uses a three-tier architecture with React, FastAPI, and PostgreSQL. Docker Compose provides a reproducible local deployment environment. The architecture supports authentication, customer record management, CSV import, descriptive churn analytics, and report management.

