import { useEffect, useState } from "react";

const supported = typeof Notification !== "undefined";
const when = (n) => (n === 0 ? "hari ini" : n === 1 ? "besok" : `${n} hari lagi`);

export default function Reminders({ tasks }) {
  const [permission, setPermission] = useState(supported ? Notification.permission : "denied");
  const soon = tasks.filter((t) => t.isSoon());
  const count = soon.length;

  // Notifikasi paling banyak sekali sehari, selama aplikasi terbuka.
  useEffect(() => {
    const today = new Date().toLocaleDateString("en-CA");
    if (permission !== "granted" || !count || localStorage.getItem("tugasku-notified") === today) return;
    try {
      new Notification("TugasKu", { body: `${count} tugas mendekati tenggat.` });
      localStorage.setItem("tugasku-notified", today);
    } catch {
      // Sebagian browser HP hanya mengizinkan notifikasi lewat service worker; banner tetap tampil.
    }
  }, [permission, count]);

  if (!count) return null;
  return (
    <aside>
      <strong>Pengingat</strong>
      {soon.map((t) => <div key={t.id}>{t.title}: {when(t.daysLeft())}</div>)}
      {permission === "default" && (
        <button onClick={async () => setPermission(await Notification.requestPermission())}>Aktifkan notifikasi</button>
      )}
    </aside>
  );
}
