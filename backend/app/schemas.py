from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict
from .models import Status


class TaskBase(BaseModel):
    title: str
    description: Optional[str] = ""
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    status: Status = Status.TODO


class TaskCreate(TaskBase):
    dependency_ids: List[int] = []


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    status: Optional[Status] = None
    dependency_ids: Optional[List[int]] = None


class TaskRef(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    title: str


class Task(TaskBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    dependencies: List[TaskRef] = []
