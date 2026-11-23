from anthropic import AsyncAnthropic
from collections.abc import AsyncIterable

from app.llm.base import LLMClient
from app.core.exceptions import LLMError

class AnthropicClient(LLMClient):
    def __init__(self, api_key: str, model: str, max_tokens = 1500, temperature = 0.7):
        self._client = AsyncAnthropic(api_key=api_key)
        self._model = model
        self._max_tokens = max_tokens
        self._temperature = temperature
    
    async def stream(self, system_prompt: str, user_prompt: str) -> AsyncIterable[str]:
        try:
            async with self._client.messages.stream(
                model=self._model,
                max_tokens=self._max_tokens,
                system=system_prompt,
                messages=[{"role": "user", "content": user_prompt}]
            ) as response_stream:
                async for text in response_stream.text_stream:
                    yield text
        except Exception as e:
            raise LLMError(str(e)) from e