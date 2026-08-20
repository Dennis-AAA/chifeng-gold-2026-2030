// 主控: 入场动画(IO, 单次) + 封面 chips 平滑滚动 + reduced-motion 静态帧
(() => {
  const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 入场: .rev 元素默认透明微上移, 进入视口后落位
  const style = document.createElement("style");
  style.textContent = REDUCE
    ? ".rev{opacity:1!important;transform:none!important;transition:none!important}"
    : ".rev{opacity:0;transform:translateY(14px);transition:opacity .55s ease,transform .55s ease}.rev.in{opacity:1;transform:none}";
  document.head.appendChild(style);

  if (!REDUCE) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: 0.12 });
    // 图表模块是同步执行的, 直接观察
    document.querySelectorAll(".rev").forEach(el => io.observe(el));
  } else {
    document.querySelectorAll(".rev").forEach(el => el.classList.add("in"));
  }

  // chips 平滑滚动
  document.querySelectorAll("[data-goto]").forEach(b => b.addEventListener("click", () => {
    const t = document.querySelector(b.dataset.goto);
    if (t) t.scrollIntoView({ behavior: REDUCE ? "auto" : "smooth", block: "start" });
  }));
})();
