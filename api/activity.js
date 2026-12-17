const fs = require("fs");
const path = require("path");

const TYPES = { joined: "joined Vumbela", activated: "activated an account", withdrawn: "completed a withdrawal" };

function cleanName(value) {
  var name = String(value || "").replace(/\s+/g, " ").trim();
  if (!name || name.indexOf("@") !== -1 || name.indexOf("http") !== -1) return "";
  if (!/^[\p{L}][\p{L}'’.-]{0,23}$/u.test(name)) return "";
  return name;
}

function cleanCountry(value) {
  var country = String(value || "").replace(/\s+/g, " ").trim();
  if (!/^[\p{L}][\p{L} .'-]{1,39}$/u.test(country)) return "";
  return country;
}

function publicEvents(raw) {
  var list = Array.isArray(raw) ? raw : [];
  var seen = {};
  var events = [];
  for (var i = 0; i < list.length; i++) {
    var item = list[i] || {};
    var id = String(item.id || "").trim();
    var type = String(item.type || "");
    var name = cleanName(item.firstName);
    var country = cleanCountry(item.country);
    if (!/^[A-Za-z0-9_-]{8,80}$/.test(id)) continue;
    if (!TYPES[type] || seen[id]) continue;
    if (!name || !country) continue;
    if (item.status !== "completed" || item.verified !== true) continue;
    seen[id] = true;
    events.push({ id: id, type: type, firstName: name, country: country, text: name + " from " + country + " " + TYPES[type] + "." });
  }
  return events;
}

function readStored() {
  try {
    var file = path.join(__dirname, "..", "data", "activity-events.json");
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (e) {
    return [];
  }
}

function handler(req, res) {
  var events = publicEvents(readStored());
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    res.statusCode = 405;
    res.end(JSON.stringify({ events: [], error: "method" }));
    return;
  }
  var body = { events: events };
  if (!events.length) {
    body.configured = false;
    body.missing = [
      "This website has no member database, login session, or withdrawal ledger.",
      "Registrations are created on the external registration site, and this project has no API key or webhook from that site.",
      "Add only completed, verified records to data/activity-events.json, or connect a database webhook. Each record needs id, type (joined, activated, or withdrawn), firstName, country, status \"completed\", and verified true. Do not include email, phone, full name, or payment details."
    ];
  }
  res.statusCode = 200;
  res.end(JSON.stringify(body));
}

module.exports = handler;
module.exports.publicEvents = publicEvents;
