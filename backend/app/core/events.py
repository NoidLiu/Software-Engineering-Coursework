import asyncio
from collections import defaultdict
from typing import Awaitable, Callable, Dict, List

from structlog import get_logger

EventPayload = dict
EventListener = Callable[[str, EventPayload], Awaitable[None]]


class EventBus:
    def __init__(self) -> None:
        self._listeners: Dict[str, List[EventListener]] = defaultdict(list)
        self._running = False
        self._lock = asyncio.Lock()
        self.logger = get_logger().bind(component="event_bus")

    async def start(self) -> None:
        async with self._lock:
            if self._running:
                return
            self._running = True
            self.logger.info("event_bus.started")

    async def stop(self) -> None:
        async with self._lock:
            if not self._running:
                return
            self._running = False
            self.logger.info("event_bus.stopped")

    async def aclose(self) -> None:
        async with self._lock:
            self._listeners.clear()

    async def publish(self, topic: str, payload: EventPayload) -> None:
        if not self._running:
            await self.start()
        self.logger.info("event_bus.publish", topic=topic, payload=payload)
        listeners = list(self._listeners.get(topic, []))
        for listener in listeners:
            try:
                await listener(topic, payload)
            except Exception as exc:
                self.logger.exception("event_bus.listener_error", topic=topic, error=str(exc))

    def subscribe(self, topic: str, listener: EventListener) -> None:
        self._listeners[topic].append(listener)
        self.logger.info("event_bus.subscribed", topic=topic, listener=getattr(listener, "__name__", "anonymous"))


event_bus = EventBus()

