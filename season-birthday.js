/* ---- 生日彩蛋：12/30（台灣時間）當天第一次進站跳出；網址加 ?card=1 可預覽 ---- */
(function(){
  const preview = /[?&]card=1\b/.test(location.search);
  const today = new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Taipei"}).format(new Date());   // 例：2026-12-30
  let seen = false; try{ seen = localStorage.getItem("shop_vcard")===today; }catch(e){}
  if(!preview && (!today.endsWith("-12-30") || seen)) return;
  const el = document.createElement("div"); el.className = "vcard";
  el.setAttribute("role","dialog"); el.setAttribute("aria-modal","true"); el.setAttribute("aria-label","生日祝福卡");
  el.innerHTML = '<div class="vcard-in"><p>HAPPY V DAY</p><p class="d">12.30</p><p class="h">泰亨生日快樂 💜</p><p>謝謝你今天一起來慶祝</p><button type="button">收下祝福</button></div>';
  document.body.append(el);
  const b = el.querySelector("button");
  const box = el.firstChild; box.tabIndex = -1; box.focus({preventScroll:true});   // 焦點放在卡片上，打開時按鈕不會出現外框
  b.addEventListener("click", ()=>{ el.remove(); if(!preview){ try{ localStorage.setItem("shop_vcard", today); }catch(e){} } });
})();
