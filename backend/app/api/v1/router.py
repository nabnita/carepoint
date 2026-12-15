from fastapi import APIRouter

from app.api.v1 import metadata, patients, stats

api_router = APIRouter()
api_router.include_router(patients.router)
api_router.include_router(metadata.router)
api_router.include_router(stats.router)

__all__ = ["api_router"]
