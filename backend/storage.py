import json
import os
from models import DailyLog

STORAGE_PATH = "data"
BASELINE_DAYS = 5

os.makedirs(STORAGE_PATH, exist_ok=True)

def _user_file(user_id: str) -> str:
    return os.path.join(STORAGE_PATH, f"{user_id}.json")

def load_logs(user_id: str) -> list[DailyLog]:
    path = _user_file(user_id)
    if not os.path.exists(path):
        return []
    with open(path) as f:
        raw = json.load(f)
    return [DailyLog(**entry) for entry in raw]

def save_log(log: DailyLog):
    logs = load_logs(log.user_id)
    logs = [l for l in logs if l.date != log.date]
    logs.append(log)
    logs.sort(key=lambda l: l.date)
    with open(_user_file(log.user_id), "w") as f:
        json.dump([l.dict() for l in logs], f, indent=2)

def get_baseline_logs(user_id: str) -> list[DailyLog]:
    logs = load_logs(user_id)
    return logs[:BASELINE_DAYS]

def get_recent_logs(user_id: str, days: int = 7) -> list[DailyLog]:
    logs = load_logs(user_id)
    return logs[-days:]