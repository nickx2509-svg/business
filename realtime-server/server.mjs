import { createServer } from "node:http";
import crypto from "node:crypto";
import { Server } from "socket.io";
import { jwtVerify } from "jose";

const PORT = Number(process.env.PORT) || 4000;
const ORIGINS = (process.env.APP_ORIGINS || "http://localhost:3000").split(",").map((s) => s.trim());
const NEXT = (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
const INTERNAL = process.env.REALTIME_INTERNAL_SECRET || "";
const TICKET = process.env.REALTIME_TICKET_SECRET || "";
if (INTERNAL.length < 16 || TICKET.length < 16) { console.error("Set REALTIME_INTERNAL_SECRET and REALTIME_TICKET_SECRET"); process.exit(1); }
const key = new TextEncoder().encode(TICKET);
const same = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));

const online = new Map(); // userId -> { cid, n, timer }

const body = (req) => new Promise((res, rej) => { let raw = ""; req.on("data", (c) => { raw += c; if (raw.length > 1e6) { req.destroy(); rej(new Error("big")); } }); req.on("end", () => { try { res(JSON.parse(raw || "{}")); } catch (e) { rej(e); } }); });

const http = createServer(async (req, res) => {
  const json = (code, b) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(b)); };
  if (req.method === "GET" && req.url === "/health") return json(200, { ok: true, sockets: io.engine.clientsCount, users: online.size });
  if (req.method === "POST" && (req.url === "/internal/publish" || req.url === "/internal/online")) {
    if (!same(String(req.headers["x-internal-secret"] || ""), INTERNAL)) return json(401, { error: "unauthorized" });
    try {
      const b = await body(req);
      if (req.url === "/internal/online") {
        const ids = Array.isArray(b.userIds) ? b.userIds.map(String).filter((id) => online.has(id)) : [...online].filter(([, e]) => e.cid === String(b.cid)).map(([id]) => id);
        return json(200, { online: ids });
      }
      if (!Array.isArray(b.userIds) || typeof b.event !== "string" || b.event.length > 60) return json(400, { error: "bad request" });
      b.userIds.slice(0, 1000).forEach((id) => io.to(`user:${id}`).emit(b.event, b.payload));
      return json(200, { delivered: b.userIds.length });
    } catch { return json(400, { error: "bad request" }); }
  }
  json(404, { error: "not found" });
});

const io = new Server(http, { cors: { origin: ORIGINS, credentials: true } });

io.use(async (socket, next) => {
  try {
    const { payload } = await jwtVerify(String(socket.handshake.auth?.ticket || ""), key, { issuer: "argus", audience: "argus-realtime" });
    if (!payload.sub) throw new Error("no subject");
    socket.data.userId = String(payload.sub); socket.data.cid = payload.cid ? String(payload.cid) : "";
    next();
  } catch { next(new Error("unauthorized")); }
});

io.on("connection", (socket) => {
  const { userId, cid } = socket.data;
  socket.join(`user:${userId}`);
  if (cid) socket.join(`company:${cid}`);

  let e = online.get(userId);
  if (e) { clearTimeout(e.timer); e.timer = null; e.n++; }
  else { e = { cid, n: 1, timer: null }; online.set(userId, e); if (cid) io.to(`company:${cid}`).emit("presence:update", { userId, online: true, at: Date.now() }); }

  socket.on("disconnect", () => {
    const x = online.get(userId); if (!x) return;
    x.n--;
    if (x.n > 0) return;
    x.timer = setTimeout(() => { // a 6 second grace period, so a page refresh does not flicker offline
      if (x.n > 0) return;
      online.delete(userId);
      const at = Date.now();
      if (cid) io.to(`company:${cid}`).emit("presence:update", { userId, online: false, at });
      fetch(`${NEXT}/api/realtime/seen`, { method: "POST", headers: { "Content-Type": "application/json", "x-internal-secret": INTERNAL }, body: JSON.stringify({ userId, at }) }).catch(() => {});
    }, 6000);
  });
});

http.listen(PORT, () => console.log(`realtime on :${PORT}, allowing ${ORIGINS.join(", ")}`));