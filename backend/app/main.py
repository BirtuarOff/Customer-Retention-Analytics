import os,io
import pandas as pd
from fastapi import FastAPI,Depends,HTTPException,UploadFile,File
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import func, Integer
from jose import jwt,JWTError
from passlib.context import CryptContext
from datetime import datetime,timedelta,timezone
from pydantic import BaseModel,EmailStr,Field
from .db import Base,engine,get_db
from .models import User,Customer,Report
Base.metadata.create_all(engine)
app=FastAPI(title="Customer Retention Analytics API",version="1.0.0")
app.add_middleware(CORSMiddleware,allow_origins=["http://localhost:5173","http://127.0.0.1:5173"],allow_methods=["*"],allow_headers=["*"])
SECRET=os.getenv("SECRET_KEY","local-demo-secret-change-before-deployment")
pwd=CryptContext(schemes=["bcrypt"],deprecated="auto")
class Register(BaseModel):
 email:EmailStr
 password:str=Field(min_length=8)
 name:str=Field(min_length=2)
class Login(BaseModel):
 email:EmailStr
 password:str
class CustomerIn(BaseModel):
 external_id:str
 gender:str="Unknown"
 tenure:int=0
 contract:str="Unknown"
 monthly_charges:float=0
 total_charges:float=0
 churn:bool=False
class ReportIn(BaseModel):
 title:str
 description:str=""
def token(u): return jwt.encode({"sub":str(u.id),"exp":datetime.now(timezone.utc)+timedelta(hours=12)},SECRET,algorithm="HS256")
def auth(db:Session=Depends(get_db),authorization:str|None=None):
 pass
from fastapi.security import HTTPBearer,HTTPAuthorizationCredentials
bearer=HTTPBearer(auto_error=False)
def current_user(c:HTTPAuthorizationCredentials=Depends(bearer),db:Session=Depends(get_db)):
 if not c: raise HTTPException(401,"Authentication required")
 try: uid=int(jwt.decode(c.credentials,SECRET,algorithms=["HS256"])["sub"])
 except (JWTError,ValueError,KeyError): raise HTTPException(401,"Invalid token")
 u=db.get(User,uid)
 if not u: raise HTTPException(401,"User not found")
 return u
def admin(u=Depends(current_user)):
 if u.role!="admin": raise HTTPException(403,"Administrator role required")
 return u
@app.on_event("startup")
def seed():
 with next(get_db()) as db:
  if not db.query(User).filter_by(email="admin@retention.local").first():
   db.add(User(email="admin@retention.local",name="Demo Administrator",password=pwd.hash("Admin123!"),role="admin"))
   db.commit()
@app.get("/api/health")
def health(): return {"status":"ok"}
@app.post("/api/auth/register",status_code=201)
def register(x:Register,db:Session=Depends(get_db)):
 if db.query(User).filter_by(email=x.email).first(): raise HTTPException(409,"Email already registered")
 u=User(email=x.email,name=x.name,password=pwd.hash(x.password),role="analyst");db.add(u);db.commit();db.refresh(u)
 return {"id":u.id,"email":u.email,"role":u.role}
@app.post("/api/auth/login")
def login(x:Login,db:Session=Depends(get_db)):
 u=db.query(User).filter_by(email=x.email).first()
 if not u or not pwd.verify(x.password,u.password): raise HTTPException(401,"Incorrect email or password")
 return {"access_token":token(u),"token_type":"bearer","user":{"email":u.email,"full_name":u.name,"role":u.role}}
@app.get("/api/auth/me")
def me(u=Depends(current_user)): return {"email":u.email,"full_name":u.name,"role":u.role}
def as_dict(c): return {k:getattr(c,k) for k in ["id","external_id","gender","tenure","contract","monthly_charges","total_charges","churn"]}
@app.get("/api/customers")
def customers(q:str="",churn:str="all",page:int=1,limit:int=50,db:Session=Depends(get_db),u=Depends(current_user)):
 query=db.query(Customer)
 if q: query=query.filter(Customer.external_id.ilike(f"%{q}%"))
 if churn=="yes": query=query.filter(Customer.churn.is_(True))
 if churn=="no": query=query.filter(Customer.churn.is_(False))
 total=query.count(); rows=query.offset((max(1,page)-1)*min(100,limit)).limit(min(100,limit)).all()
 return {"items":[as_dict(x) for x in rows],"total":total,"page":page}
