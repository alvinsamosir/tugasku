export default function TaskForm({ onAdd }) {
  const submit = (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    if (!data.title.trim()) return;
    onAdd(data);
    e.target.reset();
  };
  return (
    <form onSubmit={submit}>
      <input name="title" placeholder="Nama tugas" aria-label="Nama tugas" required />
      <input name="course" placeholder="Mata kuliah" aria-label="Mata kuliah" required />
      <input name="due" type="date" aria-label="Tenggat" required />
      <button>Tambah tugas</button>
    </form>
  );
}
