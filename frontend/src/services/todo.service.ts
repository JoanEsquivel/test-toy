import { api } from "@/services/api";
import type { Todo, TodoCreate, TodoUpdate } from "@/types/todo";

export const todoService = {
  getTodos: async (): Promise<Todo[]> => {
    const res = await api.get<{ todos: Todo[] }>("/api/v1/todos");
    return res.todos;
  },

  createTodo: async (data: TodoCreate): Promise<Todo> => {
    const res = await api.post<{ todo: Todo }>("/api/v1/todos", data);
    return res.todo;
  },

  updateTodo: async (id: string, data: TodoUpdate): Promise<Todo> => {
    const res = await api.put<{ todo: Todo }>(`/api/v1/todos/${id}`, data);
    return res.todo;
  },

  deleteTodo: async (id: string): Promise<void> => {
    await api.del<void>(`/api/v1/todos/${id}`);
  },
};
