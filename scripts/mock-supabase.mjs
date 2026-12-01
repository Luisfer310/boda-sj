/**
 * Mock local de la API de Supabase (Auth + PostgREST + Storage) SOLO
 * para verificar el cliente en desarrollo. No forma parte del sitio.
 *
 *   node scripts/mock-supabase.mjs        (puerto 54399)
 *   VITE_SUPABASE_URL=http://127.0.0.1:54399 \
 *   VITE_SUPABASE_ANON_KEY=mock-anon-key npm run dev
 */
import http from "node:http";
import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const PORT = 54399;
const ROOT = path.resolve(".mock-supabase");
const STORAGE_DIR = path.join(ROOT, "storage");
const DB_FILE = path.join(ROOT, "db.json");
const TOKEN = "mock-access-token";

await fs.mkdir(STORAGE_DIR, { recursive: true });

async function leerDb() {
  try {
    return JSON.parse(await fs.readFile(DB_FILE, "utf8"));
  } catch {
    return { fotos: [] };
  }
}
async function guardarDb(db) {
  await fs.writeFile(DB_FILE, JSON.stringify(db, null, 2));
}

function cors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PATCH,DELETE,OPTIONS");
}

function json(res, status, body) {
  cors(res);
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

function cuerpo(req) {
  return new Promise((resolve) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => resolve(Buffer.concat(chunks)));
  });
}

