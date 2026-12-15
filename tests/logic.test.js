const test = require("node:test");
const assert = require("node:assert/strict");
const logic = require("../src/main/webapp/app-logic.js");

const lost = {
  id: "l1", type: "lost", title: "Black wallet", category: "Wallet",
  location: "Library", date: "2026-12-14",
  description: "Black leather wallet with college ID card"
};
const found = {
  id: "f1", type: "found", title: "Black leather wallet", category: "Wallet",
  location: "Library", date: "2026-12-14",
  description: "Found black wallet near library entrance with ID card",
  secretAnswerHash: logic.hashAnswer("Blue")
};

test("strong lost-found pair scores at least 80", () => {
  assert.ok(logic.matchScore(lost, found) >= 80);
});

test("same-type items never match", () => {
  assert.equal(logic.matchScore(lost, { ...lost, id: "l2" }), 0);
});

test("different category and location score low", () => {
  const other = { ...found, category: "Keys", location: "Canteen", title: "Metal keys", description: "Bunch of keys" };
  assert.ok(logic.matchScore(lost, other) < 50);
});

test("findMatches returns only opposite-type items above threshold", () => {
  const results = logic.findMatches(lost, [lost, found], 50);
  assert.equal(results.length, 1);
  assert.equal(results[0].item.id, "f1");
});

test("claim verification accepts correct answer ignoring case and spaces", () => {
  assert.equal(logic.verifyClaim(found, "  blue "), true);
  assert.equal(logic.verifyClaim(found, "red"), false);
});
