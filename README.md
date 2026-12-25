# TugasKu
Pencatat tugas kuliah: React + Vite (frontend), Express + SQLite (backend).

Fitur: daftar/masuk, akun demo, tambah/ubah/hapus tugas, prioritas, urut tenggat, filter, pencarian,
tanda terlambat, pengingat H-3 (banner + notifikasi browser), sinkron antarperangkat.

## Menjalankan (Node 22.13+)
    npm ci
    npm run dev        # buka http://localhost:5173

Versi produksi: `npm run build && npm start`, buka http://localhost:3000.
Pemeriksaan: `npm run lint` dan `npm test`.

## Environment variable
| Nama | Default | Keterangan |
|---|---|---|
| PORT | 3000 | Port server |
| DB_PATH | data/tugasku.db (Docker: /data/tugasku.db) | File SQLite |
| LOG_FILE | data/logs/app.log (Docker: /data/logs/app.log) | File log |
| ADMIN_TOKEN | (kosong = nonaktif) | Token untuk melihat log |

## API
| Method | Path | Keterangan |
|---|---|---|
| GET | /api/health | Health check |
| POST | /api/register, /api/login, /api/demo | Mendapat token sesi (7 hari) |
| POST | /api/logout | Mencabut sesi |
| GET, POST | /api/tasks | Daftar / tambah tugas |
| PATCH, DELETE | /api/tasks/:id | Ubah / hapus tugas |
| GET | /api/admin/logs | 200 log terakhir sejak server menyala (header `x-admin-token`) |

## CI/CD
`.github/workflows/ci.yml` berjalan di setiap push dan pull request: lint, test, build, lalu build image Docker dan cek health.
CD: Railway men-deploy branch `main` otomatis setelah CI lulus (opsi **Wait for CI**).

## Deployment (Railway)
1. railway.com → New Project → Deploy from GitHub repo → pilih `tugasku` (Dockerfile terdeteksi otomatis).
2. Tambahkan **Volume** pada service, mount path `/data` (tanpa ini data hilang tiap deploy).
3. Variables: isi `ADMIN_TOKEN` dengan teks acak yang panjang.
4. Settings: Healthcheck Path `/api/health`, aktifkan **Wait for CI**.
5. Settings → Networking → Generate Domain (port 3000).

URL produksi: _(isi setelah deploy)_

## Logging
Custom logger (`server/logger.js`): JSON per baris ke stdout (tampil di log Railway) dan ke file (rotasi 5 MB).
Setiap request API mencatat id, method, path, status, durasi, dan userId; password serta token tidak dicatat.

    curl -H "x-admin-token: TOKEN" https://DOMAIN/api/admin/logs

## Docker
    docker build -t alvinsamosir/tugasku:v2-UAS .
    docker run -p 8080:3000 -v tugasku-data:/data -e ADMIN_TOKEN=ganti-ini alvinsamosir/tugasku:v2-UAS
    docker push alvinsamosir/tugasku:v2-UAS

Docker Hub: https://hub.docker.com/r/alvinsamosir/tugasku

## Design pattern
- Container-Presenter: `TaskContainer` mengatur tampilan data; `TaskForm`, `TaskList`, `Reminders` menampilkan.
- Custom Hook: `useTasks` menyimpan logika tugas dan sinkronisasi.
- OOP: class `Task` (`daysLeft`, `isLate`, `isSoon`).
- Middleware: autentikasi, rate limit, dan logger di Express.

## Batasan
- Data versi UTS (localStorage) tidak dipindahkan otomatis.
- Notifikasi hanya muncul saat aplikasi terbuka, dan sebagian browser HP hanya menampilkan banner.
- SQLite cocok untuk satu instance server saja.
- Belum ada reset password.

## Git
Branch: `feat_tambah-tugas/DD-MM-YYYY`, `fix_nama/DD-MM-YYYY`
Commit: `feat:`, `fix:`, `style:`, `chore:`
