import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
const port = 3098;
const child = spawn(
  process.execPath,
  [fileURLToPath(new URL("./server.js", import.meta.url))],
  { cwd: "/tmp", env: { ...process.env, PORT: String(port) } },
);
await new Promise((resolve, reject) => {
  child.stdout.once("data", resolve);
  child.once("error", reject);
  child.once("exit", (code) => reject(new Error(`Server exited: ${code}`)));
});
test.after(() => child.kill());
test("routes, relative static files, middleware counter and all status types", async () => {
  const get = (path) => fetch(`http://127.0.0.1:${port}${path}`);
  const first = await (await get("/api/stats")).json();
  assert.match(await (await get("/")).text(), /Digital Systems/);
  assert.match(
    (await get("/styles.css")).headers.get("content-type"),
    /text\/css/,
  );
  assert.match(await (await get("/hello")).text(), /ParabolaQS/);
  assert.match(
    (await get("/robots.txt")).headers.get("content-type"),
    /text\/plain/,
  );
  const redirect = await fetch(`http://127.0.0.1:${port}/old-page`, {
    redirect: "manual",
  });
  assert.equal(redirect.status, 302);
  assert.equal(redirect.headers.get("location"), "/hello");
  const courses = await (await get("/api/courses")).json();
  assert.ok(courses.length >= 3);
  assert.ok(
    courses.every(
      (course) =>
        course.id && course.title && typeof course.credits === "number",
    ),
  );
  const status = await (await get("/api/status")).json();
  assert.equal(status.nodeVersion, process.version);
  assert.ok(status.uptimeSeconds > 0);
  const headers = await fetch(`http://127.0.0.1:${port}/api/headers`, {
    headers: { "User-Agent": "AssignmentTest", Accept: "application/json" },
  });
  assert.deepEqual(await headers.json(), {
    userAgent: "AssignmentTest",
    accept: "application/json",
  });
  const post = await fetch(`http://127.0.0.1:${port}/api/subscribe`, {
    method: "POST",
  });
  assert.equal(post.status, 201);
  assert.deepEqual(await post.json(), { subscribed: true });
  assert.equal((await get("/api/admin")).status, 403);
  const missingApi = await get("/api/missing");
  assert.equal(missingApi.status, 404);
  assert.deepEqual(await missingApi.json(), { error: "Not found" });
  const missingPage = await get("/missing");
  assert.equal(missingPage.status, 404);
  assert.match(await missingPage.text(), /not found/);
  const last = await (await get("/api/stats")).json();
  assert.equal(last.requestsServed - first.requestsServed, 13);
});
