# TugasKu
Pencatat tugas kuliah (React + Vite). Data disimpan di browser.
Link Docker alvinsamosir/tugasku:v1-UTS

## Menjalankan
    npm install
    npm run dev

## Docker (ganti USERNAME)
    docker build -t USERNAME/tugasku:v1-UTS .
    docker run -p 8080:80 USERNAME/tugasku:v1-UTS
    docker login
    docker push USERNAME/tugasku:v1-UTS

Docker Hub: https://hub.docker.com/r/USERNAME/tugasku

## Design pattern
- Container-Presenter: `TaskContainer` mengatur data; `TaskForm` dan `TaskList` menampilkan.
- Custom Hook: `useTasks` menyimpan logika tugas.
- OOP: class `Task` (`toggle`, `isLate`).

## Git
Branch: `feat_tambah-tugas/DD-MM-YYYY`, `fix_nama/DD-MM-YYYY`
Commit: `feat:`, `fix:`, `style:`, `chore:`
