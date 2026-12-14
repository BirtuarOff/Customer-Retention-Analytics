# Defense notes
Explain the request path: React browser client -> REST request with Bearer token -> FastAPI authentication dependency -> SQLAlchemy -> PostgreSQL -> JSON response.
Authentication verifies identity; authorization checks permissions. RBAC means role-based access control. Churn rate = churned customers / total customers. Retention rate = (total - churned) / total.
Demo: login, import IBM CSV, inspect overview and customer records, create a report, open /docs, run tests.
Limitations to disclose: demo dashboard trend chart is illustrative; headline metrics are calculated from persisted records after CSV import. Production hardening should add rate limiting, migration tooling, audit logs, file-size limits and managed secrets.
