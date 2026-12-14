from fastapi.testclient import TestClient
from app.main import app
c=TestClient(app)
def get_token():
 return c.post("/api/auth/login",json={"email":"admin@retentionanalytics.com","password":"Admin123!"}).json()["access_token"]
def h(): return {"Authorization":"Bearer "+get_token()}
def test_health(): assert c.get("/api/health").status_code==200
def test_login_ok(): assert c.post("/api/auth/login",json={"email":"admin@retentionanalytics.com","password":"Admin123!"}).status_code==200
def test_login_bad(): assert c.post("/api/auth/login",json={"email":"admin@retentionanalytics.com","password":"bad-password"}).status_code==401
def test_me_unauth(): assert c.get("/api/auth/me").status_code==401
def test_me_auth(): assert c.get("/api/auth/me",headers=h()).status_code==200
def test_overview(): assert c.get("/api/analytics/overview",headers=h()).status_code==200
def test_customers(): assert c.get("/api/customers",headers=h()).status_code==200
def test_add_customer():
 import uuid
 customer_id = f"TEST-{uuid.uuid4().hex[:8]}"
 response = c.post(
  "/api/customers",
  headers=h(),
  json={"external_id": customer_id}
 )
 assert response.status_code == 201
def test_duplicate(): 
 c.post("/api/customers",headers=h(),json={"external_id":"DUP-900"})
 assert c.post("/api/customers",headers=h(),json={"external_id":"DUP-900"}).status_code==409
def test_analyst_register():
 import uuid
 email = f"test-{uuid.uuid4().hex[:8]}@example.com"
 response = c.post(
  "/api/auth/register",
  json={"email": email, "password": "Password123", "name": "Test Analyst"}
 )
 assert response.status_code == 201
def test_reports(): assert c.get("/api/reports",headers=h()).status_code==200
def test_create_report(): assert c.post("/api/reports",headers=h(),json={"title":"Monthly review"}).status_code==201
def test_admin_users(): assert c.get("/api/admin/users",headers=h()).status_code==200
def test_upload_non_csv(): assert c.post("/api/uploads",headers=h(),files={"file":("bad.txt",b"no","text/plain")}).status_code==400

