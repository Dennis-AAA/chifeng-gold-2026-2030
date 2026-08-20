// 封面 · 金条堆叠 (主题原子: 金条; 每一根 = 1 吨矿产金, 六根柱 = 2025-2030 产量跃升)
(() => {
  const cv = document.getElementById("cover-canvas");
  if (!cv) return;
  const { ctx, fit } = U.bindCanvas(cv);
  const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const RPT = window.RPT;
  const years = RPT.years, vals = RPT.gold_total;

  // 金条真实材质色(封面豁免色板纪律)
  const GOLD = { top: "#e8c96a", topHi: "#f7e3a1", side: "#b8860b", sideDk: "#8a6508", edge: "#fff3c4" };

  let W = 0, H = 0, t0 = null, enter = REDUCE ? 1 : 0;

  function isoBar(c, x, y, w, d, h, a) {
    // 轴测金条: 顶面 + 左右侧面, (x,y) 为顶面中心
    const hw = w / 2, hd = d / 2;
    const top = [[x, y - hd], [x + hw, y], [x, y + hd], [x - hw, y]];
    const left = [[x - hw, y], [x, y + hd], [x, y + hd + h], [x - hw, y + h]];
    const right = [[x + hw, y], [x, y + hd], [x, y + hd + h], [x + hw, y + h]];
    c.save(); c.globalAlpha = a;
    const poly = (pts, fill) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = fill; c.fill(); };
    poly(left, GOLD.sideDk); poly(right, GOLD.side);
    const g = c.createLinearGradient(x - hw, y - hd, x + hw, y + hd);
    g.addColorStop(0, GOLD.topHi); g.addColorStop(1, GOLD.top);
    poly(top, g);
    // 顶面刻印(精炼厂戳记): 两条平行细线
    c.strokeStyle = "rgba(138,101,8,.55)"; c.lineWidth = 1;
    c.beginPath(); c.moveTo(x - hw * .45, y); c.lineTo(x, y + hd * .45); c.moveTo(x, y - hd * .45); c.lineTo(x + hw * .45, y); c.stroke();
    // 顶缘高光
    c.strokeStyle = GOLD.edge; c.globalAlpha = a * .8; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(x, y - hd); c.lineTo(x + hw, y); c.stroke();
    c.restore();
  }

  function draw(ts) {
    if (t0 == null) t0 = ts;
    const t = (ts - t0) / 1000;
    if (!REDUCE && enter < 1) enter = Math.min(1, enter + 0.012);
    const v = fit(); W = v.w; H = v.h;
    ctx.clearRect(0, 0, W, H);

    // 布局: 右侧 62% 区域, 六根柱
    const n = years.length;
    const areaL = W * 0.52, areaR = W - 40;
    const step = (areaR - areaL) / n;
    const baseY = H * 0.80;
    const bw = Math.min(52, step * 0.42), bd = bw * 0.44, bh = 15;

    // 地面
    ctx.save();
    const gg = ctx.createRadialGradient(W * 0.72, baseY + 30, 10, W * 0.72, baseY + 30, W * 0.3);
    gg.addColorStop(0, "rgba(5,28,44,.10)"); gg.addColorStop(1, "rgba(5,28,44,0)");
    ctx.fillStyle = gg;
    ctx.beginPath(); ctx.ellipse(W * 0.72, baseY + 34, W * 0.26, 30, 0, 0, U.TAU); ctx.fill();
    ctx.restore();

    const sheenX = ((t * 0.13) % 1.6 - 0.3) * W; // 光泽扫过

    years.forEach((yr, i) => {
      const e = U.clamp(enter * 1.6 - i * 0.12, 0, 1); // 错峰入场
      if (e <= 0) return;
      const cx = areaL + step * (i + 0.5);
      const isFcst = yr >= 2026;
      const units = Math.round(vals[i]);           // 1 根 = 1 吨
      const perCol = 12;
      const cols = Math.ceil(units / perCol);
      const floatY = REDUCE ? 0 : Math.sin(t * 0.9 + i * 0.7) * 2.5;

      for (let u2 = 0; u2 < units; u2++) {
        const col = Math.floor(u2 / perCol), row = u2 % perCol;
        const x = cx + (col - (cols - 1) / 2) * (bw * 0.62);
        const y = baseY - row * (bh + 3.5) - (1 - e) * 40 + floatY;
        const a = isFcst ? 0.88 : 1;
        isoBar(ctx, x, y, bw, bd, bh, a * e);
        // 光泽
        if (!REDUCE && Math.abs(x - sheenX) < bw) {
          ctx.save(); ctx.globalAlpha = 0.25 * (1 - Math.abs(x - sheenX) / bw) * e;
          ctx.fillStyle = "#fff";
          ctx.beginPath(); ctx.ellipse(x, y - bd / 4, bw * .4, bd * .3, 0, 0, U.TAU); ctx.fill(); ctx.restore();
        }
      }
      // 预测年份: 虚线目标圈
      if (isFcst) {
        ctx.save(); ctx.setLineDash([4, 4]); ctx.strokeStyle = "rgba(5,28,44,.35)"; ctx.lineWidth = 1;
        const topY = baseY - (units - 1) * (bh + 3.5) - bd + floatY;
        ctx.beginPath(); ctx.ellipse(cx, topY - 14, bw * 0.9, 10, 0, 0, U.TAU); ctx.stroke(); ctx.restore();
      }
      // 标签(纸面光晕)
      ctx.save();
      ctx.textAlign = "center";
      ctx.font = "700 15px Menlo, Consolas, monospace";
      ctx.fillStyle = "#051c2c"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 4;
      const topMost = baseY - (units - 1) * (bh + 3.5) - bd - 26 + floatY;
      const label = vals[i].toFixed(1) + "t";
      ctx.strokeText(label, cx, topMost); ctx.fillText(label, cx, topMost);
      ctx.font = "10px Menlo, Consolas, monospace"; ctx.fillStyle = "#8595a6";
      const yl = yr + (isFcst ? "E" : "A");
      ctx.strokeText(yl, cx, baseY + 52); ctx.fillText(yl, cx, baseY + 52);
      ctx.restore();
    });

    // 右下角图注
    ctx.save();
    ctx.font = "10px Menlo, Consolas, monospace"; ctx.textAlign = "right"; ctx.fillStyle = "#8595a6";
    ctx.fillText("FIG. AU · 1 BAR = 1 TONNE MINE-PRODUCED GOLD · 2026E-2030E 为模型测算", W - 40, H - 32);
    ctx.restore();

    if (!REDUCE) requestAnimationFrame(draw);
  }

  if (REDUCE) requestAnimationFrame(() => { enter = 1; draw(0); });
  else requestAnimationFrame(draw);
})();
