import uuid
from datetime import UTC, datetime

from fastapi import APIRouter, Depends, HTTPException, Response

from app.dependencies import get_current_user
from app.models.todo import Todo
from app.schemas.todos import TodoCreate, TodoListResponse, TodoResponse, TodoUpdate
from app.store.memory import store

router = APIRouter(
    prefix="/api/v1/todos",
    tags=["todos"],
    dependencies=[Depends(get_current_user)],
)


def _todo_to_response(todo: Todo) -> TodoResponse:
    return TodoResponse(
        id=todo.id,
        title=todo.title,
        description=todo.description,
        completed=todo.completed,
        created_at=todo.created_at,
        updated_at=todo.updated_at,
    )


@router.get("/")
def list_todos() -> TodoListResponse:
    todos = store.get_all_todos()
    return TodoListResponse(todos=[_todo_to_response(t) for t in todos])


@router.post("/", status_code=201)
def create_todo(body: TodoCreate) -> TodoResponse:
    now = datetime.now(tz=UTC).isoformat()
    todo_id = f"todo-{uuid.uuid4().hex[:8]}"
    todo = Todo(
        id=todo_id,
        title=body.title,
        description=body.description,
        completed=False,
        created_at=now,
        updated_at=now,
    )
    store.add_todo(todo)
    return _todo_to_response(todo)


@router.get("/{todo_id}")
def get_todo(todo_id: str) -> TodoResponse:
    todo = store.get_todo(todo_id)
    if not todo:
        raise HTTPException(status_code=404, detail="Todo not found")
    return _todo_to_response(todo)


@router.put("/{todo_id}")
def update_todo(todo_id: str, body: TodoUpdate) -> TodoResponse:
    todo = store.get_todo(todo_id)
    if not todo:
        raise HTTPException(status_code=404, detail="Todo not found")

    now = datetime.now(tz=UTC).isoformat()
    updated = Todo(
        id=todo.id,
        title=body.title if body.title is not None else todo.title,
        description=body.description if body.description is not None else todo.description,
        completed=body.completed if body.completed is not None else todo.completed,
        created_at=todo.created_at,
        updated_at=now,
    )
    store.update_todo(todo_id, updated)
    return _todo_to_response(updated)


@router.delete("/{todo_id}", status_code=204)
def delete_todo(todo_id: str) -> Response:
    if not store.delete_todo(todo_id):
        raise HTTPException(status_code=404, detail="Todo not found")
    return Response(status_code=204)
