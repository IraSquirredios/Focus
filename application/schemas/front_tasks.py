from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict


class FrontContact(BaseModel):
    title: str | None = None
    value: str | None = None


class FrontAuthor(BaseModel):
    profile_id: str | None = None
    first_name: str | None = None
    last_name: str | None = None
    middle_name: str | None = None
    contact_phone: list[FrontContact] = []
    contact_email: list[FrontContact] = []


class FrontAssignee(BaseModel):
    assignee_id: str | None = None
    assignee_type: str | None = None
    profile_id: str | None = None
    first_name: str | None = None
    last_name: str | None = None
    middle_name: str | None = None
    contact_phone: list[FrontContact] = []
    contact_email: list[FrontContact] = []


class FrontProcess(BaseModel):
    process_id: str | None = None
    process_key: str | None = None
    title: str | None = None
    description: str | None = None


class FrontAttachment(BaseModel):
    attachment_id: str | None = None
    title: str | None = None
    url: str | None = None
    attachment_type: str | None = None
    content_type: str | None = None
    created_date: datetime | None = None
    modified_date: datetime | None = None


class FrontTask(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    task_id: str | None = None
    status: str | None = None
    task_key: str | None = None
    title: str | None = None
    description: str | None = None
    author: FrontAuthor | None = None
    assignee: list[FrontAssignee] = []
    process: FrontProcess | None = None
    fields: dict[str, Any] = {}
    attachments: list[FrontAttachment] = []
    created_date: datetime | None = None
    modified_date: datetime | None = None


class FrontDetail(BaseModel):
    code: str | None = None
    message: str | None = None


class FrontInfo(BaseModel):
    api_version: str = ""
    count: int = 0
    total: int = 0
    page: int = 0
    page_size: int = 0


class FrontTaskListResponse(BaseModel):
    detail: FrontDetail | None = None
    data: list[FrontTask]
    info: FrontInfo = FrontInfo()
