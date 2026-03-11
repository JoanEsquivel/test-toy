from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel


class TodoCreate(BaseModel):
    title: str
    description: str | None = None


class TodoUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    completed: bool | None = None


class TodoResponse(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
    )

    id: str
    title: str
    description: str | None
    completed: bool
    created_at: str
    updated_at: str


class TodoListResponse(BaseModel):
    todos: list[TodoResponse]
