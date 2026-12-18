import asyncio
import uuid

from pydantic import BaseModel

TERMINAL_STATUSES = {'completed', 'failed', 'cancelled'}

class Job:
    def __init__(self, filename: str, content: str, language: str):
        self.id = uuid.uuid4().hex
        self.filename = filename
        self.content = content
        self.language = language
        self.status = 'running'
        self.events: list[dict] = []
        self.task: asyncio.Task | None = None # keep a reference to the asyncio task since asyncio only keeps a weak reference

        # this is a concurrency primitive 
        # lets asyncio wait for a specific state change on a shared resource while safely holding safely holding or releasing exclusive access to it
        self._condition = asyncio.Condition()

    @property
    def finished(self) -> bool:
        return self.status in TERMINAL_STATUSES

    async def publish(self, event: BaseModel) -> None:
        '''Publish an event and notify any readers.'''
        async with self._condition:
            self.events.append(event.model_dump(mode="json"))
            self._condition.notify_all()

    async def finish(self, status: str) -> None:
        '''Mark the job finished so readers know when to stop'''
        async with self._condition:
            self.status = status
            self._condition.notify_all()

    async def subscribe(self, start: int = 0):
        '''Readers will subscribe to this job. Yield (event_id, event) starting at index `start` in event list. 
        Stream all events till reader is caught up then wait for new events. Ends once job is finished'''
        next_index = start
        while True:
            async with self._condition:
                # Wait till there are more events to send to reader or the job is finished
                await self._condition.wait_for(
                    lambda: len(self.events) > next_index or self.finished
                )
                batch = self.events[next_index:]
            for offset, event in enumerate(batch):
                yield next_index + offset, event
            next_index += len(batch)
            if self.finished and next_index >= len(self.events):
                return