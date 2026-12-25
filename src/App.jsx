import { useCallback, useState } from "react";
import { api, session } from "./api.js";
import AuthForm from "./components/AuthForm.jsx";
import TaskContainer from "./containers/TaskContainer.jsx";

export default function App() {
  const [user, setUser] = useState(session.get);
  const login = (value) => { session.set(value); setUser(value); };
  const expire = useCallback(() => { session.clear(); setUser(null); }, []);
  const logout = async () => {
    await api("/logout", { method: "POST" }).catch(() => {});
    expire();
  };
  return user
    ? <TaskContainer username={user.username} onLogout={logout} onExpired={expire} />
    : <AuthForm onLogin={login} />;
}
