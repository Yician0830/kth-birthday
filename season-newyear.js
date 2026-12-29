/* ---- 跨年版：倒數橫幅＋煙火（html 有 .ny 才執行） ---- */
(function(){
  if(!document.documentElement.classList.contains("ny")) return;
  const hero = document.querySelector("#hero"), anchor = document.querySelector(".bdaybar");
  if(!anchor) return;
  const start = new Date(), year = start.getMonth()===11 ? start.getFullYear()+1 : start.getFullYear();
  const demo = new URLSearchParams(location.search).get("ny");
  const target = demo==="fire" ? start : demo==="count" ? new Date(Date.now()+10000) : new Date(year,0,1);
  const bar = document.createElement("div"); bar.className = "nybar"; bar.innerHTML = "<span></span><b></b>";
  anchor.after(bar);
  const label = bar.firstChild, big = bar.lastChild, pad = n => String(n).padStart(2,"0");

  function fireworks(n){
    if(matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cv = document.createElement("canvas"); cv.className = "fireworks"; cv.setAttribute("aria-hidden","true");
    document.body.appendChild(cv);
    const ctx = cv.getContext("2d"), dpr = Math.min(2, window.devicePixelRatio||1), W = innerWidth, H = innerHeight;
    cv.width = W*dpr; cv.height = H*dpr; ctx.scale(dpr,dpr);
    const cols = ["#8257d9","#e0a92e","#d9639b","#4f8fe0"];
    const bursts = Array.from({length:n}, (_,i) => ({at:i*420, x:W*(.15+Math.random()*.7), y:H*(.15+Math.random()*.35), c:cols[i%cols.length],
      p:Array.from({length:36}, (_,k) => ({a:k/36*6.283, v:(k%2 ? 70 : 115)*(.8+Math.random()*.4)}))}));
    const t0 = performance.now(), life = 1400;
    (function draw(t){
      const el = Math.max(0, t - t0);
      ctx.clearRect(0,0,W,H);
      for(const b of bursts){
        const k = (el - b.at)/life; if(k<0 || k>1) continue;
        const e = 1 - Math.pow(1-k,3);
        ctx.globalAlpha = 1 - k*k; ctx.fillStyle = b.c;
        for(const q of b.p){ ctx.beginPath(); ctx.arc(b.x+Math.cos(q.a)*q.v*e, b.y+Math.sin(q.a)*q.v*e + 40*k*k, 2.6*(1-k*.5), 0, 6.283); ctx.fill(); }
      }
      if(el < bursts.length*420 + life) requestAnimationFrame(draw); else cv.remove();
    })(t0);
  }

  let done = false, iv = 0;
  function tick(){
    const left = Math.ceil((target - Date.now())/1000);
    if(left > 0){
      const dd = Math.floor(left/86400);
      label.textContent = `距離 ${year} 還有`;
      big.textContent = (dd ? dd+" 天 " : "") + `${pad(Math.floor(left/3600)%24)}:${pad(Math.floor(left/60)%60)}:${pad(left%60)}`;
      if(hero) hero.textContent = `✨ 一起迎接 ${year}`;
      return;
    }
    label.textContent = "HAPPY NEW YEAR";
    big.textContent = `${year} 🎆`;
    if(hero) hero.textContent = `🎆 新年快樂，${year} 事事順心`;
    clearInterval(iv);
    if(!done){ done = true; fireworks(7); }
  }
  const before = target - Date.now() > 0;
  if(before) fireworks(4);
  tick();
  if(before) iv = setInterval(tick, 1000);
})();
