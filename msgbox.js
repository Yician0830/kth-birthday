/* 訂單狀態畫面最下面的「留言給賣家」。index.html 只要在 </body> 前加一行：<script src="msgbox.js"></script> */
(function () {
  const E = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const st = document.createElement("style");
  st.textContent = `.msgbox{margin-top:16px;padding-top:12px;border-top:1px solid var(--line)}.msgbox h4{margin:0 0 8px;font-size:15px}
.msgl{display:flex;flex-direction:column;gap:8px;margin-bottom:10px;max-height:260px;overflow:auto}
.mg{padding:8px 10px;border:1px solid var(--line);background:var(--surface);font-size:14px}.mg.s{background:var(--lilac-soft);border-left:3px solid var(--accent)}
.mg .t{color:var(--muted);font-size:12px;margin-left:6px}.mg p{margin:4px 0 0;white-space:pre-wrap;word-break:break-word}
.msgbox textarea{width:100%;min-height:76px;padding:10px;margin-bottom:8px;border:1px solid var(--line);background:var(--surface);color:var(--fg);font:inherit;border-radius:0;resize:vertical;box-sizing:border-box}`;
  document.head.appendChild(st);
  const post = async b => (await fetch(CONFIG.ORDER_API_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(b) })).json();
  async function load(o, email, box) {
    try {
      const j = await post({ action: "msgList", orderNo: o.orderNo, email: email });
      if (!j.ok) throw new Error(j.error);
      box.innerHTML = j.msgs.length ? j.msgs.map(m => `<div class="mg ${m.from === "賣家" ? "s" : ""}"><b>${m.from === "賣家" ? "賣家" : "你"}</b><span class="t">${E(m.t)}${m.no ? "・" + E(m.no) : ""}</span><p>${E(m.text)}</p></div>`).join("") : `<p class="hint" style="margin:0">還沒有留言。</p>`;
      box.scrollTop = box.scrollHeight;
    } catch (e) { box.innerHTML = `<p class="hint" style="margin:0">暫時無法載入留言。</p>`; }
  }
  const orig = window.showOrder;
  window.showOrder = function (o, email) {
    orig.apply(this, arguments);
    const body = document.querySelector("#layer .sheet-b");
    if (!body || !o || !o.orderNo || !email) return;
    const div = document.createElement("div");
    div.className = "msgbox";
    div.innerHTML = `<h4>留言給賣家</h4><p class="hint" style="margin:0 0 8px">有問題可以直接在這裡留言，賣家回覆時會寄信到你下單的信箱，也可以回到這裡查看。</p>
      <div class="msgl"><p class="hint" style="margin:0">載入留言中…</p></div>
      <textarea maxlength="500" placeholder="請輸入留言（最多 500 字）"></textarea>
      <button class="btn" type="button">送出留言</button><p class="err" role="alert"></p>`;
    body.appendChild(div);
    const box = div.querySelector(".msgl"), ta = div.querySelector("textarea"), btn = div.querySelector("button"), err = div.querySelector(".err");
    btn.onclick = async () => {
      const text = ta.value.trim();
      if (!text) { err.textContent = "請輸入留言內容。"; return; }
      btn.disabled = true; btn.textContent = "送出中…"; err.textContent = "";
      try {
        const j = await post({ action: "msgSend", orderNo: o.orderNo, email: email, text: text });
        if (!j.ok) throw new Error(j.error || "送出失敗");
        ta.value = ""; await load(o, email, box);
      } catch (e) { err.textContent = e.message || "送出失敗，請稍後再試"; }
      btn.disabled = false; btn.textContent = "送出留言";
    };
    load(o, email, box);
  };
})();
