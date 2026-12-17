import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/store";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();

  const task = store.tasks.find((t) => t.id === id);
  if (!task) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }

  if (body.status) task.status = body.status;
  if (body.title) task.title = body.title;
  if (body.description !== undefined) task.description = body.description;
  if (body.priority) task.priority = body.priority;
  if (body.dueDate !== undefined) task.dueDate = body.dueDate;

  return NextResponse.json(task);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const index = store.tasks.findIndex((t) => t.id === id);

  if (index === -1) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }

  store.tasks.splice(index, 1);
  return NextResponse.json({ success: true });
}
