from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.v1.health import router as health_router
from app.api.v1.jobs import router as jobs_router
from app.core.exceptions import AppError

from app.config import settings

# uv run uvicorn app.main:app --reload --port 3000

@asynccontextmanager # turns the async generator into an async context manager (can be used with async with)
async def lifespan(app: FastAPI):
    settings.log_config()
    yield # pauses function and hands control to FastAPI

app = FastAPI(lifespan=lifespan)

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

# handles what is sent to client when AppError, or any that inherits AppError, is raised anywhere in the app. 
# handle this exception globally with FastAPI.
@app.exception_handler(AppError)
async def handle_app_error(request: Request, e: AppError):
    return JSONResponse(
        status_code=e.status_code,
        content={"error": {"code": e.code, "message": e.message}},
    )

app.include_router(health_router, prefix='/api')
app.include_router(jobs_router, prefix='/api')