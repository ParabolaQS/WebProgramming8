import express from "express";
import { fileURLToPath } from "node:url";
const app = express();
let requestsServed = 0;
function requestLogger(req, res, next) {
  console.log(`${new Date().toISOString()} ${req.method} ${req.originalUrl}`);
  next();
}
function requestCounter(req, res, next) {
  requestsServed += 1;
  next();
}
// Count and log everything, including static assets, errors and stats itself.
app.use(requestLogger);
app.use(requestCounter);
const publicDirectory = fileURLToPath(new URL("./public/", import.meta.url));
app.use(express.static(publicDirectory));
app.get("/hello", (req, res) =>
  res.type("text/plain").send("Hello from ParabolaQS's server"),
);
app.get("/robots.txt", (req, res) =>
  res.type("text/plain").send("User-agent: *\nDisallow: /api/admin\n"),
);
app.get("/old-page", (req, res) => res.redirect("/hello"));
const courses = [
  { id: 1, title: "Web Programming", credits: 6 },
  { id: 2, title: "Data Structures", credits: 5 },
  { id: 3, title: "Human-Computer Interaction", credits: 4 },
];
app.get("/api/courses", (req, res) => res.json(courses));
app.get("/api/status", (req, res) =>
  res.json({
    status: "ok",
    nodeVersion: process.version,
    uptimeSeconds: process.uptime(),
  }),
);
app.get("/api/headers", (req, res) =>
  res.json({
    userAgent: req.get("User-Agent") ?? null,
    accept: req.get("Accept") ?? null,
  }),
);
app.post("/api/subscribe", (req, res) =>
  res.status(201).json({ subscribed: true }),
);
app.get("/api/admin", (req, res) =>
  res.status(403).json({ error: "Forbidden" }),
);
app.get("/api/stats", (req, res) => res.json({ requestsServed }));
app.use((req, res) => {
  if (req.path.startsWith("/api"))
    return res.status(404).json({ error: "Not found" });
  return res.status(404).type("text/plain").send("Page not found");
});
const port = process.env.PORT || 3000;
app.listen(port, () =>
  console.log(`Study programme server: http://localhost:${port}`),
);
