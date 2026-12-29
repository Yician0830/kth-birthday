/* ---- 撥雪互動：滑鼠劃過或手指點搜尋框上的積雪，雪掉下來，約 15 秒積回去 ---- */
(function(){
  const box = document.querySelector(".searchbox"); if(!box || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const N = 40, gone = new Array(N).fill(0); let timer = 0, lastBit = 0;
  function paint(){
    const stops = gone.map((g,i)=>`rgba(0,0,0,${(1-g).toFixed(2)}) ${((i+.5)/N*100).toFixed(2)}%`);
    box.style.setProperty("--brush", `linear-gradient(90deg,${stops.join(",")})`);
  }
  function heal(){
    let any = false;
    for(let i=0;i<N;i++){ if(gone[i]>0){ gone[i] = Math.max(0, gone[i]-.007); any = true; } }
    paint(); if(!any){ clearInterval(timer); timer = 0; box.style.removeProperty("--brush"); }
  }
  function brush(e){
    if(!document.documentElement.matches(".winter.snowing")) return;
    const r = box.getBoundingClientRect();
    if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top-20 || e.clientY>r.top+10) return;
    const c = Math.floor((e.clientX-r.left)/r.width*N);
    const fresh = (gone[c]||0) < .5;
    for(let d=-1; d<=1; d++){ const i = c+d; if(i>=0 && i<N) gone[i] = Math.max(gone[i], d ? .8 : 1); }
    paint(); if(!timer) timer = setInterval(heal, 100);
    if(!fresh || Date.now()-lastBit<60) return; lastBit = Date.now();
    for(let k=0;k<5;k++){
      const b = document.createElement("i"); b.className = "snowbit";
      b.style.left = (e.clientX + (Math.random()-.5)*30)+"px"; b.style.top = (r.top-6)+"px";
      document.body.append(b);
      b.animate([{transform:"translate(0,0)",opacity:1},{transform:`translate(${(Math.random()-.5)*30}px,${50+Math.random()*50}px)`,opacity:0}], {duration:700+Math.random()*400, easing:"ease-in"}).onfinish = ()=>b.remove();
    }
  }
  document.addEventListener("pointermove", brush, {passive:true});
  document.addEventListener("pointerdown", brush, {passive:true});
})();
