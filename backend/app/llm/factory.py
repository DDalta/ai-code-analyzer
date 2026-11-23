'''Pick AI provider from settings.'''

from app.config import settings, BASE_DIR
from app.llm.base import LLMClient
from app.llm.fake_client import FakeClient

def get_llm_client() -> LLMClient:
    if settings.llm.provider == 'fake':
        return FakeClient()
    elif settings.llm.provider == 'google':
        if not settings.llm.api_key:
            raise  RuntimeError(f'LLM_PROVIDER {settings.llm.provider} but API key is not set.')

        from app.llm.gemini_client import GeminiClient

        return GeminiClient(
            api_key=settings.llm.api_key.get_secret_value(),
            model=settings.llm.model,
            max_tokens=settings.llm.max_tokens
        )
    elif settings.llm.provider == 'anthropic':
        if not settings.llm.api_key:
            raise  RuntimeError(f'LLM_PROVIDER {settings.llm.provider} but API key is not set.')

        from app.llm.anthropic_client import AnthropicClient

        return AnthropicClient(
            api_key=settings.llm.api_key.get_secret_value(),
            model=settings.llm.model,
            max_tokens=settings.llm.max_tokens
        )
