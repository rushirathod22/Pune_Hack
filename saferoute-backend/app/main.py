from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.repositories.db import init_db
from app.api import (
    profile,
    contacts,
    journeys,
    emergencies,
    routes,
    sharing,
    agent,
    help,
    reports,
    websockets,
)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize SQLite / database schema on startup
    init_db()
    yield

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Privacy-conscious AI-powered journey safety companion API",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allows Expo mobile / Vite web clients during local development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health", tags=["Health"])
async def health_check():
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "environment": settings.ENVIRONMENT
    }

# Register API v1 routers
API_PREFIX = "/api/v1"
app.include_router(profile.router, prefix=API_PREFIX)
app.include_router(contacts.router, prefix=API_PREFIX)
app.include_router(journeys.router, prefix=API_PREFIX)
app.include_router(emergencies.router, prefix=API_PREFIX)
app.include_router(routes.router, prefix=API_PREFIX)
app.include_router(sharing.router, prefix=API_PREFIX)
app.include_router(agent.router, prefix=API_PREFIX)
app.include_router(help.router, prefix=API_PREFIX)
app.include_router(reports.router, prefix=API_PREFIX)

# Register WebSocket routers
app.include_router(websockets.router)
