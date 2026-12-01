/* Common helpers for ASM interactive chapters */
function renderQuiz(id, items){
  const el=document.getElementById(id); if(!el) return;
  /* 兼容两种题目字段：新 {q,opts,a,exp} 与旧 {q,options,answer,explain} */
  items=(items||[]).map(function(it){
    return {q:it.q, opts:it.opts||it.options||[],
            a:(it.a!==undefined?it.a:it.answer),
            exp:(it.exp!==undefined?it.exp:(it.explain||''))};
  });
  el.innerHTML='<h3 style="margin:0 0 8px;color:var(--accent-amber)">自测</h3>'+items.map((it,i)=>`<div class="q" data-i="${i}"><div class="qt">${i+1}. ${it.q}</div>${it.opts.map((o,j)=>`<label><input type="radio" name="${id}-${i}" value="${j}">${o}</label>`).join('')}<div class="fb"></div></div>`).join('')+'<div class="actions"><button class="chk">检查答案</button><button class="rst">重做</button></div>';
  el.querySelector('.chk').onclick=()=>{items.forEach((it,i)=>{const q=el.querySelector(`.q[data-i="${i}"]`); const c=q.querySelector('input:checked'); const fb=q.querySelector('.fb'); if(!c){fb.className='fb bad';fb.textContent='请选择一个选项';return;} const v=+c.value; if(v===it.a){fb.className='fb ok';fb.textContent='正确：'+it.exp;} else {fb.className='fb bad';fb.textContent='错误：'+it.exp;}})};
  el.querySelector('.rst').onclick=()=>renderQuiz(id,items);
}
function hex(n,w=4){return ((n>>>0)&((1<<(w*4))-1)).toString(16).toUpperCase().padStart(w,'0')+'H';}

/* Auto next chapter: set <body data-next="...html"> */
(function(){
  const next=document.body && document.body.dataset && document.body.dataset.next;
  if(!next) return;
  let timer=null, left=8, started=false, cancelled=false;
  const banner=document.createElement('div');
  banner.className='next-banner';
  banner.innerHTML=`<div><b style="color:var(--accent-green)">本章已到末尾</b><div style="color:var(--dim);margin-top:4px">将自动进入下一章：<span class="mono" style="color:var(--text)"></span></div></div><div class="row"><button class="go">立即进入</button><button class="cancel">取消</button><span class="mono" style="color:var(--dim);font-size:12px"></span></div><div class="progress"><i></i></div>`;
  banner.querySelector('.mono').textContent=next.replace(/\.html$/,'');
  const sec=banner.querySelectorAll('.mono')[1];
  const bar=banner.querySelector('.progress i');
  document.body.appendChild(banner);
  function stop(){cancelled=true; if(timer)clearInterval(timer); banner.classList.remove('show');}
  banner.querySelector('.cancel').onclick=stop;
  banner.querySelector('.go').onclick=()=>{location.href=next;};
  function tick(){sec.textContent=left+'s'; bar.style.width=((8-left)/8*100)+'%'; if(left<=0){clearInterval(timer); if(!cancelled) location.href=next;} left--;}
  function maybeStart(){
    if(started||cancelled) return;
    const scrolled=(window.innerHeight+window.scrollY)>= (document.body.offsetHeight-120);
    if(scrolled){started=true; banner.classList.add('show'); left=8; tick(); timer=setInterval(tick,1000);} 
  }
  window.addEventListener('scroll',maybeStart,{passive:true});
  setTimeout(maybeStart,500);
})();
