import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import Task from "../models/Task.js";

export default function useTasks(onExpired) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const run = useCallback(async (action) => {
    try {
      if (action) await action();
      setTasks((await api("/tasks")).map((t) => new Task(t)));
      setError("");
      return true;
    } catch (err) {
      if (err.status === 401) onExpired();
      else setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  }, [onExpired]);

  // Sinkron antarperangkat: muat ulang saat tab aktif lagi dan tiap 30 detik.
  useEffect(() => {
    const sync = () => run();
    const first = setTimeout(sync, 0);
    const timer = setInterval(sync, 30000);
    window.addEventListener("focus", sync);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
      window.removeEventListener("focus", sync);
    };
  }, [run]);

  return {
    tasks, loading, error,
    add: (body) => run(() => api("/tasks", { method: "POST", body })),
    update: (id, body) => run(() => api(`/tasks/${id}`, { method: "PATCH", body })),
    remove: (id) => run(() => api(`/tasks/${id}`, { method: "DELETE" })),
  };
}
