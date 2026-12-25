import { useEffect, useState } from "react";
import Task from "../models/Task.js";

const KEY = "tugasku";
const load = () => {
  try { return (JSON.parse(localStorage.getItem(KEY)) || []).map((t) => new Task(t)); }
  catch { return []; }
};

export default function useTasks() {
  const [tasks, setTasks] = useState(load);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(tasks)); }, [tasks]);
  return {
    tasks,
    add: (data) => setTasks((l) => [...l, new Task(data)]),
    toggle: (id) => setTasks((l) => l.map((t) => (t.id === id ? t.toggle() : t))),
    remove: (id) => setTasks((l) => l.filter((t) => t.id !== id)),
  };
}
