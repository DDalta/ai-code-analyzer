import logging
from time import monotonic
from asyncio import CancelledError

from app.core.exceptions import LLMError
from app.llm.base import LLMClient
from app.llm.prompts import get_system_prompt, get_user_prompt
from app.models.events  import ErrorEvent, JobDone, JobStarted, LLMToken, ChunkStarted, ChunkDone, ChunkError, JobCancelled
from app.services.job import Job
from app.services.chunker import Chunk, chunk_document

logger = logging.getLogger(__name__) # auto maps log msgs to this module to trace back to.

async def run_job_pipeline(job: Job, llm: LLMClient) -> None: 
    try:
        chunks = chunk_document(job.content, job.filename, job.language)
        await job.publish(
            JobStarted(
                job_id=job.id,
                filename=job.filename,
                language=job.language,
                total_chunks=len(chunks)
            )
        )

        for chunk in chunks:
            await job.publish(ChunkStarted(chunk_index=chunk.index, start_line=chunk.start_line, end_line=chunk.end_line))
            try:
                await stream_batch(job, llm, chunk)
                await job.publish(ChunkDone(chunk_index=chunk.index))
            except LLMError as e:
                await job.publish(ChunkError(chunk_index=chunk.index, message=str(e)))

        await job.publish(JobDone())
        await job.finish('completed')

    except CancelledError:
        logger.warning('Job %s was cancelled.', job.id)
        await job.publish(JobCancelled())
        await job.finish('cancelled')
        raise
    except LLMError as e:
        logger.warning('LLM call failed for job %s: %s', job.id, e)
        await job.publish(ErrorEvent(code='llm_error', message='The AI request failed.'))
        await job.finish('failed')
    except Exception:
        logger.exception('Pipeline crashed for job %s', job.id)
        await job.publish(ErrorEvent(code='internal_error', message='Analysis failed unexpectedly.'))
        await job.finish('failed')

async def stream_batch(job: Job, llm: LLMClient, chunk: Chunk) -> None:
    pending, last_flush = [], monotonic()

    system_prompt = get_system_prompt()
    user_prompt = get_user_prompt(job, chunk)
    
    async for piece in llm.stream(system_prompt, user_prompt):
        pending.append(piece)

        # 50ms have passed
        if monotonic() - last_flush >= 0.05:
            await job.publish(LLMToken(section='review', text="".join(pending), chunk_index=chunk.index))
            pending.clear()
            last_flush = monotonic()

    if pending:
        await job.publish(LLMToken(section='review', text="".join(pending), chunk_index=chunk.index))
        