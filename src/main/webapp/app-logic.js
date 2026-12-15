// CampusOps matching logic. Pure functions: used by the browser UI and by Node tests.
(function (global) {
  "use strict";

  function normalize(text) {
    return String(text || "").toLowerCase().trim().replace(/\s+/g, " ");
  }

  function tokens(text) {
    return new Set(normalize(text).split(/[^a-z0-9]+/).filter(function (t) { return t.length > 2; }));
  }

  // Simple non-cryptographic hash so demo secret answers are not stored as plain text.
  // A production system must hash on a server with a salted password hash.
  function hashAnswer(text) {
    var value = normalize(text);
    var hash = 5381;
    for (var i = 0; i < value.length; i++) {
      hash = ((hash << 5) + hash + value.charCodeAt(i)) >>> 0;
    }
    return "h" + hash.toString(16);
  }

  function dateScore(dateA, dateB) {
    var a = Date.parse(dateA);
    var b = Date.parse(dateB);
    if (isNaN(a) || isNaN(b)) return 0;
    var days = Math.abs(a - b) / 86400000;
    if (days <= 1) return 15;
    if (days <= 3) return 10;
    if (days <= 7) return 5;
    return 0;
  }

  function keywordScore(itemA, itemB) {
    var a = tokens(itemA.title + " " + itemA.description);
    var b = tokens(itemB.title + " " + itemB.description);
    if (a.size === 0 || b.size === 0) return 0;
    var common = 0;
    a.forEach(function (t) { if (b.has(t)) common++; });
    return Math.round((common / Math.max(a.size, b.size)) * 20);
  }

  // Score 0-100: category 40 + location 25 + date proximity 15 + keywords 20.
  function matchScore(lost, found) {
    if (!lost || !found || lost.type === found.type) return 0;
    var score = 0;
    if (normalize(lost.category) === normalize(found.category)) score += 40;
    if (normalize(lost.location) === normalize(found.location)) score += 25;
    score += dateScore(lost.date, found.date);
    score += keywordScore(lost, found);
    return Math.min(score, 100);
  }

  function findMatches(item, items, minimumScore) {
    var min = typeof minimumScore === "number" ? minimumScore : 50;
    return items
      .filter(function (other) { return other.id !== item.id && other.type !== item.type; })
      .map(function (other) {
        var lost = item.type === "lost" ? item : other;
        var found = item.type === "found" ? item : other;
        return { item: other, score: matchScore(lost, found) };
      })
      .filter(function (result) { return result.score >= min; })
      .sort(function (a, b) { return b.score - a.score; });
  }

  function verifyClaim(item, answer) {
    if (!item || !item.secretAnswerHash) return false;
    return hashAnswer(answer) === item.secretAnswerHash;
  }

  var api = {
    normalize: normalize,
    hashAnswer: hashAnswer,
    matchScore: matchScore,
    findMatches: findMatches,
    verifyClaim: verifyClaim
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  global.CampusOpsLogic = api;
})(typeof window !== "undefined" ? window : globalThis);
