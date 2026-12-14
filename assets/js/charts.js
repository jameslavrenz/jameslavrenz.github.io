/* Grouped cycle charts and single-series speedup charts.
   Speedup = baseline / optimized.
   Reduction percent = 100 * (baseline - optimized) / baseline. */
(function () {
  var tip = document.createElement("div");
  tip.className = "tip";
  tip.setAttribute("role", "tooltip");
  document.addEventListener("DOMContentLoaded", function () { document.body.appendChild(tip); });

  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }
  function fmt(n, digits) {
    if (typeof n !== "number" || !isFinite(n)) return "—";
    if (digits === 0) return Math.round(n).toLocaleString("en-US");
    return n.toLocaleString("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits });
  }
  function speedup(b, o) { return b / o; }
  function reduction(b, o) { return 100 * (b - o) / b; }

  function showTip(evt, text) {
    tip.textContent = text;
    tip.style.opacity = "1";
    tip.style.left = Math.min(evt.clientX + 12, window.innerWidth - 300) + "px";
    tip.style.top = (evt.clientY + 14) + "px";
  }
  function hideTip() { tip.style.opacity = "0"; }

  function axis(max) {
    var step = Math.pow(10, Math.floor(Math.log10(max / 4)));
    var err = max / (step * 4);
    if (err > 5) step *= 5;
    else if (err > 2) step *= 2;
    var ticks = [];
    for (var v = 0; v <= max + step * 0.01; v += step) ticks.push(v);
    if (ticks[ticks.length - 1] < max) ticks.push(ticks[ticks.length - 1] + step);
    return { max: ticks[ticks.length - 1], ticks: ticks };
  }

  function draw(svg, spec) {
    var w = 720, h = 340, left = 86, right = 12, top = 16, bottom = 78;
    var plotW = w - left - right;
    var plotH = h - top - bottom;
    var mode = spec.mode;
    var cats = spec.categories;
    var n = cats.length;
    var series = spec.series;
    if (mode !== "cycles") {
      series = [{
        name: mode === "speedup" ? "Speedup" : "Reduction",
        color: "#0c5f5c",
        cycles: spec.series[0].cycles
      }];
    }
    var values = [];
    series.forEach(function (s) {
      s.plot = cats.map(function (_, i) {
        if (mode === "cycles") return s.cycles[i];
        if (mode === "speedup") return speedup(spec.baseline[i], spec.optimized[i]);
        return reduction(spec.baseline[i], spec.optimized[i]);
      });
      values = values.concat(s.plot);
    });
    var min = 0;
    var max = Math.max.apply(null, values.concat([1]));
    if (mode !== "cycles") {
      min = Math.min(0, Math.min.apply(null, values));
      max = Math.max(max, mode === "speedup" ? 1 : 0);
    }
    var span = max - min || 1;
    var y = axis(span);
    if (mode !== "cycles" && min < 0) {
      /* keep a zero line; don't force the axis helper's zero origin */
    }
    var yMax = mode === "cycles" ? y.max : (max + (max - min) * 0.08);
    var yMin = mode === "cycles" ? 0 : Math.min(0, min);
    var ySpan = yMax - yMin || 1;
    function yPos(v) { return top + plotH - ((v - yMin) / ySpan) * plotH; }

    var ns = "http://www.w3.org/2000/svg";
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", spec.label);
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    var ticks = 4;
    for (var t = 0; t <= ticks; t++) {
      var val = yMin + (ySpan * t) / ticks;
      var yy = yPos(val);
      var line = document.createElementNS(ns, "line");
      line.setAttribute("x1", left);
      line.setAttribute("x2", w - right);
      line.setAttribute("y1", yy);
      line.setAttribute("y2", yy);
      line.setAttribute("stroke", cssVar("--line") || "#d5dbe3");
      svg.appendChild(line);
      var label = document.createElementNS(ns, "text");
      label.setAttribute("x", left - 8);
      label.setAttribute("y", yy + 4);
      label.setAttribute("text-anchor", "end");
      var suffix = mode === "speedup" ? "×" : mode === "reduction" ? "%" : "";
      label.textContent = (mode === "cycles" ? fmt(val, 0) : fmt(val, mode === "speedup" ? 2 : (Math.abs(val) >= 10 ? 0 : 2))) + suffix;
      svg.appendChild(label);
    }
    if (mode !== "cycles" && yMin < 0 && yMax > 0) {
      var z = document.createElementNS(ns, "line");
      z.setAttribute("x1", left);
      z.setAttribute("x2", w - right);
      z.setAttribute("y1", yPos(0));
      z.setAttribute("y2", yPos(0));
      z.setAttribute("stroke", cssVar("--muted") || "#3e4c5e");
      svg.appendChild(z);
    }

    var groupW = plotW / n;
    var barW = Math.min(28, (groupW * 0.7) / series.length);
    series.forEach(function (s, si) {
      s.plot.forEach(function (v, i) {
        var bh = Math.abs(yPos(v) - yPos(Math.max(yMin, 0) === yMin && v >= 0 ? yMin : 0));
        var y0 = yPos(Math.max(v, 0));
        if (v < 0) y0 = yPos(0);
        var x = left + groupW * i + (groupW - barW * series.length) / 2 + si * barW;
        var rect = document.createElementNS(ns, "rect");
        rect.setAttribute("x", x);
        rect.setAttribute("y", v >= 0 ? yPos(v) : yPos(0));
        rect.setAttribute("width", Math.max(2, barW - 3));
        rect.setAttribute("height", Math.max(0, Math.abs(yPos(v) - yPos(0))));
        var color = s.color;
        if (color === "#0c5f5c") color = cssVar("--opt") || color;
        if (color === "#5d6d7e") color = cssVar("--up") || color;
        if (mode !== "cycles" && spec.baseline && v < (mode === "speedup" ? 1 : 0)) color = cssVar("--bad") || "#8d2f2a";
        rect.setAttribute("fill", color);
        var b = spec.baseline ? spec.baseline[i] : null;
        var o = spec.optimized ? spec.optimized[i] : null;
        var text = cats[i] + "\n" + s.name + ": " +
          (mode === "cycles" ? fmt(v, 0) + " cycles" : mode === "speedup" ? fmt(v, 3) + "×" : fmt(v, 2) + "%");
        if (b != null && o != null && (b > 50 || o > 50)) {
          text += "\n" + fmt(b, 0) + " → " + fmt(o, 0) + " cycles";
        }
        rect.addEventListener("mousemove", function (evt) { showTip(evt, text); });
        rect.addEventListener("mouseleave", hideTip);
        svg.appendChild(rect);
      });
    });

    cats.forEach(function (name, i) {
      var tx = document.createElementNS(ns, "text");
      tx.setAttribute("x", left + groupW * i + groupW / 2);
      tx.setAttribute("y", h - 48);
      tx.setAttribute("text-anchor", "end");
      tx.setAttribute("transform", "rotate(-40 " + (left + groupW * i + groupW / 2) + " " + (h - 48) + ")");
      tx.textContent = name;
      svg.appendChild(tx);
    });

    var legend = document.createElementNS(ns, "g");
    series.forEach(function (s, i) {
      var x = left + i * 160;
      var r = document.createElementNS(ns, "rect");
      r.setAttribute("x", x);
      r.setAttribute("y", h - 16);
      r.setAttribute("width", 10);
      r.setAttribute("height", 10);
      var fill = s.color;
      if (fill === "#0c5f5c") fill = cssVar("--opt") || fill;
      if (fill === "#5d6d7e") fill = cssVar("--up") || fill;
      r.setAttribute("fill", fill);
      legend.appendChild(r);
      var t = document.createElementNS(ns, "text");
      t.setAttribute("x", x + 16);
      t.setAttribute("y", h - 7);
      t.textContent = s.name;
      legend.appendChild(t);
    });
    svg.appendChild(legend);
  }

  function mount(el) {
    var spec = JSON.parse(el.getAttribute("data-spec"));
    var svg = el.querySelector("svg");
    var buttons = el.querySelectorAll("[data-mode]");
    function setMode(mode) {
      spec.mode = mode;
      buttons.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-mode") === mode ? "true" : "false"); });
      draw(svg, spec);
    }
    buttons.forEach(function (b) {
      b.addEventListener("click", function () { setMode(b.getAttribute("data-mode")); });
    });
    setMode(spec.mode || "cycles");
    var obs = new MutationObserver(function () { draw(svg, spec); });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-chart][data-spec]").forEach(mount);
  });

  window.JLCharts = {
    speedup: speedup,
    reduction: reduction,
    render: function (el, spec) {
      el.setAttribute("data-spec", JSON.stringify(spec));
      mount(el);
    }
  };
})();
