#!/usr/bin/env node
import { CLI } from "../lib/cli.js";

try {
  await new CLI(process.argv.slice(2)).run();
} catch (err) {
  process.stderr.write(`${err.message}\n`);
  process.exit(1);
}
