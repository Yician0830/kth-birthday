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

  /* ---- 4. 首頁主視覺橫幅 ---- */
  const HERO = {
    group: "",   // 要指定主打的團就填團名（和試算表 group 欄一樣）；留空＝自動選最快截團的
    image: ""    // 橫幅圖片網址或檔名（例如 "banner.jpg"）；留空＝用該團第一張商品圖
  };
  st.textContent += `
.hero{grid-column:1/-1;display:flex;align-items:stretch;margin:0 0 16px;overflow:hidden;border:1px solid var(--line);background:var(--surface);border-radius:18px!important}
.hero[hidden]{display:none}
.hero img{width:40%;max-height:220px;object-fit:cover;flex:none}
.hero-t{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:6px;padding:16px}
.hero-k{font-size:12px;font-weight:700;color:var(--accent)}
.hero h2{margin:0;font-size:20px;line-height:1.35;word-break:break-word}
.hero p{margin:0;font-size:13px;color:var(--muted);font-variant-numeric:tabular-nums}
.hero button{margin-top:6px;border:0;background:var(--accent);color:var(--accent-fg);padding:9px 20px;font-weight:700;border-radius:99px!important}`;
  const hero = document.createElement("section");
  hero.className = "hero"; hero.hidden = true; hero.setAttribute("aria-label", "主打開團");
  const ov = document.getElementById("ov");
  if (ov) ov.parentNode.insertBefore(hero, ov);
  let heroKey = "", heroEnd = 0;
  function drawHero() {
    if (document.hidden) return;
    const open = products.filter(p => saleState(p) === "live" && !soldOut(p));
    let pick = HERO.group ? open.find(p => grpKey(p) === HERO.group) : null;
    if (!pick) pick = open.slice().sort((a, b) => (a.end || Infinity) - (b.end || Infinity))[0];
    hero.hidden = !pick;
    if (!pick) { heroKey = ""; return; }
    const g = grpKey(pick);
    const img = HERO.image || open.filter(p => grpKey(p) === g).map(p => imgsOf(p)[0]).find(Boolean) || "";
    const key = [g, img, pick.end].join("|");
    if (key !== heroKey) {
      heroKey = key; heroEnd = pick.end || 0;
      hero.innerHTML = `${img ? `<img src="${esc(img)}" alt="" onerror="this.remove()">` : ""}<div class="hero-t"><span class="hero-k">現正開團</span><h2>${esc(g)}</h2><p></p><button type="button">立即看看</button></div>`;
      hero.querySelector("button").onclick = () => {
        activeGrp = g; activeCat = "全部"; activeSt = "全部"; renderChips(); renderGrid();
        document.getElementById("grid").scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "start" });
      };
    }
    hero.querySelector("p").textContent = heroEnd ? `${when(heroEnd)} 截團・剩 ${countdown(heroEnd)}` : "開團中";
  }
  drawHero();
  setInterval(drawHero, 1000);
})();
