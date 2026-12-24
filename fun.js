/* 互動小功能：訂單進度小包裹、下單成功灑花、許願牆。index.html 在 msgbox.js 那行後面加：<script src="fun.js"></script> */
(function () {
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const st = document.createElement("style");
  st.textContent = `
.pkg{position:absolute;left:0;top:0;width:22px;height:22px;pointer-events:none;z-index:3}
.cf{position:fixed;z-index:60;pointer-events:none;top:-20px}
.ww{margin-top:18px;padding-top:12px;border-top:1px solid var(--line)}
.ww h4{margin:0 0 8px;font-size:15px}
.ww-r{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid var(--line)}
.ww-r span{min-width:0;word-break:break-word;font-size:14px}
.ww-r button{flex:none;border:1px solid var(--line);background:var(--surface);color:var(--accent);padding:5px 12px;font-size:13px;font-weight:700;border-radius:99px!important}
.ww-r button[aria-pressed=true]{background:var(--accent);color:var(--accent-fg)}`;
  document.head.appendChild(st);

  /* ---- 開團一覽：不重複顯示「進度：開團中」（左邊標籤已經寫了） ---- */
  const origSummary = window.stageSummary;
  window.stageSummary = items => origSummary(items.filter(p => p.progress !== "開團中"));
  if (products.length) renderOverview();

  /* ---- 1. 進度條上的小包裹：從第一步跳到目前這一步 ---- */
  const BOX = '<svg class="pkg" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8l9-5 9 5v9l-9 5-9-5z" fill="#d9a066" stroke="#8a5a2b" stroke-width="1.2"/><path d="M3 8l9 5 9-5M12 13v9" fill="none" stroke="#8a5a2b" stroke-width="1.2"/><path d="M7.5 5.5l9 5" stroke="#6b3fd0" stroke-width="2.4"/></svg>';
  function runBox(ol) {
    const li = Array.from(ol.children);
    let end = li.findIndex(x => x.hasAttribute("aria-current"));
    if (end < 0) end = li.length - 1;
    ol.style.position = "relative";
    ol.insertAdjacentHTML("beforeend", BOX);
    const box = ol.lastElementChild;
    const pts = li.slice(0, end + 1).map(x => {
      const i = x.querySelector("i");
      return `translate(${x.offsetLeft + i.offsetLeft + i.offsetWidth / 2 - 11}px, ${x.offsetTop + i.offsetTop - 20}px)`;
    });
    box.style.transform = pts[pts.length - 1];
    if (!calm() && pts.length > 1 && box.animate) box.animate(pts.map(t => ({ transform: t })), { duration: 280 * pts.length, easing: "ease-in-out" });
  }
  const origShow = window.showOrder;
  window.showOrder = function () {
    origShow.apply(this, arguments);
    setTimeout(() => document.querySelectorAll("#layer ol.tl8").forEach(runBox), 350);   // 等視窗滑出來再量位置
  };

  /* ---- 2. 下單成功灑花 ---- */
  function confetti() {
    if (calm() || !document.body.animate) return;
    const colors = ["#6b3fd0", "#a98cf0", "#e6c46a", "#ff8fb1"];
    for (let i = 0; i < 70; i++) {
      const p = document.createElement("i");
      p.className = "cf";
      p.setAttribute("aria-hidden", "true");
      const c = colors[i % colors.length];
      if (i % 4 === 0) { p.textContent = "♥"; p.style.cssText = `color:${c};font-style:normal;font-size:${14 + Math.random() * 10}px`; }
      else p.style.cssText = `background:${c};width:7px;height:12px`;
      p.style.left = Math.random() * 100 + "vw";
      document.body.appendChild(p);
      p.animate([{ transform: "translate(0,0) rotate(0)" }, { transform: `translate(${Math.random() * 120 - 60}px, 105vh) rotate(${Math.random() * 720 - 360}deg)` }],
        { duration: 1800 + Math.random() * 1400, delay: Math.random() * 400, easing: "cubic-bezier(.3,.4,.6,1)", fill: "both" }).onfinish = () => p.remove();
    }
  }
  const origSheet = window.openSheet;
  window.openSheet = function (inner) {
    origSheet.apply(this, arguments);
    if (String(inner).includes("<h3>訂單已送出</h3>")) confetti();
  };

  /* ---- 3. 許願牆（只顯示賣家公開的願望） ---- */
  const post = async b => (await fetch(CONFIG.ORDER_API_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(b) })).json();
  const voted = () => { try { return JSON.parse(localStorage.getItem("shop_voted") || "[]"); } catch (e) { return []; } };
  const origWish = window.renderWish;
  window.renderWish = async function () {
    origWish.apply(this, arguments);
    const body = document.querySelector("#wishForm .sheet-b");
    if (!body) return;
    const who = body.querySelector("#wWho");   // 不收稱呼／IG：欄位藏起來並清空
    if (who) { who.value = ""; who.closest(".f").style.display = "none"; }
    let list = [];
    try { const j = await post({ action: "wishList" }); if (j.ok) list = j.list; } catch (e) {}
    if (!body.isConnected || !list.length) return;
    const mine = voted();
    const div = document.createElement("div");
    div.className = "ww";
    div.innerHTML = "<h4>大家的許願</h4>" + list.map(w => {
      const on = mine.includes(w.id);
      return `<div class="ww-r"><span>${esc(w.text)}</span><button type="button" data-id="${esc(w.id)}" aria-pressed="${on}">我也想要 <b>${Number(w.n) || 0}</b></button></div>`;
    }).join("");
    body.appendChild(div);
    div.onclick = async e => {
      const b = e.target.closest("button");
      if (!b || b.disabled || b.getAttribute("aria-pressed") === "true") return;
      b.disabled = true;
      try {
        const j = await post({ action: "wishVote", id: b.dataset.id });
        if (!j.ok) throw new Error(j.error);
        b.querySelector("b").textContent = j.n;
        b.setAttribute("aria-pressed", "true");
        try { localStorage.setItem("shop_voted", JSON.stringify(voted().concat(b.dataset.id).slice(-200))); } catch (x) {}
      } catch (x) { toast("沒有送出，請稍後再試"); }
      b.disabled = false;
    };
  };

  /* ---- 4. 開團彈跳視窗 ---- */
  const HERO = {
    group: "",   // 要指定主打的團就填團名（和試算表 group 欄一樣）；留空＝自動選最快截團的
    image: ""    // 視窗圖片網址或檔名（例如 "banner.jpg"）；留空＝用該團第一張商品圖
  };
  st.textContent += `
.pop{position:fixed;inset:0;z-index:50;display:flex;overflow:auto;padding:16px;background:rgba(36,26,61,.45)}
.hero{position:relative;margin:auto;width:100%;max-width:420px;text-align:center;background:var(--surface);color:var(--fg);border:1px solid var(--line);box-shadow:0 10px 40px rgba(36,26,61,.22)}
.hero-img{position:relative;height:min(34vh,280px);background:var(--surface)}
.hero-img{overflow:hidden}
@media (max-width:640px){.hero-img img:nth-child(n+4){display:none}}
.hero-img img{position:absolute;top:24px;left:30%;width:40%;height:calc(100% - 48px);object-fit:cover;filter:drop-shadow(0 6px 9px rgba(36,26,61,.3));transform:translateX(var(--x,0)) scale(var(--s,1))}
.hero-t{display:flex;flex-direction:column;align-items:center;padding:20px 24px 14px}
.hero-k{font-size:12px;font-weight:700;letter-spacing:.16em;color:var(--accent)}
.hero h2{margin:8px 0 0;font-family:var(--font-serif);font-size:28px;line-height:1.3;word-break:break-word}
.hero p{margin:0;font-variant-numeric:tabular-nums}
.hero .hero-d{margin-top:4px;font-size:13px;color:var(--muted)}
.hero-c{display:flex;align-self:stretch;gap:8px;margin-top:16px!important}
.hero-c[hidden]{display:none}
.hero-c span{flex:1;padding:8px 4px 6px;font-size:11px;color:var(--muted);border:1px solid var(--line)}
.hero-c b{display:block;font:700 28px/1.2 var(--font-display);color:var(--fg)}
.hero button{position:relative;z-index:1;align-self:stretch;border:0;cursor:pointer}
.hero .hero-go{margin-top:20px;background:var(--accent);color:var(--accent-fg);padding:13px;font-weight:700;letter-spacing:.12em}
html body section.hero .hero-go{background:var(--surface)}
.hero .hero-skip{align-self:center;margin-top:6px;padding:8px 24px;background:none;color:var(--muted);font-size:13px;text-decoration:underline;text-underline-offset:3px}
.hero button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
@media (prefers-reduced-motion:no-preference){
  .pop{animation:popfade .25s ease-out both}
  .hero{animation:poprise .45s cubic-bezier(.2,.8,.3,1.15) .05s both}
  .hero-img img{animation:popin .5s ease-out var(--d,0s) both}
  @keyframes popin{from{opacity:0;transform:translateX(var(--x,0)) scale(calc(var(--s,1) * .88))}}
  @keyframes popfade{from{opacity:0}}
  @keyframes poprise{from{opacity:0;transform:translateY(28px) scale(.94)}}
}
main .grphead,.xmas main .grphead{border-image:none;border-top:0;border-bottom:1px solid var(--line);margin-top:32px;padding-top:0}`;
  let timer = 0, lastFocus = null;
  const seen = k => { try { return sessionStorage.getItem("shop_pop") === k; } catch (e) { return false; } };
  function closePop() {
    const pop = document.querySelector(".pop"); if (!pop) return;
    clearInterval(timer); pop.remove();
    document.documentElement.style.overflow = "";
    document.removeEventListener("keydown", onKey);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function onKey(e) {
    if (e.key === "Escape") closePop();
    if (e.key !== "Tab") return;   // 焦點留在視窗內的兩顆按鈕
    e.preventDefault();
    const b = Array.from(document.querySelectorAll(".pop button"));
    b[(b.indexOf(document.activeElement) + 1) % b.length].focus();
  }
  /* 回傳 true＝不用再試了 */
  function showPop() {
    const open = products.filter(p => saleState(p) === "live" && !soldOut(p));
    let pick = HERO.group ? open.find(p => grpKey(p) === HERO.group) : null;
    if (!pick) pick = open.slice().sort((a, b) => (a.end || Infinity) - (b.end || Infinity))[0];
    if (!pick) return false;
    const g = grpKey(pick), end = pick.end || 0, key = g + "|" + end;
    if (seen(key)) return true;
    if (document.hidden || document.getElementById("layer").firstChild) return false;   // 買家正在用別的視窗就先不打擾
    try { sessionStorage.setItem("shop_pop", key); } catch (e) {}
    const own = products.filter(p => grpKey(p) === g).map(imgsOf);
    // 先每個品項各取第一張，不夠 5 張再補同品項的其他圖
    const imgs = HERO.image ? [HERO.image] : [...new Set(own.map(a => a[0]).concat(...own.map(a => a.slice(1))).filter(Boolean))].slice(0, 5);
    if (imgs.length && imgs.length % 2 === 0) imgs.pop();   // 保持奇數張，左右才會成對
    // 每張的左右位移和大小：第一張在中間最大、最上層，往兩邊逐漸縮小
    const FAN = [["0", 1], ["-50%", .8], ["50%", .8], ["-86%", .62], ["86%", .62]];
    const stack = imgs.map((u, i) => `<img src="${esc(u)}" alt="" style="--x:${FAN[i][0]};--s:${FAN[i][1]};--d:${.2 + i * .08}s;z-index:${5 - i}" onerror="this.remove()">`).join("");
    const pop = document.createElement("div");
    pop.className = "pop";
    pop.innerHTML = `<section class="hero" role="dialog" aria-modal="true" aria-label="${esc(g)} 開團中">${stack ? `<div class="hero-img">${stack}</div>` : ""}<div class="hero-t"><span class="hero-k">現正開團</span><h2>${esc(g)}</h2><p class="hero-d">${end ? `${when(end)} 截團` : "開團中"}</p><p class="hero-c" hidden></p><button type="button" class="hero-go">點擊進入</button><button type="button" class="hero-skip">跳過</button></div></section>`;
    lastFocus = document.activeElement;
    document.body.appendChild(pop);
    document.documentElement.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    pop.onclick = e => { if (e.target === pop || e.target.closest(".hero-skip")) closePop(); };
    pop.querySelector(".hero-go").onclick = () => {
      closePop();
      activeGrp = g; activeCat = "全部"; activeSt = "全部";
      if (document.body.classList.contains("home") && typeof setHome === "function") setHome(false, true);   // 在首頁時先切到商品頁
      renderChips(); renderGrid();
      document.getElementById("grid").scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "start" });
    };
    const tick = () => {
      if (!end) return;
      const left = Math.max(0, Math.floor((end - Date.now()) / 1000)), d = Math.floor(left / 86400);
      if (!left) return closePop();
      const parts = [[d, "天"], [Math.floor(left / 3600) % 24, "時"], [Math.floor(left / 60) % 60, "分"], [left % 60, "秒"]];
      const c = pop.querySelector(".hero-c");
      c.hidden = false;
      c.innerHTML = (d ? parts : parts.slice(1)).map(x => `<span><b>${String(x[0]).padStart(2, "0")}</b>${x[1]}</span>`).join("");
    };
    tick(); timer = setInterval(tick, 1000);
    pop.querySelector(".hero-go").focus();
    return true;
  }
  if (!showPop()) {   // 商品還在載入時，每秒再試，最多 20 秒
    let tries = 0;
    const wait = setInterval(() => { if (showPop() || ++tries >= 20) clearInterval(wait); }, 1000);
  }
})();
