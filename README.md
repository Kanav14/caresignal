# CareSignal AI

Behavioral anomaly detection for elderly care.
No wearables required. No perfect data assumed.

## How it works
- Ingests daily health signals: steps, sleep, medication
- Builds a personal baseline over first 5 days
- Detects deviation from *your* baseline, not a global average
- Returns explainable risk score with human-readable reasoning

## Stack
- Backend: FastAPI + Python
- Frontend: React + Vite + Recharts
- Storage: JSON (MVP) — swappable to SQLite/Postgres

## Run locally
```bash
# Backend
cd backend
uvicorn main:app --reload

# Frontend
cd frontend
npm run dev
```
