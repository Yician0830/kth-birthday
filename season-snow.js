/* ---- 聖誕節裝飾：聖誕帽與燈串用 CSS（html.xmas），飄雪用 canvas；CONFIG.XMAS = "auto"／"on"／"off" ---- */
(function(){
  const mode = CONFIG.XMAS || "auto", now = new Date(), mo = now.getMonth()+1, d = now.getDate();
  // 跨年版：12/31～1/3 自動取代生日版；網址加 ?ny 可提前預覽（?ny=count 看 10 秒倒數、?ny=fire 看零點後）
  const q = new URLSearchParams(location.search);
  const ny = q.has("ny") || (mo===12 && d===31) || (mo===1 && d<=3);
  // 生日版：每年 12/26～12/30 自動取代聖誕版；網址加 ?bday 可提前預覽
  const bday = !ny && ((mo===12 && d>=26) || q.has("bday"));
  const xmas = !ny && !bday && (mode==="on" || (mode==="auto" && mo===12));
  if(ny) document.documentElement.classList.add("ny");
  const winter = mo===12 || mo<=2;                 // 積雪：冬天限定（12 月～2 月底）
  if(winter) document.documentElement.classList.add("winter");
  if(!bday && !xmas && !winter) return;
  if(bday || xmas) document.documentElement.classList.add(bday ? "bday" : "xmas");
  // 聖誕期間：購物車圖示換成禮物盒
  const hs = document.querySelector("#openCart svg"); if(hs && xmas) hs.innerHTML = GIFT_ICON;
  if(bday){
    // 購物車圖示換成蛋糕（手機底部的結帳列如果已經出現，也一起加上）
    if(hs) hs.innerHTML = CAKE_ICON;
    const go = document.querySelector("#cbGo");
    if(go && !go.querySelector("svg")) go.insertAdjacentHTML("afterbegin", `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${CAKE_ICON}</svg>`);
    // 生日倒數
    const cd = document.querySelector("#bdayCd"), left = Math.round((new Date(now.getFullYear(),11,30) - new Date(now.getFullYear(),mo-1,d)) / 864e5);
    if(cd) cd.textContent = left > 0 ? `距離泰亨生日還有 ${left} 天` : "今天是泰亨生日 🎂 生日快樂！";
  }
  // 首頁：聖誕老人雪橇（純裝飾；樣式在 CSS 的 .sleigh）
  const hd = document.querySelector("header.top");
  if(xmas && hd && !hd.querySelector(".sleigh-lane")){ const ln = document.createElement("div"); ln.className = "sleigh-lane"; ln.setAttribute("aria-hidden","true"); ln.innerHTML = '<div class="sleigh"><svg viewBox="0 0 210 66" width="210" height="66" aria-hidden="true"><path d="M6 58h58q8 0 8-8" fill="none" stroke="#d9a441" stroke-width="2.6" stroke-linecap="round"/><path d="M20 58v-8M52 58v-8" stroke="#d9a441" stroke-width="2"/><circle cx="21" cy="33" r="9" fill="#2f6b4a"/><path d="M17 25l8 0" stroke="#d9a441" stroke-width="2"/><path d="M12 38h52l-5 13H18z" fill="var(--xred)"/><rect x="15" y="45" width="44" height="2" fill="#d9a441"/><path d="M64 38q9-2 9 7" fill="none" stroke="var(--xred)" stroke-width="3.2" stroke-linecap="round"/><circle cx="40" cy="31" r="9" fill="var(--xred)"/><circle cx="42" cy="22" r="5.2" fill="#f2c9a5"/><path d="M37 26q5 9 10 0z" fill="#fff"/><path d="M36.5 21q4-11 13-6l-2.5 6z" fill="var(--xred)"/><rect x="36.6" y="19.6" width="11.6" height="2.6" fill="#fff"/><circle cx="49.5" cy="14.6" r="2.4" fill="#fff"/><path d="M72 46H104M136 46H156" stroke="#6b4429" stroke-width="1.3" fill="none"/><g transform="translate(100 10)"><g class="lg lg2"><path d="M7 36l-3 13M23 36l4 12" stroke="#6b4429" stroke-width="2.4" stroke-linecap="round" fill="none"/></g><g class="lg lg1"><path d="M11 36l-1 13M19 36l2 13" stroke="#8a5a3c" stroke-width="2.4" stroke-linecap="round" fill="none"/></g><ellipse cx="15" cy="30" rx="12.5" ry="7" fill="#8a5a3c"/><path d="M23 27l8-11" stroke="#8a5a3c" stroke-width="5.5" stroke-linecap="round"/><ellipse cx="32.5" cy="14" rx="5.4" ry="3.6" fill="#8a5a3c"/><path d="M30 11l-2-8M28.4 6.5l-4-1M33 10.5l1-8M34 5.5l4-1.5" stroke="#d9a441" stroke-width="1.6" stroke-linecap="round" fill="none"/></g><g transform="translate(146 10)"><g class="lg lg2"><path d="M7 36l-3 13M23 36l4 12" stroke="#6b4429" stroke-width="2.4" stroke-linecap="round" fill="none"/></g><g class="lg lg1"><path d="M11 36l-1 13M19 36l2 13" stroke="#8a5a3c" stroke-width="2.4" stroke-linecap="round" fill="none"/></g><ellipse cx="15" cy="30" rx="12.5" ry="7" fill="#8a5a3c"/><path d="M23 27l8-11" stroke="#8a5a3c" stroke-width="5.5" stroke-linecap="round"/><ellipse cx="32.5" cy="14" rx="5.4" ry="3.6" fill="#8a5a3c"/><circle cx="36.6" cy="14.6" r="2" fill="var(--xred)"/><path d="M30 11l-2-8M28.4 6.5l-4-1M33 10.5l1-8M34 5.5l4-1.5" stroke="#d9a441" stroke-width="1.6" stroke-linecap="round" fill="none"/></g></svg></div>'; hd.appendChild(ln); }
  if(matchMedia("(prefers-reduced-motion: reduce)").matches) return;      // 偏好減少動態的人不顯示飄雪
  let enabled = true;   // 開關已移除，一律顯示（偏好減少動態的人除外）
  const cv = document.createElement("canvas"); cv.className = "snow"; cv.setAttribute("aria-hidden","true");
  const HEART = "M12 21C5 15.5 2.5 12 2.5 8.3 2.5 5.4 4.8 3.5 7.3 3.5c2 0 3.6 1.1 4.7 2.8 1.1-1.7 2.7-2.8 4.7-2.8 2.5 0 4.8 1.9 4.8 4.8 0 3.7-2.5 7.2-9.5 12.7z";
  const heart = bday ? new Path2D(HEART) : null;
  document.body.append(cv);
  const ctx = cv.getContext("2d"); let W = 0, H = 0, flakes = [], raf = 0, last = 0;
  const mk = rand => ({x:Math.random()*W, y:rand ? Math.random()*H : -10, r:.9+Math.random()*1.8, v:20+Math.random()*34, s:Math.random()*6.28, w:.4+Math.random()*.8, a:.5+Math.random()*.35});
  function size(){
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = innerWidth; H = innerHeight; cv.width = W*dpr; cv.height = H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
    const n = Math.round(Math.min(64, Math.max(18, W/22)) * .5);   // 數量減半
    while(flakes.length < n) flakes.push(mk(true));
    flakes.length = n;
  }
  function tick(t){
    raf = requestAnimationFrame(tick);
    const dt = Math.min(.05, (t-last)/1000 || 0); last = t;
    ctx.clearRect(0,0,W,H);
    for(const f of flakes){
      f.y += f.v*dt*(.6+f.r/3); f.s += dt*f.w; f.x += Math.sin(f.s)*12*dt;
      if(f.y > H+10){ Object.assign(f, mk(false)); f.x = Math.random()*W; }
      ctx.globalAlpha = f.a;
      if(bday && f.w > .95){   // 生日版：雪花中混一些紫、金小愛心，只在開頁 10 秒內出現
        const heartA = Math.min(1, (10000 - performance.now())/1500); if(heartA <= 0) continue; ctx.globalAlpha = f.a*heartA;
        const k = (7 + f.r*2.5)/24;
        ctx.save(); ctx.translate(f.x, f.y); ctx.scale(k, k); ctx.rotate(Math.sin(f.s)*.3); ctx.fillStyle = f.w > 1.08 ? "#c9a45c" : "#8a63d8"; ctx.fill(heart); ctx.restore();
        continue;
      }
      const R = 2.5 + f.r*1.8; ctx.globalAlpha = .9; ctx.strokeStyle = "#dbebfb"; ctx.lineWidth = 1.3; ctx.beginPath();   // 冰藍色六角雪花，白底上看得清楚
      for(let k=0;k<3;k++){ const g = f.s*.3 + k*1.047, x = Math.cos(g)*R, y = Math.sin(g)*R; ctx.moveTo(f.x-x, f.y-y); ctx.lineTo(f.x+x, f.y+y); }
      ctx.stroke();
    }
  }
  function start(){ if(!raf && enabled && !document.hidden){ last = performance.now(); raf = requestAnimationFrame(tick); } }
  function stop(){ cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0,0,W,H); }
  function apply(){ cv.style.display = enabled ? "" : "none"; enabled ? start() : stop(); }
  document.addEventListener("visibilitychange", ()=>{ document.hidden ? stop() : (enabled && start()); });
  addEventListener("resize", size);
  size(); apply();
  if(!winter) return;
  /* 積雪：飄雪開著且頁面看得到時才累積，約 2 分鐘積滿；同一分頁重新整理會保留 */
  const SNOW_FULL = 120, root = document.documentElement;
  let sec = 0; try{ sec = Number(sessionStorage.getItem("shop_pile"))||0; }catch(e){}
  const pile = ()=>{ root.classList.toggle("snowing", enabled); root.style.setProperty("--snow", (.15 + .85*Math.min(1, sec/SNOW_FULL)).toFixed(3)); };
  setInterval(()=>{ if(!enabled || document.hidden || sec>=SNOW_FULL) return; sec++; try{ sessionStorage.setItem("shop_pile", sec); }catch(e){} pile(); }, 1000);
  pile();
})();
