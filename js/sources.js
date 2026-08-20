// 来源登记渲染 + ◆K 锚点下钻
(() => {
  const list = document.getElementById("source-list");
  if (list && window.SOURCES) {
    const catName = { company: "公司披露", industry: "行业与官方", broker: "券商研究", kimi: "研究测算" };
    window.SOURCES.forEach(s => {
      const row = document.createElement("div");
      row.className = "src-row"; row.id = "src-" + s.id;
      row.innerHTML = `<span class="s-fact"><span class="src-cat ${s.cat}">${catName[s.cat]}</span><b style="font-family:var(--mono);font-size:11px">${s.id}</b> · ${s.fact}</span>
        <span class="s-cite">${s.cite}</span>`;
      list.appendChild(row);
    });
  }
  // 正文 ◆K 按钮 → 下钻卡
  document.querySelectorAll("button.src[data-k]").forEach(b => {
    b.addEventListener("click", e => {
      const s = (window.SOURCES || []).find(x => x.id === b.dataset.k);
      if (!s) return;
      U.showDrill({ title: "来源锚点 " + s.id, value: b.dataset.k, sub: s.fact, source: s.cite, x: e.clientX, y: e.clientY });
    });
  });
})();
