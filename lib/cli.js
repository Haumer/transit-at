import { CITIES } from "./cities.js";
import { HafasError } from "./hafas.js";
import { Vehicles } from "./vehicles.js";
import { round1, col, rcol } from "./format.js";

export const VERSION = "0.1.0";

function stopDelays(vehicles) {
  const map = {};
  for (const v of vehicles) {
    for (const s of v.nextStops) {
      if (s.name) (map[s.name] ||= []).push(s.delaySeconds || 0);
    }
  }
  return Object.entries(map);
}

function sum(arr) { return arr.reduce((a, b) => a + b, 0); }
function avg(arr) { return arr.length ? round1(sum(arr) / arr.length / 60) : 0; }
function peak(arr) { return arr.length ? round1(Math.max(...arr) / 60) : 0; }

export class CLI {
  constructor(args, { vehicles } = {}) {
    this.args = [...args];
    this.vehicles = vehicles || new Vehicles();
  }

  async run() {
    const cmd = this.args.shift() || "help";
    try {
      const commands = { cities: this.#cities, status: this.#status, delays: this.#delays, line: this.#line, stops: this.#stops };
      if (cmd === "-v" || cmd === "--version") return console.log(`transit-at ${VERSION}`);
      const fn = commands[cmd];
      return fn ? await fn.call(this) : this.#help();
    } catch (err) {
      if (err instanceof HafasError) { process.stderr.write(`API error: ${err.message}\n`); process.exit(1); }
      if (err.message?.startsWith("Unknown city")) { process.stderr.write(`Error: ${err.message}\n`); process.exit(1); }
      throw err;
    }
  }

  #cities() {
    console.log(`Austrian cities (${Object.keys(CITIES).length}):\n`);
    for (const [key, { name }] of Object.entries(CITIES)) console.log(`  ${col(key, 18)} ${name}`);
    console.log("\nUsage: transit status <city>");
  }

  async #status() {
    const city = this.args.shift() || "wien";
    const data = await this.vehicles.fetch(city);

    const byCat = {};
    for (const v of data) (byCat[v.category] ||= []).push(v);

    console.log(`${CITIES[city].name.toUpperCase()} — ${data.length} vehicles live\n`);

    for (const [, vs] of Object.entries(byCat).sort((a, b) => b[1].length - a[1].length)) {
      const d = vs.filter((v) => v.delaySeconds >= 180).length;
      console.log(`  ${col(vs[0].categoryLabel, 8)} ${rcol(vs.length, 3)} vehicles   ${d} delayed`);
    }

    const delayed = data.filter((v) => v.delaySeconds >= 180).length;
    const totalDelay = data.reduce((s, v) => s + (v.delaySeconds || 0), 0);
    console.log(`\n  Total delayed (3+ min): ${delayed}`);
    console.log(`  Avg delay: ${data.length ? round1(totalDelay / data.length / 60) : 0} min`);
  }

  async #delays() {
    const city = this.args.shift() || "wien";
    const category = this.args.shift();
    let data = await this.vehicles.fetch(city);
    if (category) data = data.filter((v) => v.category === category);

    const delayed = data.filter((v) => v.delaySeconds >= 60).sort((a, b) => b.delaySeconds - a.delaySeconds);
    if (!delayed.length) return console.log(`${CITIES[city].name}: No delays right now.`);

    console.log(`${CITIES[city].name.toUpperCase()} — ${delayed.length} delayed vehicles\n`);
    console.log(`  ${col("LINE", 10)} ${col("TYPE", 8)} ${col("DELAY", 6)}  DIRECTION`);
    console.log("  " + "-".repeat(50));
    for (const v of delayed.slice(0, 30)) {
      console.log(`  ${col(v.line, 10)} ${col(v.category, 8)} ${col(`+${v.delayMinutes}m`, 6)}  ${v.direction}`);
    }
  }

  async #line() {
    const city = this.args.shift() || "wien";
    const lineName = this.args.shift();
    if (!lineName) return console.log("Usage: transit line <city> <line>");

    const vehicles = (await this.vehicles.fetch(city)).filter((v) => v.line === lineName);
    if (!vehicles.length) return console.log(`Line ${lineName} not found in ${CITIES[city].name}.`);

    const delays = vehicles.map((v) => v.delaySeconds).filter((d) => d != null);

    console.log(`${lineName} (${vehicles[0].categoryLabel}) — ${CITIES[city].name}`);
    console.log(`  Vehicles: ${vehicles.length}`);
    console.log(`  Avg delay: +${avg(delays)} min`);
    console.log(`  Max delay: +${peak(delays)} min`);
    console.log(`  Delayed (3+ min): ${delays.filter((d) => d >= 180).length}\n`);

    const entries = stopDelays(vehicles);
    if (entries.length) {
      console.log(`  Stops (from ${entries.length} stations):`);
      for (const [name, ds] of entries.sort((a, b) => Math.max(...b[1]) - Math.max(...a[1])).slice(0, 10)) {
        console.log(`    ${col(name, 30)} avg +${avg(ds)} min  (peak +${peak(ds)})`);
      }
    }
  }

  async #stops() {
    const city = this.args.shift() || "wien";
    const lineName = this.args.shift();
    if (!lineName) return console.log("Usage: transit stops <city> <line>");

    const vehicles = (await this.vehicles.fetch(city)).filter((v) => v.line === lineName);
    if (!vehicles.length) return console.log(`Line ${lineName} not found.`);

    const entries = stopDelays(vehicles);
    console.log(`${lineName} — ${entries.length} stations reporting\n`);
    console.log(`  ${col("STATION", 35)} ${rcol("AVG", 8)} ${rcol("PEAK", 8)} ${rcol("COUNT", 6)}`);
    console.log("  " + "-".repeat(62));

    for (const [name, ds] of entries.sort((a, b) => sum(b[1]) - sum(a[1]))) {
      console.log(`  ${col(name, 35)} ${rcol(`+${avg(ds)}m`, 8)} ${rcol(`+${peak(ds)}m`, 8)} ${rcol(ds.length, 5)}`);
    }
  }

  #help() {
    console.log(`transit-at — Austrian public transit delays

Commands:
  transit cities                  List 20 supported cities
  transit status [city]           Network overview (default: wien)
  transit delays [city] [type]    Delayed vehicles (type: tram/bus/sbahn/rail)
  transit line <city> <line>      Line detail with per-stop delays
  transit stops <city> <line>     Per-stop delay table

Examples:
  transit status wien
  transit delays graz tram
  transit line wien 13A
  transit stops salzburg 1`);
  }
}
