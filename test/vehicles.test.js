import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { Vehicles } from "../lib/vehicles.js";
import {
  FakeHafas, buildResponse, tramProduct, busProduct, railProduct,
  ubahnProduct, journey, stopEntry, makeLocation,
} from "./helpers.js";

describe("Vehicles", () => {
  let hafas, vehicles;

  beforeEach(() => {
    hafas = new FakeHafas();
    vehicles = new Vehicles({ hafas });
  });

  it("parses tram", async () => {
    hafas.response = buildResponse({
      products: [tramProduct({ line: "1" })],
      journeys: [journey({ prodX: 0 })],
    });
    const result = await vehicles.fetch("wien");
    assert.equal(result.length, 1);
    assert.equal(result[0].category, "tram");
    assert.equal(result[0].line, "1");
  });

  it("parses bus", async () => {
    hafas.response = buildResponse({
      products: [busProduct({ line: "13A" })],
      journeys: [journey({ prodX: 0 })],
    });
    const result = await vehicles.fetch("wien");
    assert.equal(result[0].category, "bus");
    assert.equal(result[0].line, "13A");
  });

  it("parses rail", async () => {
    hafas.response = buildResponse({
      products: [railProduct()],
      journeys: [journey({ prodX: 0 })],
    });
    const result = await vehicles.fetch("wien");
    assert.equal(result[0].category, "rail");
  });

  it("filters ubahn", async () => {
    hafas.response = buildResponse({
      products: [ubahnProduct()],
      journeys: [journey({ prodX: 0 })],
    });
    const result = await vehicles.fetch("wien");
    assert.equal(result.length, 0);
  });

  it("unknown city throws", async () => {
    await assert.rejects(() => vehicles.fetch("atlantis"), /Unknown city/);
  });

  it("empty response", async () => {
    hafas.response = buildResponse({ products: [], journeys: [] });
    const result = await vehicles.fetch("wien");
    assert.equal(result.length, 0);
  });

  it("skips journey without position", async () => {
    hafas.response = buildResponse({
      products: [tramProduct()],
      journeys: [journey({ prodX: 0, pos: null })],
    });
    const result = await vehicles.fetch("wien");
    assert.equal(result.length, 0);
  });

  it("converts coordinates", async () => {
    hafas.response = buildResponse({
      products: [tramProduct()],
      journeys: [journey({ prodX: 0, pos: { x: 16370000, y: 48210000 } })],
    });
    const result = await vehicles.fetch("wien");
    assert.ok(Math.abs(result[0].lat - 48.21) < 0.001);
    assert.ok(Math.abs(result[0].lng - 16.37) < 0.001);
  });

  it("delay from stops", async () => {
    hafas.response = buildResponse({
      products: [tramProduct()],
      locations: [makeLocation("Karlsplatz")],
      journeys: [journey({
        prodX: 0,
        stops: [stopEntry({ locX: 0, scheduled: "121000", realtime: "121500" })],
      })],
    });
    const result = await vehicles.fetch("wien");
    assert.equal(result[0].delaySeconds, 300);
    assert.equal(result[0].delayMinutes, 5.0);
  });

  it("no delay when on time", async () => {
    hafas.response = buildResponse({
      products: [tramProduct()],
      locations: [makeLocation("Karlsplatz")],
      journeys: [journey({
        prodX: 0,
        stops: [stopEntry({ locX: 0, scheduled: "121000", realtime: "121000" })],
      })],
    });
    const result = await vehicles.fetch("wien");
    assert.equal(result[0].delaySeconds, 0);
  });

  it("direction preserved", async () => {
    hafas.response = buildResponse({
      products: [tramProduct()],
      journeys: [journey({ prodX: 0, dir: "Schottentor" })],
    });
    const result = await vehicles.fetch("wien");
    assert.equal(result[0].direction, "Schottentor");
  });

  it("multiple vehicles", async () => {
    hafas.response = buildResponse({
      products: [tramProduct({ line: "1" }), busProduct({ line: "13A" })],
      journeys: [
        journey({ prodX: 0, jid: "j1" }),
        journey({ prodX: 1, jid: "j2" }),
      ],
    });
    const result = await vehicles.fetch("wien");
    assert.equal(result.length, 2);
    assert.deepEqual(result.map((v) => v.category), ["tram", "bus"]);
  });
});
