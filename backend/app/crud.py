from typing import List, Optional
from sqlalchemy.orm import Session
from . import models
from . import schemas


def _resolve_deps(db: Session, ids: List[int]) -> List[models.Task]:
    if not ids:
        return []
    return db.query(models.Task).filter(models.Task.id.in_(ids)).all()


def list_tasks(db: Session) -> List[models.Task]:
    return db.query(models.Task).order_by(models.Task.id).all()


def get_task(db: Session, task_id: int) -> Optional[models.Task]:
    return db.query(models.Task).filter(models.Task.id == task_id).first()


def create_task(db: Session, payload: schemas.TaskCreate) -> models.Task:
    task = models.Task(
        title=payload.title,
        description=payload.description or "",
        start_date=payload.start_date,
        end_date=payload.end_date,
        status=payload.status,
    )
    task.dependencies = _resolve_deps(db, payload.dependency_ids)
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


def update_task(db: Session, task: models.Task, payload: schemas.TaskUpdate) -> models.Task:
    data = payload.model_dump(exclude_unset=True)
    dep_ids = data.pop("dependency_ids", None)
    for k, v in data.items():
        setattr(task, k, v)
    if dep_ids is not None:
        task.dependencies = _resolve_deps(db, dep_ids)
    db.commit()
    db.refresh(task)
    return task


def delete_task(db: Session, task: models.Task) -> None:
    db.delete(task)
    db.commit()
