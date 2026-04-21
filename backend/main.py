from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from models import DailyLog
from storage import save_log, load_logs
from risk_engine import compute_baseline, compute_risk

app = FastAPI(title="CareSignal AI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"status": "CareSignal AI running"}

@app.post("/ingest")
def ingest(log: DailyLog):
    save_log(log)
    return {"status": "saved", "user_id": log.user_id, "date": log.date}

@app.get("/risk/{user_id}")
def get_risk(user_id: str):
    logs = load_logs(user_id)
    if not logs:
        raise HTTPException(status_code=404, detail="No data found")
    
    baseline = compute_baseline(logs[:5])
    latest = logs[-1]
    result = compute_risk(latest, baseline)
    
    return {
        "user_id": user_id,
        "date": latest.date,
        **result,
        "baseline": baseline.dict()
    }

@app.get("/summary/{user_id}")
def get_summary(user_id: str):
    logs = load_logs(user_id)
    if not logs:
        raise HTTPException(status_code=404, detail="No data found")
    
    baseline = compute_baseline(logs[:5])
    trend = []
    
    for log in logs[-7:]:
        result = compute_risk(log, baseline)
        trend.append({
            "date": log.date,
            "score": result["score"],
            "level": result["level"],
            "explanation": result["explanation"],
            "steps": log.steps,
            "sleep_hours": log.sleep_hours,
            "med_taken": log.med_taken,
        })
    
    return {
        "user_id": user_id,
        "baseline": baseline.dict(),
        "trend": trend,
        "latest_risk": trend[-1] if trend else None
    }

@app.post("/seed")
def seed():
    # Harold — declining patient, will trigger HIGH RISK
    harold_logs = [
        DailyLog(user_id="harold", date="2026-04-10", steps=5000, sleep_hours=7.5, med_taken=True),
        DailyLog(user_id="harold", date="2026-04-11", steps=4800, sleep_hours=7.0, med_taken=True),
        DailyLog(user_id="harold", date="2026-04-12", steps=5200, sleep_hours=7.8, med_taken=True),
        DailyLog(user_id="harold", date="2026-04-13", steps=4900, sleep_hours=7.2, med_taken=True),
        DailyLog(user_id="harold", date="2026-04-14", steps=5100, sleep_hours=7.5, med_taken=True),
        DailyLog(user_id="harold", date="2026-04-15", steps=2100, sleep_hours=5.5, med_taken=False),
        DailyLog(user_id="harold", date="2026-04-16", steps=900,  sleep_hours=3.5, med_taken=False),
    ]
    # Margaret — stable patient, LOW risk throughout
    margaret_logs = [
        DailyLog(user_id="margaret", date="2026-04-10", steps=4200, sleep_hours=7.0, med_taken=True),
        DailyLog(user_id="margaret", date="2026-04-11", steps=3800, sleep_hours=6.5, med_taken=True),
        DailyLog(user_id="margaret", date="2026-04-12", steps=4500, sleep_hours=7.5, med_taken=True),
        DailyLog(user_id="margaret", date="2026-04-13", steps=4100, sleep_hours=7.0, med_taken=True),
        DailyLog(user_id="margaret", date="2026-04-14", steps=3900, sleep_hours=6.8, med_taken=True),
        DailyLog(user_id="margaret", date="2026-04-15", steps=4000, sleep_hours=7.2, med_taken=True),
        DailyLog(user_id="margaret", date="2026-04-16", steps=3700, sleep_hours=7.0, med_taken=True),
    ]
    
    for log in harold_logs + margaret_logs:
        save_log(log)
    
    return {"status": "seeded", "users": ["harold", "margaret"]}