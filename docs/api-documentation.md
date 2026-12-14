\# API Documentation — Customer Retention Analytics



\## 1. Overview



Customer Retention Analytics provides a REST API implemented using FastAPI.



The API supports user authentication, customer management, CSV data import, descriptive analytics, report management, and administrator operations.



\*\*Base URL:\*\* `http://localhost:8000`



\*\*Interactive API documentation:\*\* `http://localhost:8000/docs`



\*\*API version:\*\* 1.0.0



\*\*Data format:\*\* JSON, except CSV file uploads.



\## 2. Authentication



The application uses JSON Web Tokens (JWT) with the Bearer authentication scheme.



To access protected endpoints:



1\. Send a login request to `/api/auth/login`.

2\. Receive an access token.

3\. Include the token in the `Authorization` header.



Example:



```http

Authorization: Bearer YOUR\_ACCESS\_TOKEN

```



Tokens expire after 12 hours.



\### User Roles



| Role | Permissions |

|---|---|

| admin | Customer management, CSV import, analytics, reports, user administration |

| analyst | Customer management, analytics, reports |



The following operations require administrator access:



\- Deleting customer records.

\- Importing CSV files.

\- Viewing registered users.



\## 3. API Endpoint Summary



The application implements 13 endpoints.



| No. | Method | Endpoint | Access |

|---|---|---|---|

| 1 | GET | `/api/health` | Public |

| 2 | POST | `/api/auth/register` | Public |

| 3 | POST | `/api/auth/login` | Public |

| 4 | GET | `/api/auth/me` | Authenticated |

| 5 | GET | `/api/customers` | Authenticated |

| 6 | POST | `/api/customers` | Authenticated |

| 7 | DELETE | `/api/customers/{cid}` | Admin |

| 8 | GET | `/api/analytics/overview` | Authenticated |

| 9 | GET | `/api/analytics/breakdown` | Authenticated |

| 10 | POST | `/api/uploads` | Admin |

| 11 | GET | `/api/reports` | Authenticated |

| 12 | POST | `/api/reports` | Authenticated |

| 13 | GET | `/api/admin/users` | Admin |



\## 4. Endpoint Descriptions



\### 4.1 Health Check



\*\*GET `/api/health`\*\*



Checks whether the API is responding.



Authentication: Not required.



Example response:



```json

{

&#x20; "status": "ok"

}

```



\### 4.2 User Registration



\*\*POST `/api/auth/register`\*\*



Creates a new analyst account.



Authentication: Not required.



Request body:



```json

{

&#x20; "email": "analyst@example.com",

&#x20; "password": "StrongPass123",

&#x20; "name": "Demo Analyst"

}

```



Validation:

\- Email must be valid.

\- Password must contain at least 8 characters.

\- Name must contain at least 2 characters.



Successful response (201):



```json

{

&#x20; "id": 2,

&#x20; "email": "analyst@example.com",

&#x20; "role": "analyst"

}

```



Possible error:

\- `409 Conflict` — email is already registered.

\- `422 Unprocessable Entity` — validation error.



\### 4.3 User Login



\*\*POST `/api/auth/login`\*\*



Authenticates an existing user.



Authentication: Not required.



Request body:



```json

{

&#x20; "email": "analyst@example.com",

&#x20; "password": "StrongPass123"

}

```



Successful response:



```json

{

&#x20; "access\_token": "JWT\_TOKEN",

&#x20; "token\_type": "bearer",

&#x20; "user": {

&#x20;   "email": "analyst@example.com",

&#x20;   "full\_name": "Demo Analyst",

&#x20;   "role": "analyst"

&#x20; }

}

```



Possible error:

\- `401 Unauthorized` — incorrect email or password.



\### 4.4 Current User



\*\*GET `/api/auth/me`\*\*



Returns information about the authenticated user.



Authentication: Required.



Example response:



```json

{

&#x20; "email": "analyst@example.com",

&#x20; "full\_name": "Demo Analyst",

&#x20; "role": "analyst"

}

```



\### 4.5 Get Customers



\*\*GET `/api/customers`\*\*



Returns customer records with optional search, churn filtering, and pagination.



Authentication: Required.



Query parameters:



| Parameter | Type | Default | Description |

|---|---|---|---|

| q | string | empty | Search by external customer ID |

| churn | string | all | Filter: all, yes, no |

| page | integer | 1 | Page number |

| limit | integer | 50 | Number of records, capped at 100 |



Example:



```http

GET /api/customers?churn=yes\&page=1\&limit=20

```



Example response:



```json

{

&#x20; "items": \[

&#x20;   {

&#x20;     "id": 1,

&#x20;     "external\_id": "7590-VHVEG",

&#x20;     "gender": "Female",

&#x20;     "tenure": 1,

&#x20;     "contract": "Month-to-month",

&#x20;     "monthly\_charges": 29.85,

&#x20;     "total\_charges": 29.85,

&#x20;     "churn": true

&#x20;   }

&#x20; ],

&#x20; "total": 1,

&#x20; "page": 1

}

```



\### 4.6 Add Customer



\*\*POST `/api/customers`\*\*



Creates a new customer record.



Authentication: Required.



Request body:



```json

{

&#x20; "external\_id": "CUSTOMER-001",

&#x20; "gender": "Female",

&#x20; "tenure": 12,

&#x20; "contract": "One year",

&#x20; "monthly\_charges": 55.5,

&#x20; "total\_charges": 666.0,

&#x20; "churn": false

}

```



