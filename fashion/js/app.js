{
const app = document.getElementById('app'), pick = document.getElementById('issue');
const e = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const link = (u, t) => /^https:\/\//.test(u) ? `<a href="${e(u)}">${e(t)}</a>` : e(t);
const src = l => `<p class="src">出典: ${l.map(([t, u]) => link(u, t)).join('、')}</p>`;
const label = d => { const [y, m, n] = d.split('-').map(Number); return `${y}年${m}月${n}日(${'日月火水木金土'[new Date(y, m - 1, n).getDay()]})`; };
function render(d) {
  const img = k => `img/${e(d.date)}/${e(k)}.jpg`;
  const pic = x => d.photos[x.img] ? `<figure><img src="${img(x.img)}" alt="${e(d.photos[x.img].alt)}" loading="lazy" style="object-position:${e(d.photos[x.img].pos || '50% 50%')}"><figcaption>${e(x.cap)}</figcaption></figure>`
    : x.big ? `<div class="big" style="background:${e(x.color || '#f3b9cd')}">${e(x.big)}</div>` : '';
  const card = x => `<article>${pic(x)}<div class="tx"><h3>${e(x.t)}</h3>${x.price ? `<p class="pr">${e(x.price)}</p>` : ''}<p>${e(x.b)}</p>${src(x.src)}</div></article>`;
  const rows = l => l.length ? `<dl>${l.map(x => `<div class="day"><dt>${e(x.d)}</dt><dd><b>${e(x.t)}</b><p>${e(x.b)}</p>${src(x.src)}</dd></div>`).join('')}</dl>` : '';
  const strip = (id, title, note, l) => `<div class="hd"><div><h2>${title}</h2>${note ? `<p>${e(note)}</p>` : ''}</div><div class="ctl"><button type="button" data-go="-1" data-of="${id}">前へ</button><button type="button" data-go="1" data-of="${id}">次へ</button></div></div><div class="strip" id="${id}" tabindex="0" role="group" aria-label="${title}">${l.map(card).join('')}</div>`;
  const h = d.photos[d.hero];
  app.innerHTML = `<header><img src="${img(d.hero)}" alt="${e(h.alt)}" style="object-position:${e(h.heropos || h.pos || '50% 50%')}"><div><p class="date">${label(d.date)}</p><h1>${e(d.title)}</h1><p class="lead">${e(d.lead)}</p></div></header>
<main><section>${strip('trend', 'いまSNSで伸びているもの', d.how, d.trend)}</section>
<section>${strip('new', '今週の新商品', '', d.new)}<div class="in">${rows(d.more)}</div></section>
<section class="nx"><div class="in"><h2>次に来ると言われているもの</h2>${rows(d.next)}</div></section></main>
<footer><div class="in"><p>写真は、同じ種類の服やブランドの店の参考写真です。新商品そのものは、出典の記事で見られます。価格と日程は出典の掲載時点のものです。</p>写真の出典(縮小し、画面に合わせて端を切っています)<ul>${Object.values(d.photos).map(p => `<li>${link(p.url, p.title)}、${e(p.by)}、${link(p.licurl, p.lic)}</li>`).join('')}</ul></div></footer>`;
  app.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { const s = document.getElementById(b.dataset.of); s.scrollLeft += b.dataset.go * s.firstElementChild.offsetWidth; }));
}
async function show(d) {
  try { const r = await fetch(`data/${d}.json`); if (!r.ok) throw 0; render(await r.json()); pick.value = d; scrollTo(0, 0); }
  catch { app.innerHTML = '<p class="wait">記事を読み込めませんでした。ページを開き直してください。</p>'; }
}
(async () => {
  let list = [];
  try { list = await (await fetch('data/issues.json')).json(); } catch {}
  pick.innerHTML = list.map(d => `<option value="${e(d)}">${label(d)}</option>`).join('');
  const from = () => { const h = location.hash.slice(3); return list.includes(h) ? h : list[0]; };
  pick.addEventListener('change', () => { location.hash = 'd-' + pick.value; });
  addEventListener('hashchange', () => show(from()));
  show(from());
})();
}
