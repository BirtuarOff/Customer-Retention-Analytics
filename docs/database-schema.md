\# Database Schema — Customer Retention Analytics



\## 1. Database Overview



Customer Retention Analytics uses PostgreSQL 16 as its relational database management system.



The database stores user accounts, customer information, and generated reports.



SQLAlchemy ORM is used by the FastAPI backend to interact with the database.



The database schema consists of three main tables:



1\. `users`

2\. `customers`

3\. `reports`



\## 2. Database Tables



\### 2.1 Users Table



The `users` table stores application user accounts.



| Column | Data Type | Constraints | Description |

|---|---|---|---|

| id | Integer | Primary Key | Unique user identifier |

| email | String(255) | Unique, Indexed | User email address |

| name | String(120) | Not Null | User's display name |

| password | String(255) | Not Null | Hashed user password |

| role | String(20) | Default: analyst | User access role |



Supported roles:



\- `admin` — administrator.

\- `analyst` — standard analyst.



Passwords are stored as bcrypt hashes rather than plain text.



\### 2.2 Customers Table



The `customers` table stores customer records used by the analytics module.



| Column | Data Type | Constraints | Description |

|---|---|---|---|

| id | Integer | Primary Key | Internal customer identifier |

| external\_id | String(80) | Unique, Indexed | External customer identifier |

| gender | String(30) | Default: Unknown | Customer gender value from dataset |

| tenure | Integer | Default: 0 | Customer subscription duration in months |

| contract | String(80) | Default: Unknown | Customer contract type |

| monthly\_charges | Float | Default: 0 | Monthly customer charges |

| total\_charges | Float | Default: 0 | Total customer charges |

| churn | Boolean | Default: False | Indicates whether the customer left |



The `external\_id` field is used to identify customers during CSV imports and prevent duplicate customer records.



The `churn` field stores the customer retention outcome as a Boolean value.



\### 2.3 Reports Table



The `reports` table stores reports created by application users.



| Column | Data Type | Constraints | Description |

|---|---|---|---|

| id | Integer | Primary Key | Unique report identifier |

| title | String(180) | Not Null | Report title |

| description | Text | Default: empty string | Report description |

| owner\_id | Integer | Foreign Key | Identifier of the report owner |



The `owner\_id` column references `users.id`.



This foreign key associates a report with the user who created it.



\## 3. Entity Relationship Diagram



The following diagram represents the database structure and the foreign key relationship implemented in SQLAlchemy.



```mermaid

erDiagram

&#x20;   USERS ||--o{ REPORTS : owns



&#x20;   USERS {

&#x20;       int id PK

&#x20;       string email UK

&#x20;       string name

&#x20;       string password

&#x20;       string role

&#x20;   }



&#x20;   CUSTOMERS {

&#x20;       int id PK

&#x20;       string external\_id UK

&#x20;       string gender

&#x20;       int tenure

&#x20;       string contract

&#x20;       float monthly\_charges

&#x20;       float total\_charges

&#x20;       boolean churn

&#x20;   }



&#x20;   REPORTS {

&#x20;       int id PK

&#x20;       string title

&#x20;       text description

&#x20;       int owner\_id FK

&#x20;   }

```



The `CUSTOMERS` table is independent of the `USERS` and `REPORTS` tables in the current database schema.



\## 4. Relationships and Constraints



\### Primary Keys



Each table has an integer primary key named `id`.



\### Unique Constraints



The following fields must contain unique values:



\- `users.email`

\- `customers.external\_id`



\### Foreign Key



The `reports.owner\_id` field references `users.id`.



This establishes the relationship between report records and their owners.



\### Default Values



The database model defines default values for several fields:



\- User role: `analyst`.

\- Customer gender: `Unknown`.

\- Customer tenure: `0`.

\- Customer contract: `Unknown`.

\- Customer monthly charges: `0`.

\- Customer total charges: `0`.

\- Customer churn: `False`.

\- Report description: empty string.



\## 5. Database Operations



The backend performs the following database operations:



| Operation | Description |

|---|---|

| User registration | Creates a new analyst account |

| User authentication | Retrieves user account and verifies password |

| Customer creation | Inserts a customer record |

| Customer retrieval | Reads and filters customer records |

| Customer deletion | Deletes a customer record |

| CSV import | Inserts new customers or updates existing records |

| Analytics queries | Calculates churn, retention, revenue, and tenure indicators |

| Report creation | Saves a report with its owner identifier |

| Report retrieval | Retrieves stored reports |

| User administration | Retrieves registered user information |



\## 6. Data Import and Persistence



Customer records can be imported from CSV files.



The backend validates the required CSV column names before processing the file.



The import process uses `customerID` as the external customer identifier.



If a customer with the same external identifier already exists, the existing record is updated. Otherwise, a new record is inserted.



PostgreSQL persistence is configured through Docker Compose.



The named Docker volume `postgres\_data` stores database files outside the database container's writable layer, allowing data to persist when the container is recreated.



\## 7. Data Integrity and Security



The database schema uses primary keys, unique constraints, and a foreign key to maintain data integrity.



User passwords are hashed before storage.



Access to customer and report data is controlled through backend authentication and authorization.



Database credentials should be configured through environment variables and replaced with secure values before production deployment.



\## 8. Current Database Limitations



The current implementation has the following limitations:



\- No dedicated database migration framework is configured.

\- No audit history is stored for customer record changes.

\- No explicit ORM relationship property is defined between users and reports.

\- No database-level indexes are explicitly configured beyond the unique indexed fields.

\- Automated backup and recovery procedures are not included.



\## 9. Conclusion



The database consists of three tables designed to support user authentication, customer information management, and report storage.



PostgreSQL provides persistent relational storage, while SQLAlchemy simplifies database operations in the FastAPI backend.

