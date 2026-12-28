{
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],root=$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const url=u=>/^https:\/\//.test(u)?esc(u):'#';
const col=c=>/^#[0-9a-f]{6}$/i.test(c)?c:'#1c5566';
// 区分の名前と並び。NHKの区分をもとにした5つ
const SECS=[['pol','政治','政府、国会、政党、選挙'],['eco','経済','企業、景気、物価、金融'],['intl','国際','海外の出来事、外交、紛争'],['soc','社会','事件、事故、教育、医療'],['tech','科学・テクノロジー','AI、IT、宇宙、研究']];
let days=[],I=null,ob=null;
// 知らない区分の記事も消えないよう「その他」に出す
const groups=()=>[...SECS,['etc','その他','']].map(([k,n,d])=>({k,n,d,l:I.stories.filter(s=>k==='etc'?!SECS.some(x=>x[0]===s.cat):s.cat===k)})).filter(g=>g.k!=='etc'||g.l.length);
const jp=d=>{const[y,m,q]=d.split('-').map(Number);return`${m}月${q}日（${'日月火水木金土'[new Date(y,m-1,q).getDay()]}）`};
const art=s=>`<img class="art" data-pic="${esc(s.id)}" src="issues/${esc(I.date)}/${esc(s.id)}.svg" alt="" style="object-position:${+s.focus||50}% 70%">`;
const fig=s=>{const f=s.fig,mx=Math.max(...f.items.map(i=>+i.n||0),1);
 return`<figure class="fig ${esc(f.type)}"><figcaption>${esc(f.cap)}</figcaption><div class="in">${f.items.map(i=>{const h=i.hot?'hot':'',v=`<b>${esc(i.v)}</b><span>${esc(i.l)}</span>`;
  return f.type==='share'?`<div class="${h}" style="flex:${+i.n} 1 0">${v}</div>`:f.type==='bars'?`<div class="${h}"><span>${esc(i.l)}</span><i style="width:${+i.n/mx*100}%"></i><b>${esc(i.v)}</b></div>`:`<div class="${h}">${v}</div>`}).join('')}</div></figure>`};
const story=s=>`<article data-s="${esc(s.id)}" data-c="${col(s.color)}">${s===I.stories[0]?'<span class="lead">けさのトップ</span>':''}<h3>${esc(s.head)}</h3><p>${esc(s.body)}</p><p><b>注目点</b>${esc(s.why)}</p>${src(s)}${fig(s)}</article>`;
// brief が付いた記事は、絵と図解のない短い記事として区分の最後にまとめる
const src=s=>`<p class="src">出典: ${s.src.map(([n,u])=>`<a href="${url(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join('、')}</p>`;
const briefs=(n,l)=>l.length?`<div class="more"><h3>${n}のほかのニュース</h3>${l.map(s=>`<div class="br"><h4>${esc(s.head)}</h4><p>${esc(s.body)}</p>${src(s)}</div>`).join('')}</div>`:'';
const page=()=>{const g=groups(),on=g.filter(x=>x.l.length);return`<div class="hd"><h1>朝刊ダイジェスト</h1><label class="day"><span>日付</span><select id="day">${days.map(d=>`<option value="${esc(d)}"${d===I.date?' selected':''}>${jp(d)}</option>`).join('')}</select></label></div>
<nav class="jump" aria-label="区分">${g.map(x=>`<button data-go="${x.k}"${x.l.length?'':' disabled'}>${x.n}<small>${x.l.length||'なし'}</small></button>`).join('')}</nav>
<div class="two"><div class="pic">${on.flatMap(x=>x.l).filter(s=>!s.brief).map(art).join('')}</div><main>${on.map(x=>`<section id="k-${x.k}"><div class="nm"><h2>${x.n}</h2><p>${x.d}</p></div>${x.l.filter(s=>!s.brief).map(story).join('')}${briefs(x.n,x.l.filter(s=>s.brief))}</section>`).join('')}<footer>${esc(I.asof)}に確認できた報道をもとにまとめました。絵はイラストで、現場の写真ではありません。</footer></main></div>`};
const show=a=>{document.body.style.setProperty('--g',a.dataset.c);all('[data-pic]').forEach(p=>p.classList.toggle('on',p.dataset.pic===a.dataset.s));
 const k=a.closest('section').id.slice(2);all('[data-go]').forEach(b=>b.toggleAttribute('aria-current',b.dataset.go===k))};
const draw=()=>{ob?.disconnect();root.innerHTML=page();
 $('#day').addEventListener('change',e=>{load(e.target.value);scrollTo(0,0)});
 all('[data-go]').forEach(b=>b.addEventListener('click',()=>$('#k-'+b.dataset.go).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})));
 show($('[data-s]'));ob=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&show(e.target)),{rootMargin:'-78% 0px -21% 0px'});all('[data-s]').forEach(a=>ob.observe(a))};
// 公開版では画面の上に「ホームに戻る」が固定されるので、その高さだけ下げる
const fit=()=>document.documentElement.style.setProperty('--t',($('.to-home')?.offsetHeight||0)+'px');
const get=async p=>{const r=await fetch('issues/'+p);if(!r.ok)throw Error(p);return r.json()};
const load=async d=>{try{I=await get(d+'/issue.json');try{history.replaceState(null,'','#d-'+d)}catch{}draw()}catch{root.innerHTML='<p class="err">この号を読み込めませんでした。ページを開き直してください。</p>'}};
addEventListener('hashchange',()=>{const d=location.hash.slice(3);if(I&&days.includes(d)&&d!==I.date)load(d)});
addEventListener('resize',fit);fit();
(async()=>{try{days=await get('index.json')}catch{}const d=location.hash.slice(3);await load(days.includes(d)?d:days[0])})();
}
