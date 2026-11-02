from pathlib import PurePath
from fastapi import APIRouter, UploadFile, Depends, Request, Header
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from app.config import settings
from app.llm.base import LLMClient
from app.llm.factory import get_llm_client
from app.utils.processing.language import detect_language
from app.utils.processing.validation import validate_upload
from app.utils.processing.format import format_sse
from app.services.job_manager import job_manager
from app.models.events import JobCreated

router = APIRouter()

@router.post('/jobs', status_code=202)
async def create_job(
    file: UploadFile,
    llm: LLMClient = Depends(get_llm_client)
):

    # Read at most limit+1 bytes. Never trust the client's claimed size, and
    # this stops a huge upload from filling memory: if limit+1 bytes,
    # validate_upload sees "too large" and rejects it.
    data = await file.read(settings.max_upload_bytes + 1)

    # Use the filename ONLY for display and to detect the extension.
    filename = PurePath(file.filename or 'upload.txt').name

    content = validate_upload(filename, data, settings.max_upload_bytes)
    language = detect_language(filename)

    job = job_manager.create(filename=filename, content=content, language=language)
    job_manager.start(job, llm)
    return JobCreated(job_id=job.id)

@router.get('/jobs/{job_id}')
async def get_job(job_id: str):
    job = job_manager.get(job_id)
    return {'job_id': job.id, 'status': job.status, 'event_count': len(job.events)}

@router.get('/jobs/{job_id}/stream')
async def stream_events(
    job_id: str,
    request: Request,
    last_event_id: str | None = Header(default=None)
):
    job = job_manager.get(job_id)

    start = int(last_event_id) + 1 if last_event_id and last_event_id.isdigit() else 0

    async def generate():
        async for event_id, event in job.subscribe(start):
            if await request.is_disconnected():
                break
            yield format_sse(event_id, event)

    return StreamingResponse(
        generate(),
        media_type='text/event-stream',
        headers={
            'Cache-Control': 'no-cache',
            'X-Accel-Buffering': 'no'
        }
    )

