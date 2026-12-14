/* Math 3.0: the figures that the reader can move.
   Each figure is in the page as a static SVG, computed by mhb site gen (site/gen.py in tamnd/math3-agent), so
   it still teaches with JavaScript off. This file draws the same figures with
   the same rules when the reader moves them. Keep the two in step. */
(function () {
  "use strict";

  var SVGNS = "http://www.w3.org/2000/svg";

  function fmt(x) {
    var r = Math.round(x * 10000) / 10000;
    if (r === 0) return "0";
    var s = Math.abs(r).toFixed(4).replace(/0+$/, "").replace(/\.$/, "");
    return (r < 0 ? "−" : "") + s;
  }

  function el(name, attrs) {
    var e = document.createElementNS(SVGNS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }

  /* ------------------------------------------------------------ Figure 1 */

  var UNIT = 36, K = 14, T = 40, LIMIT = 3, STEP = 0.25;

  function linearMap(fig) {
    var svg = fig.querySelector("svg");
    var draw = svg.querySelector(".draw");
    var labels = svg.querySelector(".labels");
    var readout = fig.querySelector(".readout");
    var start = fig.getAttribute("data-a").split(" ").map(Number);
    var m = start.slice(); // a b c d: the rows of A, so the columns are (a, c) and (b, d)

    function P(x, y) { return (x * UNIT).toFixed(2) + "," + (-y * UNIT).toFixed(2); }
    function line(p, q, cls) {
      var a = P(p[0], p[1]).split(","), b = P(q[0], q[1]).split(",");
      return '<line class="' + cls + '" x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '"/>';
    }
    function apply(x, y) { return [m[0] * x + m[1] * y, m[2] * x + m[3] * y]; }
    function arrow(t, cls) {
      var n = Math.hypot(t[0], t[1]);
      if (n < 0.05) return "";
      var ux = t[0] / n, uy = t[1] / n;
      var head = Math.min(0.30, 0.6 * n), wing = Math.min(0.12, 0.24 * n);
      var bx = t[0] - head * ux, by = t[1] - head * uy;
      return line([0, 0], [bx, by], cls) + '<polygon class="' + cls + ' head" points="' +
        [P(t[0], t[1]), P(bx - wing * uy, by + wing * ux), P(bx + wing * uy, by - wing * ux)].join(" ") + '"/>';
    }
    function label(t, k, cls) {
      var n = Math.hypot(t[0], t[1]);
      if (n < 0.05) return "";
      var ux = t[0] / n, uy = t[1] / n;
      var x = t[0] + 0.32 * ux, y = t[1] + 0.32 * uy;
      var anchor = ux > 0.38 ? "start" : ux < -0.38 ? "end" : "middle";
      if (uy < -0.38) y -= 0.22;
      var s = P(x, y).split(",");
      return '<text class="lab ' + cls + '" x="' + s[0] + '" y="' + s[1] + '" text-anchor="' + anchor + '">' +
        '<tspan class="it">Ae</tspan><tspan class="sub" dy="0.35em">' + k + "</tspan></text>";
    }

    function render() {
      var out = [], k;
      for (k = -3; k <= 3; k++) {
        var cls = k === 0 ? "axis" : "grid0";
        out.push(line([k, -4], [k, 4], cls), line([-4, k], [4, k], cls));
      }
      for (k = -K; k <= K; k++) {
        out.push(line(apply(k, -T), apply(k, T), "grid1"), line(apply(-T, k), apply(T, k), "grid1"));
      }
      var det = m[0] * m[3] - m[1] * m[2];
      var sq = [[0, 0], [1, 0], [1, 1], [0, 1]];
      var sqCls = det > 0 ? "sq1" : det < 0 ? "sq1 neg" : "sq1 flat";
      out.push('<polygon class="' + sqCls + '" points="' + sq.map(function (p) { var q = apply(p[0], p[1]); return P(q[0], q[1]); }).join(" ") + '"/>');
      out.push('<polygon class="sq0" points="' + sq.map(function (p) { return P(p[0], p[1]); }).join(" ") + '"/>');
      out.push(arrow(apply(1, 0), "col1"), arrow(apply(0, 1), "col2"));
      out.push('<circle class="origin" cx="0" cy="0" r="2.2"/>');
      draw.innerHTML = out.join("");
      labels.innerHTML = label(apply(1, 0), 1, "col1") + label(apply(0, 1), 2, "col2");

      var say;
      if (det > 0) say = "The unit square goes to a parallelogram of area " + fmt(det) + ".";
      else if (det < 0) say = "The map turns the plane over. The parallelogram has area " + fmt(-det) +
        ", and the minus sign of the determinant records the turn.";
      else say = "The two columns lie on one line, so the plane collapses and the area is 0.";
      var cells = readout.querySelectorAll(".mat span");
      for (var i = 0; i < 4; i++) cells[i].textContent = fmt(m[i]);
      readout.querySelector(".mat").setAttribute("aria-label",
        "rows " + fmt(m[0]) + ", " + fmt(m[1]) + " and " + fmt(m[2]) + ", " + fmt(m[3]));
      readout.querySelector(".ro-v").textContent = fmt(det);
      readout.querySelector(".ro-say").textContent = say;
      place();
    }

    // Two handles, one at the tip of each column. They take the pointer
    // (mouse, pen, touch) and the keyboard.
    var handles = el("g", { "class": "handles" });
    var names = ["first column of A, the blue arrow", "second column of A, the dark arrow"];
    var hs = [0, 1].map(function (j) {
      var g = el("g", { "class": "handle h" + (j + 1), tabindex: "0", role: "button",
        "aria-describedby": fig.querySelector(".fig-help").id });
      g.appendChild(el("circle", { "class": "hit", r: "16" }));
      g.appendChild(el("circle", { "class": "ring", r: "6" }));
      handles.appendChild(g);
      return g;
    });
    svg.appendChild(handles);

    function tip(j) { return j === 0 ? [m[0], m[2]] : [m[1], m[3]]; }
    function setTip(j, x, y) {
      x = Math.max(-LIMIT, Math.min(LIMIT, Math.round(x / STEP) * STEP));
      y = Math.max(-LIMIT, Math.min(LIMIT, Math.round(y / STEP) * STEP));
      var t = tip(j);
      if (t[0] === x && t[1] === y) return;
      if (j === 0) { m[0] = x; m[2] = y; } else { m[1] = x; m[3] = y; }
      render();
    }
    function place() {
      hs.forEach(function (g, j) {
        var t = tip(j);
        g.setAttribute("transform", "translate(" + (t[0] * UNIT).toFixed(2) + "," + (-t[1] * UNIT).toFixed(2) + ")");
        g.setAttribute("aria-label", "Move the " + names[j] + ", now at (" + fmt(t[0]) + ", " + fmt(t[1]) + ")");
      });
    }

    function planePoint(ev) {
      var pt = svg.createSVGPoint();
      pt.x = ev.clientX; pt.y = ev.clientY;
      var q = pt.matrixTransform(svg.getScreenCTM().inverse());
      return [q.x / UNIT, -q.y / UNIT];
    }

    hs.forEach(function (g, j) {
      g.addEventListener("pointerdown", function (ev) {
        ev.preventDefault();
        g.setPointerCapture(ev.pointerId);
        g.classList.add("drag");
        g.focus({ preventScroll: true });
      });
      g.addEventListener("pointermove", function (ev) {
        if (!g.hasPointerCapture(ev.pointerId)) return;
        var p = planePoint(ev);
        setTip(j, p[0], p[1]);
      });
      function end(ev) {
        if (g.hasPointerCapture(ev.pointerId)) g.releasePointerCapture(ev.pointerId);
        g.classList.remove("drag");
      }
      g.addEventListener("pointerup", end);
      g.addEventListener("pointercancel", end);
      g.addEventListener("keydown", function (ev) {
        var d = ev.shiftKey ? 1 : STEP, t = tip(j);
        var moves = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, d], ArrowDown: [0, -d] };
        var mv = moves[ev.key];
        if (!mv) return;
        ev.preventDefault();
        setTip(j, t[0] + mv[0], t[1] + mv[1]);
      });
    });

    var reset = fig.querySelector(".fig-reset");
    reset.addEventListener("click", function () { m = start.slice(); render(); });
    fig.querySelector(".fig-help").hidden = false;
    fig.classList.add("live");
    place();
  }

  /* ------------------------------------------------------------ Figure 2 */

  var RX0 = 34, RW = 250, RY0 = 196, RH = 170;

  function riemann(fig) {
    var draw = fig.querySelector("svg .draw");
    var input = fig.querySelector("input[type=range]");
    var readout = fig.querySelector(".readout");
    var v = readout.querySelectorAll(".ro-v");

    function render() {
      var n = Number(input.value), w = RW / n, out = [], i, h;
      for (i = 0; i < n; i++) {
        h = (i / n) * (i / n);
        out.push('<rect class="lo" x="' + (RX0 + (i / n) * RW).toFixed(2) + '" y="' + (RY0 - h * RH).toFixed(2) +
          '" width="' + w.toFixed(2) + '" height="' + (h * RH).toFixed(2) + '"/>');
      }
      for (i = 0; i < n; i++) {
        h = ((i + 1) / n) * ((i + 1) / n);
        out.push('<rect class="up" x="' + (RX0 + (i / n) * RW).toFixed(2) + '" y="' + (RY0 - h * RH).toFixed(2) +
          '" width="' + w.toFixed(2) + '" height="' + (h * RH).toFixed(2) + '"/>');
      }
      draw.innerHTML = out.join("");
      var lo = (n - 1) * (2 * n - 1) / (6 * n * n), up = (n + 1) * (2 * n + 1) / (6 * n * n);
      v[0].textContent = String(n);
      v[1].textContent = lo.toFixed(4);
      v[2].textContent = up.toFixed(4);
      v[3].textContent = "1/" + n;
      input.setAttribute("aria-valuetext", n + " strips, lower sum " + lo.toFixed(4) + ", upper sum " + up.toFixed(4));
    }

    input.addEventListener("input", render);
    fig.querySelector(".fig-controls").hidden = false;
    fig.classList.add("live");
    render();
  }

  function init() {
    var lm = document.querySelector("[data-figure=linear-map]");
    if (lm) linearMap(lm);
    var rs = document.querySelector("[data-figure=riemann]");
    if (rs) riemann(rs);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
