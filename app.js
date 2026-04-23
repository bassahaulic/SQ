(() => {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";
  const svg = document.getElementById("canvas");
  const layerNodes = document.getElementById("layer-nodes");
  const layerCables = document.getElementById("layer-cables");
  const layerLabels = document.getElementById("layer-labels");
  const titleText = document.getElementById("canvas-title-text");
  const bgRect = document.getElementById("canvas-bg-rect");

  // ------- State ----------------------------------------------------------

  const state = {
    nodes: {},     // id -> { id, type, label, image, x, y, w, h }
    cables: {},    // id -> { id, from:{node,anchor}, to:{node,anchor}, color, width }
    labels: {},    // id -> { id, text, x, y, size, color }
    selectedId: null,
    mode: "select",
    history: [],
    customLibrary: [],
    title: "",
  };

  const uid = (() => { let n = 0; return (p) => `${p}_${Date.now().toString(36)}_${++n}`; })();

  function snapshot() {
    state.history.push(JSON.stringify({ nodes: state.nodes, cables: state.cables, labels: state.labels, title: state.title }));
    if (state.history.length > 50) state.history.shift();
  }

  function undo() {
    if (state.history.length < 2) return;
    state.history.pop(); // current
    const prev = JSON.parse(state.history[state.history.length - 1]);
    state.nodes = prev.nodes; state.cables = prev.cables; state.labels = prev.labels;
    state.title = prev.title || "";
    document.getElementById("canvas-title").value = state.title;
    redraw();
  }

  // ------- Palette --------------------------------------------------------

  function getComponent(id) {
    return window.COMPONENT_LIBRARY.find(c => c.id === id) || state.customLibrary.find(c => c.id === id);
  }

  function buildPalette() {
    const list = document.getElementById("palette-list");
    list.innerHTML = "";
    const all = [...window.COMPONENT_LIBRARY, ...state.customLibrary];
    for (const comp of all) {
      const item = document.createElement("div");
      item.className = "palette-item";
      item.draggable = true;
      item.dataset.componentId = comp.id;
      if (comp.image) {
        item.innerHTML = `<img src="${comp.image}" alt=""/><div>${escapeHtml(comp.label)}</div>`;
      } else {
        item.innerHTML = `<svg viewBox="0 0 100 100">${comp.icon || ""}</svg><div>${escapeHtml(comp.label)}</div>`;
      }
      item.addEventListener("dragstart", e => {
        e.dataTransfer.setData("text/component", comp.id);
        e.dataTransfer.effectAllowed = "copy";
      });
      list.appendChild(item);
    }
  }

  // ------- Canvas drop zone ----------------------------------------------

  svg.addEventListener("dragover", e => { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; });
  svg.addEventListener("drop", e => {
    e.preventDefault();
    const id = e.dataTransfer.getData("text/component");
    if (!id) return;
    const pt = screenToSvg(e.clientX, e.clientY);
    addNode(id, pt.x, pt.y);
  });

  function screenToSvg(x, y) {
    const pt = svg.createSVGPoint();
    pt.x = x; pt.y = y;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  }

  // ------- Node creation --------------------------------------------------

  function addNode(typeId, cx, cy) {
    const comp = getComponent(typeId);
    if (!comp) return;
    const node = {
      id: uid("n"),
      type: typeId,
      label: comp.label,
      image: comp.image || null,
      x: Math.round(cx - comp.w / 2),
      y: Math.round(cy - comp.h / 2),
      w: comp.w,
      h: comp.h,
    };
    state.nodes[node.id] = node;
    snapshot();
    redraw();
    select(node.id);
  }

  function anchorPoint(node, which) {
    const { x, y, w, h } = node;
    switch (which) {
      case "t": return { x: x + w / 2, y };
      case "r": return { x: x + w,     y: y + h / 2 };
      case "b": return { x: x + w / 2, y: y + h };
      case "l": return { x,             y: y + h / 2 };
      case "c": return { x: x + w / 2, y: y + h / 2 };
    }
    return { x: x + w / 2, y: y + h / 2 };
  }

  // ------- Redraw ---------------------------------------------------------

  function redraw() {
    // Title / bg
    titleText.textContent = state.title || "";
    // Nodes
    layerNodes.innerHTML = "";
    for (const node of Object.values(state.nodes)) {
      layerNodes.appendChild(renderNode(node));
    }
    // Cables
    layerCables.innerHTML = "";
    for (const cable of Object.values(state.cables)) {
      const el = renderCable(cable);
      if (el) layerCables.appendChild(el);
    }
    // Labels
    layerLabels.innerHTML = "";
    for (const label of Object.values(state.labels)) {
      layerLabels.appendChild(renderLabel(label));
    }
    updateSelection();
  }

  function renderNode(node) {
    const comp = getComponent(node.type);
    const g = document.createElementNS(SVG_NS, "g");
    g.setAttribute("class", "node");
    g.setAttribute("data-id", node.id);
    g.setAttribute("transform", `translate(${node.x}, ${node.y})`);

    // Bounding box for selection
    const box = document.createElementNS(SVG_NS, "rect");
    box.setAttribute("class", "node-box");
    box.setAttribute("width", node.w);
    box.setAttribute("height", node.h);
    g.appendChild(box);

    // Visual — image or inline SVG icon
    if (node.image) {
      const img = document.createElementNS(SVG_NS, "image");
      img.setAttributeNS("http://www.w3.org/1999/xlink", "href", node.image);
      img.setAttribute("href", node.image);
      img.setAttribute("width", node.w);
      img.setAttribute("height", node.h);
      img.setAttribute("preserveAspectRatio", "xMidYMid meet");
      g.appendChild(img);
    } else if (comp && comp.icon) {
      const inner = document.createElementNS(SVG_NS, "svg");
      inner.setAttribute("viewBox", "0 0 100 100");
      inner.setAttribute("width", node.w);
      inner.setAttribute("height", node.h);
      inner.setAttribute("preserveAspectRatio", "xMidYMid meet");
      inner.innerHTML = comp.icon;
      g.appendChild(inner);
    }

    // Label beneath
    if (node.label) {
      const t = document.createElementNS(SVG_NS, "text");
      t.setAttribute("class", "node-label");
      t.setAttribute("x", node.w / 2);
      t.setAttribute("y", node.h + 24);
      // Wrap via tspans on newlines
      const lines = String(node.label).split(/\n/);
      lines.forEach((line, i) => {
        const ts = document.createElementNS(SVG_NS, "tspan");
        ts.setAttribute("x", node.w / 2);
        ts.setAttribute("dy", i === 0 ? 0 : 22);
        ts.textContent = line;
        t.appendChild(ts);
      });
      g.appendChild(t);
    }

    // Anchors (t/r/b/l)
    for (const name of ["t","r","b","l"]) {
      const p = anchorPoint({ x:0, y:0, w:node.w, h:node.h }, name);
      const c = document.createElementNS(SVG_NS, "circle");
      c.setAttribute("class", "anchor");
      c.setAttribute("cx", p.x);
      c.setAttribute("cy", p.y);
      c.setAttribute("r", 7);
      c.dataset.anchor = name;
      c.dataset.nodeId = node.id;
      g.appendChild(c);
    }

    return g;
  }

  function renderCable(cable) {
    const a = state.nodes[cable.from.node];
    const b = state.nodes[cable.to.node];
    if (!a || !b) return null;
    const p1 = anchorPoint(a, cable.from.anchor);
    const p2 = anchorPoint(b, cable.to.anchor);
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("class", "cable");
    path.setAttribute("data-id", cable.id);
    path.setAttribute("d", cablePath(p1, p2, cable.from.anchor, cable.to.anchor));
    path.setAttribute("stroke", cable.color || "#1e90ff");
    path.setAttribute("stroke-width", cable.width || 3);
    return path;
  }

  function cablePath(p1, p2, aFrom, aTo) {
    // Use a cubic curve with control points offset perpendicular to the anchor side.
    const offset = Math.max(40, Math.hypot(p2.x - p1.x, p2.y - p1.y) * 0.3);
    const dir = {
      t: [0, -1], b: [0, 1], l: [-1, 0], r: [1, 0], c: [0, 0]
    };
    const [dx1, dy1] = dir[aFrom] || [0, 0];
    const [dx2, dy2] = dir[aTo] || [0, 0];
    const c1x = p1.x + dx1 * offset;
    const c1y = p1.y + dy1 * offset;
    const c2x = p2.x + dx2 * offset;
    const c2y = p2.y + dy2 * offset;
    return `M ${p1.x} ${p1.y} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`;
  }

  function renderLabel(label) {
    const t = document.createElementNS(SVG_NS, "text");
    t.setAttribute("class", "free-label");
    t.setAttribute("data-id", label.id);
    t.setAttribute("x", label.x);
    t.setAttribute("y", label.y);
    t.setAttribute("font-size", label.size || 22);
    t.setAttribute("fill", label.color || "#222");
    const lines = String(label.text).split(/\n/);
    lines.forEach((line, i) => {
      const ts = document.createElementNS(SVG_NS, "tspan");
      ts.setAttribute("x", label.x);
      ts.setAttribute("dy", i === 0 ? 0 : (label.size || 22) * 1.15);
      ts.textContent = line;
      t.appendChild(ts);
    });
    return t;
  }

  // ------- Selection / drag ----------------------------------------------

  let drag = null;
  let pendingConnect = null; // { nodeId, anchor, ghost }

  svg.addEventListener("mousedown", e => {
    const anchor = e.target.closest(".anchor");
    const nodeEl = e.target.closest(".node");
    const cableEl = e.target.closest(".cable");
    const labelEl = e.target.closest(".free-label");

    if (state.mode === "connect" && anchor) {
      startConnect(anchor.dataset.nodeId, anchor.dataset.anchor, e);
      return;
    }

    if (state.mode === "label" && !nodeEl && !cableEl && !labelEl) {
      const pt = screenToSvg(e.clientX, e.clientY);
      addLabel(pt.x, pt.y);
      setMode("select");
      return;
    }

    if (labelEl) {
      select(labelEl.dataset.id);
      startDragLabel(labelEl.dataset.id, e);
      return;
    }
    if (nodeEl) {
      select(nodeEl.dataset.id);
      startDragNode(nodeEl.dataset.id, e);
      return;
    }
    if (cableEl) {
      select(cableEl.dataset.id);
      return;
    }
    // empty canvas click — deselect
    select(null);
  });

  function startDragNode(id, e) {
    const node = state.nodes[id];
    const start = screenToSvg(e.clientX, e.clientY);
    drag = {
      kind: "node", id,
      offsetX: start.x - node.x,
      offsetY: start.y - node.y,
    };
  }

  function startDragLabel(id, e) {
    const label = state.labels[id];
    const start = screenToSvg(e.clientX, e.clientY);
    drag = {
      kind: "label", id,
      offsetX: start.x - label.x,
      offsetY: start.y - label.y,
    };
  }

  window.addEventListener("mousemove", e => {
    if (pendingConnect) {
      const pt = screenToSvg(e.clientX, e.clientY);
      const from = anchorPoint(state.nodes[pendingConnect.nodeId], pendingConnect.anchor);
      pendingConnect.ghost.setAttribute("d", `M ${from.x} ${from.y} L ${pt.x} ${pt.y}`);
      return;
    }
    if (!drag) return;
    const pt = screenToSvg(e.clientX, e.clientY);
    if (drag.kind === "node") {
      const node = state.nodes[drag.id];
      node.x = Math.round(pt.x - drag.offsetX);
      node.y = Math.round(pt.y - drag.offsetY);
      const g = layerNodes.querySelector(`[data-id="${drag.id}"]`);
      if (g) g.setAttribute("transform", `translate(${node.x}, ${node.y})`);
      updateConnectedCables(drag.id);
    } else if (drag.kind === "label") {
      const label = state.labels[drag.id];
      label.x = Math.round(pt.x - drag.offsetX);
      label.y = Math.round(pt.y - drag.offsetY);
      const el = layerLabels.querySelector(`[data-id="${drag.id}"]`);
      if (el) {
        el.setAttribute("x", label.x);
        el.setAttribute("y", label.y);
        el.querySelectorAll("tspan").forEach(ts => ts.setAttribute("x", label.x));
      }
    }
  });

  window.addEventListener("mouseup", e => {
    if (pendingConnect) finishConnect(e);
    if (drag) { snapshot(); drag = null; }
  });

  function updateConnectedCables(nodeId) {
    for (const cable of Object.values(state.cables)) {
      if (cable.from.node === nodeId || cable.to.node === nodeId) {
        const el = layerCables.querySelector(`[data-id="${cable.id}"]`);
        if (el) {
          const p1 = anchorPoint(state.nodes[cable.from.node], cable.from.anchor);
          const p2 = anchorPoint(state.nodes[cable.to.node], cable.to.anchor);
          el.setAttribute("d", cablePath(p1, p2, cable.from.anchor, cable.to.anchor));
        }
      }
    }
  }

  // ------- Connect mode ---------------------------------------------------

  function startConnect(nodeId, anchor, e) {
    const ghost = document.createElementNS(SVG_NS, "path");
    ghost.setAttribute("stroke", document.getElementById("cable-color").value);
    ghost.setAttribute("stroke-width", document.getElementById("cable-width").value);
    ghost.setAttribute("stroke-dasharray", "6 4");
    ghost.setAttribute("fill", "none");
    layerCables.appendChild(ghost);
    pendingConnect = { nodeId, anchor, ghost };
  }

  function finishConnect(e) {
    const target = document.elementFromPoint(e.clientX, e.clientY);
    const anchorEl = target && target.closest && target.closest(".anchor");
    if (anchorEl && anchorEl.dataset.nodeId !== pendingConnect.nodeId) {
      const cable = {
        id: uid("c"),
        from: { node: pendingConnect.nodeId, anchor: pendingConnect.anchor },
        to:   { node: anchorEl.dataset.nodeId, anchor: anchorEl.dataset.anchor },
        color: document.getElementById("cable-color").value,
        width: Number(document.getElementById("cable-width").value) || 3,
      };
      state.cables[cable.id] = cable;
      snapshot();
    }
    pendingConnect.ghost.remove();
    pendingConnect = null;
    redraw();
  }

  // ------- Free labels ----------------------------------------------------

  function addLabel(x, y) {
    const text = prompt("Label text:", "New label");
    if (text == null) return;
    const label = { id: uid("l"), text, x: Math.round(x), y: Math.round(y), size: 22, color: "#222" };
    state.labels[label.id] = label;
    snapshot();
    redraw();
    select(label.id);
  }

  // ------- Selection & inspector -----------------------------------------

  function select(id) {
    state.selectedId = id;
    updateSelection();
    openInspector(id);
  }

  function updateSelection() {
    svg.querySelectorAll(".selected").forEach(el => el.classList.remove("selected"));
    if (!state.selectedId) return;
    const el = svg.querySelector(`[data-id="${state.selectedId}"]`);
    if (el) el.classList.add("selected");
  }

  function openInspector(id) {
    const panel = document.getElementById("inspector");
    const fields = document.getElementById("inspector-fields");
    if (!id) { panel.hidden = true; return; }

    let html = "";
    if (state.nodes[id]) {
      const n = state.nodes[id];
      html = `
        <label>Label<textarea data-field="label">${escapeHtml(n.label)}</textarea></label>
        <label>Image URL<input type="url" data-field="image" value="${escapeHtml(n.image || "")}" placeholder="https://..."/></label>
        <label>Width<input type="number" data-field="w" value="${n.w}" min="20"/></label>
        <label>Height<input type="number" data-field="h" value="${n.h}" min="20"/></label>
      `;
    } else if (state.cables[id]) {
      const c = state.cables[id];
      html = `
        <label>Color<input type="color" data-field="color" value="${c.color}"/></label>
        <label>Width<input type="number" data-field="width" value="${c.width}" min="1" max="16"/></label>
      `;
    } else if (state.labels[id]) {
      const l = state.labels[id];
      html = `
        <label>Text<textarea data-field="text">${escapeHtml(l.text)}</textarea></label>
        <label>Size<input type="number" data-field="size" value="${l.size}" min="8"/></label>
        <label>Color<input type="color" data-field="color" value="${l.color}"/></label>
      `;
    } else {
      panel.hidden = true;
      return;
    }
    fields.innerHTML = html;
    panel.hidden = false;

    fields.querySelectorAll("[data-field]").forEach(inp => {
      inp.addEventListener("input", () => {
        const field = inp.dataset.field;
        const value = inp.type === "number" ? Number(inp.value) : inp.value;
        const target = state.nodes[id] || state.cables[id] || state.labels[id];
        if (!target) return;
        target[field] = value;
        redraw();
      });
      inp.addEventListener("change", snapshot);
    });
  }

  document.getElementById("btn-close-inspector").addEventListener("click", () => select(null));

  // ------- Delete / undo --------------------------------------------------

  function deleteSelected() {
    const id = state.selectedId;
    if (!id) return;
    if (state.nodes[id]) {
      delete state.nodes[id];
      // also drop cables attached to it
      for (const c of Object.values(state.cables)) {
        if (c.from.node === id || c.to.node === id) delete state.cables[c.id];
      }
    } else if (state.cables[id]) {
      delete state.cables[id];
    } else if (state.labels[id]) {
      delete state.labels[id];
    }
    state.selectedId = null;
    snapshot();
    redraw();
    openInspector(null);
  }

  document.getElementById("btn-delete").addEventListener("click", deleteSelected);
  document.getElementById("btn-undo").addEventListener("click", undo);

  window.addEventListener("keydown", e => {
    const typing = /^(input|textarea|select)$/i.test(e.target.tagName);
    if (typing) return;
    if (e.key === "Delete" || e.key === "Backspace") { deleteSelected(); e.preventDefault(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { undo(); e.preventDefault(); }
  });

  // ------- Mode switching -------------------------------------------------

  function setMode(mode) {
    state.mode = mode;
    document.body.classList.toggle("mode-connect", mode === "connect");
    document.querySelectorAll("#toolbar [data-mode]").forEach(b => {
      b.classList.toggle("active", b.dataset.mode === mode);
    });
  }
  document.querySelectorAll("#toolbar [data-mode]").forEach(b => {
    b.addEventListener("click", () => setMode(b.dataset.mode));
  });

  // ------- File ops -------------------------------------------------------

  function serialize() {
    return {
      version: 1,
      title: state.title,
      bg: bgRect.getAttribute("fill"),
      customLibrary: state.customLibrary,
      nodes: state.nodes,
      cables: state.cables,
      labels: state.labels,
    };
  }

  function loadData(data) {
    state.nodes = data.nodes || {};
    state.cables = data.cables || {};
    state.labels = data.labels || {};
    state.title = data.title || "";
    state.customLibrary = data.customLibrary || [];
    document.getElementById("canvas-title").value = state.title;
    if (data.bg) {
      bgRect.setAttribute("fill", data.bg);
      document.getElementById("canvas-bg").value = data.bg;
    }
    snapshot();
    buildPalette();
    redraw();
  }

  document.getElementById("btn-new").addEventListener("click", () => {
    if (!confirm("Clear the canvas?")) return;
    loadData({});
  });

  document.getElementById("btn-save").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(serialize(), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    downloadUrl(url, (state.title || "layout") + ".json");
    URL.revokeObjectURL(url);
  });

  document.getElementById("btn-load").addEventListener("click", () => {
    document.getElementById("file-input").click();
  });
  document.getElementById("file-input").addEventListener("change", e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try { loadData(JSON.parse(reader.result)); }
      catch (err) { alert("Invalid JSON: " + err.message); }
    };
    reader.readAsText(file);
    e.target.value = "";
  });

  // ------- Export ---------------------------------------------------------

  function serializeSvg() {
    const clone = svg.cloneNode(true);
    clone.querySelectorAll(".anchor, .node-box, .selected").forEach(el => {
      if (el.classList.contains("anchor") || el.classList.contains("node-box")) el.remove();
      else el.classList.remove("selected");
    });
    // Strip grid on export for a cleaner look
    const grid = clone.querySelector("#canvas-grid");
    if (grid) grid.remove();
    // Inline minimal styles (CSS classes won't render in a standalone SVG)
    clone.querySelectorAll(".node-label").forEach(el => {
      el.setAttribute("font-family", "Georgia, serif");
      el.setAttribute("font-style", "italic");
      el.setAttribute("font-size", "20");
      el.setAttribute("fill", "#222");
      el.setAttribute("text-anchor", "middle");
    });
    clone.querySelectorAll(".free-label").forEach(el => {
      el.setAttribute("font-family", "Georgia, serif");
      el.setAttribute("font-style", "italic");
    });
    clone.querySelectorAll(".cable").forEach(el => {
      el.setAttribute("fill", "none");
      el.setAttribute("stroke-linecap", "round");
    });
    return new XMLSerializer().serializeToString(clone);
  }

  document.getElementById("btn-export-svg").addEventListener("click", () => {
    const svgText = serializeSvg();
    const blob = new Blob([svgText], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    downloadUrl(url, (state.title || "layout") + ".svg");
    URL.revokeObjectURL(url);
  });

  document.getElementById("btn-export-png").addEventListener("click", () => {
    const svgText = serializeSvg();
    const img = new Image();
    const svg64 = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgText)));
    img.onload = () => {
      const vb = svg.viewBox.baseVal;
      const canvas = document.createElement("canvas");
      canvas.width = vb.width;
      canvas.height = vb.height;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = bgRect.getAttribute("fill") || "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(blob => {
        const url = URL.createObjectURL(blob);
        downloadUrl(url, (state.title || "layout") + ".png");
        URL.revokeObjectURL(url);
      }, "image/png");
    };
    img.onerror = () => alert("PNG export failed. External images must allow CORS to be rasterized.");
    img.src = svg64;
  });

  function downloadUrl(url, name) {
    const a = document.createElement("a");
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
  }

  // ------- Custom palette items ------------------------------------------

  document.getElementById("custom-form").addEventListener("submit", e => {
    e.preventDefault();
    const label = document.getElementById("custom-label").value.trim();
    const image = document.getElementById("custom-image").value.trim();
    if (!label) return;
    state.customLibrary.push({
      id: uid("cust"),
      label,
      image: image || null,
      icon: image ? "" : `<rect x="10" y="20" width="80" height="60" rx="6" fill="#ddd" stroke="#888"/>
                         <text x="50" y="55" font-size="12" text-anchor="middle" fill="#555">${escapeHtml(label).slice(0,10)}</text>`,
      w: 160, h: 120,
    });
    buildPalette();
    e.target.reset();
  });

  // ------- Misc wiring ----------------------------------------------------

  document.getElementById("canvas-title").addEventListener("input", e => {
    state.title = e.target.value;
    titleText.textContent = state.title;
  });
  document.getElementById("canvas-title").addEventListener("change", snapshot);

  document.getElementById("canvas-bg").addEventListener("input", e => {
    bgRect.setAttribute("fill", e.target.value);
  });

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
  }

  // ------- Init -----------------------------------------------------------

  buildPalette();
  snapshot();
  redraw();
})();
