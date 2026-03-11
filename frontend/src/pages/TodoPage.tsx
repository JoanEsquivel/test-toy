import { useCallback, useEffect, useRef, useState } from "react";
import { Pencil, Trash2, Plus, Check, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { todoService } from "@/services/todo.service";
import type { Todo } from "@/types/todo";

const CACHE_KEY = "todos-cache";

function getCachedTodos(): Todo[] | null {
  try {
    const cached = sessionStorage.getItem(CACHE_KEY);
    return cached ? JSON.parse(cached) : null;
  } catch {
    return null;
  }
}

function setCachedTodos(todos: Todo[]) {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(todos));
  } catch {
    // ignore storage errors
  }
}

export function TodoPage() {
  const [todos, setTodos] = useState<Todo[]>(() => getCachedTodos() ?? []);
  const [loading, setLoading] = useState(() => getCachedTodos() === null);
  const [error, setError] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [titleError, setTitleError] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");

  const addInputRef = useRef<HTMLInputElement>(null);
  const editInputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<Map<string, HTMLLIElement>>(new Map());
  const editCancelledRef = useRef(false);

  const announce = useCallback((message: string) => {
    setAnnouncement("");
    // Use requestAnimationFrame to ensure the empty string is committed first
    requestAnimationFrame(() => {
      setAnnouncement(message);
    });
  }, []);

  const fetchTodos = useCallback(() => {
    setLoading(true);
    setError(null);
    let cancelled = false;
    todoService
      .getTodos()
      .then((freshTodos) => {
        if (!cancelled) {
          setTodos(freshTodos);
          setCachedTodos(freshTodos);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError("Failed to load todos. Please try again.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return fetchTodos();
  }, [fetchTodos]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) {
      setTitleError(true);
      return;
    }
    setTitleError(false);
    const todo = await todoService.createTodo({ title: trimmed });
    const updated = [...todos, todo];
    setTodos(updated);
    setCachedTodos(updated);
    setNewTitle("");
    addInputRef.current?.focus();
    announce(`Added todo: ${todo.title}`);
  };

  const handleToggle = async (todo: Todo) => {
    const updatedTodo = await todoService.updateTodo(todo.id, {
      completed: !todo.completed,
    });
    const updated = todos.map((t) => (t.id === updatedTodo.id ? updatedTodo : t));
    setTodos(updated);
    setCachedTodos(updated);
    announce(
      `Todo "${updatedTodo.title}" marked as ${updatedTodo.completed ? "completed" : "not completed"}`
    );
  };

  const startEdit = (todo: Todo) => {
    setEditingId(todo.id);
    setEditTitle(todo.title);
  };

  useEffect(() => {
    if (editingId) {
      editInputRef.current?.focus();
      editInputRef.current?.select();
    }
  }, [editingId]);

  const saveEdit = async (id: string) => {
    const trimmed = editTitle.trim();
    if (!trimmed) {
      cancelEdit();
      return;
    }
    const updatedTodo = await todoService.updateTodo(id, { title: trimmed });
    const updated = todos.map((t) => (t.id === updatedTodo.id ? updatedTodo : t));
    setTodos(updated);
    setCachedTodos(updated);
    setEditingId(null);
    announce(`Updated todo: ${updatedTodo.title}`);
  };

  const cancelEdit = () => {
    editCancelledRef.current = true;
    setEditingId(null);
    setEditTitle("");
  };

  const handleEditKeyDown = (e: React.KeyboardEvent, id: string) => {
    if (e.key === "Enter") {
      e.preventDefault();
      saveEdit(id);
    } else if (e.key === "Escape") {
      e.preventDefault();
      cancelEdit();
    }
  };

  const confirmDelete = async (id: string) => {
    const todo = todos.find((t) => t.id === id);
    const todoIndex = todos.findIndex((t) => t.id === id);
    await todoService.deleteTodo(id);
    const updated = todos.filter((t) => t.id !== id);
    setTodos(updated);
    setCachedTodos(updated);
    setDeletingId(null);
    announce(`Deleted todo: ${todo?.title}`);

    // Focus adjacent item
    if (updated.length > 0) {
      const focusIndex = Math.min(todoIndex, updated.length - 1);
      const focusId = updated[focusIndex].id;
      requestAnimationFrame(() => {
        itemRefs.current.get(focusId)?.focus();
      });
    }
  };

  return (
    <div data-testid="todos-page">
      <h1 className="text-3xl font-bold text-foreground mb-6">Todos</h1>

      <form onSubmit={handleAdd} className="flex gap-2 mb-6">
        <div className="flex-1">
          <Input
            ref={addInputRef}
            data-testid="todo-add-input"
            placeholder="What needs to be done?"
            value={newTitle}
            onChange={(e) => {
              setNewTitle(e.target.value);
              if (titleError) setTitleError(false);
            }}
            aria-invalid={titleError}
            aria-describedby={titleError ? "add-todo-error" : undefined}
          />
          {titleError && (
            <p id="add-todo-error" className="text-sm text-destructive mt-1">
              Title is required
            </p>
          )}
        </div>
        <Button type="submit" data-testid="todo-add-button">
          <Plus className="h-4 w-4" />
          Add
        </Button>
      </form>

      {loading ? (
        <div data-testid="todo-skeleton" className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
              <Skeleton className="h-4 w-4 rounded" />
              <Skeleton className="flex-1 h-5" />
              <Skeleton className="h-8 w-8 rounded" />
              <Skeleton className="h-8 w-8 rounded" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div role="alert" data-testid="todo-error" className="rounded-lg border border-destructive bg-destructive/10 p-4 text-center">
          <p className="text-destructive mb-3">{error}</p>
          <Button variant="outline" onClick={fetchTodos}>
            Try again
          </Button>
        </div>
      ) : todos.length === 0 ? (
        <p className="text-muted-foreground text-center py-8">No todos yet</p>
      ) : (
        <ul role="list" className="space-y-2">
          {todos.map((todo) => (
            <li
              key={todo.id}
              data-testid={`todo-item-${todo.id}`}
              ref={(el) => {
                if (el) itemRefs.current.set(todo.id, el);
                else itemRefs.current.delete(todo.id);
              }}
              tabIndex={-1}
              className="flex items-center gap-3 rounded-lg border border-border bg-card p-3"
            >
              <input
                type="checkbox"
                data-testid={`todo-toggle-${todo.id}`}
                checked={todo.completed}
                onChange={() => handleToggle(todo)}
                aria-label={`Mark "${todo.title}" as ${todo.completed ? "not completed" : "completed"}`}
                className="h-4 w-4 rounded border-border"
              />

              {editingId === todo.id ? (
                <Input
                  ref={editInputRef}
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  onKeyDown={(e) => handleEditKeyDown(e, todo.id)}
                  onBlur={() => {
                    if (editCancelledRef.current) {
                      editCancelledRef.current = false;
                      return;
                    }
                    saveEdit(todo.id);
                  }}
                  className="flex-1"
                  aria-label="Edit todo title"
                />
              ) : (
                <span
                  className={`flex-1 ${todo.completed ? "line-through text-muted-foreground" : ""}`}
                >
                  {todo.title}
                </span>
              )}

              {deletingId === todo.id ? (
                <span className="flex items-center gap-1">
                  <span className="text-sm text-muted-foreground">Delete?</span>
                  <Button
                    variant="destructive"
                    size="icon"
                    onClick={() => confirmDelete(todo.id)}
                    aria-label="Confirm delete"
                    className="h-8 w-8"
                  >
                    <Check className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setDeletingId(null)}
                    aria-label="Cancel delete"
                    className="h-8 w-8"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    data-testid={`todo-edit-button-${todo.id}`}
                    onClick={() => startEdit(todo)}
                    aria-label={`Edit "${todo.title}"`}
                    className="h-8 w-8"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    data-testid={`todo-delete-button-${todo.id}`}
                    onClick={() => setDeletingId(todo.id)}
                    aria-label={`Delete "${todo.title}"`}
                    className="h-8 w-8"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}

      <div aria-live="polite" className="sr-only">
        {announcement}
      </div>
    </div>
  );
}
