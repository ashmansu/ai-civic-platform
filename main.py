import sys
import os
from pathlib import Path
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
import uvicorn

# Add root directory to Python path
BASE_DIR = Path(__file__).resolve().parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

from database.models import init_db
from backend.pages import router as pages_router
from backend.api import router as api_router

app = FastAPI(title="AI-Civic Platform")

# Create folders automatically
os.makedirs(BASE_DIR / "frontend" / "static", exist_ok=True)
os.makedirs(BASE_DIR / "frontend" / "templates", exist_ok=True)
os.makedirs(BASE_DIR / "uploads", exist_ok=True)
os.makedirs(BASE_DIR / "uploads" / "profiles", exist_ok=True)
os.makedirs(BASE_DIR / "database", exist_ok=True)
os.makedirs(BASE_DIR / "backend", exist_ok=True)

# Initialize SQLite database
init_db()

# Mount static & uploads
app.mount("/static", StaticFiles(directory=str(BASE_DIR / "frontend" / "static")), name="static")
app.mount("/uploads", StaticFiles(directory=str(BASE_DIR / "uploads")), name="uploads")

# Connect routers
app.include_router(pages_router)
app.include_router(api_router)

if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)