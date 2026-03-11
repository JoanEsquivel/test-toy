from dataclasses import dataclass


@dataclass
class Todo:
    id: str
    title: str
    description: str | None
    completed: bool
    created_at: str
    updated_at: str
