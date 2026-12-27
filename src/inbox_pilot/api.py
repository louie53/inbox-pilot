from datetime import date

from fastapi import FastAPI, Depends

app = FastAPI()


def get_today() -> str:
    return date.today().isoformat()


@app.get("/api/home")
def get_home(today: str = Depends(get_today)):
    return {
        "today": today,
        "items": []
    }
