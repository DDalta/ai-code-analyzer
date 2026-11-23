from google import genai
from google.genai.types import GenerateContentConfig
from collections.abc import AsyncIterable

from app.llm.base import LLMClient
from app.core.exceptions import LLMError

class GeminiClient(LLMClient):
    def __init__(self, api_key: str, model: str, max_tokens = 1500, temperature = 0.7):
        self._client = genai.Client(api_key=api_key)
        self._model = model
        self._max_tokens = max_tokens
        self._temperature = temperature

    async def stream(self, system_prompt: str, user_prompt: str) -> AsyncIterable[str]:
        try:
            generation_config = GenerateContentConfig(
                system_instruction=system_prompt,
                max_output_tokens=self._max_tokens,
                temperature=self._temperature
            )
            response_stream = await self._client.aio.models.generate_content_stream(
                model=self._model,
                contents=user_prompt,
                config=generation_config
            )

            async for stream in response_stream:
                yield stream.text
        except Exception as e:
            raise LLMError(str(e)) from e