@app.post("/api/customers",status_code=201)
def add_customer(x:CustomerIn,db:Session=Depends(get_db),u=Depends(current_user)):
 if db.query(Customer).filter_by(external_id=x.external_id).first(): raise HTTPException(409,"Customer ID exists")
 c=Customer(**x.model_dump());db.add(c);db.commit();db.refresh(c);return as_dict(c)
@app.delete("/api/customers/{cid}")
def delete_customer(cid:int,db:Session=Depends(get_db),u=Depends(admin)):
 c=db.get(Customer,cid)
 if not c: raise HTTPException(404,"Customer not found")
 db.delete(c);db.commit();return {"deleted":cid}
@app.get("/api/analytics/overview")
def overview(db:Session=Depends(get_db),u=Depends(current_user)):
 total=db.query(func.count(Customer.id)).scalar() or 0
 churned=db.query(func.count(Customer.id)).filter(Customer.churn.is_(True)).scalar() or 0
 revenue=db.query(func.sum(Customer.monthly_charges)).scalar() or 0
 tenure=db.query(func.avg(Customer.tenure)).scalar() or 0
 return {"total_customers":total,"churned_customers":churned,"retention_rate":round((total-churned)*100/total,1) if total else 0,"churn_rate":round(churned*100/total,1) if total else 0,"monthly_revenue":round(revenue,2),"avg_tenure":round(tenure,1)}
@app.get("/api/analytics/breakdown")
def breakdown(db:Session=Depends(get_db),u=Depends(current_user)):
 rows=db.query(Customer.contract,func.count(Customer.id),func.sum(Customer.churn.cast(Integer))).group_by(Customer.contract).all()
 return [{"contract":a,"customers":b,"churned":int(c or 0)} for a,b,c in rows]
@app.post("/api/uploads",status_code=201)
async def upload(file:UploadFile=File(...),db:Session=Depends(get_db),u=Depends(admin)):
 if not file.filename.lower().endswith(".csv"): raise HTTPException(400,"CSV file required")
 try: df=pd.read_csv(io.BytesIO(await file.read()))
 except Exception: raise HTTPException(400,"Could not read CSV")
 required={"customerID","tenure","Contract","MonthlyCharges","TotalCharges","Churn"}
 if not required.issubset(df.columns): raise HTTPException(400,"CSV is missing required IBM Telco columns")
 count=0
 for _,r in df.iterrows():
  eid=str(r.customerID)
  if not eid or eid=="nan": continue
  vals={"external_id":eid,"gender":str(r.get("gender","Unknown")),"tenure":int(float(r.tenure or 0)),"contract":str(r.Contract),"monthly_charges":float(r.MonthlyCharges or 0),"total_charges":float(pd.to_numeric(r.TotalCharges,errors="coerce") or 0),"churn":str(r.Churn).lower()=="yes"}
  old=db.query(Customer).filter_by(external_id=eid).first()
  if old:
   for k,v in vals.items(): setattr(old,k,v)
  else: db.add(Customer(**vals))
  count+=1
 db.commit();return {"rows_imported":count,"filename":file.filename}
@app.get("/api/reports")
def reports(db:Session=Depends(get_db),u=Depends(current_user)):
 return [{"id":r.id,"title":r.title,"description":r.description} for r in db.query(Report).order_by(Report.id.desc()).all()]
@app.post("/api/reports",status_code=201)
def create_report(x:ReportIn,db:Session=Depends(get_db),u=Depends(current_user)):
 r=Report(title=x.title,description=x.description,owner_id=u.id);db.add(r);db.commit();db.refresh(r);return {"id":r.id,"title":r.title,"description":r.description}
@app.get("/api/admin/users")
def users(db:Session=Depends(get_db),u=Depends(admin)):
 return [{"id":x.id,"email":x.email,"name":x.name,"role":x.role} for x in db.query(User).all()]
