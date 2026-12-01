import test from "node:test";
import assert from "node:assert/strict";
import {
  detectMapsIntent,
  mapsUrl,
  tidyEntity,
  generateSearchQuery,
} from "../src/utils/promptEngine.js";

test("detectMapsIntent recognizes directions and map search notes", () => {
  assert.equal(detectMapsIntent("directions"), "dir");
  assert.equal(detectMapsIntent("route from Berlin"), "dir");
  assert.equal(detectMapsIntent("maps"), "search");
  assert.equal(detectMapsIntent("pricing"), null);
  assert.equal(detectMapsIntent(""), null);
});

test("mapsUrl builds Google Maps search and directions URLs", () => {
  assert.equal(
    mapsUrl("Zoo Berlin", "maps"),
    "https://www.google.com/maps/search/?api=1&query=Zoo%20Berlin",
  );
  assert.equal(
    mapsUrl("Zoo Berlin", "directions"),
    "https://www.google.com/maps/dir/?api=1&destination=Zoo%20Berlin",
  );
  assert.equal(mapsUrl("Zoo Berlin", "pricing"), "");
});

test("tidyEntity returns cleaned entity for short selections without LLM", async () => {
  const result = await tidyEntity("  Zoo Berlin  ", {});
  assert.equal(result, "Zoo Berlin");
});

test("generateSearchQuery returns fallback for short selections without LLM", async () => {
  const plain = await generateSearchQuery("Stripe", {});
  assert.equal(plain, "Stripe");

  const withNote = await generateSearchQuery("Stripe", { extraNote: "pricing" });
  assert.equal(withNote, "Stripe pricing");
});
