"""AgriSense backend: serves the dashboard and its JSON API.

Run from the project root:
    python backend/server.py
Then open http://127.0.0.1:8000/AgriSense/
"""
import uvicorn
from fastapi import FastAPI, Query
from fastapi.responses import RedirectResponse
from fastapi.staticfiles import StaticFiles

try:
    from . import model
except ImportError:
    import model

STATE = model.build()

app = FastAPI(title="AgriSense API", version="2.0")
app.mount("/AgriSense", StaticFiles(directory=str(model.STATIC), html=True), name="static")


@app.get("/", include_in_schema=False)
def root():
    return RedirectResponse("/AgriSense/")


@app.get("/api/dashboard")
def dashboard(days: int = Query(7, ge=1, le=365)):
    points, granularity = model.history(days)
    payload = dict(STATE)
    payload["days"] = days
    payload["history"] = points
    payload["history_granularity"] = granularity
    return payload


if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)
