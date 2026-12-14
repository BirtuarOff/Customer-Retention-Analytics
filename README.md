# Customer Retention Analytics

Full-stack capstone application: React + TypeScript + Vite, FastAPI, SQLAlchemy, PostgreSQL, JWT and CSV analytics.

## Demo login

`admin@retentionanalytics.com` / `Admin123!`

## Run everything with Docker

From the project root:

```powershell
docker compose up --build
```

Frontend: http://localhost:5173  
API docs: http://localhost:8000/docs  
Health: http://localhost:8000/api/health

## Run locally (without Docker)

Backend:

```powershell
cd backend
py -3.13 -m venv venv
.\\venv\\Scripts\\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Backend uses local SQLite by default.
Frontend in another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

## Data

Download the IBM Telco Customer Churn CSV and import it through Data upload. Required columns: customerID, tenure, Contract, MonthlyCharges, TotalCharges, Churn.

## API

GET health; POST auth/register; POST auth/login; GET auth/me; GET/POST customers; DELETE customers/{id} (admin); GET analytics/overview; GET analytics/breakdown; POST uploads (admin); GET/POST reports; GET admin/users (admin).

## Tests

```powershell
cd backend
pip install -r requirements.txt
pytest -q
```

Demo credentials and secret are for local academic use only. Change them before deployment.





\# Customer Retention Analytics



\## Project Overview



Customer Retention Analytics is a web-based application designed to analyze customer information and monitor customer churn.



The system provides a centralized interface for managing customer records, importing CSV datasets, viewing analytical indicators and generating reports.



The current version focuses on descriptive analytics rather than machine-learning-based churn prediction.



\## Main Features



\- User authentication using JWT.

\- Role-based access for administrators and analysts.

\- Customer record management.

\- CSV data import.

\- Customer churn analytics.

\- Dashboard with analytical indicators.

\- Report management.

\- REST API documentation.



\## Technology Stack



\### Frontend

\- React

\- TypeScript

\- Vite



\### Backend

\- Python

\- FastAPI

\- SQLAlchemy



\### Database

\- PostgreSQL 16



\### Infrastructure

\- Docker

\- Docker Compose



\## Project Structure



```text

Customer-Retention-Analytics/

├── backend/

├── frontend/

├── docs/

├── sample-data/

├── .env.example

├── .gitignore

├── docker-compose.yml

└── README.md

```



\## Installation and Run



\### Requirements



\- Git

\- Docker Desktop

\- Docker Compose



\### Clone the repository



```bash

git clone <REPOSITORY\_URL>

cd Customer-Retention-Analytics

```



\### Configure environment



Create your local environment file based on `.env.example`.



```bash

copy .env.example .env

```



Adjust the environment variables according to the actual application configuration.



\### Build and start the application



```bash

docker compose up --build -d

```



\### Access the application



\- Frontend: http://localhost:5173

\- Backend API: http://localhost:8000

\- Swagger documentation: http://localhost:8000/docs



\### Stop the application



```bash

docker compose down

```



\## Testing



Run backend tests:



```bash

docker compose exec backend sh -c "PYTHONPATH=/app pytest -v"

```



The previously verified result was 14 passed tests.



\## Documentation



Additional technical documentation is available in the `docs/` directory.



\## Security Notes



\- Do not commit `.env` files or real credentials.

\- Use a strong secret key outside development.

\- Replace demonstration credentials before public deployment.

\- Use HTTPS in production.

\- Review permissions and access controls before deployment.



\## Project Limitations



The current version provides descriptive customer churn analytics. It does not currently implement machine-learning-based individual churn prediction.



Formal load and performance testing have not yet been conducted.



\## License



See the LICENSE file for licensing and attribution information.

