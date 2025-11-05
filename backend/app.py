# backend/app.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
# backend/app.py
from backend.db import reports_col, social_col
from backend.ml_model import classify_hazard
from backend.reddit_fetch import fetch_reddit_posts
from bson import ObjectId 

app = FastAPI(title="INCOIS Ocean Hazard API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 1️⃣ Submit citizen report
@app.post("/api/report")
def submit_report(report: dict):
    analysis = classify_hazard(report.get("text", ""))
    report.update(analysis)
    inserted = reports_col.insert_one(report)
    report["_id"] = str(inserted.inserted_id)
    return {"status": "ok", "report": report}

# 2️⃣ Fetch social posts (from DB)
@app.get("/api/social")
def get_social():
    return list(social_col.find({}, {"_id": 0}))

# 3️⃣ Trigger fetch from Reddit API
@app.get("/api/social/fetch")
def fetch_social(query: str = "flood"):
    posts = fetch_reddit_posts(query=query, limit=5)
    return {"inserted": len(posts), "posts": posts}

# 4️⃣ Get all reports
@app.get("/api/reports")
def get_reports():
    return list(reports_col.find({}, {"_id": 0}))

@app.get("/")
def root():
    return {"message": "INCOIS Ocean Hazard API is running"}
