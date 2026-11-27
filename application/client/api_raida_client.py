import asyncio
import time
from uuid import UUID

from fastapi import HTTPException

from application.client.base import ExternalApi
from application.schemas.external_tasks import Task, TaskListResponse
from application.client.mock_id import mock_id

class TaskClient(ExternalApi):
    def __init__(self):
        super().__init__()
        self._user_id: UUID | None = None
        self._node_id: UUID | None = None
        self._cache_expires_at: float = 0.0
        self._user_lock = asyncio.Lock()
        self._node_lock = asyncio.Lock()

    async def _get_user_id(self, account_id) -> UUID:
        try:
            user_id = UUID(mock_id[str(account_id)])
            return user_id
        except KeyError as e:
            raise HTTPException(detail="неверный id", status_code=400)
        # if self._user_id is not None:
        #     return self._user_id
        # async with self._user_lock:
        #     if self._user_id is not None:
        #         return self._user_id
        #     user = await self.get("/api/users/me")
        #     self._user_id = UUID(user["data"]["id"])
        #     return self._user_id

    async def _get_node_id(self, account_id) -> UUID:
        if self._node_id is not None and time.monotonic() < self._cache_expires_at:
            return self._node_id
        async with self._node_lock:
            if self._node_id is not None and time.monotonic() < self._cache_expires_at:
                return self._node_id
            user_id = await self._get_user_id(account_id)
            node = await self.get("/api/nodes/", params={"user_id": str(user_id)})
            self._node_id = node["data"][0]["id"]
            self._cache_expires_at = time.monotonic() + 300
            return self._node_id

    async def get_tasks(self, account_id):
        node_id = await self._get_node_id(account_id)
        user_id = await self._get_user_id(account_id)
        raw = await self.post(f"/api/tasks/rql/{node_id}", json={"rql": f"assignee.id = '{user_id}'"})
        response = TaskListResponse.model_validate(raw)
        return response
