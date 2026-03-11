import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Todo } from "@/types/todo";

vi.mock("@/services/api", () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    del: vi.fn(),
  },
}));

import { api } from "@/services/api";
import { todoService } from "@/services/todo.service";

const mockTodo: Todo = {
  id: "1",
  title: "Test todo",
  description: "A test description",
  completed: false,
  createdAt: "2026-03-10T00:00:00Z",
  updatedAt: "2026-03-10T00:00:00Z",
};

describe("todoService", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe("getTodos", () => {
    it("calls GET /api/v1/todos and returns the todos array", async () => {
      vi.mocked(api.get).mockResolvedValueOnce({ todos: [mockTodo] });

      const result = await todoService.getTodos();

      expect(api.get).toHaveBeenCalledWith("/api/v1/todos");
      expect(result).toEqual([mockTodo]);
    });
  });

  describe("createTodo", () => {
    it("calls POST /api/v1/todos and returns the created todo", async () => {
      const createData = { title: "New todo", description: "desc" };
      vi.mocked(api.post).mockResolvedValueOnce({ todo: mockTodo });

      const result = await todoService.createTodo(createData);

      expect(api.post).toHaveBeenCalledWith("/api/v1/todos", createData);
      expect(result).toEqual(mockTodo);
    });
  });

  describe("updateTodo", () => {
    it("calls PUT /api/v1/todos/{id} and returns the updated todo", async () => {
      const updateData = { title: "Updated", completed: true };
      const updatedTodo = { ...mockTodo, ...updateData };
      vi.mocked(api.put).mockResolvedValueOnce({ todo: updatedTodo });

      const result = await todoService.updateTodo("1", updateData);

      expect(api.put).toHaveBeenCalledWith("/api/v1/todos/1", updateData);
      expect(result).toEqual(updatedTodo);
    });
  });

  describe("deleteTodo", () => {
    it("calls DELETE /api/v1/todos/{id}", async () => {
      vi.mocked(api.del).mockResolvedValueOnce(undefined);

      await todoService.deleteTodo("1");

      expect(api.del).toHaveBeenCalledWith("/api/v1/todos/1");
    });
  });
});