Successful response: `201 Created`.



Possible error:

\- `409 Conflict` — customer ID already exists.

\- `422 Unprocessable Entity` — validation error.



\### 4.7 Delete Customer



\*\*DELETE `/api/customers/{cid}`\*\*



Deletes a customer record by its internal database ID.



Authentication: Administrator required.



Example:



```http

DELETE /api/customers/1

```



Successful response:



```json

{

&#x20; "deleted": 1

}

```



Possible error:

\- `404 Not Found` — customer does not exist.

\- `403 Forbidden` — insufficient role permissions.



\### 4.8 Analytics Overview



\*\*GET `/api/analytics/overview`\*\*



Returns descriptive customer retention indicators.



Authentication: Required.



Example response:



```json

{

&#x20; "total\_customers": 100,

&#x20; "churned\_customers": 20,

&#x20; "retention\_rate": 80.0,

&#x20; "churn\_rate": 20.0,

&#x20; "monthly\_revenue": 5500.0,

&#x20; "avg\_tenure": 24.5

}

```



The values above are illustrative examples, not measured project results.



\### 4.9 Analytics Breakdown



\*\*GET `/api/analytics/breakdown`\*\*



Returns customer and churn counts grouped by contract type.



Authentication: Required.



Example response:



```json

\[

&#x20; {

&#x20;   "contract": "Month-to-month",

&#x20;   "customers": 60,

&#x20;   "churned": 18

&#x20; },

&#x20; {

&#x20;   "contract": "One year",

&#x20;   "customers": 25,

&#x20;   "churned": 2

&#x20; }

]

```



The values above are illustrative examples.



\### 4.10 CSV Upload



\*\*POST `/api/uploads`\*\*



Imports customer records from a CSV file.



Authentication: Administrator required.



Content type: `multipart/form-data`



Form field:

\- `file` — CSV file.



Required CSV columns:



\- `customerID`

\- `tenure`

\- `Contract`

\- `MonthlyCharges`

\- `TotalCharges`

\- `Churn`



Example using curl:



```bash

curl -X POST "http://localhost:8000/api/uploads" \\

&#x20; -H "Authorization: Bearer YOUR\_ACCESS\_TOKEN" \\

&#x20; -F "file=@customers.csv"

```



Successful response:



```json

{

&#x20; "rows\_imported": 100,

&#x20; "filename": "customers.csv"

}

```



The example count is illustrative.



Existing customers are updated using their external customer IDs. New customers are inserted.



Possible errors:

\- `400 Bad Request` — invalid file extension or missing required CSV columns.

\- `401 Unauthorized` — missing or invalid authentication.

\- `403 Forbidden` — administrator role required.



\### 4.11 Get Reports



\*\*GET `/api/reports`\*\*



Returns stored report records.



Authentication: Required.



Example response:



```json

\[

&#x20; {

&#x20;   "id": 1,

&#x20;   "title": "Monthly Retention Summary",

&#x20;   "description": "Summary of customer retention indicators."

&#x20; }

]

```



\### 4.12 Create Report



\*\*POST `/api/reports`\*\*



Creates a report associated with the authenticated user.



Authentication: Required.



Request body:



```json

{

&#x20; "title": "Monthly Retention Summary",

&#x20; "description": "Summary of customer retention indicators."

}

```



Successful response: `201 Created`.



Example:



```json

{

&#x20; "id": 1,

&#x20; "title": "Monthly Retention Summary",

&#x20; "description": "Summary of customer retention indicators."

}

```



\### 4.13 List Users



\*\*GET `/api/admin/users`\*\*



Returns registered user information.



Authentication: Administrator required.



Example response:



```json

\[

&#x20; {

&#x20;   "id": 1,

&#x20;   "email": "admin@retention.local",

&#x20;   "name": "Demo Administrator",

&#x20;   "role": "admin"

&#x20; }

]

```



\## 5. HTTP Status Codes



| Status | Meaning |

|---|---|

| 200 | Request successful |

| 201 | Resource created |

| 400 | Invalid request or CSV file |

| 401 | Authentication required or invalid credentials |

| 403 | Administrator permissions required |

| 404 | Resource not found |

| 409 | Duplicate email or customer ID |

| 422 | Request validation error |



\## 6. API Security



The API implements:



\- JWT-based authentication.

\- Bearer token validation.

\- Role-based access control.

\- Password hashing with bcrypt.

\- Pydantic request validation.

\- Restricted administrator operations.



Production deployment additionally requires HTTPS, secure secret management, rate limiting, and further security testing.



\## 7. Interactive API Testing



FastAPI automatically generates interactive OpenAPI documentation.



Open:



`http://localhost:8000/docs`



The Swagger interface can be used to:



\- Inspect available endpoints.

\- Review request and response schemas.

\- Execute API requests.

\- Test authentication-protected endpoints.



\## 8. API Limitations



The current API provides descriptive analytics based on records stored in PostgreSQL.



It does not expose a trained machine-learning prediction endpoint.



Formal API load testing and performance benchmarking have not been completed as part of the current implementation.



\## 9. Conclusion



The API provides the core functionality required by Customer Retention Analytics, including authentication, customer management, CSV import, descriptive analytics, report operations, and administrator functions.

