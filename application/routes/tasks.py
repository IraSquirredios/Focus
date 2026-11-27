from uuid import UUID

from fastapi import APIRouter, Depends

from application.client.api_raida_client import TaskClient
from application.dependency.deps import get_task_client
from application.mapper.tasks import TaskMapper
from application.schemas.front_tasks import FrontTaskListResponse, FrontInfo, FrontTask, FrontDetail

router = APIRouter(tags=["tasks"])


@router.get("/{account_id}/tasks/", response_model=FrontTaskListResponse)
async def list_tasks(
        account_id: UUID,
        limit: int = 30,
        offset: int = 0,
        api: TaskClient = Depends(get_task_client),
) -> FrontTaskListResponse:
    all_tasks = await api.get_tasks(account_id)
    mapper = TaskMapper()
    tasks_list = mapper.list_to_frontend(all_tasks, limit, offset)

    return tasks_list

