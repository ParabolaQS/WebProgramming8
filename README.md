# Assignment 8 — Study Programme Server

A small Express 5 information server with plain HTML/CSS/JavaScript, request logging and a request counter.

## Install and run

Requires Node.js 24 LTS and npm.

```bash
npm ci
npm start
# or automatic restart:
npm run dev
# optional alternative port:
PORT=3008 npm start
# integration tests:
npm test
```

Open `http://localhost:3000` with the default settings. The evidence below used port 3008 so another exercise could use 3000. Run the page through Express, rather than opening `public/index.html` from disk.

## File organization

- `server.js`: all programme data, middleware, routes, fallback and startup.
- `public/index.html`: programme introduction and route buttons.
- `public/styles.css`: responsive styling.
- `public/app.js`: relative-URL Fetch requests and visible status/body output.
- `server.test.js`: real HTTP tests, including starting the server from `/tmp`.
- `package.json` / `package-lock.json`: scripts and reproducible dependencies.
- `.gitignore`: excludes dependencies, environment files and logs.

## Routes and counting rules

| Route | Result |
| --- | --- |
| `GET /` | Static browser page |
| `GET /hello` | Plain-text greeting from ParabolaQS |
| `GET /robots.txt` | Plain-text crawler instructions |
| `GET /old-page` | 302 redirect to `/hello` |
| `GET /api/courses` | Three course objects |
| `GET /api/status` | Real Node version and process uptime |
| `GET /api/headers` | Request User-Agent and Accept headers |
| `POST /api/subscribe` | 201 and `{ "subscribed": true }` |
| `GET /api/admin` | 403 and `{ "error": "Forbidden" }` |
| `GET /api/stats` | Current request count |
| Any other route | 404; JSON for `/api` prefixes, plain text otherwise |

The logger runs first, then the counter, then static files and explicit routes, then the fallback. Every request reaching Express counts, including HTML, CSS, JavaScript, favicon requests, 404s and the stats request itself. Redirects can produce two counted requests if the client follows the Location URL. Restarting resets the counter.

## Reasoning questions and experiments

### Route order

In an isolated copy, moving the fallback before the static middleware and real routes made `GET /api/courses` return 404 with `{ "error": "Not found" }`. Express executes matching middleware in registration order, and a response ends the request. The final server keeps the fallback last so it cannot hide a route.

### Middleware

Removing `next()` from the logger in an isolated copy printed the timestamp/method/URL, but the request never reached the counter or route. The actual HTTP probe timed out after two seconds with zero response bytes; a browser waiting on the same request would remain pending. Restoring `next()` lets Express continue the middleware chain.

### Status codes

The subscription route models creating a subscription, so 201 describes that result more precisely than a generic 200. A missing page is 404 because HTTP clients and caches need to distinguish absence from success without interpreting page text. Returning 200 with an error sentence would give those clients the wrong protocol-level result.

### Configuration

`process.env.PORT` lets a hosting platform or developer select an available port without editing the source. The 3000 fallback keeps local startup simple. This also lets the assignments run simultaneously on different ports.

### Dependencies

`node_modules` contains generated, platform-dependent dependencies and would add unnecessary bulk to Git. A teammate installs Node 24, clones the repository, runs `npm ci` to reproduce the committed lockfile and then `npm start`. Source files and the package manifests are committed; installed dependency folders are ignored.

### Same origin

Relative `/api/...` requests from the Express page resolve to that server's scheme, host and port. Opening the HTML using a `file:` URL instead resolves paths against the filesystem and gives the page a different, often opaque origin. Browser access to a different origin is governed by the same-origin policy and CORS, which this assignment avoids by serving page and API together.

## Self-study

- [Node process documentation](https://nodejs.org/api/process.html): `process.version` reports the actual runtime and `process.uptime()` reports its running time in seconds; neither value is hard-coded.
- [Express response API](https://expressjs.com/en/5x/api/): `res.type('text/plain')` sets text responses deliberately; `res.json`, `res.status` and `res.redirect` express the different response contracts.
- [Node URL utilities](https://nodejs.org/api/url.html): resolving `./public/` against `import.meta.url` and converting the file URL produces an absolute path independent of the shell's working directory.
- [MDN JSON.stringify](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify): the third argument adds indentation. Browser output uses `textContent`, so response text is displayed safely rather than interpreted as HTML.

## Challenges and verification

Middleware ordering, absolute static paths and distinguishing network errors from HTTP errors were the main issues to handle. The browser reads response bodies even for 403/404 responses and disables buttons during a request. The integration test passed for all routes, status/content types, exact request-count changes, and startup from another directory.

## Captured curl evidence

These are actual `curl --include` responses from the local server, captured on 3 December 2026. Dynamic headers and uptime vary on another run.

### Successful JSON

```bash
curl --include --silent --show-error --max-time 5 http://localhost:3008/api/courses
```

```http
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 153
ETag: W/"99-EbtqA0bLrlPvWFhnC/twnQltqYA"
Date: Thu, 03 Dec 2026 01:53:36 GMT
Connection: keep-alive
Keep-Alive: timeout=5

[{"id":1,"title":"Web Programming","credits":6},{"id":2,"title":"Data Structures","credits":5},{"id":3,"title":"Human-Computer Interaction","credits":4}]
```

### Created subscription

```bash
curl --include --silent --show-error --max-time 5 -X POST http://localhost:3008/api/subscribe
```

```http
HTTP/1.1 201 Created
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 19
ETag: W/"13-oWAPIqDXuocNexKhPYW9ayyk98c"
Date: Thu, 03 Dec 2026 01:53:36 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"subscribed":true}
```

### Forbidden

```bash
curl --include --silent --show-error --max-time 5 http://localhost:3008/api/admin
```

```http
HTTP/1.1 403 Forbidden
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 21
ETag: W/"15-TLNzmZqKxaTuFdX/dVWWPBu44/c"
Date: Thu, 03 Dec 2026 01:53:36 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Forbidden"}
```

### Redirect

```bash
curl --include --silent --show-error --max-time 5 http://localhost:3008/old-page
```

```http
HTTP/1.1 302 Found
X-Powered-By: Express
Location: /hello
Vary: Accept
Content-Type: text/plain; charset=utf-8
Content-Length: 28
Date: Thu, 03 Dec 2026 01:53:36 GMT
Connection: keep-alive
Keep-Alive: timeout=5

Found. Redirecting to /hello
```

### Missing API route

```bash
curl --include --silent --show-error --max-time 5 http://localhost:3008/api/missing
```

```http
HTTP/1.1 404 Not Found
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 21
ETag: W/"15-bm7tJgu8FHlq5QU+Y6gDxOGPfRc"
Date: Thu, 03 Dec 2026 01:53:36 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Not found"}
```

### Missing page

```bash
curl --include --silent --show-error --max-time 5 http://localhost:3008/missing
```

```http
HTTP/1.1 404 Not Found
X-Powered-By: Express
Content-Type: text/plain; charset=utf-8
Content-Length: 14
ETag: W/"e-vDAjs2Bjp2gdskaBRytU+hHw1Ow"
Date: Thu, 03 Dec 2026 01:53:36 GMT
Connection: keep-alive
Keep-Alive: timeout=5

Page not found
```
