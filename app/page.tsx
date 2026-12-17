import Board from "@/components/Board";
import DarkModeToggle from "@/components/DarkModeToggle";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 transition-colors">
      <header className="border-b border-slate-200 bg-white dark:bg-slate-900 dark:border-slate-800">
        <div className="mx-auto max-w-6xl px-6 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">TaskFlow</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              A drag-and-drop task board built with Next.js, TypeScript &amp; Tailwind
            </p>
          </div>
          <DarkModeToggle />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">
        <Board />
      </main>
    </div>
  );
}
