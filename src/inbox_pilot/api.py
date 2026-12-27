from datetime import date

from fastapi import FastAPI, Depends

from inbox_pilot.remind import upcoming_items

app = FastAPI()


def get_today() -> str:
    return date.today().isoformat()


def get_saved():
    return {
        "emails": [],
        "labels": {}
    }


@app.get("/api/home")
def get_home(today: str = Depends(get_today), saved=Depends(get_saved)):
    return {
        "today": today,
        "items": upcoming_items(saved.get("emails", []), saved.get("labels", {}), today),
    }
