// §5 裁决天平 (CHARTS.md P18): 多空证据砝码 + 升级触发器(虚线) + 证伪封条
(() => {
  const host = document.getElementById("verdict-chart");
  if (!host) return;
  const P = U.PAL, NS = "http://www.w3.org/2000/svg";
  const add = (p, tag, a) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  const txt = (p, x, y, s, o = {}) => {
    const t = add(p, "text", { x, y }); t.textContent = s;
    t.setAttribute("style", `font:${o.font || "10.5px Menlo,monospace"};fill:${o.fill || P.ink};paint-order:stroke;stroke:#fff;stroke-width:${o.halo ?? 4}px;letter-spacing:${o.ls || 0}`);
    if (o.anchor) t.setAttribute("text-anchor", o.anchor);
    return t;
  };
  const body = U.frame(host, {
    title: "多空天平：五个实心砝码对四个，两个虚线砝码悬而未落",
    sub: "左盘 = 多头证据(实心) · 右盘 = 空头证据(实心) · 盘上虚线砝码 = 升级触发器(未兑现) · 底部红色封条 = 共同证伪线 · 点击砝码下钻 · 倾斜为定性表达, 非评分",
    src: "证据 K4/K6/K7/K8/K9 · 模型[推导](K15) · 2026-08-20",
  });
  const W = 880, H = 480;
  const svg = add(body, "svg", { viewBox: `0 0 ${W} ${H}` });
  svg.style.width = "100%"; svg.style.display = "block";

  const cx = 440, beamY = 150, half = 300, tilt = 0.055; // 左盘(多头)下沉
  const ly = beamY + half * tilt, ry = beamY - half * tilt; // 梁两端 y
  const lPanX = cx - half, rPanX = cx + half;

  const bull = [
    { t: "SND 260吨金当量", d: "JORC资源量: 金172吨+铜81万吨, 较首次公布+143%, 矿化未封闭, 东南亚近年最重要金铜发现之一。", k: "K6" },
    { t: "定调2028-30跃升", d: "2026年经营主线官方表述: 2026年为2028-2030年产量跃升奠定基础。", k: "K4" },
    { t: "紫金入主·资金协同", d: "紫金黄金拟持股25.85%成为控股股东, 全球矿山运营经验赋能。", k: "K8" },
    { t: "卡农2027Q2原生矿", d: "2.2亿美元采矿合同签至2032年, 130万吨/年设计产能, 2027Q2开采原生矿。", k: "K7" },
    { t: "一致预期50.5亿锚定", d: "iFinD 2026E一致预期50.5亿元与自建模型互验, 偏差±10%以内。", k: "K9" },
  ];
  const bear = [
    { t: "AISC站上400+元/克", d: "加纳可持续税3%+品位下降+随价税费, 成本上行不可逆, 站上400+元/克新平台。", k: "K3" },
    { t: "瓦萨2025不及预期", d: "全年产量两度下调(16.7→16吨, 实际14.5吨), 雨季与品位扰动未根除。", k: "K2" },
    { t: "H股定增摊薄约14%", d: "3.11亿股新股, 股本19.0→22.1亿股, EPS/PE口径稀释。", k: "K8" },
    { t: "金价处历史高位区", d: "报告日涨停由金价单日+4%驱动, 情绪定价处短期高位。", k: "K13" },
  ];
  const triggers = [
    { side: "bull", t: "触发器: SND预可研启动", d: "落盘 → 多头结论强度上调(2028投产假设获证实)。", k: "K6" },
    { side: "bull", t: "触发器: 卡农按期达产", d: "落盘 → 铜板块2027-2028跳升兑现。", k: "K7" },
    { side: "bear", t: "触发器: 金价跌破$3,800", d: "落盘 → 退回'金价单驱动'保守框架重估。", k: "K15" },
  ];
  const falsifiers = [
    "2027年中前SND仍无可研时间表",
    "瓦萨AISC连续两季>$2,000/oz",
    "金价跌破$3,800且铜价<8万",
  ];

  // ── 支柱与表盘 ──
  const gBase = add(svg, "g", { class: "rev" });
  add(gBase, "polygon", { points: `${cx - 14},330 ${cx + 14},330 ${cx + 5},${beamY + 6} ${cx - 5},${beamY + 6}`, fill: P.ink });
  add(gBase, "line", { x1: cx - 120, y1: 332, x2: cx + 120, y2: 332, stroke: P.ink, "stroke-width": 3 });
  // 表盘(三格刻度 + 指针停在多头区)
  add(gBase, "path", { d: `M ${cx - 34} 316 A 40 40 0 0 1 ${cx + 34} 316`, fill: "none", stroke: P.inkLo, "stroke-width": 1.2 });
  [-1, 0, 1].forEach(s => {
    const a = -Math.PI / 2 + s * 0.5;
    add(gBase, "line", { x1: cx + Math.cos(a) * 30, y1: 310 + Math.sin(a) * 30, x2: cx + Math.cos(a) * 37, y2: 310 + Math.sin(a) * 37, stroke: P.inkLo, "stroke-width": 1.2 });
  });
  const na = -Math.PI / 2 - 0.28; // 偏向左(多头)
  add(gBase, "line", { x1: cx, y1: 310, x2: cx + Math.cos(na) * 27, y2: 310 + Math.sin(na) * 27, stroke: P.red, "stroke-width": 2.2 });

  // ── 横梁 ──
  const gBeam = add(svg, "g", { class: "rev", style: "transition-delay:200ms" });
  add(gBeam, "line", { x1: lPanX, y1: ly, x2: rPanX, y2: ry, stroke: P.ink, "stroke-width": 4, "stroke-linecap": "round" });

  // ── 盘 + 砝码 (盘悬于梁端下方, 砝码堆在盘内, 不穿越横梁) ──
  function pan(px, py, weights, colorA, colorB, side) {
    const g = add(svg, "g", { class: "rev", style: `transition-delay:${side === "bull" ? 350 : 450}ms` });
    // 链条: 梁端 → 盘沿
    [-40, 40].forEach(dx => {
      add(g, "line", { x1: px + dx, y1: py - 2, x2: px + dx * 2.05, y2: py + 120, stroke: P.inkMd, "stroke-width": 1.3 });
    });
    // 盘
    add(g, "path", { d: `M ${px - 92} ${py + 126} Q ${px} ${py + 148} ${px + 92} ${py + 126} L ${px + 78} ${py + 134} Q ${px} ${py + 152} ${px - 78} ${py + 134} Z`, fill: P.ink });
    // 砝码堆(梯形, 自盘面向上, 顶端低于横梁)
    weights.forEach((w2, i) => {
      const wy = py + 122 - i * 22;
      const wg = add(g, "g", { cursor: "pointer", class: "rev", style: `transition-delay:${(side === "bull" ? 500 : 650) + i * 110}ms` });
      const c = i % 2 ? colorA : colorB;
      add(wg, "polygon", { points: `${px - 72},${wy} ${px + 72},${wy} ${px + 65},${wy - 20} ${px - 65},${wy - 20}`, fill: c });
      add(wg, "rect", { x: px - 8, y: wy - 27, width: 16, height: 7, rx: 2, fill: c });
      const t = txt(wg, px, wy - 8, w2.t, { anchor: "middle", fill: "#fff", halo: 0 });
      t.setAttribute("style", t.getAttribute("style").replace("stroke:#fff;stroke-width:0px", "stroke:none"));
      t.style.font = "700 9.5px Menlo,monospace"; t.style.fill = "#fff"; t.style.paintOrder = "none"; t.style.stroke = "none";
      wg.addEventListener("click", e => U.showDrill({
        title: (side === "bull" ? "多头证据 · " : "空头证据 · ") + w2.t,
        value: side === "bull" ? "BULL" : "BEAR",
        sub: w2.d, source: `证据锚 ${w2.k} · 2026-08-20`, x: e.clientX, y: e.clientY,
      }));
    });
    return g;
  }
  pan(lPanX, ly, bull, P.red, P.redHi, "bull");
  pan(rPanX, ry, bear, P.ink, P.inkMd, "bear");

  // ── 虚线触发器砝码(悬于横梁上方, 未落盘) ──
  const gt = add(svg, "g", { class: "rev", style: "transition-delay:1300ms" });
  triggers.forEach((tr, i) => {
    const bx = tr.side === "bull" ? lPanX : rPanX;
    const by = tr.side === "bull" ? ly - 20 - i * 34 : ry - 30;
    const g = add(gt, "g", { cursor: "pointer" });
    add(g, "polygon", { points: `${bx - 78},${by} ${bx + 78},${by} ${bx + 70},${by - 24} ${bx - 70},${by - 24}`, fill: "rgba(255,255,255,.7)", stroke: tr.side === "bull" ? P.red : P.neg, "stroke-width": 1.4, "stroke-dasharray": "5 4" });
    const t = txt(g, bx, by - 9, tr.t, { anchor: "middle" });
    t.style.font = "700 9.5px Menlo,monospace"; t.style.fill = tr.side === "bull" ? P.red : P.neg;
    // 指向盘面的虚线箭头
    add(g, "line", { x1: bx, y1: by + 4, x2: bx, y2: by + 26, stroke: tr.side === "bull" ? P.red : P.neg, "stroke-width": 1.1, "stroke-dasharray": "3 3" });
    g.addEventListener("click", e => U.showDrill({ title: tr.t, value: "悬而未落", sub: tr.d + " 全部落盘时读数才升级。", source: `证据锚 ${tr.k} · 2026-08-20`, x: e.clientX, y: e.clientY }));
  });

  // ── 读数牌 ──
  const gr = add(svg, "g", { class: "rev", style: "transition-delay:1500ms" });
  add(gr, "rect", { x: cx - 150, y: 348, width: 300, height: 34, fill: P.ink, rx: 3 });
  const rt = txt(gr, cx, 370, "当前裁决: 倾向多头 · 铰链在 SND（定性倾斜, 非评分）", { anchor: "middle" });
  rt.style.font = "700 11.5px Menlo,monospace"; rt.style.fill = "#fff"; rt.style.stroke = "none"; rt.style.paintOrder = "none";

  // ── 证伪封条 ──
  const gf = add(svg, "g", { class: "rev", style: "transition-delay:1650ms" });
  const fy = 412;
  add(gf, "rect", { x: 60, y: fy, width: 760, height: 46, fill: "rgba(194,47,78,.07)", stroke: P.neg, "stroke-width": 1.2, "stroke-dasharray": "6 4", rx: 3 });
  txt(gf, 76, fy + 19, "证伪线", { font: "700 10px Menlo,monospace", fill: P.neg });
  falsifiers.forEach((f, i) => {
    const fx = 150 + i * 225;
    const g = add(gf, "g", { cursor: "pointer" });
    add(g, "rect", { x: fx, y: fy + 9, width: 210, height: 28, fill: "#fff", stroke: P.neg, "stroke-width": 1, rx: 2 });
    const t = txt(g, fx + 105, fy + 27, f, { anchor: "middle" });
    t.style.font = "9.5px Menlo,monospace"; t.style.fill = P.neg;
    g.addEventListener("click", e => U.showDrill({
      title: "共同证伪线", value: f,
      sub: "任一触发 → 撤回'产量跃升'基准情形, 退回金价单驱动保守框架。",
      source: "研究框架[推导](K15) · 2026-08-20", x: e.clientX, y: e.clientY,
    }));
  });

  // 两侧铭牌(置于盘底之下)
  txt(svg, lPanX, ly + 176, "BULL · 多头", { font: "700 12px Menlo,monospace", anchor: "middle", fill: P.red, ls: ".12em" });
  txt(svg, rPanX, ry + 176, "BEAR · 空头", { font: "700 12px Menlo,monospace", anchor: "middle", fill: P.ink, ls: ".12em" });
})();
