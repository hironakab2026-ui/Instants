{
const $=s=>document.querySelector(s),root=$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const url=u=>/^https:\/\//.test(u)?esc(u):'#';
const col=c=>/^#[0-9a-f]{6}$/i.test(c)?c:'#1c5566';
const cats={pol:['政治・経済','#0067b8'],soc:['社会','#c8102e'],intl:['国際','#00813a'],tech:['テクノロジー','#a34d00']};
const cat=s=>cats[s.cat]||['ニュース','#444'];
const PICK=document.body.dataset.pick==='1';
let days=[],I=null,D=document.body.dataset.design||'a';
const wk=d=>{const[y,m,q]=d.split('-').map(Number);return{m,q,w:'日月火水木金土'[new Date(y,m-1,q).getDay()]}};
const jp=d=>{const x=wk(d);return`${x.m}月${x.q}日（${x.w}）`};
const art=(s,c='')=>`<img class="art ${c}" src="issues/${esc(I.date)}/${esc(s.id)}.svg" alt="" style="object-position:${+s.focus||50}% 70%">`;
const src=s=>`<p class="src">出典: ${s.src.map(([n,u])=>`<a href="${url(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join('、')}</p>`;
const text=s=>`<p>${esc(s.body)}</p><p class="why"><b>注目点</b>${esc(s.why)}</p>${src(s)}`;
const fig=s=>{const f=s.fig,t=f.items.reduce((a,i)=>a+(+i.n||0),0),mx=Math.max(...f.items.map(i=>+i.n||0));
 const it=f.items.map(i=>{const h=i.hot?' hot':'',v=`<b>${esc(i.v)}</b><span>${esc(i.l)}</span>`;
  if(f.type==='share')return`<div class="${h}" style="flex:${+i.n} 1 0">${v}</div>`;
  if(f.type==='bars')return`<div class="${h}"><span>${esc(i.l)}</span><i style="width:${+i.n/mx*100}%"></i><b>${esc(i.v)}</b></div>`;
  return`<div class="${h}">${v}</div>`}).join('');
 return`<figure class="fig ${esc(f.type)}"><figcaption>${esc(f.cap)}</figcaption><div class="in">${it}</div></figure>`};
const picker=()=>`<label class="day"><span>号</span><select id="day">${days.map(d=>`<option value="${esc(d)}"${d===I.date?' selected':''}>${jp(d)}</option>`).join('')}</select></label>`;
const near=n=>days[days.indexOf(I.date)+n];
const foot=()=>`<footer>${esc(I.asof)}に確認できた報道をもとにまとめました。絵はイラストで、現場の写真ではありません。</footer>`;
const T={
a(){const[l,...r]=I.stories;return`<header style="--g:${col(I.ground)}"><div class="bar"><strong>朝刊ダイジェスト</strong>${picker()}</div><div class="cover"><h1>${esc(l.head)}</h1><div>${text(l)}</div></div>${art(l)}</header>
<main>${r.map((s,i)=>`<article id="${esc(s.id)}" style="--c:${col(s.color)}">${art(s)}<div class="t"><p class="cat">${cat(s)[0]}</p><h2>${esc(s.head)}</h2>${text(s)}</div>${fig(s)}</article>`).join('')}</main>${foot()}`},
b(){return`<div class="bar"><strong>朝刊ダイジェスト</strong>${picker()}<span class="mv"><button id="nx">次へ</button><button id="pv">戻る</button></span></div><div class="roll" id="roll" tabindex="0" aria-label="左へ読み進める紙面">${I.stories.map((s,i)=>`<article class="${i?'':'top'}"><h2>${esc(s.head)}</h2><div class="pic">${art(s)}</div><div class="t"><p class="cat">${cat(s)[0]}</p>${text(s)}</div>${fig(s)}</article>`).join('')}${foot()}</div>`},
c(){const x=wk(I.date),p=near(1),n=near(-1),b=(d,l)=>d?`<button data-day="${esc(d)}">${wk(d).m}月${wk(d).q}日</button>`:`<span>${l}</span>`;
 return`<div class="wrap"><div class="sign"><p>朝刊ダイジェスト</p><h1>${x.m}月${x.q}日<small>${x.w}曜日</small></h1><div class="band"></div><div class="nb">${b(p,'前の号なし')}${b(n,'最新号')}</div></div>
<div class="leg">${Object.values(cats).map(c=>`<span style="--k:${c[1]}">${c[0]}</span>`).join('')}</div>
<main>${I.stories.map((s,i)=>`<details name="st" style="--k:${cat(s)[1]}"${i?'':' open'}><summary><span class="dot"></span><span class="nm"><b>${esc(s.head)}</b><span>${esc(s.short)}</span></span><span class="cat">${cat(s)[0]}</span></summary><div class="d">${art(s)}<div>${text(s)}</div>${fig(s)}<button class="up" type="button">閉じて一覧に戻る</button></div></details>`).join('')}</main>${foot()}</div>`},
d(){return`<div class="wrap"><div class="bar"><strong>朝刊ダイジェスト</strong>${picker()}</div><h1>数字で見る、けさの${I.stories.length}本</h1><main>${I.stories.map((s,i)=>`<button class="tile t${i}" data-open="${i}">${i?'':art(s)}<span class="v">${esc(s.num.v)}</span><span class="l">${esc(s.num.l)}</span><span class="h">${esc(s.head)}</span></button>`).join('')}</main>${foot()}</div><dialog id="dlg"></dialog>`},
e(){const n=I.stories.length;return`<div class="bar"><strong>朝刊ダイジェスト</strong>${picker()}<div class="prog" aria-hidden="true">${I.stories.map(()=>'<i></i>').join('')}</div></div><div class="deck" id="deck" tabindex="0" aria-label="記事のカード">${I.stories.map((s,i)=>`<article style="--c:${col(s.color)}">${art(s)}<div class="t"><p class="cat">${cat(s)[0]}、${n}本中${i+1}本目</p><h2>${esc(s.head)}</h2>${text(s)}</div>${fig(s)}</article>`).join('')}</div><div class="mv"><button id="pv">前の記事</button><button id="nx">次の記事</button></div>`}};
const names={a:['表紙と読みもの','大きなイラストから始まる、記事らしい紙面です。'],b:['縦書きの紙面','右から左へ読み進めます。'],c:['路線図','分野を路線、記事を駅に見立てます。駅を押すと開きます。'],d:['数字の壁','数字を先に見せ、押すと記事が開きます。'],e:['めくるカード','1画面に1本ずつ、横にめくります。']};
let ob;
const draw=()=>{ob?.disconnect();document.body.dataset.design=D;root.innerHTML=T[D]();
 if(PICK){$('#pick').innerHTML=Object.keys(names).map(k=>`<a href="#${k}"${k===D?' aria-current="page"':''}><b>${k.toUpperCase()}</b><span>${names[k][0]}</span></a>`).join('');$('#say').textContent=`${D.toUpperCase()}案 ${names[D][0]}。${names[D][1]}`}
 $('#day')?.addEventListener('change',e=>load(e.target.value));
 root.querySelectorAll('[data-day]').forEach(b=>b.addEventListener('click',()=>load(b.dataset.day)));
 root.querySelectorAll('.up').forEach(b=>b.addEventListener('click',()=>{const d=b.closest('details'),s=d.querySelector('summary');d.open=false;s.scrollIntoView({block:'center'});s.focus({preventScroll:true})}));
 const sc=$('#roll')||$('#deck');
 if(sc){sc.scrollLeft=0;const go=n=>{const k=[...sc.querySelectorAll('article')],m=sc.getBoundingClientRect(),v=D==='b';const cur=k.reduce((a,e,i)=>{const r=e.getBoundingClientRect(),q=Math.abs(v?r.right-m.right:r.left-m.left);return q<a[0]?[q,i]:a},[1e9,0])[1];const r=k[Math.max(0,Math.min(k.length-1,cur+n))].getBoundingClientRect(),pad=parseFloat(getComputedStyle(sc).paddingLeft);sc.scrollBy({left:v?r.right-m.right+pad:r.left-m.left-pad,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
  $('#nx').addEventListener('click',()=>go(1));$('#pv').addEventListener('click',()=>go(-1));
  sc.addEventListener('keydown',e=>{const s={ArrowRight:1,ArrowLeft:-1}[e.key];if(s){e.preventDefault();go(D==='b'?-s:s)}});
  if(D==='e'){const p=[...document.querySelectorAll('.prog i')],k=[...sc.children];ob=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const n=k.indexOf(e.target);p.forEach((x,i)=>x.className=i<=n?'on':'')}}),{root:sc,threshold:.6});k.forEach(x=>ob.observe(x))}}
 const dl=$('#dlg');if(dl){root.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>{const s=I.stories[b.dataset.open];dl.innerHTML=`<button class="x" id="cl">閉じる</button>${art(s)}<h2>${esc(s.head)}</h2>${fig(s)}${text(s)}`;dl.showModal();dl.scrollTop=0;$('#cl').addEventListener('click',()=>dl.close())}));dl.addEventListener('click',e=>{if(e.target===dl)dl.close()})}
};
const get=async p=>{const r=await fetch('issues/'+p);if(!r.ok)throw Error(p);return r.json()};
const load=async d=>{try{I=await get(d+'/issue.json');try{if(!PICK)history.replaceState(null,'','#d-'+d)}catch{}draw()}catch{root.innerHTML='<p class="err">この号を読み込めませんでした。ページを開き直してください。</p>'}};
const route=()=>{const h=location.hash.slice(1);if(PICK){if(T[h]){D=h;if(I){draw();scrollTo(0,0)}}}else if(I&&h.startsWith('d-')&&days.includes(h.slice(2))&&h.slice(2)!==I.date)load(h.slice(2))};
addEventListener('hashchange',route);
(async()=>{try{days=await get('index.json')}catch{}route();const h=location.hash.slice(3);await load(!PICK&&days.includes(h)?h:days[0])})();
}
