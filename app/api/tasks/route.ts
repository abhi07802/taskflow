import { NextRequest, NextResponse } from "next/server";
import { store, Task } from "@/lib/store";

export async function GET() {
  return NextResponse.json(store.tasks);
}

export async function POST(req: NextRequest) {
  const body = await req.json();

  if (!body.title || typeof body.title !== "string") {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }

  const newTask: Task = {
    id: crypto.randomUUID(),
    title: body.title,
    description: body.description ?? "",
    status: "todo",
    priority: body.priority ?? "medium",
    createdAt: new Date().toISOString(),
    dueDate: body.dueDate ?? null,
  };

  store.tasks.unshift(newTask);
  return NextResponse.json(newTask, { status: 201 });
}
