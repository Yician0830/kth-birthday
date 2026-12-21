/* 訂單狀態畫面最下面的「留言給賣家」（聊天室樣式）。index.html 只要在 </body> 前加一行：<script src="msgbox.js"></script> */
(function () {
  const E = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const st = document.createElement("style");
  // 注意：index.html 有 *{border-radius:0!important}，所以圓角都要加 !important 才會生效
  st.textContent = `
.msgbox{margin-top:16px;padding-top:14px;border-top:1px solid var(--line)}
.msgbox h4{margin:0 0 4px;font-size:15px}
.ch-sub{margin:0 0 10px;font-size:12px;color:var(--muted)}
.ch-box{display:flex;flex-direction:column;border:1px solid var(--line);background:var(--bg);overflow:hidden;border-radius:14px!important}
.ch-list{display:flex;flex-direction:column;gap:10px;padding:14px 12px;min-height:140px;max-height:320px;overflow-y:auto;overscroll-behavior:contain}
.ch-day{align-self:center;font-size:11px;color:var(--muted);background:color-mix(in srgb,var(--line) 70%,transparent);padding:2px 10px;border-radius:99px!important}
.ch-r{display:flex;align-items:flex-start;gap:8px}
.ch-r.me{flex-direction:row-reverse}
.ch-r.cont{margin-top:-6px}
.ch-av{flex:none;width:34px;height:34px;display:grid;place-items:center;background:var(--accent);color:var(--accent-fg);font-size:10.5px;font-weight:700;letter-spacing:-.02em;border-radius:50%!important}
.ch-nm{margin:0 0 3px 2px;font-size:12px;font-weight:700;color:var(--muted)}
.ch-av.ghost{visibility:hidden}
.ch-c{display:flex;flex-direction:column;min-width:0;max-width:78%}
.ch-r.me .ch-c{align-items:flex-end}
.ch-b{padding:8px 12px;font-size:14px;line-height:1.55;white-space:pre-wrap;word-break:break-word;border-radius:16px!important}
.ch-r.sv .ch-b{background:var(--surface);border:1px solid var(--line);border-top-left-radius:4px!important}
.ch-r.me .ch-b{background:var(--accent);color:var(--accent-fg);border-top-right-radius:4px!important}
.ch-r.cont.sv .ch-b{border-top-left-radius:16px!important}
.ch-r.cont.me .ch-b{border-top-right-radius:16px!important}
.ch-m{margin-top:3px;font-size:11px;color:var(--muted);font-variant-numeric:tabular-nums}
.ch-r.pend .ch-b{opacity:.55}
.ch-empty{margin:auto;padding:24px 0;text-align:center;color:var(--muted);font-size:13px;line-height:1.7}
.ch-empty button{margin-top:6px;border:1px solid var(--line);background:var(--surface);color:var(--accent);padding:4px 14px;font-size:13px;font-weight:700;border-radius:99px!important}
.ch-in{display:flex;align-items:flex-end;gap:8px;padding:8px;border-top:1px solid var(--line);background:var(--surface)}
.ch-in textarea{flex:1;min-width:0;height:40px;max-height:120px;resize:none;box-sizing:border-box;padding:9px 14px;border:1px solid var(--line);background:var(--bg);color:var(--fg);font:inherit;font-size:16px;line-height:1.4;border-radius:20px!important}
.ch-in textarea:focus{outline:2px solid var(--accent);outline-offset:0}
.ch-send{flex:none;width:40px;height:40px;padding:0;display:grid;place-items:center;border:0;background:var(--accent);color:var(--accent-fg);border-radius:50%!important}
.ch-send svg{width:18px;height:18px}
.ch-send:disabled{opacity:.35;cursor:not-allowed}
.ch-cnt{margin:4px 4px 0;text-align:right;font-size:11px;color:var(--muted)}
.ch-cnt[hidden]{display:none}
@media (prefers-reduced-motion:no-preference){.ch-r.pend{animation:chpop .2s ease-out}@keyframes chpop{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}}`;
  document.head.appendChild(st);

  const post = async b => (await fetch(CONFIG.ORDER_API_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(b) })).json();
  const SELLER_NAME = "1000";   // 畫面上顯示的賣家名字（資料庫裡仍是「賣家」，不用改）
  const isSeller = m => m.from === "賣家";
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

  function bubbles(list, multi) {
    if (!list.length) return `<div class="ch-empty">還沒有留言<br>有問題可以直接在下面傳訊息給 ${E(SELLER_NAME)}</div>`;
    let html = "", lastDay = "", prev = null;
    list.forEach(m => {
      const p = parseT(m.t), me = !isSeller(m);
      if (p && p.d !== lastDay) { html += `<div class="ch-day">${E(dayLabel(p))}</div>`; lastDay = p.d; prev = null; }
      const cont = prev !== null && prev === me;
      prev = me;
      const meta = (p ? p.hm : (m.pending ? "傳送中…" : E(m.t))) + (multi && m.no ? "・" + E(m.no) : "");
      html += `<div class="ch-r ${me ? "me" : "sv"}${cont ? " cont" : ""}${m.pending ? " pend" : ""}">`
        + (me ? "" : `<span class="ch-av${cont ? " ghost" : ""}" aria-hidden="true">${E(SELLER_NAME)}</span>`)
        + `<div class="ch-c">${(me || cont) ? "" : `<span class="ch-nm">${E(SELLER_NAME)}</span>`}<div class="ch-b">${E(m.text)}</div><span class="ch-m">${m.pending ? "傳送中…" : meta}</span></div></div>`;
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
        <div class="ch-list" aria-live="polite"><div class="ch-empty">載入留言中…</div></div>
        <div class="ch-in">
          <textarea rows="1" maxlength="500" placeholder="輸入訊息…" aria-label="留言內容"></textarea>
          <button class="ch-send" type="button" aria-label="送出留言" disabled><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg></button>
        </div>
      </div>
      <p class="ch-cnt" hidden></p><p class="err" role="alert"></p>`;
    body.appendChild(div);

    const list = div.querySelector(".ch-list"), ta = div.querySelector("textarea"), btn = div.querySelector(".ch-send"),
      err = div.querySelector(".err"), cnt = div.querySelector(".ch-cnt");
    let msgs = [], pending = [], sig = "", sending = false;

    const multi = () => new Set(msgs.map(m => m.no).filter(Boolean)).size > 1;
    function render(forceBottom) {
      const near = list.scrollHeight - list.scrollTop - list.clientHeight < 60;
      list.innerHTML = bubbles(msgs.concat(pending), multi());
      if (forceBottom || near) list.scrollTop = list.scrollHeight;
    }
    async function load(first) {
      try {
        const j = await post({ action: "msgList", orderNo: o.orderNo, email: email });
        if (!j.ok) throw new Error(j.error);
        const s = JSON.stringify(j.msgs);
        if (!first && s === sig) return;          // 沒有新留言就不重畫，避免畫面跳動
        sig = s; msgs = j.msgs; render(first);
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
      const n = ta.value.length;
      cnt.hidden = n < 400; cnt.textContent = n + " / 500";
    }
    async function send() {
      const text = ta.value.trim();
      if (!text || sending) return;
      sending = true; err.textContent = "";
      ta.value = ""; sync();
      const tmp = { from: "你", t: "", text: text, pending: true };
      pending.push(tmp); render(true);
      try {
        const j = await post({ action: "msgSend", orderNo: o.orderNo, email: email, text: text });
        if (!j.ok) throw new Error(j.error || "送出失敗");
        pending = pending.filter(x => x !== tmp);
        msgs = msgs.concat({ from: "你", t: twNow(), text: text, no: o.orderNo });
        sig = ""; render(true);
        load(false);                               // 再向伺服器確認一次
      } catch (e) {
        pending = pending.filter(x => x !== tmp); render(true);
        ta.value = text;                           // 失敗就把內容放回輸入框
        err.textContent = e.message || "送出失敗，請稍後再試";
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

    load(true);
    // 視窗開著時，每 30 秒自動檢查賣家有沒有新回覆；視窗關掉就停止
    const iv = setInterval(() => {
      if (!div.isConnected) { clearInterval(iv); return; }
      if (!document.hidden && !sending) load(false);
    }, 30000);
  };
})();
