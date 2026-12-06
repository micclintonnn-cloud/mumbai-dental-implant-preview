const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 5000;
const PUBLIC_DIR = path.join(__dirname, "public");
const SEED_FILE = path.join(__dirname, "data", "appointments.json");
const DATA_FILE = process.env.VERCEL
  ? path.join("/tmp", "appointments.json")
  : SEED_FILE;
const SEED_APPOINTMENTS = JSON.parse(fs.readFileSync(SEED_FILE, "utf8"));

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

const ALLOWED_STATUSES = new Set(["Pending", "Confirmed", "Completed", "Cancelled"]);

function readAppointments() {
  try {
    const targetFile = fs.existsSync(DATA_FILE) ? DATA_FILE : SEED_FILE;
    const raw = fs.readFileSync(targetFile, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return SEED_APPOINTMENTS;
  }
}

function writeAppointments(list) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2), "utf8");
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1e6) {
        reject(new Error("Payload too large"));
      }
    });
    req.on("end", () => {
      if (!body.trim()) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

function computeStats(items) {
  return {
    total: items.length,
    pending: items.filter((a) => a.status === "Pending").length,
    confirmed: items.filter((a) => a.status === "Confirmed").length,
    completed: items.filter((a) => a.status === "Completed").length,
    implants: items.filter((a) => String(a.treatment).toLowerCase().includes("implant")).length,
  };
}

function serveStatic(reqPath, res) {
  const safePath = path.normalize(reqPath === "/" ? "/index.html" : reqPath).replace(/^(\.\.[/\\])+/, "");
  let filePath = path.join(PUBLIC_DIR, safePath);
  if (!filePath.startsWith(PUBLIC_DIR) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(PUBLIC_DIR, "index.html");
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
}

async function requestHandler(req, res) {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const pathname = url.pathname;

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    return res.end();
  }

  if (pathname === "/api/health" && req.method === "GET") {
    return sendJson(res, 200, { ok: true, backend: "node-json-api" });
  }

  if (pathname === "/api/appointments" && req.method === "GET") {
    const items = readAppointments().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return sendJson(res, 200, { appointments: items, stats: computeStats(items) });
  }

  if (pathname === "/api/appointments" && req.method === "POST") {
    try {
      const data = await readJsonBody(req);
      const name = String(data.name || "").trim();
      const phone = String(data.phone || "").trim();
      const digits = phone.replace(/\D/g, "");

      if (name.length < 2) {
        return sendJson(res, 400, { error: "Patient name is required." });
      }
      if (digits.length < 10) {
        return sendJson(res, 400, { error: "Valid 10-digit mobile number is required." });
      }

      const items = readAppointments();
      const nextNum = 1001 + items.length + Math.floor(Math.random() * 90);
      const newAppointment = {
        id: `APT-${nextNum}`,
        name,
        phone,
        treatment: String(data.treatment || "Dental Implants").trim(),
        preferredDate: String(data.preferredDate || new Date().toISOString().slice(0, 10)),
        timeSlot: String(data.timeSlot || "11:00 AM"),
        notes: String(data.notes || "").trim(),
        status: ALLOWED_STATUSES.has(data.status) ? data.status : "Pending",
        source: String(data.source || "Website Form"),
        createdAt: new Date().toISOString(),
      };

      const updated = [newAppointment, ...items];
      writeAppointments(updated);
      return sendJson(res, 201, { appointment: newAppointment, stats: computeStats(updated) });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (pathname === "/api/appointments/reset" && req.method === "POST") {
    writeAppointments(SEED_APPOINTMENTS);
    return sendJson(res, 200, {
      appointments: SEED_APPOINTMENTS,
      stats: computeStats(SEED_APPOINTMENTS),
    });
  }

  if (pathname.startsWith("/api/appointments/")) {
    const id = decodeURIComponent(pathname.replace("/api/appointments/", ""));
    const items = readAppointments();
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) {
      return sendJson(res, 404, { error: "Appointment not found." });
    }

    if (req.method === "PATCH") {
      try {
        const data = await readJsonBody(req);
        if (data.status && !ALLOWED_STATUSES.has(data.status)) {
          return sendJson(res, 400, { error: "Invalid status value." });
        }
        items[index] = {
          ...items[index],
          ...(data.status ? { status: data.status } : {}),
          ...(data.timeSlot ? { timeSlot: String(data.timeSlot) } : {}),
          ...(data.preferredDate ? { preferredDate: String(data.preferredDate) } : {}),
          ...(typeof data.notes === "string" ? { notes: data.notes.trim() } : {}),
        };
        writeAppointments(items);
        return sendJson(res, 200, { appointment: items[index], stats: computeStats(items) });
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    if (req.method === "DELETE") {
      const updated = items.filter((item) => item.id !== id);
      writeAppointments(updated);
      return sendJson(res, 200, { deletedId: id, stats: computeStats(updated) });
    }
  }

  return serveStatic(pathname, res);
}

const server = http.createServer(requestHandler);

if (require.main === module && !process.env.VERCEL) {
  server.listen(PORT, () => {
    console.log(`Mumbai Dental Implant Centre Pitch & Portal running at http://localhost:${PORT}`);
  });
}

module.exports = requestHandler;
