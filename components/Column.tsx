"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { AnimatePresence } from "framer-motion";
import { Task, TaskStatus } from "@/lib/store";
import TaskCard from "./TaskCard";

export default function Column({
  status,
  label,
  accent,
  tasks,
  onDelete,
  onEdit,
}: {
  status: TaskStatus;
  label: string;
  accent: string;
  tasks: Task[];
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div
      ref={setNodeRef}
      className={`rounded-lg border-t-4 ${accent} bg-slate-50 p-4 dark:bg-slate-900/50 transition-colors ${
        isOver ? "ring-2 ring-indigo-300 dark:ring-indigo-500" : ""
      }`}
    >
      <h2 className="mb-4 font-semibold text-slate-700 dark:text-slate-200">
        {label} <span className="text-sm font-normal text-slate-400">({tasks.length})</span>
      </h2>

      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <div className="flex flex-col gap-3 min-h-[60px]">
          <AnimatePresence>
            {tasks.map((task) => (
              <TaskCard key={task.id} task={task} onDelete={onDelete} onEdit={onEdit} />
            ))}
          </AnimatePresence>
          {tasks.length === 0 && (
            <p className="text-sm text-slate-400 italic">Drop tasks here</p>
          )}
        </div>
      </SortableContext>
    </div>
  );
}
