import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { TodoPage } from "@/pages/TodoPage";
import type { Todo } from "@/types/todo";

const sampleTodos: Todo[] = [
  {
    id: "1",
    title: "Buy groceries",
    description: null,
    completed: false,
    createdAt: "2026-01-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "2",
    title: "Walk the dog",
    description: null,
    completed: true,
    createdAt: "2026-01-02T00:00:00Z",
    updatedAt: "2026-01-02T00:00:00Z",
  },
];

const mockGetTodos = vi.fn<() => Promise<Todo[]>>();
const mockCreateTodo = vi.fn();
const mockUpdateTodo = vi.fn();
const mockDeleteTodo = vi.fn();

vi.mock("@/services/todo.service", () => ({
  todoService: {
    getTodos: (...args: unknown[]) => mockGetTodos(...(args as [])),
    createTodo: (...args: unknown[]) => mockCreateTodo(...args),
    updateTodo: (...args: unknown[]) => mockUpdateTodo(...args),
    deleteTodo: (...args: unknown[]) => mockDeleteTodo(...args),
  },
}));

function renderTodoPage() {
  return render(
    <MemoryRouter>
      <TodoPage />
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  sessionStorage.clear();
  mockGetTodos.mockResolvedValue(sampleTodos);
  mockCreateTodo.mockImplementation(async (data: { title: string }) => ({
    id: "3",
    title: data.title,
    description: null,
    completed: false,
    createdAt: "2026-01-03T00:00:00Z",
    updatedAt: "2026-01-03T00:00:00Z",
  }));
  mockUpdateTodo.mockImplementation(async (id: string, data: Record<string, unknown>) => {
    const todo = sampleTodos.find((t) => t.id === id);
    return { ...todo, ...data };
  });
  mockDeleteTodo.mockResolvedValue(undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("TodoPage", () => {
  it("renders with heading and data-testid", async () => {
    renderTodoPage();

    expect(screen.getByTestId("todos-page")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Todos");
  });

  it("displays existing todos from API", async () => {
    renderTodoPage();

    expect(await screen.findByTestId("todo-item-1")).toBeInTheDocument();
    expect(screen.getByTestId("todo-item-2")).toBeInTheDocument();
    expect(screen.getByText("Buy groceries")).toBeInTheDocument();
    expect(screen.getByText("Walk the dog")).toBeInTheDocument();
  });

  it("adds a new todo", async () => {
    const user = userEvent.setup();
    renderTodoPage();

    await screen.findByTestId("todo-item-1");

    const input = screen.getByTestId("todo-add-input");
    const addBtn = screen.getByTestId("todo-add-button");

    await user.type(input, "New todo");
    await user.click(addBtn);

    expect(mockCreateTodo).toHaveBeenCalledWith({ title: "New todo" });
    expect(await screen.findByTestId("todo-item-3")).toBeInTheDocument();
    expect(screen.getByText("New todo")).toBeInTheDocument();
    // Input should be cleared
    expect(input).toHaveValue("");
  });

  it("validates title is required on add", async () => {
    const user = userEvent.setup();
    renderTodoPage();

    await screen.findByTestId("todo-item-1");

    const addBtn = screen.getByTestId("todo-add-button");
    await user.click(addBtn);

    expect(mockCreateTodo).not.toHaveBeenCalled();
    expect(screen.getByText("Title is required")).toBeInTheDocument();
    expect(screen.getByTestId("todo-add-input")).toHaveAttribute("aria-invalid", "true");
  });

  it("toggles todo completion", async () => {
    const user = userEvent.setup();
    renderTodoPage();

    await screen.findByTestId("todo-item-1");

    const checkbox = screen.getByTestId("todo-toggle-1");
    await user.click(checkbox);

    expect(mockUpdateTodo).toHaveBeenCalledWith("1", { completed: true });
  });

  it("shows completed todos with strikethrough", async () => {
    renderTodoPage();

    await screen.findByTestId("todo-item-2");

    const item2 = screen.getByTestId("todo-item-2");
    const completedText = within(item2).getByText("Walk the dog");
    expect(completedText.className).toContain("line-through");
  });

  it("edits a todo inline with Enter", async () => {
    const user = userEvent.setup();
    renderTodoPage();

    await screen.findByTestId("todo-item-1");

    const editBtn = screen.getByTestId("todo-edit-button-1");
    await user.click(editBtn);

    const editInput = screen.getByLabelText("Edit todo title");
    expect(editInput).toBeInTheDocument();

    await user.clear(editInput);
    await user.type(editInput, "Updated groceries{Enter}");

    expect(mockUpdateTodo).toHaveBeenCalledWith("1", { title: "Updated groceries" });
  });

  it("cancels edit with Escape", async () => {
    const user = userEvent.setup();
    renderTodoPage();

    await screen.findByTestId("todo-item-1");

    const editBtn = screen.getByTestId("todo-edit-button-1");
    await user.click(editBtn);

    const editInput = screen.getByLabelText("Edit todo title");
    await user.clear(editInput);
    await user.type(editInput, "Changed text{Escape}");

    expect(mockUpdateTodo).not.toHaveBeenCalled();
    // Original text should be restored
    expect(screen.getByText("Buy groceries")).toBeInTheDocument();
  });

  it("deletes a todo with confirmation", async () => {
    const user = userEvent.setup();
    renderTodoPage();

    await screen.findByTestId("todo-item-1");

    const deleteBtn = screen.getByTestId("todo-delete-button-1");
    await user.click(deleteBtn);

    // Confirmation UI should appear
    expect(screen.getByText("Delete?")).toBeInTheDocument();
    const confirmBtn = screen.getByLabelText("Confirm delete");
    await user.click(confirmBtn);

    expect(mockDeleteTodo).toHaveBeenCalledWith("1");
    // Item should be removed
    await vi.waitFor(() => {
      expect(screen.queryByTestId("todo-item-1")).not.toBeInTheDocument();
    });
  });

  it("shows empty state when no todos", async () => {
    mockGetTodos.mockResolvedValue([]);
    renderTodoPage();

    expect(await screen.findByText("No todos yet")).toBeInTheDocument();
  });

  it("has aria-live region for announcements", () => {
    renderTodoPage();

    const liveRegion = document.querySelector("[aria-live='polite']");
    expect(liveRegion).toBeInTheDocument();
  });

  it("shows skeleton while loading todos", () => {
    // Make getTodos never resolve during this test
    mockGetTodos.mockReturnValue(new Promise(() => {}));
    renderTodoPage();

    expect(screen.getByTestId("todo-skeleton")).toBeInTheDocument();
    expect(screen.queryByTestId("todo-item-1")).not.toBeInTheDocument();
  });

  it("hides skeleton after todos load", async () => {
    renderTodoPage();

    await screen.findByTestId("todo-item-1");

    expect(screen.queryByTestId("todo-skeleton")).not.toBeInTheDocument();
  });

  it("shows error message when API fails", async () => {
    mockGetTodos.mockRejectedValue(new Error("Network error"));
    renderTodoPage();

    const errorEl = await screen.findByTestId("todo-error");
    expect(errorEl).toBeInTheDocument();
    expect(errorEl).toHaveAttribute("role", "alert");
    expect(screen.getByText("Failed to load todos. Please try again.")).toBeInTheDocument();
    expect(screen.queryByTestId("todo-skeleton")).not.toBeInTheDocument();
  });

  it("retries fetching when Try again button is clicked", async () => {
    const user = userEvent.setup();
    mockGetTodos.mockRejectedValueOnce(new Error("Network error"));
    renderTodoPage();

    const errorEl = await screen.findByTestId("todo-error");
    expect(errorEl).toBeInTheDocument();

    // Now make it succeed on retry
    mockGetTodos.mockResolvedValue(sampleTodos);
    const retryBtn = screen.getByRole("button", { name: "Try again" });
    await user.click(retryBtn);

    expect(await screen.findByTestId("todo-item-1")).toBeInTheDocument();
    expect(screen.queryByTestId("todo-error")).not.toBeInTheDocument();
  });
});
