import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { CLI } from "../lib/cli.js";

describe("CLI", () => {
  let output;
  const originalLog = console.log;

  beforeEach(() => {
    output = [];
    console.log = (...args) => output.push(args.join(" "));
  });

  afterEach(() => {
    console.log = originalLog;
  });

  it("-v prints version", async () => {
    await new CLI(["-v"]).run();
    assert.ok(output.some((line) => /transit-at 0\.1\.0/.test(line)));
  });

  it("--version prints version", async () => {
    await new CLI(["--version"]).run();
    assert.ok(output.some((line) => /transit-at 0\.1\.0/.test(line)));
  });

  it("help lists commands", async () => {
    await new CLI(["help"]).run();
    const text = output.join("\n");
    assert.ok(text.includes("transit cities"));
    assert.ok(text.includes("transit status"));
  });

  it("default is help", async () => {
    await new CLI([]).run();
    const text = output.join("\n");
    assert.ok(text.includes("transit cities"));
  });

  it("cities lists all cities", async () => {
    await new CLI(["cities"]).run();
    const text = output.join("\n");
    assert.ok(text.includes("Wien"));
    assert.ok(text.includes("Graz"));
    assert.ok(text.includes("20"));
  });
});
