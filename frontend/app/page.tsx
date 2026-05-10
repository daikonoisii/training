"use client";

import { useEffect, useState } from "react";
import {
  Task,
  Status,
  listTasks,
  createTask,
  updateTask,
  deleteTask,
} from "../lib/api";

const STATUSES: Status[] = ["TODO", "IN_PROGRESS", "DONE"];

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [depIds, setDepIds] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);

  const refresh = async () => {
    try {
      setTasks(await listTasks());
    } catch (e) {
      setError("APIに接続できません");
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await createTask({
      title,
      description,
      start_date: startDate ? new Date(startDate).toISOString() : null,
      end_date: endDate ? new Date(endDate).toISOString() : null,
      dependency_ids: depIds,
    });
    setTitle("");
    setDescription("");
    setStartDate("");
    setEndDate("");
    setDepIds([]);
    await refresh();
  };

  const onStatusChange = async (id: number, status: Status) => {
    await updateTask(id, { status });
    await refresh();
  };

  const onDelete = async (id: number) => {
    await deleteTask(id);
    await refresh();
  };

  return (
    <div className="container">
      <h1>タスク管理</h1>
      {error && <div className="card" style={{ color: "#d70015" }}>{error}</div>}

      <form onSubmit={submit} className="card" data-testid="create-form">
        <h2>新規タスク</h2>
        <div className="form-row">
          <label>タイトル</label>
          <input
            data-testid="title-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        <div className="form-row">
          <label>詳細</label>
          <textarea
            data-testid="description-input"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div className="form-row">
          <label>開始日時</label>
          <input
            type="datetime-local"
            data-testid="start-input"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
        <div className="form-row">
          <label>終了日時</label>
          <input
            type="datetime-local"
            data-testid="end-input"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
        <div className="form-row">
          <label>依存タスク</label>
          <select
            multiple
            data-testid="deps-select"
            value={depIds.map(String)}
            onChange={(e) =>
              setDepIds(
                Array.from(e.target.selectedOptions).map((o) => Number(o.value))
              )
            }
          >
            {tasks.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" data-testid="create-button">作成</button>
      </form>

      <h2>タスク一覧</h2>
      <div data-testid="task-list">
        {tasks.length === 0 && <div className="card">タスクはありません</div>}
        {tasks.map((t) => (
          <div key={t.id} className="card" data-testid={`task-${t.id}`}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <strong data-testid={`task-title-${t.id}`}>{t.title}</strong>
              <span className={`badge ${t.status}`} data-testid={`task-status-${t.id}`}>
                {t.status}
              </span>
            </div>
            {t.description && <p>{t.description}</p>}
            <div className="task-meta">
              {t.start_date && <span>開始: {new Date(t.start_date).toLocaleString()}</span>}
              {t.end_date && <span>終了: {new Date(t.end_date).toLocaleString()}</span>}
              {t.dependencies.length > 0 && (
                <span>依存: {t.dependencies.map((d) => d.title).join(", ")}</span>
              )}
            </div>
            <div className="task-actions">
              <select
                data-testid={`status-select-${t.id}`}
                value={t.status}
                onChange={(e) => onStatusChange(t.id, e.target.value as Status)}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <button
                className="danger"
                data-testid={`delete-${t.id}`}
                onClick={() => onDelete(t.id)}
              >
                削除
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
