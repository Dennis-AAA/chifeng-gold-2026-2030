// §0 情景链 (CHARTS.md P10): 结论 = 因子×因子; 多情景区间条
(() => {
  const host = document.getElementById("scenario-chart");
  if (!host) return;
  const body = U.frame(host, {
    title: "一道乘法题：量 × 价差 × 折算 = 归母净利润",
    sub: "STEP 1 模型链条 · STEP 2 四情景 2030E 区间(亿元) · 点击色块/区间条下钻",
    src: "研究测算[推导](K15) · 校准于 iFinD 一致预期(K9) · 2026-08-20",
  });
  const W = 880, H = 400;
  const svg = d3svg(body, W, H);
  const P = U.PAL;

  // ── STEP 1: 链条块 ──
  const blocks = [
    { t: "量", s: "金 23.0 吨(权益18.7) + 铜 8.1 万吨", x: 30, w: 240 },
    { t: "×  价差", s: "售价 − 现金成本(金约653元/克)", x: 300, w: 240 },
    { t: "×  折算", s: "税30% · 少数股东12-14% · 权益90%/55.8%", x: 570, w: 240 },
  ];
  blocks.forEach((b, i) => {
    const g = add(svg, "g", { class: "rev", style: `transition-delay:${i * 120}ms` });
    add(g, "rect", { x: b.x, y: 26, width: b.w, height: 64, fill: i === 2 ? "rgba(34,81,255,.06)" : "none", stroke: i === 2 ? P.red : P.ink, "stroke-width": i === 2 ? 1.6 : 1, "stroke-dasharray": i === 2 ? "none" : "1 0", rx: 3 });
    text(g, b.x + 14, 50, b.t, { font: "700 15px Menlo,Consolas,monospace", fill: i === 2 ? P.red : P.ink });
    text(g, b.x + 14, 74, b.s, { font: "11px Menlo,Consolas,monospace", fill: P.inkMd });
  });
  text(svg, 836, 62, "= 归母", { font: "700 13px Menlo,monospace", fill: P.red, anchor: "start" });
  text(svg, 30, 118, "STEP 1 · 模型链条（以 2030E、金价 4,500 美元为例）", { font: "10px Menlo,monospace", fill: P.inkLo, ls: ".1em" });

  // ── STEP 2: 四情景区间条 (2030E) ──
  const rows = [
    { k: "5000_100", lab: "金 $5,000 · 铜 10.0万", v: 124.3, main: true },
    { k: "5000_95",  lab: "金 $5,000 · 铜 9.5万",  v: 121.5, main: false },
    { k: "4500_100", lab: "金 $4,500 · 铜 10.0万", v: 108.4, main: false },
    { k: "4500_95",  lab: "金 $4,500 · 铜 9.5万",  v: 105.7, main: false, base: true },
  ];
  const x0 = 210, x1 = 850, y0 = 168, rh = 42, gap = 18;
  const X = v => x0 + (v / 130) * (x1 - x0);
  // 轴
  [0, 30, 60, 90, 120].forEach(v => {
    line(svg, X(v), y0 - 14, X(v), y0 + rows.length * (rh + gap) - 8, P.line, 1);
    text(svg, X(v), y0 + rows.length * (rh + gap) + 12, String(v), { font: "10px Menlo,monospace", fill: P.inkLo, anchor: "middle" });
  });
  text(svg, x0, y0 - 26, "STEP 2 · 2030E 归母净利润四情景（亿元）· 同步标注 2026E 起点", { font: "10px Menlo,monospace", fill: P.inkLo, ls: ".1em" });

  rows.forEach((r, i) => {
    const y = y0 + i * (rh + gap);
    const v26 = RPT.np_matrix[r.k][0];
    const g = add(svg, "g", { class: "rev", style: `transition-delay:${300 + i * 130}ms`, cursor: "pointer" });
    // 2026E → 2030E 连接带
    add(g, "path", { d: `M ${X(v26)} ${y + 6} L ${X(r.v)} ${y + 6} L ${X(r.v)} ${y + rh} L ${X(v26)} ${y + rh} Z`, fill: r.main ? "rgba(34,81,255,.14)" : "rgba(5,28,44,.05)" });
    add(g, "rect", { x: X(v26), y, width: X(r.v) - X(v26), height: rh, fill: "none", stroke: r.main ? P.red : P.inkMd, "stroke-width": r.main ? 2 : 1.2, "stroke-dasharray": r.base ? "6 4" : "none", rx: 2 });
    text(g, 30, y + rh / 2 + 4, r.lab, { font: "700 12.5px Menlo,monospace", fill: r.main ? P.red : P.ink });
    text(g, X(r.v) + 10, y + rh / 2 + 4, r.v.toFixed(1), { font: "700 16px Menlo,monospace", fill: r.main ? P.red : P.ink });
    text(g, X(v26) - 8, y + rh / 2 + 4, v26.toFixed(0), { font: "10.5px Menlo,monospace", fill: P.inkLo, anchor: "end" });
    g.addEventListener("click", e => U.showDrill({
      title: r.lab + " · 情景", value: `2030E 归母 ${r.v} 亿元`,
      sub: `2026E ${v26} 亿 → 2030E ${r.v} 亿（CAGR ${(Math.pow(r.v / v26, 0.25) - 1).toFixed(1).replace(/^/, "") }% 口径见正文 §3）。量:金23吨+铜8.1万吨；价差:售价−现金成本；折算:税30%+少数股东+权益。`,
      source: "研究测算[推导](K15) · 2026-08-20", x: e.clientX, y: e.clientY,
    }));
  });
  // 悲观虚线锚
  const yc = y0 + 4 * (rh + gap) + 4;
  line(svg, X(0), yc - 8, X(0), yc + 26, P.neg, 1.4, [4, 3]);
  text(svg, X(0) + 8, yc + 14, "证伪锚：若 SND 2028 年未投产，2030E 整体下修约 15-20 亿元（[推导] K15）", { font: "10px Menlo,monospace", fill: P.neg });

  // 辅助函数
  function d3svg(host, w, h) {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", `0 0 ${w} ${h}`);
    s.style.width = "100%"; s.style.height = "auto"; s.style.display = "block";
    host.appendChild(s); return s;
  }
  function add(p, tag, attrs) { const e = document.createElementNS("http://www.w3.org/2000/svg", tag); for (const k in attrs) e.setAttribute(k, attrs[k]); p.appendChild(e); return e; }
  function text(p, x, y, str, o = {}) {
    const t = add(p, "text", { x, y, "font-size": 12 });
    t.textContent = str;
    t.setAttribute("style", `font:${o.font || "12px Menlo,monospace"};fill:${o.fill || P.ink};letter-spacing:${o.ls || 0};paint-order:stroke;stroke:#fff;stroke-width:3.5px`);
    if (o.anchor) t.setAttribute("text-anchor", o.anchor);
    return t;
  }
  function line(p, xa, ya, xb, yb, stroke, w, dash) {
    const l = add(p, "line", { x1: xa, y1: ya, x2: xb, y2: yb, stroke, "stroke-width": w });
    if (dash) l.setAttribute("stroke-dasharray", dash.join(" "));
    return l;
  }
})();
