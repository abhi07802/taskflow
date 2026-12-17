# TaskFlow

**Live demo:** https://taskflow-omega-seven-79.vercel.app
A full-stack, drag-and-drop task board built with **Next.js 15 (App Router)**, **TypeScript**, and **Tailwind CSS**.

## Features
- **Drag-and-drop** task cards between columns (dnd-kit)
- Create, edit (modal), and delete tasks
- Priority levels (low / medium / high) with visual tags
- **Due dates** with overdue highlighting
- **Search** and **filter by priority**
- **Dark mode** toggle
- **Toast notifications** for actions (react-hot-toast)
- Smooth animations on add/remove/reorder (framer-motion)
- REST API built with Next.js Route Handlers

## Tech Stack
- **Framework:** Next.js 15 (App Router, Server + Client Components)
- **Language:** TypeScript
- **Styling:** TaiGlwind CSS v4 (class-based dark mode)
- **Drag & drop:** @dnd-kit/core, @dnd-kit/sortable
- **Animation:** framer-motion
- **Notifications:** react-hot-toast
- **Data layer:** In-memory store (swappable for Prisma + PostgreSQL/SQLite)
- **Deployment:** Vercel

## Architecture
```
app/
  page.tsx                -> renders header + Board
  api/tasks/route.ts      -> GET (list), POST (create)
  api/tasks/[id]/route.ts -> PATCH (update), DELETE
components/
  Board.tsx           -> owns task state, DndContext, search/filter logic
  Column.tsx            -> droppable column, wraps SortableContext
  TaskCard.tsx           -> draggable task card with due-date badge
  AddTaskForm.tsx         -> create task form
  EditTaskModal.tsx        -> edit existing task (title/desc/priority/due date)
  DarkModeToggle.tsx        -> theme toggle
lib/
  store.ts                  -> in-memory data store + Task type
```

**Why this structure:** API routes are decoupled from the UI, so the data
layer can be swapped for a real database (Prisma + Postgres) without
touching any component - only `lib/store.ts` and the route handlers change.
Drag-and-drop state updates optimistically in the UI, then syncs to the
server via PATCH, so moves feel instant.

## Running locally
```bash
npm install
npm run dev
```
Visit `http://localhost:3000`.

## Deploying
Push to GitHub, then import the repo on vercel.com - zero config needed.

## Next Steps (v2 ideas)
- Persist data with Prisma + PostgreSQL (Neon/Supabase) instead of in-memory storage
- Add authentication (NextAuth) so each user has their own board
- Real-time sync across tabs/users (WebSockets)
- Task comments / activity log

## Talking points for interviews
- **Why Next.js App Router:** colocates API routes with the frontend, uses
  Server Components by default for faster initial load, Client Components
  only where interactivity is needed.
- **Drag-and-drop implementation:** dnd-kit's `DndContext` + `SortableContext`
  per column; `onDragEnd` determines the target column from the drop target
  and updates state optimistically before syncing to the API.
- **State management:** `useState` + `fetch`, kept simple since the app
  doesn't need a global store at this scale; `useMemo` for derived
  search/filter results to avoid recomputation on every render.
- **API design:** REST-style routes (GET/POST /api/tasks,
  PATCH/DELETE /api/tasks/[id]) following standard HTTP conventions.
- **Data layer swap:** the in-memory store was a deliberate MVP choice to
  ship fast; the code is structured so Prisma could replace it in
  lib/store.ts without changing any component.
