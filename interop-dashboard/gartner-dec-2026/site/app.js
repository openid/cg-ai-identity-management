/* Renders the results grid from data/results.js (mirror of results.json).
   No framework. Everything shown here is derived from that one data file. */
(function () {
  "use strict";

  var D = window.INTEROP_RESULTS;
  var grid = document.getElementById("grid");
  if (!D) {
    grid.innerHTML = '<p class="notice">Could not load results data.</p>';
    grid.setAttribute("aria-busy", "false");
    return;
  }

  var orgs = {};
  D.organizations.forEach(function (o) { orgs[o.id] = o; });
  var flowsById = {};
  D.flows.forEach(function (f) { flowsById[f.id] = f; });
  var catsById = {};
  D.categories.forEach(function (c) { catsById[c.id] = c; });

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

  function implName(o, catId) {
    var impl = o.implementation;
    if (!impl) return "";
    if (typeof impl === "string") return impl;
    return impl[catId] || "";
  }

  // A tile is the same size for everyone; a logo is optional and never
  // changes the footprint. Alt text names the organization and the category.
  function tile(orgId, catId, flowId) {
    var o = orgs[orgId];
    var cat = catsById[catId];
    var impl = implName(o, catId);
    var alt = o.name + " — " + cat.singular;
    var href = "cell.html?org=" + encodeURIComponent(orgId) + "&cell=" +
      encodeURIComponent(catId + "." + flowId);
    var a = el("a", { class: "tile" + (o.logo ? " has-logo" : ""), href: href, title: alt }, [
      o.logo ? el("img", { src: "logos/" + o.logo, alt: alt, loading: "lazy" }) : null,
      el("span", { class: "name", text: o.short_name }),
      impl ? el("span", { class: "impl", text: impl }) : null
    ]);
    if (o.logo) a.setAttribute("aria-label", alt);
    return a;
  }

  function render() {
    document.getElementById("as-of").textContent = D.as_of_label;

    var cols = D.flows.length + 1;
    var table = el("div", { class: "grid-table", role: "table" });
    table.style.setProperty("--cols", cols);

    // Header row
    var head = el("div", { role: "row", class: "contents" });
    head.style.display = "contents";
    head.appendChild(el("div", { class: "gh", role: "columnheader", text: "" }));
    head.appendChild(el("div", { class: "gh all", role: "columnheader" }, [
      document.createTextNode("All applicable flows"),
      el("span", { class: "sub" }, [
        document.createTextNode("Demonstrated every flow that applies to the category. "),
        el("a", { href: "#note-all-flows", text: "What this means" })
      ])
    ]));
    D.flows.forEach(function (f, i) {
      head.appendChild(el("div", {
        class: "gh" + (i === D.flows.length - 1 ? " last" : ""), role: "columnheader"
      }, [
        el("a", { href: "#flow-" + f.id, text: f.label, title: "What qualifies a result in " + f.label }),
        f.subtitle ? el("span", { class: "sub", text: f.subtitle }) : null
      ]));
    });
    table.appendChild(head);

    D.grid.forEach(function (row, ri) {
      var cat = catsById[row.category];
      var isLast = ri === D.grid.length - 1;
      var r = el("div", { role: "row" });
      r.style.display = "contents";

      var live = cat.flows;
      var implCount = Object.keys(orgs).filter(function (id) {
        return orgs[id].results[cat.id] && orgs[id].results[cat.id].length;
      }).length;
      r.appendChild(el("div", { class: "rh" + (isLast ? " last-row" : ""), role: "rowheader" }, [
        el("span", { class: "label", text: cat.label }),
        el("span", { class: "count", text: implCount + " implementation" + (implCount === 1 ? "" : "s") }),
        row.single_flow ? el("span", { class: "count", text: "Only " + flowsById[row.single_flow].label + " applies" }) : null
      ]));

      // "All applicable flows". For a single-flow row this is that flow's cell;
      // the tiles live here and the flow cell points back.
      var allCell = el("div", { class: "cell all" + (isLast ? " last-row" : ""), role: "cell", "data-col": "All applicable flows" });
      row.all_flows.forEach(function (id) { allCell.appendChild(tile(id, cat.id, live[0])); });
      if (!row.all_flows.length) allCell.appendChild(el("span", { text: "None demonstrated across all flows" }));
      allCell.setAttribute("aria-label", cat.label + ", all applicable flows: " + row.all_flows.length);
      r.appendChild(allCell);

      D.flows.forEach(function (f, fi) {
        var ids = row.cells[f.id];
        var cls = "cell" + (fi === D.flows.length - 1 ? " last" : "") + (isLast ? " last-row" : "");
        var c;
        if (ids === null) {
          c = el("div", { class: cls + " na", role: "cell", "data-col": f.label, "aria-label": cat.label + " × " + f.label + ": not applicable" }, [
            el("span", { text: "Not applicable" })
          ]);
        } else if (row.single_flow === f.id) {
          c = el("div", { class: cls + " pointer", role: "cell", "data-col": f.label, "aria-label": cat.label + " × " + f.label + ": the only applicable flow; " + ids.length + " implementations, listed under all applicable flows" }, [
            el("span", {}, [
              document.createTextNode("Only applicable flow — see “"),
              el("a", { href: "#note-all-flows", text: "All applicable flows" }),
              document.createTextNode("”")
            ])
          ]);
        } else if (!ids.length) {
          c = el("div", { class: cls + " empty", role: "cell", "data-col": f.label }, [
            el("span", { text: "Not demonstrated in this interop" })
          ]);
        } else {
          c = el("div", { class: cls, role: "cell", "data-col": f.label, "aria-label": cat.label + " × " + f.label + ": " + ids.length });
          ids.forEach(function (id) { c.appendChild(tile(id, cat.id, f.id)); });
        }
        r.appendChild(c);
      });
      table.appendChild(r);
    });

    grid.appendChild(table);
    grid.setAttribute("aria-busy", "false");
    renderNotes();
  }

  function renderNotes() {
    var notes = document.getElementById("notes");
    notes.appendChild(el("h2", { text: "How to read this page" }));
    var ul = el("ul");
    [
      "Absence from a cell means not demonstrated in this interop, not that the capability is unsupported.",
      "A tile appears only where the interop's Results Matrix records a complete, qualifying result with an independent counterpart. Partial or provisional results are not shown.",
      "Hatched cells mark combinations that do not apply to that category and were not part of the interop.",
      { id: "note-all-flows", text: "The “All applicable flows” column lists implementations that demonstrated every flow that applies to their category. It is derived from the other columns. Where only one flow applies to a category (MCP servers: OAuth; identity providers: EMA), its tiles are shown in this column and the flow's own cell points here." },
      "A tile repeats where the same implementation was demonstrated in several categories or flows. Tiles are alphabetical and the same size; order and size carry no meaning.",
      "Identity provider × CIMD is shown as not applicable: the interop did not include a separate OpenID Connect sign-in test for CIMD.",
      "Only tests filed by December 1, 2026, 11:59:59 PM PST are included. Test logs for every implementation are public; select a tile to open them."
    ].forEach(function (t) {
      ul.appendChild(typeof t === "string" ? el("li", { text: t }) : el("li", { id: t.id, text: t.text }));
    });
    notes.appendChild(ul);

    notes.appendChild(el("h2", { text: "What qualifies a result in each flow", style: "margin-top:1rem" }));
    var dl = el("dl");
    D.flows.forEach(function (f) {
      dl.appendChild(el("dt", { id: "flow-" + f.id, text: f.label + (f.subtitle ? " — " + f.subtitle : "") }));
      dl.appendChild(el("dd", { text: f.qualifies }));
    });
    notes.appendChild(dl);
    notes.appendChild(el("p", { style: "margin:.75rem 0 0;font-size:.85rem;color:var(--ink-muted)" }, [
      document.createTextNode("Results are read from the interop's "),
      el("a", { href: D.source_matrix, text: "Results Matrix" }),
      document.createTextNode(".")
    ]));
  }

  // View toggles
  var booth = document.getElementById("toggle-booth");
  function setBooth(on) {
    document.body.classList.toggle("booth", on);
    booth.setAttribute("aria-pressed", String(on));
    try { localStorage.setItem("interop-booth", on ? "1" : "0"); } catch (e) {}
  }
  booth.addEventListener("click", function () { setBooth(!document.body.classList.contains("booth")); });
  if (location.hash === "#booth") setBooth(true);
  else { try { if (localStorage.getItem("interop-booth") === "1") setBooth(true); } catch (e) {} }
  document.getElementById("print").addEventListener("click", function () { window.print(); });

  render();
})();
