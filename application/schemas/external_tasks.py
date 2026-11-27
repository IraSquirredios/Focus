from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Any


class FIO(BaseModel):
    name: str | None = None
    surname: str | None = None
    middlename: str | None = None


class Contacts(BaseModel):
    email: str | None = None
    phone: int | str | None = None


class User(BaseModel):
    id: str
    user_name: str | None = None
    fio: FIO | None = None
    contacts: Contacts | None = None
    full_name: str | None = None
    teams: list[Any] = []


class Process(BaseModel):
    id: str
    key: str | None = None
    name: str | None = None
    description: str | None = None
    teams: list[Any] = []
    progress_id: str | None = None
    node_id: str


class Status(BaseModel):
    id: str
    name: str | None = None
    color: str | None = None
    description: str | None = None


class Address(BaseModel):
    city: str | None = None
    postcode: str | None = None
    street: str | None = None
    house: str | None = None
    apartments: str | None = None
    entrance: str | None = None
    floor: str | None = None
    lat: str | None = None
    lon: str | None = None


class TimePoint(BaseModel):
    hours: int | None = None
    minutes: int | None = None
    seconds: int | None = None


class CustomFields(BaseModel):
    model_config = ConfigDict(extra="allow")

    cf_deadline: str | None = None
    cf_address: Address | None = None
    cf_timepickerrange: Any = None


class Task(BaseModel):
    id: str | None = None
    key: str | None = None
    title: str | None = None
    description: str | None = None
    author: User | None = None
    assignee: User | None = None
    process: Process
    status: Status | None = None
    custom_fields: CustomFields = CustomFields()
    attachments: Any = []
    created_at: datetime
    updated_at: datetime | None = None


class TaskListResponse(BaseModel):
    data: list[Task]
    detail: list[dict] = []
