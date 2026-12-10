import json
import pytest
from httpx import AsyncClient

from backend.tests.test_api.conftest import upload, parse_see

# uv run pytest -s tests/test_api.py

@pytest.mark.anyio
async def test_upload_then_stream(client: AsyncClient):
    resp = await upload(client)
    assert resp.status_code == 202
    job_id = resp.json()['job_id']

    stream = await client.get(f'/api/jobs/{job_id}/stream') # awaits till the stream finishes
    assert stream.headers['content-type'].startswith('text/event-stream')
    
    events = parse_see(stream.text)
    assert [id for id, _ in events] == list(range(len(events)))
    assert events[0][1]['type'] == 'job_started'
    assert events[0][1]['filename'] == 'demo.py'
    assert events[-1][1]['type'] == 'job_done'

async def test_health(client):
    assert (await client.get("/api/health")).json() == {"status": "ok"}