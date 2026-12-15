(function () {
  "use strict";
  var logic = window.CampusOpsLogic;
  var STORAGE_KEY = "campusops_items_v1";

  function seedItems() {
    return [
      {
        id: "seed-lost-wallet", type: "lost", title: "Black wallet", category: "Wallet",
        location: "Library", date: "2026-12-14",
        description: "Black leather wallet with college ID card and bus pass",
        secretQuestion: "What colour is the card inside the wallet?",
        secretAnswerHash: logic.hashAnswer("blue"), contact: "owner@example.edu", status: "Reported"
      },
      {
        id: "seed-found-wallet", type: "found", title: "Black leather wallet", category: "Wallet",
        location: "Library", date: "2026-12-14",
        description: "Found black wallet near library entrance with ID card inside",
        secretQuestion: "What colour is the card inside the wallet?",
        secretAnswerHash: logic.hashAnswer("blue"), contact: "finder@example.edu", status: "Reported"
      },
      {
        id: "seed-lost-keys", type: "lost", title: "Bike keys with red keychain", category: "Keys",
        location: "Parking", date: "2026-12-13",
        description: "Two metal keys with a red rubber keychain",
        secretQuestion: "What is written on the keychain?",
        secretAnswerHash: logic.hashAnswer("ride"), contact: "rider@example.edu", status: "Reported"
      },
      {
        id: "seed-found-id", type: "found", title: "College ID card", category: "ID Card",
        location: "Canteen", date: "2026-12-15",
        description: "VVCE student ID card found near the canteen counter",
        secretQuestion: "What are the last three digits of the USN?",
        secretAnswerHash: logic.hashAnswer("114"), contact: "canteen-desk@example.edu", status: "Reported"
      }
    ];
  }

  function loadItems() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (error) { /* fall through to seed data */ }
    var items = seedItems();
    saveItems(items);
    return items;
  }

  function saveItems(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  var items = loadItems();
  var grid = document.getElementById("itemsGrid");
  var searchInput = document.getElementById("searchInput");
  var typeFilter = document.getElementById("typeFilter");
  var claimItem = document.getElementById("claimItem");
  var claimQuestion = document.getElementById("claimQuestion");
  var claimResult = document.getElementById("claimResult");

  function escapeHtml(text) {
    return String(text || "").replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function renderStats() {
    document.getElementById("statTotal").textContent = items.length;
    document.getElementById("statLost").textContent = items.filter(function (i) { return i.type === "lost"; }).length;
    document.getElementById("statFound").textContent = items.filter(function (i) { return i.type === "found"; }).length;
    document.getElementById("statReturned").textContent = items.filter(function (i) { return i.status === "Returned"; }).length;
  }

  function renderClaimOptions() {
    var found = items.filter(function (i) { return i.type === "found" && i.status !== "Returned"; });
    claimItem.innerHTML = found.map(function (i) {
      return '<option value="' + escapeHtml(i.id) + '">' + escapeHtml(i.title) + " — " + escapeHtml(i.location) + "</option>";
    }).join("");
    updateClaimQuestion();
  }

  function updateClaimQuestion() {
    var selected = items.find(function (i) { return i.id === claimItem.value; });
    claimQuestion.textContent = selected ? "Secret question: " + selected.secretQuestion : "No found item is available for claim.";
  }

  function render() {
    renderStats();
    var query = logic.normalize(searchInput.value);
    var visible = items.filter(function (item) {
      if (typeFilter.value !== "all" && item.type !== typeFilter.value) return false;
      var haystack = logic.normalize(item.title + " " + item.category + " " + item.location + " " + item.description);
      return !query || haystack.indexOf(query) !== -1;
    });

    grid.innerHTML = visible.map(function (item) {
      var matches = logic.findMatches(item, items, 50);
      var matchHtml = matches.length
        ? '<div class="match"><strong>Possible match:</strong> ' + escapeHtml(matches[0].item.title) +
          " (" + matches[0].score + "% match)</div>"
        : "";
      var contactHtml = (item.status === "Verified" || item.status === "Returned")
        ? '<p class="contact"><strong>Contact:</strong> ' + escapeHtml(item.contact) + "</p>"
        : '<p class="meta">Contact hidden until ownership is verified.</p>';
      var returnedButton = item.status === "Verified"
        ? '<button type="button" data-returned="' + escapeHtml(item.id) + '">Mark Returned</button>'
        : "";
      return '<article class="item">' +
        '<span class="badge ' + item.type + '">' + item.type + "</span>" +
        "<h3>" + escapeHtml(item.title) + "</h3>" +
        '<p class="meta">' + escapeHtml(item.category) + " · " + escapeHtml(item.location) + " · " + escapeHtml(item.date) + "</p>" +
        "<p>" + escapeHtml(item.description) + "</p>" +
        '<p class="status">Status: ' + escapeHtml(item.status) + "</p>" +
        contactHtml + matchHtml + returnedButton +
        "</article>";
    }).join("") || "<p>No reports match your search.</p>";

    grid.querySelectorAll("[data-returned]").forEach(function (button) {
      button.addEventListener("click", function () {
        var item = items.find(function (i) { return i.id === button.getAttribute("data-returned"); });
        if (item) {
          item.status = "Returned";
          saveItems(items);
          render();
          renderClaimOptions();
        }
      });
    });
    renderClaimOptions();
  }

  document.getElementById("reportForm").addEventListener("submit", function (event) {
    event.preventDefault();
    var item = {
      id: "item-" + Date.now(),
      type: document.getElementById("itemType").value,
      title: document.getElementById("itemTitle").value.trim(),
      category: document.getElementById("category").value,
      location: document.getElementById("location").value,
      date: document.getElementById("reportDate").value,
      description: document.getElementById("description").value.trim(),
      secretQuestion: document.getElementById("secretQuestion").value.trim(),
      secretAnswerHash: logic.hashAnswer(document.getElementById("secretAnswer").value),
      contact: document.getElementById("contact").value.trim(),
      status: "Reported"
    };
    items.unshift(item);
    saveItems(items);
    event.target.reset();
    document.getElementById("reportDate").value = new Date().toISOString().slice(0, 10);
    var matches = logic.findMatches(item, items, 50);
    document.getElementById("formMessage").textContent = matches.length
      ? "Report saved. Possible match found: " + matches[0].item.title + " (" + matches[0].score + "%)."
      : "Report saved. No strong match yet.";
    render();
  });

  document.getElementById("verifyClaim").addEventListener("click", function () {
    var selected = items.find(function (i) { return i.id === claimItem.value; });
    var answer = document.getElementById("claimAnswer").value;
    if (!selected) {
      claimResult.textContent = "Select a found item first.";
      return;
    }
    if (logic.verifyClaim(selected, answer)) {
      selected.status = "Verified";
      saveItems(items);
      claimResult.textContent = "Ownership verified. Contact: " + selected.contact;
      render();
    } else {
      claimResult.textContent = "Verification failed. The secret answer does not match.";
    }
  });

  document.getElementById("resetDemo").addEventListener("click", function () {
    items = seedItems();
    saveItems(items);
    claimResult.textContent = "";
    render();
  });

  searchInput.addEventListener("input", render);
  typeFilter.addEventListener("change", render);
  claimItem.addEventListener("change", updateClaimQuestion);
  document.getElementById("reportDate").value = new Date().toISOString().slice(0, 10);
  render();
})();
