import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../server/app.js";
import { openDb } from "../server/db.js";
import { createLogger } from "../server/logger.js";

let server, base;
const logger = createLogger({ silent: true });

before(async () => {
  server = createApp({ db: openDb(":memory:"), logger, adminToken: "rahasia" }).listen(0);
  await new Promise((r) => server.once("listening", r));
  base = `http://localhost:${server.address().port}/api`;
});
after(() => server.close());

async function call(path, { method = "GET", body, token, headers = {} } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }), ...headers },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, data: res.status === 204 ? null : await res.json() };
}
const register = async (username) =>
  (await call("/register", { method: "POST", body: { username, password: "password123" } })).data.token;
const task = { title: "Makalah", course: "PKN", due: "2027-01-10" };

test("health check", async () => {
  assert.deepEqual((await call("/health")).data, { status: "ok" });
});

test("register, login, dan password salah", async () => {
  await register("budi");
  const again = await call("/register", { method: "POST", body: { username: "budi", password: "password123" } });
  assert.equal(again.status, 409);
  const ok = await call("/login", { method: "POST", body: { username: "budi", password: "password123" } });
  assert.equal(ok.status, 200);
  const bad = await call("/login", { method: "POST", body: { username: "budi", password: "salahsalah" } });
  assert.equal(bad.status, 401);
});

test("CRUD tugas dan isolasi antar pengguna", async () => {
  const a = await register("ani"), b = await register("caca");
  assert.equal((await call("/tasks")).status, 401);
  const made = await call("/tasks", { method: "POST", token: a, body: task });
  assert.equal(made.status, 201);
  const url = `/tasks/${made.data.id}`;
  assert.equal((await call(url, { method: "PATCH", token: a, body: { done: true } })).data.done, true);
  assert.equal((await call(url, { method: "PATCH", token: b, body: { done: false } })).status, 404);
  assert.equal((await call(url, { method: "DELETE", token: b })).status, 404);
  assert.deepEqual((await call("/tasks", { token: b })).data, []);
  assert.equal((await call(url, { method: "DELETE", token: a })).status, 204);
});

test("menolak data tidak valid", async () => {
  const t = await register("dodi");
  for (const body of [{ ...task, due: "2027-02-30" }, { ...task, title: "  " }, { ...task, priority: "x" }]) {
    assert.equal((await call("/tasks", { method: "POST", token: t, body })).status, 400);
  }
});

test("akun demo berisi contoh tugas dan logout mencabut sesi", async () => {
  const { data } = await call("/demo", { method: "POST" });
  assert.equal((await call("/tasks", { token: data.token })).data.length, 4);
  await call("/logout", { method: "POST", token: data.token });
  assert.equal((await call("/tasks", { token: data.token })).status, 401);
});

test("log hanya untuk admin dan tidak memuat password", async () => {
  assert.equal((await call("/admin/logs")).status, 404);
  const res = await call("/admin/logs", { headers: { "x-admin-token": "rahasia" } });
  assert.ok(res.data.some((e) => e.msg === "request"));
  assert.ok(!JSON.stringify(res.data).includes("password123"));
});
