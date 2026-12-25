export default function TaskForm({ task, onSubmit, onCancel }) {
  const submit = async (e) => {
    e.preventDefault();
    const form = e.target;
    if (await onSubmit(Object.fromEntries(new FormData(form)))) form.reset();
  };
  return (
    <form onSubmit={submit}>
      <input name="title" defaultValue={task?.title} placeholder="Nama tugas" aria-label="Nama tugas" maxLength={120} required />
      <input name="course" defaultValue={task?.course} placeholder="Mata kuliah" aria-label="Mata kuliah" maxLength={80} required />
      <input name="due" defaultValue={task?.due} type="date" aria-label="Tenggat" required />
      <select name="priority" defaultValue={task?.priority ?? "Sedang"} aria-label="Prioritas">
        <option>Tinggi</option><option>Sedang</option><option>Rendah</option>
      </select>
      <button>{task ? "Simpan" : "Tambah tugas"}</button>
      {onCancel && <button type="button" onClick={onCancel}>Batal</button>}
    </form>
  );
}
