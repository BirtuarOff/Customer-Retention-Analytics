from sqlalchemy import String,Integer,Float,Boolean,ForeignKey,Text
from sqlalchemy.orm import Mapped,mapped_column
from .db import Base
class User(Base):
 __tablename__="users"
 id:Mapped[int]=mapped_column(primary_key=True)
 email:Mapped[str]=mapped_column(String(255),unique=True,index=True)
 name:Mapped[str]=mapped_column(String(120))
 password:Mapped[str]=mapped_column(String(255))
 role:Mapped[str]=mapped_column(String(20),default="analyst")
class Customer(Base):
 __tablename__="customers"
 id:Mapped[int]=mapped_column(primary_key=True)
 external_id:Mapped[str]=mapped_column(String(80),unique=True,index=True)
 gender:Mapped[str]=mapped_column(String(30),default="Unknown")
 tenure:Mapped[int]=mapped_column(Integer,default=0)
 contract:Mapped[str]=mapped_column(String(80),default="Unknown")
 monthly_charges:Mapped[float]=mapped_column(Float,default=0)
 total_charges:Mapped[float]=mapped_column(Float,default=0)
 churn:Mapped[bool]=mapped_column(Boolean,default=False)
class Report(Base):
 __tablename__="reports"
 id:Mapped[int]=mapped_column(primary_key=True)
 title:Mapped[str]=mapped_column(String(180))
 description:Mapped[str]=mapped_column(Text,default="")
 owner_id:Mapped[int]=mapped_column(ForeignKey("users.id"))
