from typing import cast

from fastapi import Request
from application.client.api_raida_client import TaskClient


def get_task_client(request: Request) -> TaskClient:
    return cast(TaskClient, request.app.state.task_client)

