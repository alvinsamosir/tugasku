import { Router } from "express";

const PRIORITIES = ["Tinggi", "Sedang", "Rendah"];
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && new Date(`${s}T00:00:00Z`).toJSON()?.startsWith(s);
const text = (v, max) => (typeof v === "string" && v.trim() && v.trim().length <= max ? v.trim() : null);
const toTask = ({ user_id: _user, ...t }) => ({ ...t, done: Boolean(t.done) });

function validate(body) {
  const title = text(body.title, 120);
  const course = text(body.course, 80);
  const { due, priority = "Sedang", done = false } = body;
  if (!title || !course || !isDate(due) || !PRIORITIES.includes(priority) || typeof done !== "boolean") return null;
  return { title, course, due, priority, done };
}

export default function taskRoutes(db) {
  const r = Router();
  const find = (req) => db.prepare("SELECT * FROM tasks WHERE id = ? AND user_id = ?").get(Number(req.params.id) || 0, req.user.id);
  const invalid = (res) => res.status(400).json({ error: "Data tugas tidak valid." });
  const missing = (res) => res.status(404).json({ error: "Tugas tidak ditemukan." });

  r.get("/", (req, res) => {
    res.json(db.prepare("SELECT * FROM tasks WHERE user_id = ? ORDER BY due, id").all(req.user.id).map(toTask));
  });

  r.post("/", (req, res) => {
    const t = validate(req.body ?? {});
    if (!t) return invalid(res);
    const { lastInsertRowid } = db
      .prepare("INSERT INTO tasks (user_id, title, course, due, priority, done) VALUES (?, ?, ?, ?, ?, ?)")
      .run(req.user.id, t.title, t.course, t.due, t.priority, Number(t.done));
    res.status(201).json({ id: Number(lastInsertRowid), ...t });
  });

  r.patch("/:id", (req, res) => {
    const old = find(req);
    if (!old) return missing(res);
    const t = validate({ ...toTask(old), ...req.body });
    if (!t) return invalid(res);
    db.prepare("UPDATE tasks SET title = ?, course = ?, due = ?, priority = ?, done = ? WHERE id = ?")
      .run(t.title, t.course, t.due, t.priority, Number(t.done), old.id);
    res.json({ id: old.id, ...t });
  });

  r.delete("/:id", (req, res) => {
    const old = find(req);
    if (!old) return missing(res);
    db.prepare("DELETE FROM tasks WHERE id = ?").run(old.id);
    res.status(204).end();
  });

  return r;
}
