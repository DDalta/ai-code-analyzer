import asyncio

from app.llm.base import LLMClient
from app.core.exceptions import JobNotFound
from app.services.job_pipeline import run_job_pipeline
from app.services.job import Job

class JobManager:
    def __init__(self):
        self._jobs: dict[str, Job] = {}

    def create(self, filename: str, content: str, language: str) -> Job:
        job = Job(filename=filename, content=content, language=language)
        self._jobs[job.id] = job
        return job

    def get(self, job_id: str) -> Job:
        job = self._jobs.get(job_id)
        if job is None:
            raise JobNotFound(f'Job {job_id} does not exist or has expired.')
        return job

    def start(self, job: Job, llm: LLMClient) -> None:
        job.task = asyncio.create_task(run_job_pipeline(job, llm))

    def cancel(self, job_id: str) -> None:
        job = self._jobs.get(job_id)
        if job is None:
            raise JobNotFound(f'Job {job_id} does not exist or has expired.')
        if job.status == "running":
            job.task.cancel()

job_manager = JobManager()