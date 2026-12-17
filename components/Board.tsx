"use client";

import { useEffect, useMemo, useState } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from "@dnd-kit/core";
import toast, { Toaster } from "react-hot-toast";
import { Task, TaskStatus } from "@/lib/store";
import TaskCard from "./TaskCard";
import Column from "./Column";
import AddTaskForm from "./AddTaskForm";
import EditTaskModal from "./EditTaskModal";

const columns: { status: TaskStatus; label: string; accent: string }[] = [
  { status: "todo", label: "To Do", accent: "border-t-slate-400" },
  { status: "in_progress", label: "In Progress", accent: "border-t-amber-400" },
  { status: "done", label: "Done", accent: "border-t-emerald-400" },
];

export default function Board() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<"all" | Task["priority"]>("all");
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  useEffect(() => {
    fetchTasks();
  }, []);

  async function fetchTasks() {
    const res = await fetch("/api/tasks");
    const data = await res.json();
    setTasks(data);
    setLoading(false);
  }

  async function handleAdd(
    title: string,
    description: string,
    priority: Task["priority"],
    dueDate: string | null
  ) {
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description, priority, dueDate }),
    });
    const newTask = await res.json();
    setTasks((prev) => [newTask, ...prev]);
    toast.success("Task added");
  }

  async function handleUpdate(id: string, updates: Partial<Task>) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)));
    await fetch(`/api/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    toast.success("Task updated");
  }

  async function handleDelete(id: string) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    toast("Task deleted", { icon: "🗑️" });
  }

  function handleDragStart(event: DragStartEvent) {
    const task = tasks.find((t) => t.id === event.active.id);
    setActiveTask(task ?? null);
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveTask(null);
    if (!over) return;

    const activeTask = tasks.find((t) => t.id === active.id);
    if (!activeTask) return;

    // over.id is either a column status or another task's id
    const overIsColumn = columns.some((c) => c.status === over.id);
    const newStatus: TaskStatus = overIsColumn
      ? (over.id as TaskStatus)
      : tasks.find((t) => t.id === over.id)?.status ?? activeTask.status;

    if (newStatus === activeTask.status) return;

    setTasks((prev) => prev.map((t) => (t.id === activeTask.id ? { ...t, status: newStatus } : t)));
    await fetch(`/api/tasks/${activeTask.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
  }

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const matchesSearch =
        t.title.toLowerCase().includes(search.toLowerCase()) ||
        t.description.toLowerCase().includes(search.toLowerCase());
      const matchesPriority = priorityFilter === "all" || t.priority === priorityFilter;
      return matchesSearch && matchesPriority;
    });
  }, [tasks, search, priorityFilter]);

  const counts = {
    todo: tasks.filter((t) => t.status === "todo").length,
    in_progress: tasks.filter((t) => t.status === "in_progress").length,
    done: tasks.filter((t) => t.status === "done").length,
  };

  if (loading) {
    return <p className="text-sm text-slate-400">Loading tasks…</p>;
  }

  return (
    <div>
      <Toaster position="bottom-right" />

      <div className="mb-6 flex flex-wrap gap-4">
        {columns.map((col) => (
          <div
            key={col.status}
            className="rounded-lg bg-white px-4 py-2 text-sm shadow-sm border border-slate-200 dark:bg-slate-800 dark:border-slate-700"
          >
            <span className="font-semibold text-slate-700 dark:text-slate-100">
              {counts[col.status]}
            </span>{" "}
            <span className="text-slate-500 dark:text-slate-400">{col.label}</span>
          </div>
        ))}
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <AddTaskForm onAdd={handleAdd} />
        <div className="flex flex-1 gap-2 sm:justify-end">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks…"
            className="w-full max-w-xs rounded border border-slate-300 px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-600 dark:text-slate-100"
          />
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as typeof priorityFilter)}
            className="rounded border border-slate-300 px-3 py-2 text-sm dark:bg-slate-800 dark:border-slate-600 dark:text-slate-100"
          >
            <option value="all">All priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {columns.map((col) => (
            <Column
              key={col.status}
              status={col.status}
              label={col.label}
              accent={col.accent}
              tasks={filteredTasks.filter((t) => t.status === col.status)}
              onDelete={handleDelete}
              onEdit={setEditingTask}
            />
          ))}
        </div>

        <DragOverlay>
          {activeTask ? (
            <TaskCard task={activeTask} onDelete={() => {}} onEdit={() => {}} />
          ) : null}
        </DragOverlay>
      </DndContext>

      {editingTask && (
        <EditTaskModal
          task={editingTask}
          onClose={() => setEditingTask(null)}
          onSave={handleUpdate}
        />
      )}
    </div>
  );
}
