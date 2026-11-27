from datetime import datetime
from typing import Any
from uuid import UUID

from application.schemas.external_tasks import Task
from application.schemas.front_tasks import (
    FrontTask,
    FrontAuthor,
    FrontAttachment,
    FrontAssignee,
    FrontDetail,
    FrontContact,
    FrontInfo,
    FrontProcess,
    FrontTaskListResponse,
)


def _to_str(value: Any) -> str | None:
    if value is None:
        return None
    if isinstance(value, UUID):
        return str(value)
    return str(value)


def _dt(value: Any) -> datetime | None:
    if value is None:
        return None
    if isinstance(value, datetime):
        return value
    try:
        return datetime.fromisoformat(str(value).replace("Z", "+00:00"))
    except (ValueError, TypeError):
        return None


class TaskMapper:
    def to_frontend(self, task: Task):
        return FrontTask(
            task_id=_to_str(getattr(task, "id", None)),
            status=self._map_status(task.status),
            task_key=getattr(task, "key", None),
            title=getattr(task, "title", None),
            description=getattr(task, "description", None),
            author=self._map_author(getattr(task, "author", None)),
            assignee=self._map_assignees(getattr(task, "assignee", None)),
            process=self._map_process(getattr(task, "process", None)),
            fields=self._map_fields(getattr(task, "custom_fields", None)),
            attachments=self._map_attachments(getattr(task, "attachments", None) or []),
            created_date=_dt(getattr(task, "created_at", None)),
            modified_date=_dt(getattr(task, "updated_at", None)),
        )

    def _map_status(self, status) -> str | None:
        if status is None:
            return None
        if isinstance(status, str):
            return status
        return getattr(status, "name", None) or _to_str(getattr(status, "id", None))

    def _map_author(self, user) -> FrontAuthor | None:
        if user is None:
            return None
        fio = getattr(user, "fio", None)
        contacts = getattr(user, "contacts", None)
        return FrontAuthor(
            profile_id=_to_str(getattr(user, "id", None)),
            first_name=getattr(fio, "name", None) if fio else None,
            last_name=getattr(fio, "surname", None) if fio else None,
            middle_name=getattr(fio, "middlename", None) if fio else None,
            contact_phone=self._map_contact(contacts, "phone"),
            contact_email=self._map_contact(contacts, "email"),
        )

    def _map_contact(self, contacts, kind: str) -> list[FrontContact]:
        if contacts is None:
            return []
        value = getattr(contacts, kind, None)
        if value in (None, "", []):
            return []
        if isinstance(value, list):
            return [FrontContact(title=None, value=str(v)) for v in value if v]
        return [FrontContact(title=None, value=str(value))]

    def _map_assignees(self, assignee) -> list[FrontAssignee]:
        if assignee is None:
            return []
        items = assignee if isinstance(assignee, list) else [assignee]
        return [self._map_assignee(a) for a in items if a is not None]

    def _map_assignee(self, a) -> FrontAssignee:
        if isinstance(a, dict):
            return FrontAssignee(**{k: v for k, v in a.items() if k in FrontAssignee.model_fields})

        fio = getattr(a, "fio", None)
        contacts = getattr(a, "contacts", None)
        uid = _to_str(getattr(a, "id", None))
        return FrontAssignee(
            assignee_id=uid,
            assignee_type="profile",
            profile_id=uid,
            first_name=getattr(fio, "name", None) if fio else None,
            last_name=getattr(fio, "surname", None) if fio else None,
            middle_name=getattr(fio, "middlename", None) if fio else None,
            contact_phone=self._map_contact(contacts, "phone"),
            contact_email=self._map_contact(contacts, "email"),
        )

    def _map_process(self, process) -> FrontProcess | None:
        if process is None:
            return None
        return FrontProcess(
            process_id=_to_str(getattr(process, "id", None)),
            process_key=getattr(process, "key", None),
            title=getattr(process, "name", None),
            description=getattr(process, "description", None),
        )

    def _map_fields(self, custom_fields) -> dict[str, Any]:
        if custom_fields is None:
            return {}
        if isinstance(custom_fields, dict):
            return custom_fields
        try:
            return custom_fields.model_dump(exclude_none=False, by_alias=False)
        except AttributeError:
            return dict(custom_fields)

    def _map_attachments(self, attachments) -> list[FrontAttachment]:
        result: list[FrontAttachment] = []
        for att in attachments or []:
            if isinstance(att, dict):
                result.append(FrontAttachment(**{
                    k: v for k, v in att.items() if k in FrontAttachment.model_fields
                }))
                continue
            result.append(FrontAttachment(
                attachment_id=_to_str(getattr(att, "attachment_id", None) or getattr(att, "id", None)),
                title=getattr(att, "title", None),
                url=getattr(att, "url", None),
                attachment_type=getattr(att, "attachment_type", None),
                content_type=getattr(att, "content_type", None),
                created_date=_dt(getattr(att, "created_date", None) or getattr(att, "created_at", None)),
                modified_date=_dt(getattr(att, "modified_date", None) or getattr(att, "updated_at", None)),
            ))
        return result

    def list_to_frontend(self, response, limit, offset) -> FrontTaskListResponse:
        detail_raw = getattr(response, "detail", None) or []
        detail = None
        if isinstance(detail_raw, dict):
            detail = FrontDetail(**detail_raw)
        elif detail_raw:
            first = detail_raw[0] if isinstance(detail_raw[0], dict) else {}
            detail = FrontDetail(**{k: v for k, v in first.items() if k in FrontDetail.model_fields})

        data = [self.to_frontend(t) for t in (getattr(response, "data", None) or [])]
        page_data = data[offset: offset + limit]
        return FrontTaskListResponse(
            detail=detail,
            data=page_data,
            info=FrontInfo(
                api_version="",
                count=len(page_data),
                total=len(data),
                page=offset,
                page_size=limit,
            ),
        )
