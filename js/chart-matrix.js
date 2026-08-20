// §3 矩阵热力表 (CHARTS.md P5): 四情景 × 五年, 底色深度 = 利润体量
(() => {
  const host = document.getElementById("np-matrix-chart");
  if (!host) return;
  const RPT = window.RPT;
  const body = U.frame(host, {
    title: "归母净利润 × PE：一张表读完四情景",
    sub: "行 = 金价/铜价情景 · 列 = 年份 · 格内大数字 = 归母净利润(亿元), 小字 = 现价(46.99元)对应PE · 底色深度 ∝ 利润 · 点击格子下钻",
    src: "模型测算[推导](K15) · 市值锚 iFinD(K9) · 2026-08-20",
  });
  const scen = [
    { k: "4500_95", lab: "金 $4,500 · 铜 9.5万", note: "中性" },
    { k: "4500_100", lab: "金 $4,500 · 铜 10.0万", note: "" },
    { k: "5000_95", lab: "金 $5,000 · 铜 9.5万", note: "" },
    { k: "5000_100", lab: "金 $5,000 · 铜 10.0万", note: "乐观" },
  ];
  const years = [2026, 2027, 2028, 2029, 2030];
  const maxV = 124.3;

  const tbl = document.createElement("table");
  tbl.className = "dt";
  tbl.style.textAlign = "center";
  tbl.innerHTML = `<thead><tr>
    <th style="text-align:left">情景</th>${years.map(y => `<th style="text-align:center">${y}E</th>`).join("")}</tr></thead>`;
  const tb = document.createElement("tbody");
  scen.forEach((s, ri) => {
    const tr = document.createElement("tr");
    if (s.k === "4500_95") tr.className = "hl";
    const th = document.createElement("td");
    th.innerHTML = `<b>${s.lab}</b>${s.note ? ` <span class="src-cat kimi">${s.note}</span>` : ""}`;
    th.style.textAlign = "left";
    tr.appendChild(th);
    RPT.np_matrix[s.k].forEach((v, ci) => {
      const td = document.createElement("td");
      const a = (v / maxV * 0.16 + 0.02).toFixed(3);
      td.style.cssText = `background:rgba(34,81,255,${a});cursor:pointer;text-align:center;transition:outline .12s`;
      td.innerHTML = `<div style="font-family:var(--mono);font-weight:700;font-size:14.5px">${v.toFixed(1)}</div>
        <div style="font-family:var(--mono);font-size:10px;color:var(--ink-md)">PE ${RPT.pe_matrix[s.k][ci].toFixed(1)}x</div>`;
      td.addEventListener("mouseenter", () => td.style.outline = "1.5px solid #2251ff");
      td.addEventListener("mouseleave", () => td.style.outline = "none");
      td.addEventListener("click", e => U.showDrill({
        title: `${s.lab} · ${years[ci]}E`, value: `归母 ${v.toFixed(1)} 亿元 · PE ${RPT.pe_matrix[s.k][ci].toFixed(1)}x`,
        sub: `黄金部分(毛利−固定费用税金, 税30%, 少数股东12-14%) + 铜板块归母 ${RPT.cu_np[s.k.endsWith("95") ? "p95" : "p100"][ci + 1]} 亿 + 其他约0.5亿。市值锚 893 亿(2026-08-20涨停价)。`,
        source: "模型测算[推导](K15) · 2026-08-20", x: e.clientX, y: e.clientY,
      }));
      tr.appendChild(td);
    });
    tb.appendChild(tr);
  });
  tbl.appendChild(tb);
  body.appendChild(tbl);
  const foot = document.createElement("p");
  foot.className = "chart-sub"; foot.style.borderBottom = "none"; foot.style.marginTop = "10px";
  foot.textContent = "参照系：iFinD 券商一致预期 2026-2028 归母 50.5 / 60.1 / 75.7 亿元(K9)——本模型上沿更高，差异主要来自卡农/SND 铜放量的计入程度。";
  body.appendChild(foot);
})();
