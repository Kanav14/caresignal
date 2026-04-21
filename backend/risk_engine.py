from models import DailyLog, BaselineMetrics

def compute_baseline(logs: list[DailyLog]) -> BaselineMetrics:
    if not logs:
        return BaselineMetrics(avg_steps=4000, avg_sleep=7.0, med_adherence=1.0)
    
    avg_steps = sum(l.steps for l in logs) / len(logs)
    avg_sleep = sum(l.sleep_hours for l in logs) / len(logs)
    med_adherence = sum(1 for l in logs if l.med_taken) / len(logs)
    
    return BaselineMetrics(
        avg_steps=avg_steps,
        avg_sleep=avg_sleep,
        med_adherence=med_adherence
    )

def compute_risk(log: DailyLog, baseline: BaselineMetrics) -> dict:
    risk = 0
    reasons = []

    # Activity check
    if baseline.avg_steps > 0:
        step_ratio = log.steps / baseline.avg_steps
        if step_ratio < 0.5:
            drop_pct = round((1 - step_ratio) * 100)
            risk += 40
            reasons.append(f"{drop_pct}% drop in activity vs personal baseline")
        elif step_ratio < 0.75:
            drop_pct = round((1 - step_ratio) * 100)
            risk += 20
            reasons.append(f"{drop_pct}% reduction in activity")

    # Medication check
    if not log.med_taken:
        risk += 40
        reasons.append("medication not taken today")

    # Sleep check
    if log.sleep_hours < 4:
        risk += 20
        reasons.append(f"only {log.sleep_hours}h of sleep")
    elif log.sleep_hours < 5.5:
        risk += 10
        reasons.append(f"sleep low at {log.sleep_hours}h")

    risk = min(risk, 100)

    if risk >= 70:
        level = "HIGH"
    elif risk >= 30:
        level = "MEDIUM"
    else:
        level = "LOW"

    if not reasons:
        explanation = "All indicators within normal range."
    elif len(reasons) == 1:
        explanation = f"Risk flagged due to {reasons[0]}."
    else:
        explanation = f"Risk increased due to {', and '.join([', '.join(reasons[:-1]), reasons[-1]])}."

    return {
        "score": risk,
        "level": level,
        "explanation": explanation,
        "factors": reasons
    }