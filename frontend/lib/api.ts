export type Status = "TODO" | "IN_PROGRESS" | "DONE";

export interface TaskRef {
  id: number;
  title: string;
}

export interface Task {
  id: number;
  title: string;
  description: string | null;
  start_date: string | null;
  end_date: string | null;
  status: Status;
  dependencies: TaskRef[];
}

export interface TaskInput {
  title: string;
  description?: string;
  start_date?: string | null;
  end_date?: string | null;
  status?: Status;
  dependency_ids?: number[];
}

const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function listTasks(): Promise<Task[]> {
  const r = await fetch(`${BASE}/tasks`, { cache: "no-store" });
  if (!r.ok) throw new Error("failed to list");
  return r.json();
}

export async function createTask(input: TaskInput): Promise<Task> {
  const r = await fetch(`${BASE}/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!r.ok) throw new Error("failed to create");
  return r.json();
}

export async function updateTask(id: number, input: Partial<TaskInput>): Promise<Task> {
  const r = await fetch(`${BASE}/tasks/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!r.ok) throw new Error("failed to update");
  return r.json();
}

export async function deleteTask(id: number): Promise<void> {
  const r = await fetch(`${BASE}/tasks/${id}`, { method: "DELETE" });
  if (!r.ok) throw new Error("failed to delete");
}
