import json
import pytest
from collections.abc import AsyncGenerator
from httpx import ASGITransport, AsyncClient, Response

from app.llm.factory import get_llm_client
from app.llm.fake_client import FakeClient
from app.main import app

pytest_plugins = [
    'anyio'
]

@pytest.fixture(scope='session')
def anyio_backend():
    return 'asyncio'

@pytest.fixture
async def client() -> AsyncGenerator[AsyncClient]:
    app.dependency_overrides[get_llm_client] = lambda: FakeClient()
    # sets up an asynchronous test client to send HTTP requests directly to FastAPI
    async with AsyncClient(transport=ASGITransport(app=app), base_url='http://test') as ac:
        yield ac
    # clean up after test runs
    app.dependency_overrides.clear()

async def upload(
        client: AsyncClient, 
        name: str = 'demo.py', 
        content: bytes = b'def f():\n return 1\n'
        ) -> Response:

    return await client.post('api/jobs', files={'file': (name, content)})

def parse_see(body: str) -> list[tuple[int, dict]]:
    parsed = []
    for event in body.strip().split("\n\n"):
        # separate all fields into one dictionary
        fields = dict(line.split(': ', 1) for line in event.splitlines())
        # creates tuple (id, data)
        parsed.append((int(fields['id']), json.loads(fields['data'])))
    return parsed

