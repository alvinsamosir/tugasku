import { useState } from "react";
import { api } from "../api.js";

export default function AuthForm({ onLogin }) {
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const send = async (path, body) => {
    setBusy(true);
    setError("");
    try {
      onLogin(await api(path, { method: "POST", body }));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };
  const submit = (e) => {
    e.preventDefault();
    send(isNew ? "/register" : "/login", Object.fromEntries(new FormData(e.target)));
  };

  return (
    <main className="auth">
      <h1>TugasKu</h1>
      <p>Catat tugas kuliah, buka dari perangkat mana pun.</p>
      <form onSubmit={submit}>
        <input name="username" placeholder="Username" aria-label="Username" autoComplete="username" required minLength={3} />
        <input name="password" type="password" placeholder="Password (min. 8)" aria-label="Password"
          autoComplete={isNew ? "new-password" : "current-password"} required minLength={8} />
        <button disabled={busy}>{isNew ? "Daftar" : "Masuk"}</button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}
      <nav>
        <button onClick={() => setIsNew(!isNew)}>{isNew ? "Sudah punya akun" : "Buat akun baru"}</button>
        <button onClick={() => send("/demo")} disabled={busy}>Coba akun demo</button>
      </nav>
    </main>
  );
}
