const crypto = require("crypto");

const SECRET = "vumbela-chat-quota-v1";
const LIMIT = 3;
const COOKIE = "vumbela_inbox";

function b64url(input) {
  return Buffer.from(input).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromB64url(text) {
  var pad = text.length % 4 === 0 ? "" : "=".repeat(4 - (text.length % 4));
  return Buffer.from(String(text).replace(/-/g, "+").replace(/_/g, "/") + pad, "base64");
}

function sign(payload) {
  var body = b64url(JSON.stringify(payload));
  var mac = crypto.createHmac("sha256", SECRET).update(body).digest();
  return body + "." + b64url(mac);
}

function readCookie(req) {
  var raw = req.headers.cookie || "";
  var parts = raw.split(/;\s*/);
  for (var i = 0; i < parts.length; i++) {
    var idx = parts[i].indexOf("=");
    if (idx === -1) continue;
    if (parts[i].slice(0, idx) === COOKIE) return decodeURIComponent(parts[i].slice(idx + 1));
  }
  return "";
}

function verify(token) {
  if (!token) return { u: 0, m: [] };
  var dot = token.indexOf(".");
  if (dot < 1) return { u: LIMIT, m: [], invalid: true };
  var body = token.slice(0, dot);
  var given = token.slice(dot + 1);
  var mac = b64url(crypto.createHmac("sha256", SECRET).update(body).digest());
  var a = Buffer.from(mac);
  var b = Buffer.from(given);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return { u: LIMIT, m: [], invalid: true };
  try {
    var json = JSON.parse(fromB64url(body).toString("utf8"));
    if (!json || typeof json.u !== "number" || !Array.isArray(json.m)) return { u: LIMIT, m: [], invalid: true };
    return { u: json.u, m: json.m.slice(0, LIMIT) };
  } catch (e) {
    return { u: LIMIT, m: [], invalid: true };
  }
}

function publicState(state) {
  var messages = (state.m || []).slice(0, LIMIT).map(function (item) {
    return {
      text: String(item.t || ""),
      country: String(item.c || ""),
      language: String(item.l || ""),
      at: String(item.a || "")
    };
  });
  var used = Math.min(LIMIT, Math.max(state.u || 0, messages.length));
  return { used: used, remaining: Math.max(0, LIMIT - used), messages: messages };
}

function cookieHeader(token, req) {
  var proto = String(req.headers["x-forwarded-proto"] || "");
  var secure = proto.indexOf("https") !== -1;
  return COOKIE + "=" + encodeURIComponent(token) + "; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax" + (secure ? "; Secure" : "");
}

function send(res, req, status, state) {
  var token = sign({ u: Math.min(LIMIT, state.u || 0), m: (state.m || []).slice(0, LIMIT) });
  res.setHeader("Set-Cookie", cookieHeader(token, req));
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  var body = publicState(state);
  if (status === 403) body.limit = true;
  res.statusCode = status;
  res.end(JSON.stringify(body));
}

function readBody(req) {
  if (req.body && typeof req.body === "object") return Promise.resolve(req.body);
  if (typeof req.body === "string") {
    try { return Promise.resolve(JSON.parse(req.body || "{}")); } catch (e) { return Promise.resolve({}); }
  }
  return new Promise(function (resolve) {
    var chunks = [];
    req.on("data", function (chunk) { chunks.push(chunk); });
    req.on("end", function () {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}")); }
      catch (e) { resolve({}); }
    });
  });
}

module.exports = function handler(req, res) {
  var state = verify(readCookie(req));
  if (state.invalid) {
    send(res, req, 403, { u: LIMIT, m: state.m || [] });
    return;
  }
  if (req.method === "GET") {
    send(res, req, 200, state);
    return;
  }
  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    res.statusCode = 405;
    res.end('{"error":"method"}');
    return;
  }
  readBody(req).then(function (body) {
    var text = String((body && body.text) || "").replace(/\s+/g, " ").trim();
    if (!text || text.length > 500) {
      send(res, req, 400, state);
      return;
    }
    if ((state.u || 0) >= LIMIT || (state.m || []).length >= LIMIT) {
      state.u = LIMIT;
      send(res, req, 403, state);
      return;
    }
    state.m = state.m || [];
    state.m.push({
      t: text,
      c: String((body && body.country) || "").replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase(),
      l: String((body && body.language) || "English").slice(0, 40),
      a: new Date().toISOString()
    });
    state.u = state.m.length;
    send(res, req, 200, state);
  });
};
