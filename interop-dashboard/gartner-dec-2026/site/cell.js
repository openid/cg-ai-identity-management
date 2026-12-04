/* Per-cell evidence page: cell.html?org=<id>&cell=<category>.<flow>
   Shows the qualifying runs for one implementation in one cell when the data
   file has them, and always links the organization's public test-log folder. */
(function () {
  "use strict";

  var D = window.INTEROP_RESULTS;
  var main = document.getElementById("main");

  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "class") n.className = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  function text(s) { return document.createTextNode(s); }
  // "an MCP gateway", "an AI agent / MCP client", "an authorization server", "an identity provider"
  function article(s) {
    var acronym = /^[A-Z]{2}/.test(s);
    var word = acronym ? s : s.charAt(0).toLowerCase() + s.slice(1);
    return (/^(MCP|AI|[aeiou])/i.test(s) ? "an " : "a ") + word;
  }

  function notFound(msg) {
    document.getElementById("title").textContent = "Not found";
    main.appendChild(el("p", { class: "notice", text: msg }));
    main.setAttribute("aria-busy", "false");
  }

  if (!D) return notFound("Could not load results data.");
  document.getElementById("as-of").textContent = D.as_of_label;

  var q = new URLSearchParams(location.search);
  var orgId = q.get("org") || "";
  var cell = q.get("cell") || "";
  var parts = cell.split(".");
  var catId = parts[0], flowId = parts[1];

  var org = D.organizations.filter(function (o) { return o.id === orgId; })[0];
  var cat = D.categories.filter(function (c) { return c.id === catId; })[0];
  var flow = D.flows.filter(function (f) { return f.id === flowId; })[0];
  if (!org || !cat || !flow) return notFound("No such implementation or cell.");
  var passed = (org.results[catId] || []).indexOf(flowId) !== -1;
  if (!passed) return notFound(org.name + " does not have a result for " + cat.singular + " × " + flow.label + ".");

  var impl = typeof org.implementation === "string" ? org.implementation : (org.implementation[catId] || "");
  var title = org.name + (impl ? " (" + impl + ")" : "") + " — " + cat.singular + " × " + flow.label;
  document.title = title + " · MCP Security Interop, December 2026";
  document.getElementById("title").textContent = title;

  var runs = D.evidence[orgId + ":" + cell] || [];
  var counterparts = {};
  runs.forEach(function (r) { counterparts[r.counterpart] = r.counterpart_name; });
  var nCp = Object.keys(counterparts).length;

  // Summary line
  var summary = el("p", { class: "summary" });
  if (runs.length) {
    summary.appendChild(text(org.name + " demonstrated the " + flow.label + " flow as " +
      article(cat.singular) +
      " with " + nCp + " independent implementation" + (nCp === 1 ? "" : "s") + "."));
  } else {
    summary.appendChild(text(org.name + " has a qualifying " + flow.label + " result as " +
      article(cat.singular) +
      " in the interop's Results Matrix."));
  }
  main.appendChild(summary);

  // Logs folder — always available
  main.appendChild(el("div", { class: "card" }, [
    el("h2", { text: "Test logs", style: "margin:0 0 .5rem;font-size:1.05rem" }),
    el("p", { style: "margin:0 0 .75rem;color:var(--ink-muted)" }, [
      text("All test logs filed by " + org.name + " are in its public folder. The folder also holds superseded and non-qualifying runs; most of an implementation's evidence sits in its counterparts' folders as well.")
    ]),
    el("a", { class: "cta", href: org.logs_folder, rel: "noopener", target: "_blank", text: "Open " + org.name + "'s test-log folder ↗" })
  ]));

  // Qualifying runs (v2 data)
  var card = el("div", { class: "card" });
  card.appendChild(el("h2", { text: "Qualifying runs", style: "margin:0 0 .5rem;font-size:1.05rem" }));
  if (!runs.length) {
    card.appendChild(el("p", { style: "margin:0;color:var(--ink-muted)", text:
      "Per-run detail for this cell has not been published yet. The result is recorded in the Results Matrix and the underlying reports are in the test-log folders." }));
  } else {
    var tbl = el("table");
    tbl.appendChild(el("thead", null, [el("tr", null, [
      el("th", { text: "Counterpart" }), el("th", { text: "Reports" }), el("th", { text: "Notes" })
    ])]));
    var tb = el("tbody");
    runs.forEach(function (r) {
      var links = el("td");
      r.reports.forEach(function (rep, i) {
        if (i) links.appendChild(el("br"));
        links.appendChild(el("a", { href: rep.url, rel: "noopener", target: "_blank", text: "Report filed by " + rep.by_name + " ↗" }));
      });
      tb.appendChild(el("tr", null, [
        el("td", { text: r.counterpart_name }), links, el("td", { text: r.notes || "" })
      ]));
    });
    tbl.appendChild(tb);
    card.appendChild(tbl);
  }
  main.appendChild(card);

  // Other cells for this implementation
  var others = [];
  D.categories.forEach(function (c) {
    (org.results[c.id] || []).forEach(function (f) {
      if (!(c.id === catId && f === flowId)) others.push({ c: c, f: f });
    });
  });
  if (others.length) {
    var oc = el("div", { class: "other-cells" });
    others.forEach(function (x) {
      var fl = D.flows.filter(function (f) { return f.id === x.f; })[0];
      oc.appendChild(el("a", {
        href: "cell.html?org=" + encodeURIComponent(orgId) + "&cell=" + encodeURIComponent(x.c.id + "." + x.f),
        text: x.c.singular + " × " + fl.label
      }));
    });
    main.appendChild(el("div", { class: "card" }, [
      el("h2", { text: "Other results for " + org.name, style: "margin:0 0 .6rem;font-size:1.05rem" }), oc
    ]));
  }

  main.appendChild(el("p", { style: "font-size:.85rem;color:var(--ink-muted)" }, [
    text("What qualifies: "), text(flow.qualifies)
  ]));
  main.setAttribute("aria-busy", "false");
})();
