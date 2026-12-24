/* 訂單狀態畫面最下面的「留言給 1000」（聊天室樣式）。index.html 只要在 </body> 前加一行：<script src="msgbox.js"></script> */
(function () {
  const SELLER_AVATAR = "avatar.jpg";   // 頭貼照片：把照片放在和 msgbox.js 同一個資料夾，檔名要一樣；留空或找不到檔案就改顯示文字
  const SELLER_NAME = "1000";   // 畫面上顯示的賣家名字（資料庫裡仍是「賣家」，不用改）
  const WELCOME = "嗨～有任何訂單問題都可以在這裡問我 😊\n我看到會盡快回覆，回覆後也會寄信通知你。";   // 還沒有留言時顯示的招呼（只在畫面上，不會寫進試算表）
  const WELCOME_XMAS = "🎄 聖誕快樂～有任何訂單問題都可以在這裡問我\n我看到會盡快回覆，回覆後也會寄信通知你。";   // 聖誕期間（12/1～1/2）改用這句
  const WELCOME_BDAY = "🎂 泰亨生日快樂～有訂單問題都可以問我\n我看到會盡快回覆，回覆後也會寄信通知你。";   // 生日版（12/26～12/30）改用這句
  const WELCOME_NY = "🎆 新年快樂～有訂單問題都可以問我\n我看到會盡快回覆，回覆後也會寄信通知你。";   // 跨年版（12/31～1/3）改用這句
  const isNy = () => document.documentElement.classList.contains("ny");
  const isBday = () => document.documentElement.classList.contains("bday");
  const isXmas = () => document.documentElement.classList.contains("xmas");
  const DECO = '<div class="ch-deco" aria-hidden="true"><svg class="ch-sk l" viewBox="0 0 28 34"><circle cx="14" cy="2.5" r="2" fill="none" stroke="#c9a24b" stroke-width="1.2"/><path class="bd" d="M7 8h14v14q0 3-3 5l-7 4q-4 2-6-1q-2-3 1-5l1-1z"/><rect x="7" y="14" width="14" height="2.2" fill="#e6c46a"/><rect x="5" y="5" width="18" height="6" rx="2" fill="#fff" stroke="#d9d0e8" stroke-width=".8"/><circle cx="6.5" cy="29.5" r="2.4" fill="#fff" opacity=".9"/></svg><span>Merry Christmas</span><svg class="ch-sk r" viewBox="0 0 28 34"><circle cx="14" cy="2.5" r="2" fill="none" stroke="#c9a24b" stroke-width="1.2"/><path class="bd" d="M7 8h14v14q0 3-3 5l-7 4q-4 2-6-1q-2-3 1-5l1-1z"/><rect x="7" y="14" width="14" height="2.2" fill="#e6c46a"/><rect x="5" y="5" width="18" height="6" rx="2" fill="#fff" stroke="#d9d0e8" stroke-width=".8"/><circle cx="6.5" cy="29.5" r="2.4" fill="#fff" opacity=".9"/></svg></div>';
  const QUICK = [   // 輸入框上方的快速提問按鈕：l＝按鈕文字、t＝點下去填入輸入框的內容
    { l: "什麼時候到貨？", t: "請問我的訂單大概什麼時候會到貨？" },
    { l: "已匯款，請確認", t: "我已經匯款了，請幫我確認一下。" },
    { l: "想合併出貨", t: "我想申請合併出貨，訂單編號：" },
    { l: "其他問題", t: "我想問：" }
  ];

  const E = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const st = document.createElement("style");
  // 注意：index.html 有 *{border-radius:0!important}，所以圓角都要加 !important 才會生效
  st.textContent = `
/* 電腦版：有聊天室的訂單狀態視窗、查詢訂單視窗加寬，快速提問按鈕才不會被擠到 */
@media (min-width:720px){.sheet:has(.msgbox),.sheet:has(#lookForm){width:560px}}
.msgbox{margin-top:16px;padding-top:14px;border-top:1px solid var(--line)}
.msgbox h4{margin:0 0 4px;font-size:15px}
.ch-sub{margin:0 0 10px;font-size:12px;color:var(--muted)}
.ch-box{display:flex;flex-direction:column;border:1px solid var(--line);background:var(--bg);overflow:hidden;border-radius:14px!important}
.ch-lw{position:relative}
.ch-list{display:flex;flex-direction:column;gap:10px;padding:14px 12px;min-height:140px;max-height:320px;overflow-y:auto;overscroll-behavior:contain}
.ch-down{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);border:1px solid var(--line);background:var(--surface);color:var(--accent);font-size:12px;font-weight:700;padding:4px 12px;white-space:nowrap;box-shadow:0 1px 3px rgba(42,33,64,.18);border-radius:99px!important}
.ch-down[hidden]{display:none}
.ch-end{display:flex;flex-direction:column;align-items:center;gap:4px;margin:6px 0 2px;text-align:center}
.ch-endp{font-size:11px;font-weight:700;color:var(--ok);background:color-mix(in srgb,var(--ok) 12%,var(--surface));border:1px solid color-mix(in srgb,var(--ok) 30%,var(--line));padding:2px 12px;border-radius:99px!important}
.ch-endn{max-width:85%;font-size:13px;line-height:1.55;white-space:pre-wrap;word-break:break-word}
.ch-endh{font-size:12px;color:var(--muted)}
.ch-past{align-self:center;flex:none;border:1px solid var(--line);background:var(--surface);color:var(--muted);font-size:12px;padding:3px 12px;border-radius:99px!important}
.ch-past:hover{color:var(--accent);border-color:var(--accent)}
.ch-day{align-self:center;font-size:11px;color:var(--muted);background:color-mix(in srgb,var(--line) 70%,transparent);padding:2px 10px;border-radius:99px!important}
.ch-r{display:flex;align-items:flex-start;gap:8px}
.ch-r.me{flex-direction:row-reverse}
.ch-r.cont{margin-top:-6px}
.ch-av{position:relative;flex:none;width:34px;height:34px;display:grid;place-items:center;background:color-mix(in srgb,var(--accent) 10%,var(--surface));color:var(--accent);font-size:10.5px;font-weight:700;letter-spacing:-.02em;border-radius:50%!important}
.ch-av.ghost{visibility:hidden}
.ch-av img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:50%!important}
.ch-nm{margin:0 0 3px 2px;font-size:12px;font-weight:700;color:var(--muted)}
.ch-c{display:flex;flex-direction:column;min-width:0;max-width:78%}
.ch-r.me .ch-c{align-items:flex-end}
.ch-b{padding:8px 12px;font-size:14px;line-height:1.55;white-space:pre-wrap;word-break:break-word;box-shadow:0 1px 2px rgba(42,33,64,.07);border-radius:16px!important}
.ch-r.sv .ch-b{background:var(--surface);border:1px solid var(--line);border-top-left-radius:4px!important}
.ch-r.me .ch-b{background:color-mix(in srgb,var(--accent) 8%,var(--surface));color:var(--fg);border:1px solid color-mix(in srgb,var(--accent) 13%,var(--surface));border-top-right-radius:4px!important}
.ch-r.cont.sv .ch-b{border-top-left-radius:16px!important}
.ch-r.cont.me .ch-b{border-top-right-radius:16px!important}
.ch-m{margin-top:3px;font-size:11px;color:var(--muted);font-variant-numeric:tabular-nums}
.ch-r.pend .ch-b{opacity:.55}
.ch-empty{margin:auto;padding:24px 0;text-align:center;color:var(--muted);font-size:13px;line-height:1.7}
.ch-empty button{margin-top:6px;border:1px solid var(--line);background:var(--surface);color:var(--accent);padding:4px 14px;font-size:13px;font-weight:700;border-radius:99px!important}
.ch-foot{border-top:1px solid var(--line);background:var(--surface)}
.ch-q{display:flex;flex-wrap:wrap;gap:6px;padding:8px 8px 0}
.ch-q[hidden]{display:none}
.ch-q button{flex:none;border:1px solid var(--line);background:var(--bg);color:var(--accent);font-size:12.5px;padding:5px 12px;white-space:nowrap;border-radius:99px!important}
.ch-q button:hover{border-color:var(--accent)}
.ch-in{display:flex;align-items:flex-end;gap:8px;padding:8px}
.ch-in textarea{flex:1;min-width:0;height:40px;max-height:120px;resize:none;box-sizing:border-box;padding:9px 14px;border:1px solid var(--line);background:var(--bg);color:var(--fg);font:inherit;font-size:16px;line-height:1.4;border-radius:20px!important}
.ch-in textarea:focus{outline:2px solid var(--accent);outline-offset:0}
.ch-send{flex:none;width:40px;height:40px;padding:0;display:grid;place-items:center;border:0;background:var(--accent);color:var(--accent-fg);border-radius:50%!important}
.ch-send svg{width:18px;height:18px}
.ch-send:disabled{opacity:.35;cursor:not-allowed}
.ch-cnt{margin:4px 4px 0;text-align:right;font-size:11px;color:var(--muted)}
.ch-cnt[hidden]{display:none}
/* 新回覆提醒：「查詢訂單」按鈕上的小紅點、查詢清單裡的「有新回覆」 */
#openLookup{position:relative}
.ch-dot{position:absolute;top:3px;right:3px;width:8px;height:8px;box-sizing:content-box;background:var(--danger);border:2px solid var(--bg);border-radius:50%!important}
.ch-new{margin-left:6px;padding:0 8px;font-size:11px;font-weight:700;line-height:1.7;background:var(--danger);color:#fff;border-radius:99px!important}
/* 聖誕期間：跟整站一樣加一點酒紅、墨綠 */
.xmas .ch-av{background:color-mix(in srgb,var(--xred) 14%,var(--surface));color:var(--xred)}
.xmas .ch-r.sv .ch-b{border-color:color-mix(in srgb,var(--xgreen) 32%,var(--line))}
.xmas .ch-r.me .ch-b{border-color:color-mix(in srgb,var(--xred) 24%,var(--surface))}
.xmas .ch-q button{border-color:color-mix(in srgb,var(--xgreen) 35%,var(--line))}
.xmas .ch-send{box-shadow:0 0 0 3px color-mix(in srgb,var(--xred) 22%,transparent)}
/* 聊天室聖誕裝飾：頂端燈串＋兩隻搖晃的聖誕襪、頭貼戴聖誕帽、背景淡淡的雪點 */
.ch-deco{position:relative;flex:none;height:40px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:7px;border-bottom:1px solid color-mix(in srgb,var(--line) 70%,transparent);pointer-events:none}
.ch-deco::before{content:"";position:absolute;left:0;right:0;top:0;height:12px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='72' height='12' viewBox='0 0 72 12'%3E%3Cpath d='M0 1Q9 6 18 1Q27 6 36 1Q45 6 54 1Q63 6 72 1' fill='none' stroke='%238d84a3' stroke-opacity='.55'/%3E%3Ccircle cx='9' cy='6.6' r='2.2' fill='%23c8283f'/%3E%3Ccircle cx='27' cy='6.6' r='2.2' fill='%23e6c46a'/%3E%3Ccircle cx='45' cy='6.6' r='2.2' fill='%23a98cf0'/%3E%3Ccircle cx='63' cy='6.6' r='2.2' fill='%23fff' stroke='%23d9d0e8' stroke-width='.6'/%3E%3C/svg%3E") repeat-x left top/72px 12px}
.ch-deco span{font-family:var(--font-serif,inherit);font-size:10.5px;letter-spacing:.24em;color:var(--muted)}
.ch-sk{position:absolute;top:5px;width:24px;height:30px;transform-origin:50% 0}
.ch-sk.l{left:16px}.ch-sk.r{right:16px}
.ch-sk .bd{fill:var(--xred,#a8232f)}.ch-sk.r .bd{fill:var(--accent)}
.xmas .ch-av:not(.ghost)::after{content:"";position:absolute;left:-5px;top:-10px;width:22px;height:18px;transform:rotate(-14deg);pointer-events:none;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 34'%3E%3Cpath d='M5 27C6 12 18 3 32 7c-3 6-2 14 4 20z' fill='%23a8232f'/%3E%3Crect x='2.5' y='24.5' width='36' height='7' fill='%23fff' stroke='%23d9d0e8' stroke-width='.8'/%3E%3Ccircle cx='34.5' cy='7' r='4.2' fill='%23fff' stroke='%23d9d0e8' stroke-width='.8'/%3E%3C/svg%3E") center/contain no-repeat}
.xmas .ch-list{background:radial-gradient(circle at 20% 30%,rgba(150,130,210,.22) 0 1.6px,transparent 2.2px) 0 0/97px 83px,radial-gradient(circle at 70% 60%,rgba(150,130,210,.16) 0 1.2px,transparent 2px) 0 0/61px 71px,radial-gradient(circle at 40% 80%,rgba(150,130,210,.2) 0 2px,transparent 2.6px) 0 0/113px 101px;background-attachment:local,local,local}
@media (prefers-reduced-motion:no-preference){
.ch-deco::before{animation:chlight 2.8s ease-in-out infinite}
.ch-sk.l{animation:chsw 3.6s ease-in-out infinite}.ch-sk.r{animation:chsw 3.6s ease-in-out -1.8s infinite}
@keyframes chlight{0%,100%{opacity:1}50%{opacity:.6}}
@keyframes chsw{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}}
@media (prefers-reduced-motion:no-preference){.ch-r.pend,.ch-r.new{animation:chpop .2s ease-out}@keyframes chpop{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}}`;
  document.head.appendChild(st);

  const post = async b => (await fetch(CONFIG.ORDER_API_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(b) })).json();
  const isSeller = m => m.from === "賣家";
  /* 結案：賣家在試算表留言區新增一列，「賣家」那欄照常填「賣家」，內容以【結案】開頭（也可以是 [結案] 或 /結案）。
     例如：【結案】問題已處理完畢，謝謝你！　→　畫面會出現「已結案」標記，後面再留言就是新的聊天室。 */
  const CLOSE_RE = /^\s*(?:【結案】|\[結案\]|\/結案)\s*/;
  const isClose = m => m.closed === true || m.type === "close" || (isSeller(m) && CLOSE_RE.test(String(m.text || "")));
  const closeNote = m => String(m.text || "").replace(CLOSE_RE, "").trim();
  // 計算「賣家回覆數」：只有結案標記、沒有附話的，不算新回覆（不會跳紅點）
  const sellerN = list => list.filter(m => isSeller(m) && (!isClose(m) || closeNote(m))).length;
  const twNow = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 16).replace("T", " ");

  // "2026-12-21 17:02" → {d:"2026-12-21", hm:"17:02", md:"12/21"}
  function parseT(t) {
    const m = String(t || "").match(/(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})\D+(\d{1,2}):(\d{2})/);
    if (!m) return null;
    const p = n => String(n).padStart(2, "0");
    return { d: `${m[1]}-${p(m[2])}-${p(m[3])}`, hm: `${p(m[4])}:${m[5]}`, md: `${+m[2]}/${+m[3]}` };
  }
  function dayLabel(p) {
    const today = twNow().slice(0, 10), yest = new Date(Date.now() + 8 * 3600e3 - 864e5).toISOString().slice(0, 10);
    return p.d === today ? "今天" : p.d === yest ? "昨天" : p.md;
  }

  /* ---- 新回覆提醒：記下「每筆訂單買家看過幾則賣家回覆」（只存在買家自己的瀏覽器） ---- */
  const SEEN_KEY = "shop_msgseen";
  const who = e => String(e || "").trim().toLowerCase();
  const getSeen = () => { try { return JSON.parse(localStorage.getItem(SEEN_KEY) || "{}") || {}; } catch (e) { return {}; } };
  const setSeen = (no, n) => {
    try {
      const s = getSeen(); s[no] = n;
      const ks = Object.keys(s); if (ks.length > 60) delete s[ks[0]];
      localStorage.setItem(SEEN_KEY, JSON.stringify(s));
    } catch (e) {}
  };
  const unread = {};   // {信箱: 1}（留言是跟著買家的，已讀也按信箱記）
  function refreshDot() {
    const b = document.getElementById("openLookup"); if (!b) return;
    let d = b.querySelector(".ch-dot");
    const any = Object.keys(unread).length > 0;
    if (any && !d) { d = document.createElement("i"); d.className = "ch-dot"; d.setAttribute("aria-hidden", "true"); b.appendChild(d); }
    if (!any && d) d.remove();
    b.title = any ? "查詢訂單（有新回覆）" : "查詢訂單";
    b.setAttribute("aria-label", b.title);
  }
  function markSeen(email, msgs) { setSeen(who(email), sellerN(msgs)); delete unread[who(email)]; refreshDot(); }

  // 背景檢查：只查最近 3 筆訂單，且最多每 3 分鐘一次，避免增加伺服器負擔
  let lastCheck = 0;
  async function checkUnread() {
    if (document.hidden || typeof CONFIG === "undefined" || !CONFIG.ORDER_API_URL || typeof getOrders !== "function") return;
    if (Date.now() - lastCheck < 180000) return;
    lastCheck = Date.now();
    const seen = getSeen(), byEmail = new Map();
    getOrders().forEach(x => { if (x.no && x.email && !byEmail.has(who(x.email))) byEmail.set(who(x.email), x); });
    for (const [em, x] of [...byEmail].slice(0, 3)) {
      try {
        const j = await post({ action: "msgList", orderNo: x.no, email: x.email });
        if (j && j.ok && Array.isArray(j.msgs)) { if (sellerN(j.msgs) > (seen[em] || 0)) unread[em] = 1; else delete unread[em]; }
      } catch (e) {}
    }
    refreshDot();
  }
  setTimeout(checkUnread, 2500);
  setInterval(checkUnread, 5 * 60000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) checkUnread(); });

  // 「查詢訂單」清單裡，有新回覆的訂單標上「有新回覆」
  const origLookup = window.renderLookup;
  if (typeof origLookup === "function") {
    window.renderLookup = function () {
      origLookup.apply(this, arguments);
      const tagged = new Set();
      document.querySelectorAll("[data-ono]").forEach(b => {
        const em = who(b.dataset.oemail);
        if (unread[em] && !tagged.has(em)) { tagged.add(em); b.insertAdjacentHTML("beforeend", '<span class="ch-new">有新回覆</span>'); }
      });
    };
  }

  /* ---- 對話氣泡 ---- */
  const avHtml = ghost => `<span class="ch-av${ghost ? " ghost" : ""}" aria-hidden="true">${E(SELLER_NAME)}${SELLER_AVATAR ? `<img src="${E(SELLER_AVATAR)}" alt="" onerror="this.remove()">` : ""}</span>`;
  function bubbles(list, multi, welcome, newFrom, tail) {
    let html = "", lastDay = "", prev = null;
    if (welcome) {
      html += `<div class="ch-r sv">${avHtml(false)}<div class="ch-c"><span class="ch-nm">${E(SELLER_NAME)}</span><div class="ch-b">${E(isNy() ? WELCOME_NY : isBday() ? WELCOME_BDAY : isXmas() ? WELCOME_XMAS : WELCOME)}</div></div></div>`;
      prev = false;
    }
    list.forEach((m, i) => {
      if (isClose(m)) {   // 結案標記：中間一條「已結案」，後面再留言就是新的聊天室
        const cp = parseT(m.t), note = closeNote(m);
        html += `<div class="ch-end"><span class="ch-endp">✓ 已結案${cp ? "・" + E(cp.md + " " + cp.hm) : ""}</span>`
          + (note ? `<span class="ch-endn">${E(SELLER_NAME)}：${E(note)}</span>` : "")
          + (tail && i === list.length - 1 ? `<span class="ch-endh">有新的問題，直接在下面輸入，就會開啟新的對話</span>` : "") + `</div>`;
        prev = null; lastDay = "";
        return;
      }
      const p = parseT(m.t), me = !isSeller(m);
      if (p && p.d !== lastDay) { html += `<div class="ch-day">${E(dayLabel(p))}</div>`; lastDay = p.d; prev = null; }
      const cont = prev !== null && prev === me;
      prev = me;
      const meta = m.pending ? "傳送中…" : (p ? p.hm : E(m.t)) + (multi && m.no ? "・" + E(m.no) : "");
      html += `<div class="ch-r ${me ? "me" : "sv"}${cont ? " cont" : ""}${m.pending ? " pend" : ""}${i >= newFrom ? " new" : ""}">`
        + (me ? "" : avHtml(cont))
        + `<div class="ch-c">${(me || cont) ? "" : `<span class="ch-nm">${E(SELLER_NAME)}</span>`}<div class="ch-b">${E(m.text)}</div><span class="ch-m">${meta}</span></div></div>`;
    });
    return html;
  }

  const orig = window.showOrder;
  window.showOrder = function (o, email) {
    orig.apply(this, arguments);
    const body = document.querySelector("#layer .sheet-b");
    if (!body || !o || !o.orderNo || !email) return;
    const div = document.createElement("div");
    div.className = "msgbox";
    div.innerHTML = `<h4>留言給 ${E(SELLER_NAME)}</h4><p class="ch-sub">有問題可以直接在這裡傳訊息，${E(SELLER_NAME)} 回覆時會寄信到你下單的信箱，也可以回到這裡查看。</p>
      <div class="ch-box">
        <div class="ch-lw">
          <div class="ch-list" aria-live="polite"><div class="ch-empty">載入留言中…</div></div>
          <button class="ch-down" type="button" hidden>↓ 回到最新</button>
        </div>
        <div class="ch-foot">
          <div class="ch-q">${QUICK.map((q, i) => `<button type="button" data-i="${i}">${E(q.l)}</button>`).join("")}</div>
          <div class="ch-in">
            <textarea rows="1" maxlength="500" placeholder="輸入訊息…" aria-label="留言內容"></textarea>
            <button class="ch-send" type="button" aria-label="送出留言" disabled><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg></button>
          </div>
        </div>
      </div>
      <p class="ch-cnt" hidden></p><p class="err" role="alert"></p>`;
    body.appendChild(div);
    if (isXmas()) div.querySelector(".ch-box").insertAdjacentHTML("afterbegin", DECO);   // 聖誕期間才有的裝飾

    const list = div.querySelector(".ch-list"), ta = div.querySelector("textarea"), btn = div.querySelector(".ch-send"),
      err = div.querySelector(".err"), cnt = div.querySelector(".ch-cnt"), down = div.querySelector(".ch-down"), quick = div.querySelector(".ch-q");
    let msgs = [], pending = [], sig = "", sending = false, loaded = false, newFrom = Infinity, hasNew = false, showPast = false, ver = 0;

    const multi = () => new Set(msgs.map(m => m.no).filter(Boolean)).size > 1;
    const away = () => list.scrollHeight - list.scrollTop - list.clientHeight;
    function updDown() {
      if (away() <= 80) hasNew = false;
      down.hidden = away() <= 80;
      down.textContent = hasNew ? "↓ 有新訊息" : "↓ 回到最新";
    }
    function render(forceBottom) {
      const near = away() < 60;
      if (!near && !forceBottom && newFrom !== Infinity) hasNew = true;
      // 以「最後一次結案」切成「已結案的舊對話」和「目前的對話」；結案是最後一則時，結案標記留在目前畫面，買家才看得到結案說明
      const all = msgs.concat(pending);
      let lc = -1; msgs.forEach((m, i) => { if (isClose(m)) lc = i; });
      const lastIsClose = lc >= 0 && lc === msgs.length - 1 && !pending.length;
      const cut = lastIsClose ? lc : lc + 1;
      const past = all.slice(0, cut), cur = all.slice(cut);
      const pastN = past.filter(m => !isClose(m)).length;
      const welcome = loaded && !cur.some(m => !m.pending);
      const toggle = past.length ? `<button type="button" class="ch-past">${showPast ? "收合" : "查看"}已結案的對話${pastN ? "（" + pastN + " 則）" : ""}</button>` : "";
      list.innerHTML = toggle + (showPast ? bubbles(past, multi(), false, Infinity, false) : "")
        + bubbles(cur, multi(), welcome, newFrom - cut, lastIsClose);
      ta.placeholder = lastIsClose ? "有新問題？直接輸入…" : "輸入訊息…";
      newFrom = Infinity;
      if (forceBottom || near) list.scrollTop = list.scrollHeight;
      updDown();
    }

    // 只有留言區真的滑到畫面裡，才算買家「看過」新回覆
    let visible = typeof IntersectionObserver === "undefined", io = null;
    if (!visible) {
      io = new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && loaded) markSeen(email, msgs); }, { threshold: 0.3 });
      io.observe(div);
    }

    async function load(first) {
      const v = ver;
      try {
        const j = await post({ action: "msgList", orderNo: o.orderNo, email: email });
        if (!first && (v !== ver || sending)) return;   // 送出前發出的舊回應，丟掉
        if (!j.ok) throw new Error(j.error);
        const s = JSON.stringify(j.msgs);
        if (!first && s === sig) return;          // 沒有新留言就不重畫，避免畫面跳動
        if (!first && j.msgs.length > msgs.length) newFrom = msgs.length;
        sig = s; msgs = j.msgs; loaded = true; render(first);
        if (visible) markSeen(email, msgs);
      } catch (e) {
        if (!first) return;
        list.innerHTML = `<div class="ch-empty">暫時無法載入留言<br><button type="button">重試</button></div>`;
        list.querySelector("button").onclick = () => { list.innerHTML = `<div class="ch-empty">載入留言中…</div>`; load(true); };
      }
    }
    function sync() {
      ta.style.height = "auto";
      ta.style.height = Math.min(ta.scrollHeight, 120) + "px";
      btn.disabled = sending || !ta.value.trim();
      quick.hidden = !!ta.value;
      const n = ta.value.length;
      cnt.hidden = n < 400; cnt.textContent = n + " / 500";
    }
    async function send() {
      const text = ta.value.trim();
      if (!text || sending) return;
      sending = true; ver++; err.textContent = "";
      ta.value = ""; sync();
      const tmp = { from: "你", t: "", text: text, pending: true };
      pending.push(tmp); render(true);
      try {
        const j = await post({ action: "msgSend", orderNo: o.orderNo, email: email, text: text });
        if (!j.ok) throw new Error(j.error || "送出失敗");
        pending = pending.filter(x => x !== tmp);
        msgs = msgs.concat({ from: "你", t: twNow(), text: text, no: o.orderNo });
        sig = ""; loaded = true; render(true);
        ver++; sending = false;
        load(false);                               // 再向伺服器確認一次
      } catch (e) {
        pending = pending.filter(x => x !== tmp); render(true);
        ta.value = text;                           // 失敗就把內容放回輸入框
        err.textContent = friendlyErr(e.message, "送出失敗，請稍後再試");
      }
      sending = false; sync();
    }

    btn.onclick = send;
    ta.addEventListener("input", sync);
    ta.addEventListener("keydown", e => {
      // 電腦：Enter 送出、Shift+Enter 換行；手機：Enter 維持換行。輸入法選字中的 Enter 不送出
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing && e.keyCode !== 229 && matchMedia("(hover:hover)").matches) {
        e.preventDefault(); send();
      }
    });
    quick.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      ta.value = QUICK[+b.dataset.i].t; sync(); ta.focus();
      ta.setSelectionRange(ta.value.length, ta.value.length);
    });
    list.addEventListener("scroll", updDown);
    list.addEventListener("click", e => {   // 展開／收合已結案的舊對話
      if (!e.target.closest(".ch-past")) return;
      showPast = !showPast; render(false);
      list.scrollTop = showPast ? 0 : list.scrollHeight; updDown();
    });
    down.onclick = () => { hasNew = false; list.scrollTo({ top: list.scrollHeight, behavior: "smooth" }); };

    load(true);
    // 視窗開著時，每 30 秒自動檢查有沒有新回覆；視窗關掉就停止
    const iv = setInterval(() => {
      if (!div.isConnected) { clearInterval(iv); if (io) io.disconnect(); return; }
      if (!document.hidden && !sending) load(false);
    }, 30000);
  };
})();
