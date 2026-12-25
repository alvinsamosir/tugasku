import { useState } from "react";
import TaskForm from "./TaskForm.jsx";

export default function TaskList({ tasks, onUpdate, onRemove }) {
  const [editing, setEditing] = useState(null);
  if (!tasks.length) return <p>Belum ada tugas di daftar ini.</p>;
  return (
    <ul>
      {tasks.map((t) => (
        <li key={t.id} className={t.done ? "done" : t.isLate() ? "late" : t.isSoon() ? "soon" : ""}>
          {editing === t.id ? (
            <TaskForm task={t} onCancel={() => setEditing(null)}
              onSubmit={async (data) => { if (await onUpdate(t.id, data)) setEditing(null); }} />
          ) : (
            <>
              <input type="checkbox" checked={t.done} onChange={() => onUpdate(t.id, { done: !t.done })} aria-label={`Selesai: ${t.title}`} />
              <div><strong>{t.title}</strong><small>{t.course}, tenggat {t.due}, prioritas {t.priority.toLowerCase()}</small></div>
              <button onClick={() => setEditing(t.id)}>Ubah</button>
              <button onClick={() => window.confirm(`Hapus "${t.title}"?`) && onRemove(t.id)}>Hapus</button>
            </>
          )}
        </li>
      ))}
    </ul>
  );
}
