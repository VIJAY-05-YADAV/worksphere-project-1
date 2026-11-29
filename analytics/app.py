import os
from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel
from typing import Optional
import psycopg
app=FastAPI(title="WorkSphere Analytics",version="1.0.0")
class Activity(BaseModel):
    organization_id:int
    tasks:list[dict]
@app.get("/health")
def health(): return {"status":"ok"}
def verify(x_api_key:Optional[str]):
    if x_api_key != os.getenv("API_KEY","local-analytics-key"): raise HTTPException(401,"Invalid service key")
@app.post("/analytics/productivity")
def productivity(payload:Activity,x_api_key:Optional[str]=Header(default=None)):
    verify(x_api_key)
    total=len(payload.tasks); done=sum(1 for t in payload.tasks if t.get("completed") or t.get("done"))
    overdue=sum(1 for t in payload.tasks if not (t.get("completed") or t.get("done")) and t.get("overdue"))
    return {"organization_id":payload.organization_id,"total_tasks":total,"completed_tasks":done,"open_tasks":total-done,"overdue_tasks":overdue,"completion_rate":round(done/total*100,2) if total else 0}
