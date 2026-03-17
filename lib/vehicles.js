import { CITIES } from "./cities.js";
import { Hafas } from "./hafas.js";
import { round1 } from "./format.js";

const CATEGORIES = {
  str: { key: "tram",  label: "Tram",   color: "#e53935" },
  Bus: { key: "bus",   label: "Bus",    color: "#1e88e5" },
  s:   { key: "sbahn", label: "S-Bahn", color: "#43a047" },
  obu: { key: "obus",  label: "O-Bus",  color: "#8e24aa" },
};

const RAIL_CODES = new Set(
  "rex r rjx rj ice ic ec en d cjx wb rail n".split(" ")
);

const RAIL_NAME = /\b(REX|RJX?|ICE|IC|EC|EN|CJX|WB)\b/i;
const RAIL_LONG = /bahn|zug|rail|westbahn|intercity|railjet/i;

export class Vehicles {
  constructor({ hafas } = {}) {
    this.hafas = hafas || new Hafas();
  }

  async fetch(city = "wien") {
    const config = CITIES[city];
    if (!config) throw new Error(`Unknown city: ${city}. Use one of: ${Object.keys(CITIES).join(", ")}`);

    const res = await this.hafas.call("JourneyGeoPos", { maxJny: 1000, onlyRT: true, rect: config.rect });
    return this.#parse(res);
  }

  #parse(res) {
    const products = res?.common?.prodL || [];
    const feedTime = parseTime(res.date, res.time) || new Date();

    return (res.jnyL || []).flatMap((jny) => {
      const product = products[jny.prodX];
      const cat = categorize(product);
      if (!cat || !jny.pos) return [];

      const stops = this.#parseStops(jny, res, feedTime);
      const delay = stops.find((s) => s.delaySeconds != null)?.delaySeconds ?? null;
      const line = (product.prodCtx?.line || "").trim() || (product.name || "").trim();

      return [{
        id: jny.jid,
        line,
        category: cat.key,
        categoryLabel: cat.label,
        categoryColor: cat.color,
        lat: jny.pos.y / 1e6,
        lng: jny.pos.x / 1e6,
        direction: jny.dirTxt,
        delaySeconds: delay,
        delayMinutes: delay != null ? round1(delay / 60) : null,
        nextStops: stops,
      }];
    });
  }

  #parseStops(jny, res, feedTime) {
    const locations = res?.common?.locL || [];
    const date = jny.date || res.date;
    const cutoff = feedTime.getTime() - 60000;
    const stops = [];

    for (const s of jny.stopL || []) {
      if (typeof s.locX !== "number") continue;
      const name = locations[s.locX]?.name?.trim();
      if (!name) continue;

      const rt = parseTime(date, s.aTimeR || s.dTimeR);
      const sched = parseTime(date, s.aTimeS || s.dTimeS);
      const time = rt || sched;
      if (!time || time.getTime() < cutoff) continue;

      stops.push({
        name,
        realtimeAt: rt?.toISOString() || null,
        scheduledAt: sched?.toISOString() || null,
        delaySeconds: rt && sched ? Math.max(Math.round((rt - sched) / 1000), 0) : null,
        minutesAway: Math.max(Math.round((time - feedTime) / 60000), 0),
      });
      if (stops.length >= 4) break;
    }

    return stops;
  }
}

function categorize(product) {
  if (!product) return null;

  const code = (product.prodCtx?.catOutS || "").trim();
  const longName = product.prodCtx?.catOutL || "";
  const name = product.name || "";

  if (code.toLowerCase() === "u" || /u-bahn/i.test(longName) || /\bU[1-6]\b/.test(name)) return null;
  if (CATEGORIES[code]) return CATEGORIES[code];
  if (RAIL_CODES.has(code.toLowerCase()) || RAIL_LONG.test(longName) || RAIL_NAME.test(name)) {
    return { key: "rail", label: "Train", color: "#ff9800" };
  }
  return null;
}

function parseTime(dateStr, timeStr) {
  if (!dateStr || dateStr.length !== 8 || !timeStr || timeStr.length < 4) return null;

  let hour = parseInt(timeStr.slice(0, 2), 10);
  const dayOffset = Math.floor(hour / 24);
  hour = hour % 24;

  const iso = `${dateStr.slice(0, 4)}-${dateStr.slice(4, 6)}-${dateStr.slice(6, 8)}`
    + `T${String(hour).padStart(2, "0")}:${timeStr.slice(2, 4)}:${timeStr.length >= 6 ? timeStr.slice(4, 6) : "00"}+01:00`;

  const d = new Date(iso);
  if (isNaN(d.getTime())) return null;
  if (dayOffset) d.setTime(d.getTime() + dayOffset * 86400000);
  return d;
}
