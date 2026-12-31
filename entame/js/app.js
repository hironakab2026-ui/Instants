{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const day=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const date=s=>{const d=day(s);return`<time class="d" datetime="${esc(s)}"><b>${d.getMonth()+1}<i>/</i>${d.getDate()}</b><span>${'日月火水木金土'[d.getDay()]}</span></time>`};
const jp=s=>{const d=day(s);return`${d.getMonth()+1}月${d.getDate()}日(${'日月火水木金土'[d.getDay()]})`};
const left=s=>{const n=new Date(),k=Math.round((day(s)-new Date(n.getFullYear(),n.getMonth(),n.getDate()))/864e5);return k<0?['締切済み','over']:k===0?['今日まで','soon']:[`あと${k}日`,k<15?'soon':'']};
const src=f=>`<p class="src">${f.note?esc(f.note)+' ':''}出典: ${f.src.map(([n,u])=>`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join('、')}</p>`;
const item=w=>`<li class="w">${date(w.d)}<div class="c"><h3>${w.first?'<em>第1巻</em>':''}${esc(w.t)}</h3><p class="by">${esc(w.by)}</p><p class="x">${esc(w.x)}</p></div></li>`;
const contest=c=>{const[l,k]=left(c.d);return`<li class="w k ${k}">${date(c.d)}<div class="c"><h3><a href="${esc(c.u)}" target="_blank" rel="noopener">${esc(c.t)}</a></h3><p class="by"><strong>${l}</strong>${c.h?` ${esc(c.h)}締切`:''}</p><p class="x"><span>${esc(c.g)}</span><span>${esc(c.l)}</span><span>最高賞 ${esc(c.p)}</span></p></div></li>`};
const grid=j=>{const ds=[...new Set(j.fields.flatMap(f=>f.items.map(w=>w.d)))].sort();
 return`<section id="film" class="tt"><div class="scroll" tabindex="0" aria-label="新作の番組表"><table><thead><tr><th>日付</th>${j.fields.map(f=>`<th class="${esc(f.id)}">${esc(f.name)}</th>`).join('')}</tr></thead><tbody>${ds.map(d=>`<tr><th>${date(d)}</th>${j.fields.map(f=>`<td class="${esc(f.id)}">${f.items.filter(w=>w.d===d).map(w=>`<div><h3>${w.first?'<em>第1巻</em>':''}${esc(w.t)}</h3><p class="by">${esc(w.by)}</p><p class="x">${esc(w.x)}</p></div>`).join('')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${j.fields.map(f=>src(f).replace('出典',esc(f.name)+'の出典')).join('')}</section>`};
let J;
const draw=()=>{const e=document.body.dataset.d==='e';
 $('when').textContent=`${jp(J.from)}から${jp(J.to)}までの新作`;
 $('jump').innerHTML=(e?[['film','新作']]:J.fields.map(f=>[f.id,f.name])).concat([['contest','公募']]).map(([i,n])=>`<a href="#${esc(i)}">${esc(n)}</a>`).join('');
 $('app').innerHTML=(e?grid(J):J.fields.map(f=>`<section id="${esc(f.id)}"><h2>${esc(f.name)}</h2><div><ol tabindex="0">${f.items.map(item).join('')}</ol>${src(f)}</div></section>`).join(''))
 +`<section id="contest"><h2>小説の公募</h2><div><ol tabindex="0">${J.contests.map(contest).join('')}</ol><p class="src">応募の前に、主催者の要項を確かめてください。</p></div></section>`;
 if(document.body.dataset.d==='b')for(const l of document.querySelectorAll('#app .w')){const h=l.querySelector('h3');l.tabIndex=0;l.setAttribute('role','button');l.setAttribute('aria-expanded','false');
  const t=e=>{if(e.target.closest('a')&&l.classList.contains('on'))return;if(e.type==='keydown'&&!/^(Enter| )$/.test(e.key))return;e.preventDefault();l.setAttribute('aria-expanded',l.classList.toggle('on'))};l.onclick=t;l.onkeydown=t}
};
const load=async d=>{const r=await fetch(`data/${d}.json`);if(!r.ok)throw 0;J=await r.json();draw()};
// 分野への移動はURLを変えずに行い、#d-日付 だけを号の指定に使う
$('jump').onclick=e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();$(a.hash.slice(1)).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
(async()=>{try{const all=await(await fetch('data/issues.json')).json(),want=()=>{const h=location.hash.slice(3);return all.includes(h)?h:all[0]};
 $('week').innerHTML=all.map(d=>`<option value="${esc(d)}">${jp(d)}号</option>`).join('');$('pickweek').hidden=all.length<2;
 $('week').onchange=e=>{location.hash='d-'+e.target.value};
 const go=()=>{$('week').value=want();return load(want())};addEventListener('hashchange',go);await go();
}catch{$('app').innerHTML='<p class="src">記事を読み込めませんでした。ページを開き直してください。</p>'}})();
window.setDesign=d=>{document.body.dataset.d=d;if(J)draw()};
}
