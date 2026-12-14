'''
The event contract: every message the server streams to the browser.

Each event is a small JSON object with a `type`.
'''

from typing import Literal
from pydantic import BaseModel

class JobCreated(BaseModel):
    type: Literal['job_created'] = 'job_created'
    job_id: str

class JobStarted(BaseModel):
    type: Literal['job_started'] = 'job_started'
    job_id: str
    filename: str
    language: str
    total_chunks: int

class ChunkStarted(BaseModel):
    '''Before a chunk is sent to the LLM'''
    type: Literal['chunk_started'] = 'chunk_started'
    chunk_index: int
    start_line: int
    end_line: int

class LLMToken(BaseModel):
    '''A piece of the LLM response.'''
    type: Literal['llm_token'] = 'llm_token'
    section: str = 'review'
    text: str
    chunk_index: int

class ChunkError(BaseModel):
    '''Single chunk results in an error'''
    type: Literal['chunk_error'] = 'chunk_error'
    chunk_index: int
    message: str

class ChunkDone(BaseModel):
    '''Chunk analysis finished'''
    type: Literal['chunk_done'] = 'chunk_done'
    chunk_index: int

class JobDone(BaseModel):
    type: Literal['job_done'] = 'job_done'

class JobCancelled(BaseModel):
    '''User cancels the analysis'''
    type: Literal['job_cancelled'] = 'job_cancelled'

class ErrorEvent(BaseModel):
    '''Error event to show the front end'''
    type: Literal['job_error'] = 'job_error'
    code: str
    message: str