from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.v1.health import router as health_router
from app.api.v1.jobs import router as jobs_router
from app.core.exceptions import AppError
# uv run uvicorn app.main:app --reload --port 3000
app = FastAPI()

origins = [
    'http://localhost:5173'
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*']
)

@app.exception_handler(AppError)
async def handle_app_error(request: Request, e: AppError):
    return JSONResponse(
        status_code=e.status_code,
        content={"error": {"code": e.code, "message": e.message}},
    )

app.include_router(health_router, prefix='/api')
app.include_router(jobs_router, prefix='/api')