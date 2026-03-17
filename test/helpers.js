export class FakeHafas {
  constructor() {
    this.response = null;
  }
  async call() {
    return this.response;
  }
}

export function buildResponse({ journeys = [], products = [], locations = [], date = "20260317", time = "120000" } = {}) {
  return {
    date,
    time,
    common: { prodL: products, locL: locations },
    jnyL: journeys,
  };
}

export function tramProduct({ line = "1", name = "1" } = {}) {
  return { name, prodCtx: { catOutS: "str", catOutL: "Straßenbahn", line } };
}

export function busProduct({ line = "13A", name = "13A" } = {}) {
  return { name, prodCtx: { catOutS: "Bus", catOutL: "Bus", line } };
}

export function railProduct({ line = "REX3", name = "REX3" } = {}) {
  return { name, prodCtx: { catOutS: "REX", catOutL: "Regionalexpress", line } };
}

export function ubahnProduct({ line = "U1", name = "U1" } = {}) {
  return { name, prodCtx: { catOutS: "U", catOutL: "U-Bahn", line } };
}

export function journey({ prodX, pos = { x: 16370000, y: 48210000 }, dir = "Hauptbahnhof", stops = [], jid = "j1", date = undefined } = {}) {
  const j = { jid, prodX, pos, dirTxt: dir, stopL: stops };
  if (date) j.date = date;
  return j;
}

export function stopEntry({ locX, scheduled, realtime = undefined, type = "d" } = {}) {
  const s = { locX };
  s[`${type}TimeS`] = scheduled;
  if (realtime) s[`${type}TimeR`] = realtime;
  return s;
}

export function makeLocation(name) {
  return { name };
}
