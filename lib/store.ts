export type TaskStatus = "todo" | "in_progress" | "done";

export type Task = {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: "low" | "medium" | "high";
  createdAt: string;
  dueDate: string | null;
};

// In-memory store (resets on server restart). Simple and fast —
// swap for Prisma + SQLite/Postgres later without changing the API contract.
type GlobalStore = {
  tasks: Task[];
};

const globalForStore = globalThis as unknown as { __taskStore?: GlobalStore };

function daysFromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

function seed(): Task[] {
  const now = new Date().toISOString();
  return [
    {
      id: crypto.randomUUID(),
      title: "Set up project repo",
      description: "Initialize Next.js app with Tailwind and TypeScript",
      status: "done",
      priority: "medium",
      createdAt: now,
      dueDate: daysFromNow(-2),
    },
    {
      id: crypto.randomUUID(),
      title: "Design task board UI",
      description: "Three-column layout: To Do, In Progress, Done",
      status: "in_progress",
      priority: "high",
      createdAt: now,
      dueDate: daysFromNow(1),
    },
    {
      id: crypto.randomUUID(),
      title: "Add API routes",
      description: "CRUD endpoints for tasks using Next.js route handlers",
      status: "todo",
      priority: "high",
      createdAt: now,
      dueDate: daysFromNow(3),
    },
    {
      id: crypto.randomUUID(),
      title: "Write documentation",
      description: "README with setup instructions and architecture notes",
      status: "todo",
      priority: "low",
      createdAt: now,
      dueDate: daysFromNow(5),
    },
  ];
}

export const store: GlobalStore =
  globalForStore.__taskStore ?? (globalForStore.__taskStore = { tasks: seed() });
