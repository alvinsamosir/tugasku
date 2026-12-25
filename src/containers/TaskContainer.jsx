import { useState } from "react";
import useTasks from "../hooks/useTasks.js";
import TaskForm from "../components/TaskForm.jsx";
import TaskList from "../components/TaskList.jsx";

const FILTERS = { Semua: () => true, Belum: (t) => !t.done, Selesai: (t) => t.done };

export default function TaskContainer() {
  const { tasks, add, toggle, remove } = useTasks();
  const [filter, setFilter] = useState("Semua");
  const shown = tasks.filter(FILTERS[filter]).sort((a, b) => a.due.localeCompare(b.due));
  const open = tasks.filter((t) => !t.done).length;
  return (
    <main>
      <h1>TugasKu</h1>
      <p>{open} tugas belum selesai, {tasks.filter((t) => t.isLate()).length} terlambat.</p>
      <TaskForm onAdd={add} />
      <nav>
        {Object.keys(FILTERS).map((f) => (
          <button key={f} aria-pressed={f === filter} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </nav>
      <TaskList tasks={shown} onToggle={toggle} onRemove={remove} />
    </main>
  );
}
