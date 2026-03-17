import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CITIES } from "../lib/cities.js";

describe("CITIES", () => {
  it("has 20 cities", () => {
    assert.equal(Object.keys(CITIES).length, 20);
  });

  it("each city has name and rect", () => {
    for (const [key, city] of Object.entries(CITIES)) {
      assert.ok(city.name, `${key} missing name`);
      assert.ok(city.rect, `${key} missing rect`);
      assert.ok(city.rect.llCrd, `${key} missing lower-left coord`);
      assert.ok(city.rect.urCrd, `${key} missing upper-right coord`);
    }
  });

  it("wien is present", () => {
    assert.ok(CITIES.wien);
    assert.equal(CITIES.wien.name, "Wien");
  });

  it("is frozen", () => {
    assert.ok(Object.isFrozen(CITIES));
  });
});