function aplicarFiltros(rows, url) {
  let out = [...rows];
  for (const [clave, valor] of url.searchParams.entries()) {
    if (["select", "order", "limit", "offset"].includes(clave)) continue;
    const m = valor.match(/^eq\.(.*)$/);
    if (m) out = out.filter((r) => String(r[clave]) === m[1]);
  }
  const order = url.searchParams.get("order");
  if (order) {
    const [col, dir] = order.split(".");
    out.sort((a, b) =>
      dir === "desc"
        ? String(b[col]).localeCompare(String(a[col]))
        : String(a[col]).localeCompare(String(b[col]))
    );
  }
  const limit = Number(url.searchParams.get("limit"));
  if (limit) out = out.slice(0, limit);
  return out;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const ruta = decodeURIComponent(url.pathname);
  if (req.method === "OPTIONS") {
    cors(res);
    res.writeHead(204);
    return res.end();
  }

  /* ---------------- Auth ---------------- */
  if (ruta === "/auth/v1/token") {
    const body = JSON.parse((await cuerpo(req)).toString() || "{}");
    if (!body.email || !body.password)
      return json(res, 400, { error: "invalid_grant", error_description: "Faltan datos" });
    return json(res, 200, {
      access_token: TOKEN,
      token_type: "bearer",
      expires_in: 3600,
      refresh_token: "mock-refresh",
      user: { id: "novios-1", aud: "authenticated", role: "authenticated", email: body.email },
    });
  }
  if (ruta === "/auth/v1/user") {
    if ((req.headers.authorization || "").includes(TOKEN))
      return json(res, 200, { id: "novios-1", aud: "authenticated", role: "authenticated", email: "novios@ejemplo.com" });
    return json(res, 401, { message: "Sin sesión" });
  }
  if (ruta === "/auth/v1/logout") {
    cors(res);
    res.writeHead(204);
    return res.end();
  }

  /* ---------------- PostgREST: /rest/v1/fotos ---------------- */
  if (ruta === "/rest/v1/fotos") {
    const db = await leerDb();
    if (req.method === "GET") return json(res, 200, aplicarFiltros(db.fotos, url));
    if (req.method === "POST") {
      const body = JSON.parse((await cuerpo(req)).toString() || "{}");
      const filas = (Array.isArray(body) ? body : [body]).map((f) => ({
        id: crypto.randomUUID(),
        creado_en: new Date().toISOString(),
        nombre_invitado: null,
        tipo: "",
        tamano: 0,
        estado: "pendiente",
        ...f,
      }));
      db.fotos.push(...filas);
      await guardarDb(db);
      cors(res);
      res.writeHead(201, { "Content-Type": "application/json" });
      return res.end(JSON.stringify(filas));
    }
    if (req.method === "PATCH") {
      const cambios = JSON.parse((await cuerpo(req)).toString() || "{}");
      const objetivos = aplicarFiltros(db.fotos, url);
      db.fotos = db.fotos.map((f) =>
        objetivos.some((t) => t.id === f.id) ? { ...f, ...cambios } : f
      );
      await guardarDb(db);
      cors(res);
      res.writeHead(204);
      return res.end();
    }
    if (req.method === "DELETE") {
      const objetivos = new Set(aplicarFiltros(db.fotos, url).map((f) => f.id));
      db.fotos = db.fotos.filter((f) => !objetivos.has(f.id));
      await guardarDb(db);
      cors(res);
      res.writeHead(204);
      return res.end();
    }
  }

  /* ---------------- Storage ---------------- */
  const signPrefix = "/storage/v1/object/sign/fotos-boda/";
  if (ruta === "/storage/v1/object/sign/fotos-boda" && req.method === "POST") {
    const body = JSON.parse((await cuerpo(req)).toString() || "{}");
    const paths = body.paths ?? [];
    return json(
      res,
      200,
      paths.map((p) => ({
        error: null,
        path: p,
        signedUrl: `/storage/v1/object/sign/fotos-boda/${p}?token=mock`,
        signedURL: `/storage/v1/object/sign/fotos-boda/${p}?token=mock`,
      }))
    );
  }
  if (ruta.startsWith(signPrefix) && req.method === "GET") {
    const rel = ruta.slice(signPrefix.length);
    try {
      const data = await fs.readFile(path.join(STORAGE_DIR, rel));
      cors(res);
      res.writeHead(200);
      return res.end(data);
    } catch {
      return json(res, 404, { message: "No encontrado" });
    }
  }

  const authPrefix = "/storage/v1/object/authenticated/fotos-boda/";
  if (ruta.startsWith(authPrefix) && req.method === "GET") {
    const rel = ruta.slice(authPrefix.length);
    try {
      const data = await fs.readFile(path.join(STORAGE_DIR, rel));
      cors(res);
      res.writeHead(200);
      return res.end(data);
    } catch {
      return json(res, 404, { message: "No encontrado" });
    }
  }

  const objPrefix = "/storage/v1/object/fotos-boda/";
  if (ruta.startsWith(objPrefix) && req.method === "GET") {
    const rel = ruta.slice(objPrefix.length);
    try {
      const data = await fs.readFile(path.join(STORAGE_DIR, rel));
      cors(res);
      res.writeHead(200);
      return res.end(data);
    } catch {
      return json(res, 404, { message: "No encontrado" });
    }
  }
  if (ruta.startsWith(objPrefix) && req.method === "POST") {
    const rel = ruta.slice(objPrefix.length);
    const data = await cuerpo(req);
    const dest = path.join(STORAGE_DIR, rel);
    await fs.mkdir(path.dirname(dest), { recursive: true });
    await fs.writeFile(dest, data);
    return json(res, 200, { Id: crypto.randomUUID(), Key: `fotos-boda/${rel}` });
  }
  if (ruta === "/storage/v1/object/fotos-boda" && req.method === "DELETE") {
    const body = JSON.parse((await cuerpo(req)).toString() || "{}");
    const salida = [];
    for (const p of body.prefixes ?? []) {
      await fs.rm(path.join(STORAGE_DIR, p), { force: true });
      salida.push({ bucketId: "fotos-boda", name: p, id: crypto.randomUUID() });
    }
    return json(res, 200, salida);
  }

  return json(res, 404, { message: `Ruta no implementada en el mock: ${req.method} ${ruta}` });
});

server.listen(PORT, () =>
  console.log(`Mock de Supabase escuchando en http://127.0.0.1:${PORT}`)
);
