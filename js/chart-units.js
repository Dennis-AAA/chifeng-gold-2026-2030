// §1 主题原生等距单元 (CHARTS.md P1): 金锭=1吨金 / 铜板=0.5万吨铜
// 每年一柱, 柱内按矿山/项目分段堆叠; 2025 实心, 2026E-2030E 空心虚线(预测)
(() => {
  const P = U.PAL, RPT = window.RPT;
  const NS = "http://www.w3.org/2000/svg";
  const add = (p, tag, a) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  const txt = (p, x, y, s, o = {}) => {
    const t = add(p, "text", { x, y }); t.textContent = s;
    t.setAttribute("style", `font:${o.font || "11px Menlo,monospace"};fill:${o.fill || P.ink};paint-order:stroke;stroke:#fff;stroke-width:4px;letter-spacing:${o.ls || 0}`);
    if (o.anchor) t.setAttribute("text-anchor", o.anchor);
    return t;
  };

  // 等距单元: (x,y)顶面中心, w宽 d深 h高; partial<1 时按比例压低
  function isoUnit(g, x, y, w, d, h, fill, hollow) {
    const hw = w / 2, hd = d / 2;
    const pts = { top: `${x},${y - hd} ${x + hw},${y} ${x},${y + hd} ${x - hw},${y}`, left: `${x - hw},${y} ${x},${y + hd} ${x},${y + hd + h} ${x - hw},${y + h}`, right: `${x + hw},${y} ${x},${y + hd} ${x},${y + hd + h} ${x + hw},${y + h}` };
    if (hollow) {
      add(g, "polygon", { points: pts.top, fill: "rgba(255,255,255,.55)", stroke: fill, "stroke-width": 1.3, "stroke-dasharray": "4 3" });
      add(g, "polygon", { points: pts.left, fill: "none", stroke: fill, "stroke-width": 1.1, "stroke-dasharray": "4 3" });
      add(g, "polygon", { points: pts.right, fill: "none", stroke: fill, "stroke-width": 1.1, "stroke-dasharray": "4 3" });
    } else {
      add(g, "polygon", { points: pts.left, fill: shade(fill, -28) });
      add(g, "polygon", { points: pts.right, fill: shade(fill, -14) });
      add(g, "polygon", { points: pts.top, fill });
      add(g, "polyline", { points: `${x},${y - hd} ${x + hw},${y}`, fill: "none", stroke: "rgba(255,255,255,.75)", "stroke-width": 1.1 });
      // 身份细节: 顶面戳记细线
      add(g, "line", { x1: x - hw * .4, y1: y, x2: x, y2: y + hd * .4, stroke: "rgba(255,255,255,.5)", "stroke-width": .8 });
    }
  }
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const r = U.clamp((n >> 16) + amt, 0, 255), g2 = U.clamp((n >> 8 & 255) + amt, 0, 255), b = U.clamp((n & 255) + amt, 0, 255);
    return `rgb(${r},${g2},${b})`;
  }

  function buildUnits(hostId, opt) {
    const host = document.getElementById(hostId);
    if (!host) return;
    const body = U.frame(host, opt.frame);
    const W = 880, H = opt.H;
    const svg = add(body, "svg", { viewBox: `0 0 ${W} ${H}` });
    svg.style.width = "100%"; svg.style.display = "block";
    const years = RPT.years, mL = 92, mR = 30, baseY = H - 74, stepX = (W - mL - mR) / 6;
    const uw = opt.uw, ud = uw * .44, uh = opt.uh, gapY = 4;
    const isoDrop = (uw + ud) / 2 * 0.5 + 10;

    years.forEach((yr, i) => {
      const cx = mL + stepX * (i + .5);
      const hollow = yr >= 2026;
      const g = add(svg, "g", { class: "rev", style: `transition-delay:${i * 110}ms`, cursor: "pointer" });
      let cum = 0;
      const breakdown = [];
      opt.series.forEach(s => {
        const v = s.v[i];
        breakdown.push(`${s.name} ${v}${opt.unitName}`);
        let remaining = v * opt.perUnit; // 换算为单元数(可含小数)
        while (remaining > 0.001) {
          const part = Math.min(1, remaining);
          const h = uh * part;
          const y = baseY - cum * (uh + gapY) - (uh + gapY) * part + gapY;
          isoUnit(g, cx, y - hdHalf(ud), uw, ud, h, s.color, hollow);
          cum += part; remaining -= part;
        }
      });
      // 柱顶总值 + 年份标签(位于等距投影深度以下)
      const topY = baseY - cum * (uh + gapY) - ud;
      txt(g, cx, topY - 12, opt.fmtTotal(opt.total[i]), { font: "700 14px Menlo,monospace", anchor: "middle", fill: hollow ? P.red : P.ink });
      if (opt.sub && opt.sub[i]) txt(g, cx, topY - 30, opt.sub[i], { font: "9.5px Menlo,monospace", anchor: "middle", fill: P.inkLo });
      txt(g, cx, baseY + isoDrop + 16, yr + (hollow ? "E" : "A"), { font: "11px Menlo,monospace", anchor: "middle", fill: P.inkMd });
      g.addEventListener("click", e => U.showDrill({
        title: `${yr}${hollow ? "E(预测)" : "A(实际)"} · ${opt.drillTitle}`,
        value: opt.fmtTotal(opt.total[i]),
        sub: breakdown.join("；") + "。权益口径见正文表格。",
        source: (hollow ? "自建模型[推导](K15)" : "公司2025年报(K2)") + " · 2026-08-20",
        x: e.clientX, y: e.clientY,
      }));
    });

    // 图例(间距自适应, 防溢出)
    const lg = add(svg, "g", {});
    const lgPitch = Math.min(190, (W - mL - mR - 120) / (opt.series.length + 1));
    opt.series.forEach((s, i) => {
      const x = mL + i * lgPitch;
      add(lg, "rect", { x, y: 8, width: 12, height: 12, fill: s.color, rx: 2 });
      txt(lg, x + 18, 19, s.name, { font: "10.5px Menlo,monospace", fill: P.inkMd });
    });
    add(lg, "rect", { x: mL + opt.series.length * lgPitch, y: 8, width: 12, height: 12, fill: "none", stroke: P.inkMd, "stroke-dasharray": "3 2", rx: 2 });
    txt(lg, mL + opt.series.length * lgPitch + 18, 19, "预测/在建(空心)", { font: "10.5px Menlo,monospace", fill: P.inkMd });
  }
  const hdHalf = d => d / 2;

  // 金: 1 单元 = 1 吨
  buildUnits("gold-units-chart", {
    H: 560, uw: 58, uh: 13, perUnit: 1, unitName: "吨",
    frame: {
      title: "黄金产量：六根柱子讲完 2025-2030 的跃升路径",
      sub: "1 金锭单元 = 1 吨矿产金 · 柱内分段 = 分矿山 · 空心虚线 = 预测 · 点击柱体下钻",
      src: "2025A 公司年报(K2) · 2026E 公司指引(K4) · 2027E-2030E 模型测算[推导](K15)",
    },
    series: [
      { name: "国内矿山", color: P.ink, v: RPT.gold_mines.domestic.v },
      { name: "塞班(含SND)", color: P.red, v: RPT.gold_mines.sepon.v },
      { name: "瓦萨+布朗神父", color: "#7d9bff", v: RPT.gold_mines.wassa.v },
    ],
    total: RPT.gold_total,
    fmtTotal: v => v.toFixed(1) + " t",
    sub: [null, "公司指引14.7t", null, "SND投产", null, "跃升兑现"],
    drillTitle: "矿产金销量",
  });

  // 铜: 1 单元 = 0.5 万吨
  buildUnits("copper-units-chart", {
    H: 480, uw: 58, uh: 15, perUnit: 2, unitName: "万吨",
    frame: {
      title: "铜产量：2028 年的拐点由卡农与 SND 共同制造",
      sub: "1 铜板单元 = 0.5 万吨矿产铜 · 柱内分段 = 分项目 · 空心虚线 = 预测 · 点击柱体下钻",
      src: "2026E 电解铜1.1万吨为公司指引(K4) · 卡农合同(K7) · SND资源量(K6) · 模型测算[推导](K15)",
    },
    series: [
      { name: "塞班电解铜", color: P.ink, v: RPT.cu_projects.sepon_ew.v },
      { name: "卡农铜矿", color: P.red, v: RPT.cu_projects.kanong.v },
      { name: "SND斑岩铜", color: "#7d9bff", v: RPT.cu_projects.snd.v },
      { name: "国内铜精粉等", color: "#8595a6", v: RPT.cu_projects.domestic.v },
    ],
    total: RPT.cu_total,
    fmtTotal: v => v.toFixed(2).replace(/0$/, "") + " 万t",
    sub: [null, "指引1.1万t", "卡农原生矿", "SND投产", null, "8万t格局"],
    drillTitle: "矿产铜产量",
  });
})();
