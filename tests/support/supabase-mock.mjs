/**
 * A small stand-in for Supabase, in memory: the parts of Auth and PostgREST
 * that registering and joining a school use. For tests on this machine only.
 *
 * Not reproduced: row level security, triggers other than the profile of a new
 * account and its consent (migration 20270102000000), and token signatures. Emails are not sent: the confirmation link of
 * a new account is in `db.outbox`.
 *
 * On its own, for trying the site by hand:
 *   node tests/support/supabase-mock.mjs 54399
 */
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";

const b64 = (v) => Buffer.from(JSON.stringify(v)).toString("base64url");

export function createMock({ googleUser = { email: "giulia.verdi@gmail.com", full_name: "Giulia Verdi" } } = {}) {
  const db = { users: [], outbox: [], tables: { profiles: [], licei_config: [], licei_adesioni: [], licei_iscrizioni: [] }, googleUser };
  const codes = new Map();
  const sessions = new Map();

  const publicUser = (user) => ({ ...user, password: undefined });
  const createUser = ({ email, password, data = {}, confirmed = false, provider = "email" }) => {
    const now = new Date().toISOString();
    const user = {
      id: randomUUID(),
      aud: "authenticated",
      role: "authenticated",
      email,
      password,
      email_confirmed_at: confirmed ? now : null,
      last_sign_in_at: null,
      created_at: now,
      updated_at: now,
      app_metadata: { provider, providers: [provider] },
      user_metadata: data,
      identities: [{ id: randomUUID(), provider }],
    };
    db.users.push(user);
    db.tables.profiles.push({ id: user.id, email, full_name: data.full_name ?? "", partnership_level: "viewer", consensi: data.consenso ? [{ ...data.consenso, ts: now, origine: "registrazione" }] : [] });
    return user;
  };
  const session = (user) => {
    user.last_sign_in_at = new Date().toISOString();
    const exp = Math.floor(Date.now() / 1000) + 3600;
    const access_token = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: user.id, email: user.email, role: "authenticated", aud: "authenticated", session_id: randomUUID(), exp, iat: exp - 3600 })}.${b64("mock")}`;
    const refresh_token = randomUUID();
    sessions.set(access_token, user);
    sessions.set(refresh_token, user);
    return { access_token, refresh_token, token_type: "bearer", expires_in: 3600, expires_at: exp, user: publicUser(user) };
  };
  const oneTimeCode = (user) => {
    const code = randomUUID();
    codes.set(code, user);
    return code;
  };
  const withCode = (address, user) => {
    const url = new URL(address);
    url.searchParams.set("code", oneTimeCode(user));
    return url.toString();
  };

  /* ── PostgREST: filters, the school of a row embedded, single objects ── */
  const like = (pattern) =>
    new RegExp(`^${pattern.replace(/\\(.)|([%_])|([.*+?^${}()|[\]\\])/g, (_m, esc, wild, special) => (esc ? esc.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") : wild ? (wild === "%" ? ".*" : ".") : `\\${special}`))}$`, "i");
  const matches = (row, column, filter) => {
    const negated = filter.startsWith("not.");
    const [, op, value] = /^(\w+)\.(.*)$/s.exec(negated ? filter.slice(4) : filter);
    const v = row[column];
    const list = () => value.slice(1, -1).split(",").map((x) => x.replace(/^"|"$/g, ""));
    const result = {
      eq: () => String(v) === value,
      neq: () => String(v) !== value,
      in: () => list().includes(String(v)),
      ilike: () => typeof v === "string" && like(value).test(v),
      is: () => String(v ?? null) === value,
    }[op];
    return result ? result() !== negated : true;
  };
  const RESERVED = new Set(["select", "order", "limit", "offset", "on_conflict", "columns", "or"]);
  // Every licei table points to a school with adesione_id; `licei_adesioni.x` filters on it.
  const school = (row) => (db.tables.licei_adesioni ?? []).find((a) => a.id === row.adesione_id) ?? null;
  const find = (table, params) =>
    (db.tables[table] ?? []).filter((r) =>
      [...params].every(([k, f]) => {
        if (RESERVED.has(k)) return true;
        const [, embedded, column] = /^(licei_adesioni)\.(\w+)$/.exec(k) ?? [];
        return embedded ? !!school(r) && matches(school(r), column, f) : matches(r, k, f);
      }),
    );
  const embed = (table, row) => (/^licei_(iscrizioni|docenti|squadre|progetti)$/.test(table) ? { ...row, licei_adesioni: school(row) } : row);

  /* ── The foreign keys of the licei tables: [table, column, on delete] ── */
  const REFERENCES = {
    licei_adesioni: [
      ["licei_iscrizioni", "adesione_id", "cascade"],
      ["licei_docenti", "adesione_id", "cascade"],
      ["licei_squadre", "adesione_id", "cascade"],
      ["licei_progetti", "adesione_id", "cascade"],
      ["licei_accettazioni", "adesione_id", "cascade"],
      ["licei_questionario_inviti", "adesione_id", "cascade"],
      ["talk_iscrizioni", "adesione_id", "set null"],
    ],
    licei_iscrizioni: [["licei_questionario_inviti", "iscrizione_id", "cascade"]],
    licei_docenti: [["licei_questionario_inviti", "docente_id", "cascade"]],
    licei_progetti: [["licei_valutazioni", "progetto_id", "cascade"], ["licei_assegnazioni", "progetto_id", "cascade"]],
    licei_commissari: [["licei_valutazioni", "commissario_id", "cascade"], ["licei_assegnazioni", "commissario_id", "cascade"]],
    users: [
      ["profiles", "id", "cascade"],
      ["licei_commissari", "user_id", "cascade"],
      ["licei_accettazioni", "user_id", "cascade"],
      ["talk_iscrizioni", "user_id", "cascade"],
      ["licei_adesioni", "user_id", "set null"],
      ["licei_iscrizioni", "user_id", "set null"],
      ["licei_docenti", "user_id", "set null"],
    ],
  };
  const removed = (table, ids) => {
    for (const [other, column, action] of REFERENCES[table] ?? []) {
      const linked = (db.tables[other] ?? []).filter((r) => ids.has(r[column]));
      if (action === "set null") linked.forEach((r) => (r[column] = null));
      else if (linked.length > 0) {
        db.tables[other] = db.tables[other].filter((r) => !linked.includes(r));
        removed(other, new Set(linked.map((r) => r.id)));
      }
    }
  };

  const server = createServer(async (req, res) => {
    const url = new URL(req.url, "http://mock");
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const text = Buffer.concat(chunks).toString();
    const body = text ? JSON.parse(text) : {};
    const send = (status, data, headers = {}) => {
      res.writeHead(status, {
        "content-type": "application/json",
        "access-control-allow-origin": req.headers.origin ?? "*",
        "access-control-allow-headers": req.headers["access-control-request-headers"] ?? "*",
        "access-control-allow-methods": "GET,POST,PUT,PATCH,DELETE,HEAD,OPTIONS",
        ...headers,
      });
      res.end(data === undefined ? undefined : JSON.stringify(data));
    };
    if (req.method === "OPTIONS") return send(204);
    const bearer = sessions.get((req.headers.authorization ?? "").replace(/^Bearer /, ""));
    const path = url.pathname;

    if (path === "/auth/v1/settings") return send(200, { external: { google: true, email: true } });
    if (path === "/auth/v1/signup") {
      if (db.users.some((u) => u.email === body.email)) return send(422, { code: 422, error_code: "user_already_exists", msg: "User already registered" });
      const user = createUser(body);
      db.outbox.push({ to: user.email, link: `http://${req.headers.host}/auth/v1/verify?token=${user.id}&redirect_to=${encodeURIComponent(url.searchParams.get("redirect_to") ?? "")}` });
      return send(200, publicUser(user));
    }
    if (path === "/auth/v1/verify") {
      const user = db.users.find((u) => u.id === url.searchParams.get("token"));
      user.email_confirmed_at = new Date().toISOString();
      return send(303, undefined, { location: withCode(url.searchParams.get("redirect_to"), user) });
    }
    if (path === "/auth/v1/authorize") {
      const user = db.users.find((u) => u.email === db.googleUser.email) ?? createUser({ email: db.googleUser.email, data: { ...db.googleUser, email: undefined }, confirmed: true, provider: "google" });
      return send(302, undefined, { location: withCode(url.searchParams.get("redirect_to"), user) });
    }
    if (path === "/auth/v1/token") {
      const grant = url.searchParams.get("grant_type");
      if (grant === "password") {
        const user = db.users.find((u) => u.email === body.email && u.password === body.password);
        if (!user) return send(400, { code: 400, error_code: "invalid_credentials", msg: "Invalid login credentials" });
        if (!user.email_confirmed_at) return send(400, { code: 400, error_code: "email_not_confirmed", msg: "Email not confirmed" });
        return send(200, session(user));
      }
      const user = grant === "pkce" ? body.code_verifier && codes.get(body.auth_code) : sessions.get(body.refresh_token);
      codes.delete(body.auth_code);
      return user ? send(200, session(user)) : send(404, { code: 404, error_code: "flow_state_not_found", msg: "invalid flow state" });
    }
    if (path === "/auth/v1/user") {
      if (!bearer) return send(401, { code: 401, error_code: "bad_jwt", msg: "invalid token" });
      if (req.method === "PUT") bearer.user_metadata = { ...bearer.user_metadata, ...body.data };
      return send(200, publicUser(bearer));
    }
    if (path === "/auth/v1/logout") return send(204);
    const admin = /^\/auth\/v1\/admin\/users(?:\/([\w-]+))?$/.exec(path);
    if (admin) {
      if (req.method === "POST") {
        if (db.users.some((u) => u.email === body.email)) return send(422, { code: 422, error_code: "email_exists", msg: "Already registered" });
        return send(200, publicUser(createUser({ email: body.email, data: body.user_metadata, confirmed: true })));
      }
      if (req.method === "DELETE") {
        if (!db.users.some((u) => u.id === admin[1])) return send(404, { msg: "User not found" });
        db.users = db.users.filter((u) => u.id !== admin[1]);
        removed("users", new Set([admin[1]]));
        return send(200, {});
      }
      if (!admin[1]) return send(200, { users: db.users.map(publicUser), aud: "authenticated" });
      const user = db.users.find((u) => u.id === admin[1]);
      return user ? send(200, publicUser(user)) : send(404, { msg: "User not found" });
    }

    if (path === "/auth/v1/admin/generate_link") {
      const user = db.users.find((u) => u.email === body.email);
      return user ? send(200, { ...publicUser(user), action_link: `http://${req.headers.host}/link/${user.id}`, verification_type: body.type }) : send(404, { msg: "User not found" });
    }

    if (path.startsWith("/rest/v1/rpc/")) {
      if (path.endsWith("/licei_accessi_istituto")) {
        return send(200, db.tables.licei_iscrizioni.filter((i) => i.adesione_id === body.p_adesione_id).map((i) => ({
          iscrizione_id: i.id,
          ha_account: !!i.user_id,
          ultimo_accesso: db.users.find((u) => u.id === i.user_id)?.last_sign_in_at ?? null,
        })));
      }
      // Migration 20270103000000. There are no sessions here: only the last sign-in.
      if (path.endsWith("/account_ultimo_uso")) {
        if (db.noLastUse) return send(404, { code: "PGRST202", message: "Could not find the function public.account_ultimo_uso" });
        return send(200, db.users.filter((u) => body.p_utenti.includes(u.id)).map((u) => ({ user_id: u.id, ultimo_uso: u.last_sign_in_at })));
      }
      return send(200, []);
    }
    const table = /^\/rest\/v1\/(\w+)$/.exec(path)?.[1];
    if (table) {
      const rows = (db.tables[table] ??= []);
      const single = (req.headers.accept ?? "").includes("vnd.pgrst.object");
      const reply = (status, list, total = list.length) => {
        const out = list.map((r) => embed(table, r));
        const headers = { "content-range": `0-${Math.max(out.length - 1, 0)}/${total}` };
        if (!single) return send(status, out, headers);
        return out.length === 1 ? send(status, out[0]) : send(406, { code: "PGRST116", message: "not a single row", details: `The result contains ${out.length} rows` });
      };
      if (req.method === "POST") {
        const added = (Array.isArray(body) ? body : [body]).map((r) => ({ id: randomUUID(), created_at: new Date().toISOString(), ...(table === "licei_iscrizioni" && { stato: "in_attesa", squadra_id: null, squadra_ruolo: null, note_referente: null, confermata_at: null }), ...r }));
        if (table === "licei_iscrizioni" && added.some((n) => rows.some((r) => r.adesione_id === n.adesione_id && r.email.toLowerCase() === n.email.toLowerCase()))) {
          return send(409, { code: "23505", message: "duplicate key value violates unique constraint" });
        }
        // Same school, same edition (migration 20270101000000); no edition means 2026.
        if (table === "licei_adesioni") {
          added.forEach((n) => (n.edizione ??= "2026"));
          if (added.some((n) => rows.some((r) => r.codice === n.codice || (r.codice_meccanografico === n.codice_meccanografico && r.edizione === n.edizione)))) {
            return send(409, { code: "23505", message: "duplicate key value violates unique constraint" });
          }
        }
        const keys = url.searchParams.get("on_conflict")?.split(",");
        if (keys) {
          for (const n of added) {
            const old = rows.find((r) => keys.every((k) => r[k] === n[k]));
            if (!old) rows.push(n);
            else if ((req.headers.prefer ?? "").includes("merge-duplicates")) Object.assign(old, { ...n, id: old.id, created_at: old.created_at });
          }
          return send(201);
        }
        rows.push(...added);
        return (req.headers.prefer ?? "").includes("return=representation") ? reply(201, added) : send(201);
      }
      const found = find(table, url.searchParams);
      if (req.method === "PATCH") {
        found.forEach((r) => Object.assign(r, body));
        return (req.headers.prefer ?? "").includes("return=representation") ? reply(200, found) : send(204);
      }
      if (req.method === "DELETE") {
        db.tables[table] = rows.filter((r) => !found.includes(r));
        removed(table, new Set(found.map((r) => r.id)));
        return send(204);
      }
      const limit = Number(url.searchParams.get("limit") ?? Infinity);
      const offset = Number(url.searchParams.get("offset") ?? 0);
      return reply(200, found.slice(offset, offset + limit), found.length);
    }
    // What the tests look at, for a browser script in another process.
    if (path === "/__db") {
      if (req.method === "POST") {
        Object.assign(db.tables, body.tables ?? {});
        Object.assign(db.googleUser, body.googleUser ?? {});
      }
      return send(200, db);
    }
    if (path === "/__user") return send(200, createUser({ ...body, confirmed: true }));
    return send(404, { message: `mock: ${req.method} ${path}` });
  });

  return { db, server, createUser, session };
}

export const SCHOOL = { id: "a0000000-0000-4000-8000-000000000001", codice: "LIC-ABCD2345", edizione: "2027", stato: "confermata", istituto_denominazione: "Liceo di prova Archita", istituto_comune: "Taranto" };
export const PENDING_SCHOOL = { ...SCHOOL, id: "a0000000-0000-4000-8000-000000000002", codice: "LIC-WXYZ6789", stato: "ricevuta", istituto_denominazione: "Istituto in verifica" };

if (import.meta.main) {
  const mock = createMock();
  mock.db.tables.licei_config.push({ chiave: "stato_iscrizioni", valore: "aperte" });
  mock.db.tables.licei_adesioni.push({ ...SCHOOL }, { ...PENDING_SCHOOL });
  mock.server.listen(Number(process.argv[2] ?? 54399), "127.0.0.1", () => console.log("Supabase mock on", mock.server.address().port));
}
