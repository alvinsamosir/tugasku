import { useState } from "react";
import useTasks from "../hooks/useTasks.js";
import TaskForm from "../components/TaskForm.jsx";
import TaskList from "../components/TaskList.jsx";
import Reminders from "../components/Reminders.jsx";

const FILTERS = { Semua: () => true, Belum: (t) => !t.done, Selesai: (t) => t.done };

export default function TaskContainer({ username, onLogout, onExpired }) {
  const { tasks, loading, error, add, update, remove } = useTasks(onExpired);
  const [filter, setFilter] = useState("Semua");
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = tasks.filter(FILTERS[filter]).filter((t) => `${t.title} ${t.course}`.toLowerCase().includes(q));
  const open = tasks.filter((t) => !t.done).length;

  return (
    <main>
      <header>
        <h1>TugasKu</h1>
        <span>{username}</span>
        <button onClick={onLogout}>Keluar</button>
      </header>
      <p>{open} tugas belum selesai, {tasks.filter((t) => t.isLate()).length} terlambat.</p>
      {error && <p className="error" role="alert">{error}</p>}
      <Reminders tasks={tasks} />
      <TaskForm onSubmit={add} />
      <nav>
        {Object.keys(FILTERS).map((f) => (
          <button key={f} aria-pressed={f === filter} onClick={() => setFilter(f)}>{f}</button>
        ))}
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari tugas" aria-label="Cari tugas" />
      </nav>
      {loading ? <p>Memuat…</p> : <TaskList tasks={shown} onUpdate={update} onRemove={remove} />}
    </main>
  );
}
