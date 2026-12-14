'''
Fake AI client. Streams a pre-written review a few words at a time.
'''

import asyncio
import re
from collections.abc import AsyncIterable

from app.llm.base import LLMClient

FAKE_REVIEW = '''## Review (fake AI)

This is a canned response from the fake client. It shows that your upload made it all the way through the pipeline and came back as a stream.

- **[severity: low]** Example finding one: a function could use a clearer name.
- **[severity: medium]** Example finding two: an error case is not handled.
- **[severity: high]** Example finding three: user input is used without validation.

Switch LLM_PROVIDER to a real provider to get a real review.

'''

class FakeClient(LLMClient):
    def __init__(self, delay: float = 0.01):
        self.delay = delay

    async def stream(self, system_prompt: str, user_prompt: str) -> AsyncIterable[str]:
        yield f'(received {len(user_prompt)} characters of prompt)\n\n'
        for piece in re.findall(r'\S+\s*', FAKE_REVIEW): # one word + its spaces
            await asyncio.sleep(self.delay)
            yield piece