export default function TaskList({ tasks, onToggle, onRemove }) {
  if (!tasks.length) return <p>Belum ada tugas di daftar ini.</p>;
  return (
    <ul>
      {tasks.map((t) => (
        <li key={t.id} className={t.done ? "done" : t.isLate() ? "late" : ""}>
          <input type="checkbox" checked={t.done} onChange={() => onToggle(t.id)} aria-label={`Selesai: ${t.title}`} />
          <div><strong>{t.title}</strong><small>{t.course}, tenggat {t.due}</small></div>
          <button onClick={() => onRemove(t.id)}>Hapus</button>
        </li>
      ))}
    </ul>
  );
}
