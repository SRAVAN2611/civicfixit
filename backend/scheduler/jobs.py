from apscheduler.schedulers.background import BackgroundScheduler
import datetime

def scheduled_job():
    print(f"[{datetime.datetime.now()}] running scheduled job: checking for stale issues...")

scheduler = BackgroundScheduler()
scheduler.add_job(func=scheduled_job, trigger="interval", seconds=3600)
