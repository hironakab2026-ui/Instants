{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],app=$('#app'),reader=$('#reader');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let days=[],day='',items=[],fav=load('hen:fav',{}),seen=null,last=null;
const quiet=matchMedia('(prefers-reduced-motion:reduce)');
const label=d=>new Date(d+'T00:00').toLocaleDateString('ja-JP',{month:'long',day:'numeric',weekday:'short'});
const link=u=>/^https:\/\//.test(u)?esc(u):'#';
// c は記事の地色。指定がなければ順番に割り当てる
const C=['#ff9dbb','#5cc8c0','#7db7ff','#b9a2ff','#ffae42'];
const col=(s,i=0)=>/^#[0-9a-f]{6}$/i.test(s.c)?s.c:C[i%5];
// cut が true なら背景なしの切り抜き絵、なければ背景つきの絵
const pic=(s,cls)=>`<div class="${cls}${s.cut?'':' scene'}"><img src="${esc(s.img)}" alt="${esc(s.alt)}"></div>`;
const react=s=>s.react?`<p class="react"><b>${esc(s.react.n)}</b> ${esc(s.react.u)}</p>`:'';
const story=s=>`${pic(s,'pic')}<h2>${esc(s.title)}</h2>${react(s)}<p class="place">${esc(s.place)}</p>${s.text.map(t=>`<p>${esc(t)}</p>`).join('')}<p class="quip">${esc(s.quip)}</p><button type="button" class="fav" data-fav="${esc(s.id)}" aria-pressed="${!!fav[s.id]}">${fav[s.id]?'ツボに入れました':'ツボに入れる'}</button><p class="src">出典：${s.sources.map(x=>`<a href="${link(x.url)}">${esc(x.name)}</a>`).join('、')}</p>`;
const count=()=>{$('#favs').textContent=`ツボ ${Object.keys(fav).length}`};
const at=()=>{const t=$('.tate');return t?Math.round(t.scrollTop/t.clientHeight):0};
const go=i=>{const t=$('.tate');t?.scrollTo({top:Math.min(items.length-1,Math.max(0,i))*t.clientHeight,behavior:quiet.matches?'auto':'smooth'})};
const mark=n=>{$$('.tate section').forEach((x,i)=>x.classList.toggle('on',i===n));$$('.dots button').forEach((x,i)=>x.setAttribute('aria-current',i===n));document.body.style.setProperty('--now',col(items[n],n))};
const draw=()=>{
  $('#day').textContent=label(day);count();seen?.disconnect();
  $('#prev').disabled=days.indexOf(day)<=0;$('#next').disabled=days.indexOf(day)>=days.length-1;
  if(!items.length){app.innerHTML='<p class="wait">この日の記事を読み込めませんでした。ページを開き直してください。</p>';return}
  app.innerHTML=`<div class="tate" tabindex="0" aria-label="この日の記事">${items.map((s,i)=>`<section style="--c:${col(s,i)}">${pic(s,'art')}<div><h2>${esc(s.title)}</h2><p class="place">${esc(s.place)}</p>${react(s)}<button type="button" class="more" data-open="${i}">続きを読む</button></div></section>`).join('')}</div><div class="dots">${items.map((s,i)=>`<button type="button" data-go="${i}" aria-label="${i+1}件目"><i></i></button>`).join('')}</div>`;
  seen=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting)mark($$('.tate section').indexOf(e.target))}),{root:$('.tate'),threshold:.6});
  $$('.tate section').forEach(x=>seen.observe(x));
};
// 端末の「戻る」でも記事だけが閉じるように、開いたときに履歴を1つ足す
const show=()=>{if(reader.open)return;reader.showModal();try{history.pushState({reader:1},'')}catch{}};
const open=(s,top=true)=>{last=s;$('#page').innerHTML=story(s);$('#page').style.setProperty('--c',col(s,Math.max(0,items.findIndex(x=>x.id===s.id))));show();if(top)reader.scrollTop=0};
const setDay=async d=>{day=d;let l=[];try{const r=await fetch(`data/${d}.json`);if(!r.ok)throw 0;l=await r.json()}catch{}if(d!==day)return;items=l;draw()};
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.open)open(items[+d.open]);
  else if(d.go)go(+d.go);
  else if(d.fav){if(fav[d.fav])delete fav[d.fav];else fav[d.fav]=last;save('hen:fav',fav);count();open(last,false);$('.fav').focus({preventScroll:true})}
  else if(d.saved)open(fav[d.saved]);
  else if(b.id==='prev'||b.id==='next')setDay(days[days.indexOf(day)+(b.id==='next'?1:-1)]);
  else if(b.id==='close')reader.close();
  else if(b.id==='favs'){const l=Object.values(fav);$('#page').innerHTML=`<h2>ツボに入れた記事</h2>${l.length?`<ul>${l.map(s=>`<li><button type="button" data-saved="${esc(s.id)}">${esc(s.title)}</button></li>`).join('')}</ul>`:'<p>まだありません。記事の「ツボに入れる」を押すと、この端末に残ります。</p>'}`;show()}
});
reader.addEventListener('close',()=>{if(history.state?.reader)history.back()});
addEventListener('popstate',()=>{if(reader.open)reader.close()});
reader.addEventListener('click',e=>{if(e.target===reader)reader.close()});
document.addEventListener('keydown',e=>{const s={ArrowUp:-1,ArrowLeft:-1,ArrowDown:1,ArrowRight:1}[e.key];if(s&&!reader.open){e.preventDefault();go(at()+s)}});
fetch('data/issues.json').then(r=>r.json()).then(l=>{days=l.sort();return setDay(days.at(-1))}).catch(()=>{app.innerHTML='<p class="wait">記事を読み込めませんでした。ページを開き直してください。</p>'});
}
