// §2 成对柱 + 价差标签 (CHARTS.md P11): 售价 vs 成本, 单位毛利是真正的主角
(() => {
  const host = document.getElementById("margin-chart");
  if (!host) return;
  const P = U.PAL, RPT = window.RPT, NS = "http://www.w3.org/2000/svg";
  const add = (p, tag, a) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  const txt = (p, x, y, s, o = {}) => {
    const t = add(p, "text", { x, y }); t.textContent = s;
    t.setAttribute("style", `font:${o.font || "11px Menlo,monospace"};fill:${o.fill || P.ink};paint-order:stroke;stroke:#fff;stroke-width:4px`);
    if (o.anchor) t.setAttribute("text-anchor", o.anchor);
    return t;
  };
  const body = U.frame(host, {
    title: "价差即利润：金看新平台，铜看自有矿替代",
    sub: "左: 金价(实心蓝) vs AISC(墨线框), 元/克 · 右: 铜价(实心蓝) vs 混合完全成本, 万元/吨 · 柱顶数字 = 单位毛利 · 预测年份价差标签带 E · 点击柱对下钻",
    src: "2025A 公司年报(K2/K3) · 2026E-2030E 模型测算[推导](K15) · 金价为4,500美元情景",
  });
  const W = 880, H = 400;
  const svg = add(body, "svg", { viewBox: `0 0 ${W} ${H}` });
  svg.style.width = "100%"; svg.style.display = "block";

  function panel(x0, w, title, unit, maxV, price, cost, fmtP, fmtC, drill) {
    txt(svg, x0, 30, title, { font: "700 12px Menlo,monospace", fill: P.inkMd, ls: ".08em" });
    const y0 = 340, xL = x0 + 16, bw = 17, stepX = (w - 50) / 6;
    const Y = v => y0 - (v / maxV) * (y0 - 60);
    // 零轴
    add(svg, "line", { x1: xL - 8, y1: y0, x2: x0 + w - 10, y2: y0, stroke: P.ink, "stroke-width": 1.4 });
    RPT.years.forEach((yr, i) => {
      const cx = xL + stepX * (i + .5);
      const p = price[i], c = cost[i];
      const hollow = yr >= 2026;
      const g = add(svg, "g", { class: "rev", style: `transition-delay:${i * 100}ms`, cursor: "pointer" });
      // 售价实心柱
      add(g, "rect", { x: cx - bw - 2, y: Y(p), width: bw, height: y0 - Y(p), fill: hollow ? "rgba(34,81,255,.55)" : P.red });
      if (hollow) add(g, "rect", { x: cx - bw - 2, y: Y(p), width: bw, height: y0 - Y(p), fill: "none", stroke: P.red, "stroke-width": 1, "stroke-dasharray": "4 3" });
      // 成本墨线框柱
      add(g, "rect", { x: cx + 2, y: Y(c), width: bw, height: y0 - Y(c), fill: hollow ? "rgba(5,28,44,.06)" : "rgba(5,28,44,.14)", stroke: P.ink, "stroke-width": 1.2 });
      // 价差标签(主角)
      const m = p - c;
      txt(g, cx - bw / 2 - 2, Y(p) - 8, "+" + (fmtP ? m.toFixed(0) : m.toFixed(1)), { font: "700 12px Menlo,monospace", anchor: "middle", fill: P.red });
      txt(g, cx, y0 + 16, String(yr).slice(2) + (hollow ? "E" : "A"), { font: "10px Menlo,monospace", anchor: "middle", fill: P.inkLo });
      // 柱顶值
      txt(g, cx - bw / 2 - 2, Y(p) - 22, fmtP ? fmtP(p) : p.toFixed(1), { font: "9.5px Menlo,monospace", anchor: "middle", fill: P.inkMd });
      txt(g, cx + bw / 2 + 2, Y(c) - 8, fmtC ? fmtC(c) : c.toFixed(1), { font: "9.5px Menlo,monospace", anchor: "middle", fill: P.inkMd });
      g.addEventListener("click", e => U.showDrill(Object.assign({
        title: `${yr}${hollow ? "E" : "A"} · ${title}`, x: e.clientX, y: e.clientY,
      }, drill(p, c, m, yr, hollow))));
    });
    txt(svg, xL, y0 + 38, unit, { font: "9.5px Menlo,monospace", fill: P.inkLo });
  }

  // 金: 价格 = 2025实际785, 2026-2030 = 4500情景1056; 成本 = AISC
  const auPrice = [785, 1056, 1056, 1056, 1056, 1056];
  panel(20, 420, "黄金 · 售价 vs AISC", "单位: 元/克 · 价差=克金毛利(AISC口径)", 1250, auPrice, RPT.gold_aisc, v => String(v), v => String(v),
    (p, c, m, yr, hollow) => ({
      value: `克金价差 +${m.toFixed(0)} 元/克`,
      sub: `售价 ${p} 元/克 − AISC ${c} 元/克。${hollow ? "售价为4,500美元×7.30汇率折算; AISC含随价浮动税费约2.2%。" : "2025年报实际: 均价785元/克, AISC 372.63元/克(+32.5%)。"}`,
      source: (hollow ? "模型测算[推导](K15)" : "公司2025年报(K2/K3)") + " · 2026-08-20",
    }));

  // 铜: 价格 = 9.5万情景; 成本 = 混合完全成本
  const cuPrice = [7.2, 9.5, 9.5, 9.5, 9.5, 9.5];
  panel(460, 400, "铜 · 售价 vs 混合完全成本", "单位: 万元/吨 · 自有矿占比提升驱动成本下移", 11, cuPrice, RPT.cu_cost, null, null,
    (p, c, m, yr, hollow) => ({
      value: `吨铜价差 +${m.toFixed(1)} 万元`,
      sub: `铜价 ${p} 万/吨 − 混合完全成本 ${c} 万/吨。塞班电解铜受TC倒挂拖累(K12); 卡农/SND自有矿现金成本约3.5-4.5万, 占比升至约80%后混合成本降至4.6万。`,
      source: (hollow ? "模型测算[推导](K15) · 铜价情景参照申万宏源假设(K11)" : "年报口径估算(K3)") + " · 2026-08-20",
    }));
})();
