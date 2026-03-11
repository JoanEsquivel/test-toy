from datetime import UTC, datetime

from app.models.todo import Todo
from app.models.user import User


class InMemoryStore:
    """Singleton in-memory data store for users, todos, and active tokens."""

    _instance: "InMemoryStore | None" = None

    def __new__(cls) -> "InMemoryStore":
        if cls._instance is None:
            instance = super().__new__(cls)
            instance.users = {}
            instance.todos = {}
            instance.active_tokens = set()
            cls._instance = instance
        return cls._instance

    users: dict[str, User]
    todos: dict[str, Todo]
    active_tokens: set[str]

    def seed(self) -> None:
        """Seed the store with hardcoded users and sample todos."""
        self.users = {
            "testuser": User(
                id="usr-001",
                username="testuser",
                password="password123",  # noqa: S106
                display_name="Test User",
            ),
            "admin": User(
                id="usr-002",
                username="admin",
                password="admin123",  # noqa: S106
                display_name="Admin User",
            ),
        }

        now = datetime.now(tz=UTC).isoformat()
        self.todos = {
            "todo-00000001": Todo(
                id="todo-00000001",
                title="Learn Playwright basics",
                description=(
                    "Go through the Playwright documentation"
                    " and write first tests"
                ),
                completed=False,
                created_at=now,
                updated_at=now,
            ),
            "todo-00000002": Todo(
                id="todo-00000002",
                title="Set up test environment",
                description=(
                    "Configure the testing environment"
                    " with proper fixtures"
                ),
                completed=True,
                created_at=now,
                updated_at=now,
            ),
            "todo-00000003": Todo(
                id="todo-00000003",
                title="Write API tests",
                description=(
                    "Cover all REST endpoints"
                    " with automated tests"
                ),
                completed=False,
                created_at=now,
                updated_at=now,
            ),
        }
        self.active_tokens = set()

    def reset(self) -> None:
        """Reset the store and re-seed."""
        self.seed()

    def add_token(self, token: str) -> None:
        self.active_tokens.add(token)

    def remove_token(self, token: str) -> None:
        self.active_tokens.discard(token)

    def is_token_active(self, token: str) -> bool:
        return token in self.active_tokens

    def get_user(self, username: str) -> User | None:
        return self.users.get(username)

    def get_all_todos(self) -> list[Todo]:
        return list(self.todos.values())

    def get_todo(self, todo_id: str) -> Todo | None:
        return self.todos.get(todo_id)

    def add_todo(self, todo: Todo) -> None:
        self.todos[todo.id] = todo

    def update_todo(self, todo_id: str, todo: Todo) -> None:
        self.todos[todo_id] = todo

    def delete_todo(self, todo_id: str) -> bool:
        if todo_id in self.todos:
            del self.todos[todo_id]
            return True
        return False


store = InMemoryStore()
