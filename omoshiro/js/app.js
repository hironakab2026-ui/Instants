{
const $=s=>document.querySelector(s),app=$('#app'),reader=$('#reader');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let days=[],day='',items=[],fav=load('hen:fav',{});
const quiet=matchMedia('(prefers-reduced-motion:reduce)');
const label=d=>new Date(d+'T00:00').toLocaleDateString('ja-JP',{month:'long',day:'numeric',weekday:'short'});
const pic=s=>`<img src="${esc(s.img)}" alt="${esc(s.alt)}">`;
const link=u=>/^https:\/\//.test(u)?esc(u):'#';
const story=s=>`<p class="place">${esc(s.place)}</p><h2>${esc(s.title)}</h2>${s.text.map(t=>`<p>${esc(t)}</p>`).join('')}<p class="quip">${esc(s.quip)}</p><div class="foot"><button type="button" class="fav" data-fav="${esc(s.id)}" aria-pressed="${!!fav[s.id]}">${fav[s.id]?'ツボに入れました':'ツボに入れる'}</button><p class="src">出典：${s.sources.map(x=>`<a href="${link(x.url)}">${esc(x.name)}</a>`).join('、')}</p></div>`;
const count=()=>{$('#favs').textContent=`ツボ ${Object.keys(fav).length}`};
// いま正面にある展示の番号
const at=()=>{const h=$('.hall');return h?Math.round(h.scrollLeft/h.querySelector('.ex').offsetWidth):0};
const mark=()=>{const n=at();$('#where').textContent=`${n+1} / ${items.length}`;$('[data-walk="-1"]').disabled=n<=0;$('[data-walk="1"]').disabled=n>=items.length-1};
const draw=()=>{
  $('#day').textContent=label(day);count();
  $('#prev').disabled=days.indexOf(day)<=0;$('#next').disabled=days.indexOf(day)>=days.length-1;
  if(!items.length){app.innerHTML='<p class="wait">この日の記事を読み込めませんでした。ページを開き直してください。</p>';return}
  app.innerHTML=`<div class="hall" tabindex="0" aria-label="展示室">${items.map((s,i)=>`<section class="ex"><div class="frame">${pic(s)}</div><div class="plate"><h2>${esc(s.title)}</h2><p class="place">${esc(s.place)}</p><p>${esc(s.quip)}</p><button type="button" data-open="${i}">解説を読む</button></div></section>`).join('')}</div><div class="walk"><button type="button" data-walk="-1">前の展示</button><span id="where"></span><button type="button" data-walk="1">次の展示</button></div>`;
  $('.hall').addEventListener('scroll',mark,{passive:true});mark();
};
// 端末の「戻る」でも記事だけが閉じるように、開いたときに履歴を1つ足す
const show=()=>{if(reader.open)return;reader.showModal();try{history.pushState({reader:1},'')}catch{}};
const open=s=>{$('#page').innerHTML=pic(s)+`<div class="body">${story(s)}</div>`;show()};
const setDay=async d=>{day=d;try{const r=await fetch(`data/${d}.json`);if(!r.ok)throw 0;items=await r.json()}catch{items=[]}draw()};
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.open){open(items[+d.open]);reader.scrollTop=0}
  else if(d.walk){const h=$('.hall');h.scrollTo({left:(at()+ +d.walk)*h.querySelector('.ex').offsetWidth,behavior:quiet.matches?'auto':'smooth'})}
  else if(d.fav){const s=items.find(x=>x.id===d.fav)||fav[d.fav]||open.last;if(fav[d.fav]){open.last=fav[d.fav];delete fav[d.fav]}else fav[d.fav]=s;save('hen:fav',fav);count();open(s);$('.fav').focus({preventScroll:true})}
  else if(d.saved){open(fav[d.saved]);reader.scrollTop=0}
  else if(b.id==='prev'||b.id==='next')setDay(days[days.indexOf(day)+(b.id==='next'?1:-1)]);
  else if(b.id==='close')reader.close();
  else if(b.id==='favs'){const l=Object.values(fav);$('#page').innerHTML=`<div class="body"><h2>ツボに入れた記事</h2>${l.length?`<ul>${l.map(s=>`<li><button type="button" data-saved="${esc(s.id)}">${esc(s.title)}</button></li>`).join('')}</ul>`:'<p>まだありません。記事の「ツボに入れる」を押すと、この端末に残ります。</p>'}</div>`;show()}
});
reader.addEventListener('close',()=>{if(history.state?.reader)history.back()});
addEventListener('popstate',()=>{if(reader.open)reader.close()});
reader.addEventListener('click',e=>{if(e.target===reader)reader.close()});
document.addEventListener('keydown',e=>{const s={ArrowLeft:-1,ArrowRight:1}[e.key];if(s&&!reader.open){e.preventDefault();$(`[data-walk="${s}"]`)?.click()}});
fetch('data/issues.json').then(r=>r.json()).then(l=>{days=l.sort();return setDay(days.at(-1))}).catch(()=>{app.innerHTML='<p class="wait">記事を読み込めませんでした。ページを開き直してください。</p>'});
}
