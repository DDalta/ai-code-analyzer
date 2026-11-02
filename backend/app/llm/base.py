from abc import ABC, abstractmethod
from collections.abc import AsyncIterable

class LLMClient(ABC):
    @abstractmethod
    def stream(self, system_prompt: str, user_prompt: str) -> AsyncIterable[str]:
        pass