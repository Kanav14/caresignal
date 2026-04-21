from pydantic import BaseModel
from typing import Optional

class DailyLog(BaseModel):
    user_id: str
    date: str
    steps: int
    sleep_hours: float
    med_taken: bool
    activity_note: Optional[str] = ""

class BaselineMetrics(BaseModel):
    avg_steps: float
    avg_sleep: float
    med_adherence: float