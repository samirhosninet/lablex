from fastapi import APIRouter
from src.api.health import router as health_router
from src.api.auth import router as auth_router
from src.api.registry import router as registry_router
from src.api.runspecs import router as runspecs_router
from src.api.runs import router as runs_router
from src.api.comparisons import router as comparisons_router
from src.api.audit import router as audit_router
from src.api.webhooks import router as webhooks_router
from src.api.arena_records import router as arena_records_router
from src.api.evidence_records import router as evidence_records_router

api_router = APIRouter()

# Include routers
api_router.include_router(health_router)
api_router.include_router(auth_router)
api_router.include_router(registry_router)
api_router.include_router(runspecs_router)
api_router.include_router(runs_router)
api_router.include_router(comparisons_router)
api_router.include_router(audit_router)
api_router.include_router(webhooks_router)
api_router.include_router(arena_records_router)
api_router.include_router(evidence_records_router)
