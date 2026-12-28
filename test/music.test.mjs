import test from "node:test";
import assert from "node:assert/strict";
import { parsePlayQuery, looksLikeMp3, safeFileName } from "../src/musicDownloader.mjs";

test("parsePlayQuery nome-artista, nome e link", () => {
  assert.deepEqual(parsePlayQuery("Moonlight Sonata - Beethoven"),
    { kind: "name", title: "Moonlight Sonata", artist: "Beethoven" });
  assert.deepEqual(parsePlayQuery("clair de lune"),
    { kind: "name", title: "clair de lune", artist: "" });
  assert.equal(parsePlayQuery("https://archive.org/details/x").kind, "link");
  assert.equal(parsePlayQuery("").kind, "empty");
});

test("looksLikeMp3 e safeFileName", () => {
  const id3 = Buffer.concat([Buffer.from("ID3"), Buffer.alloc(20000)]);
  assert.equal(looksLikeMp3(id3), true);
  assert.equal(looksLikeMp3(Buffer.from("nao e mp3")), false);
  assert.equal(safeFileName({ artist: "A/B", title: "C:D" }), "AB - CD.mp3");
});
