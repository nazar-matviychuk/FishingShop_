const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const ls={get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set:(k,v)=>localStorage.setItem(k,JSON.stringify(v))};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const money=n=>n.toLocaleString('uk-UA')+' ₴',byId=id=>PRODUCTS.find(p=>p.id==id);
const qs=new URLSearchParams(location.search),page=document.body.dataset.page,app=$('#app');
const cart=()=>ls.get('cart2',[]),fav=()=>ls.get('fav',[]),bal=()=>+localStorage.getItem('balance')||0;
const PROMO={FISH10:.1,KARP5:.05},SHIP={pickup:['Самовивіз з магазину',0],np:['Нова пошта',80],up:['Укрпошта',60]},FREE=3000;
let redo=()=>{};

function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2200)}
function badges(){$('#cartN').textContent=cart().reduce((s,i)=>s+i.q,0);$('#favN').textContent=fav().length;$('#balance').textContent=bal()}

function shell(){
$('#hdr').innerHTML=`<div class="top">Безкоштовна доставка від ${FREE} ₴ · Пн–Сб 08:00–18:00 · +380 (67) 123-45-67</div>
<header class="hd"><a class="logo" href="index.html">🎣 FishShop</a>
<form class="search" action="catalog.html"><input name="q" placeholder="Шукайте котушки, вудилища, гачки…" autocomplete="off" value="${esc(qs.get('q')||'')}"><button>Знайти</button><div id="sug"></div></form>
<nav class="acts"><button class="chip" id="balBtn">💳 <span id="balance">0</span> ₴ +</button><a href="catalog.html?fav=1">♥ <span id="favN"></span></a><a href="cart.html">🛒 <span id="cartN"></span></a></nav></header>
<nav class="cats">${Object.entries(T).map(([t,n])=>`<div class="dd"><a href="catalog.html?t=${t}">${n}</a><div>${Object.entries(K).map(([k,kn])=>`<a href="catalog.html?t=${t}&k=${k}">${kn}</a>`).join('')}</div></div>`).join('')}<a href="spots.html">🐟 Кльов</a><a href="map.html">📍 Магазини</a><a class="sale" href="catalog.html?sale=1">🔥 Акції</a></nav>
<dialog id="topup"><h2>Поповнити баланс</h2><div class="row">${[500,1000,5000].map(n=>`<button class="btn alt" data-top="${n}">+${n} ₴</button>`).join('')}</div><input id="topAmt" type="number" min="1" placeholder="Інша сума, ₴"><div class="row"><button class="btn" data-top="custom">Поповнити</button><button class="btn alt" data-top="0">Закрити</button></div></dialog><div id="toast"></div>`;
$('#ftr').innerHTML=`<footer><div class="fc"><div><b>🎣 FishShop</b><p>📞 +380 (67) 123-45-67</p><p>📧 fishshop@example.com</p><p>🕐 Пн–Сб: 08:00–18:00</p></div><div><p>Промокоди: FISH10 (−10%), KARP5 (−5%)</p><p><a href="#">Instagram</a><a href="#">Facebook</a></p></div></div></footer>`;
const inp=$('.search input');
inp.addEventListener('input',()=>{const v=inp.value.trim().toLowerCase();$('#sug').innerHTML=v.length<2?'':PRODUCTS.filter(p=>p.name.toLowerCase().includes(v)).slice(0,6).map(p=>`<a href="product.html?id=${p.id}">${esc(p.name)} — <b>${money(p.price)}</b></a>`).join('')});
document.addEventListener('click',e=>{if(!e.target.closest('.search'))$('#sug').innerHTML=''});
}

function add(id,q=1){const c=cart(),i=c.find(x=>x.id==id);i?i.q+=q:c.push({id:+id,q});ls.set('cart2',c);badges();toast('Додано в кошик ✓')}
function toggleFav(id){let f=fav();f=f.includes(+id)?f.filter(x=>x!=id):[...f,+id];ls.set('fav',f);badges();redo()}

document.addEventListener('click',e=>{
const b=e.target.closest('button,#balBtn');if(!b)return;const d=b.dataset;
if(b.id=='balBtn')$('#topup').showModal();
else if(d.add)add(d.add,+($('#pq')?.textContent||1)&&page=='product'?+$('#pq').textContent:1);
else if(d.fav)toggleFav(d.fav);
else if(d.top!==undefined){const n=d.top=='custom'?parseInt($('#topAmt').value):+d.top;if(d.top!='0'&&!(n>0))return toast('Введіть коректну суму');if(n>0){localStorage.setItem('balance',bal()+n);badges();toast('Баланс поповнено на '+money(n))}$('#topup').close()}
else if(d.q){const c=cart(),i=c.find(x=>x.id==d.id);if(page=='product'){const s=$('#pq');s.textContent=Math.max(1,+s.textContent+ +d.q);return}i.q=Math.max(1,i.q+ +d.q);ls.set('cart2',c);badges();redo()}
else if(d.del){ls.set('cart2',cart().filter(x=>x.id!=d.del));badges();redo()}
});

const card=p=>`<article class="card"><a href="product.html?id=${p.id}" class="im"><img src="${p.img}" alt="" loading="lazy" onerror="this.replaceWith('🎣')">${p.sale?'<b class="tag">Акція</b>':''}</a><button class="fav ${fav().includes(p.id)?'on':''}" data-fav="${p.id}" aria-label="В обране">♥</button><a class="nm" href="product.html?id=${p.id}">${esc(p.name)}</a><div class="pr">${p.sale?`<s>${money(oldPrice(p))}</s>`:''}<strong>${money(p.price)}</strong></div><button class="buy" data-add="${p.id}">У кошик</button></article>`;

function home(){
document.title='FishShop — рибальський магазин';
const img=['feder','spin','float'];
app.innerHTML=`<section class="hero"><div><h1>Все для фідера, спінінга й поплавка</h1><p>Котушки, вудилища та оснащення від перевірених брендів. Збирайте кошик і оформлюйте замовлення за хвилину.</p><a class="btn" href="catalog.html">Перейти до каталогу</a></div><div class="bob">🎣</div></section>
<div class="tiles">${Object.entries(T).map(([t,n],i)=>`<a class="tile" href="catalog.html?t=${t}" style="background-image:url(images/${img[i]}.jpg)">${n}</a>`).join('')}</div>
<div class="perks"><div><b>Доставка</b><span>Нова пошта та Укрпошта</span></div><div><b>Безкоштовно від ${FREE} ₴</b><span>Для будь-якого замовлення</span></div><div><b>Гарантія</b><span>На вудилища й котушки</span></div><div><b>Пошук і обране</b><span>Зберігайте товари на потім</span></div></div>
<h2>Акції</h2><div class="grid">${PRODUCTS.filter(p=>p.sale).slice(0,4).map(card).join('')}</div>
<h2>Популярне</h2><div class="grid">${[3,7,19,25,31,37,43,49].map(i=>card(PRODUCTS[i])).join('')}</div>`;
redo=home}

const S={t:qs.get('t')||'',k:qs.get('k')||'',q:qs.get('q')||'',sale:!!qs.get('sale'),fav:!!qs.get('fav'),br:[],min:'',max:'',sort:''};
function pool(skipBrand){const q=S.q.toLowerCase();return PRODUCTS.filter(p=>(!S.t||p.t==S.t)&&(!S.k||p.k==S.k)&&(!q||p.name.toLowerCase().includes(q))&&(!S.sale||p.sale)&&(!S.fav||fav().includes(p.id))&&(skipBrand||!S.br.length||S.br.includes(p.brand))&&(!S.min||p.price>=+S.min)&&(!S.max||p.price<=+S.max))}
function list(){
const r=pool();if(S.sort)r.sort((a,b)=>S.sort=='asc'?a.price-b.price:S.sort=='desc'?b.price-a.price:a.name.localeCompare(b.name));
$('#cnt').textContent=r.length+' товарів';
$('#lst').innerHTML=r.length?r.map(card).join(''):'<div class="empty">Нічого не знайдено. Змініть фільтри або скиньте їх.</div>';redo=list}
function catalog(){
document.title='Каталог — FishShop';
const brands=[...new Set(pool(true).map(p=>p.brand))].sort(),title=S.fav?'Обране':S.sale?'Акції':S.q?`Пошук: ${esc(S.q)}`:[T[S.t],K[S.k]].filter(Boolean).join(' · ')||'Увесь каталог';
app.innerHTML=`<div class="shop"><aside><label>Тип ловлі<select name="t"><option value="">Усі</option>${Object.entries(T).map(([v,n])=>`<option value="${v}" ${S.t==v?'selected':''}>${n}</option>`).join('')}</select></label>
<label>Розділ<select name="k"><option value="">Усі</option>${Object.entries(K).map(([v,n])=>`<option value="${v}" ${S.k==v?'selected':''}>${n}</option>`).join('')}</select></label>
<label>Ціна, ₴<div class="row"><input type="number" name="min" min="0" placeholder="від" value="${S.min}"><input type="number" name="max" min="0" placeholder="до" value="${S.max}"></div></label>
<label>Бренд</label>${brands.map(b=>`<label class="ck"><input type="checkbox" name="br" value="${esc(b)}" ${S.br.includes(b)?'checked':''}>${esc(b)}</label>`).join('')}
<label class="ck"><input type="checkbox" name="sale" ${S.sale?'checked':''}>Лише акції</label><button class="btn alt" id="rst">Скинути</button></aside>
<section><div class="bar"><div><h1 style="margin:0">${title}</h1><span class="mut" id="cnt"></span></div><select name="sort"><option value="">Сортування</option><option value="asc" ${S.sort=='asc'?'selected':''}>Спочатку дешевші</option><option value="desc" ${S.sort=='desc'?'selected':''}>Спочатку дорожчі</option><option value="name" ${S.sort=='name'?'selected':''}>За назвою</option></select></div><div class="grid" id="lst"></div></section></div>`;
list();
$('aside').addEventListener('input',e=>{const n=e.target.name;if(n=='br')S.br=$$('[name=br]:checked').map(x=>x.value);else if(n=='sale')S.sale=e.target.checked;else S[n]=e.target.value;if(n=='t'||n=='k'||n=='sale'){S.br=[];catalog()}else list()});
$('[name=sort]').addEventListener('input',e=>{S.sort=e.target.value;list()});
$('#rst').onclick=()=>{Object.assign(S,{t:'',k:'',q:'',sale:false,fav:false,br:[],min:'',max:'',sort:''});catalog()}}

function product(){
const p=byId(qs.get('id'));if(!p){app.innerHTML='<div class="empty">Товар не знайдено. <a href="catalog.html">До каталогу</a></div>';return}
document.title=p.name+' — FishShop';
const sim=PRODUCTS.filter(x=>x.t==p.t&&x.k==p.k&&x.id!=p.id).slice(0,4);
app.innerHTML=`<div class="crumbs"><a href="index.html">Головна</a> / <a href="catalog.html?t=${p.t}">${T[p.t]}</a> / <a href="catalog.html?t=${p.t}&k=${p.k}">${K[p.k]}</a></div>
<div class="pp"><div class="im"><img src="${p.img}" alt="" onerror="this.replaceWith('🎣')"></div><div><h1>${esc(p.name)}</h1><p class="mut">Бренд: <a href="catalog.html?q=${encodeURIComponent(p.brand)}"><b>${esc(p.brand)}</b></a> · Код: ${String(p.id).padStart(5,'0')}</p>
<div class="pr">${p.sale?`<s>${money(oldPrice(p))}</s>`:''}<strong>${money(p.price)}</strong></div><p class="ok">✓ В наявності</p>
<p>${T[p.t]} · ${K[p.k]}. Безкоштовна доставка від ${FREE} ₴, повернення протягом 14 днів.</p>
<div class="qty"><button data-q="-1">−</button><span id="pq">1</span><button data-q="1">+</button></div>
<p><button class="btn" data-add="${p.id}">У кошик</button> <a class="btn alt" href="cart.html" onclick="add(${p.id},+$('#pq').textContent)">Купити зараз</a> <button class="btn alt fav-inline" data-fav="${p.id}">${fav().includes(p.id)?'♥ В обраному':'♡ В обране'}</button></p></div></div>
<h2 style="margin-top:28px">Схожі товари</h2><div class="grid">${sim.map(card).join('')}</div>`;redo=product}

function cartPage(){
document.title='Кошик — FishShop';
const c=cart().filter(i=>byId(i.id)),promo=ls.get('promo',''),dl=ls.get('deliv','np');
const sub=c.reduce((s,i)=>s+byId(i.id).price*i.q,0),disc=PROMO[promo]?Math.round(sub*PROMO[promo]):0,ship=sub-disc>=FREE||!c.length?0:SHIP[dl][1],tot=sub-disc+ship;
const orders=ls.get('orders',[]);
app.innerHTML=`<h1>Кошик</h1>`+(c.length?`<div class="cart"><div>${c.map(i=>{const p=byId(i.id);return`<div class="line"><a class="im" href="product.html?id=${p.id}"><img src="${p.img}" alt="" onerror="this.replaceWith('🎣')"></a><a href="product.html?id=${p.id}"><b>${esc(p.name)}</b><br><span class="mut">${money(p.price)}</span></a><div class="qty"><button data-q="-1" data-id="${p.id}">−</button><span>${i.q}</span><button data-q="1" data-id="${p.id}">+</button></div><b>${money(p.price*i.q)}</b><button class="x" data-del="${p.id}" aria-label="Видалити">✕</button></div>`}).join('')}</div>
<div class="sum"><div><span>Товарів на суму</span><span>${money(sub)}</span></div>
<div><input id="pc" placeholder="Промокод" value="${esc(promo)}"><button class="btn alt" id="pa" style="margin-left:6px">OK</button></div>
${disc?`<div class="ok"><span>Знижка</span><span>−${money(disc)}</span></div>`:''}
<select id="dl">${Object.entries(SHIP).map(([k,v])=>`<option value="${k}" ${dl==k?'selected':''}>${v[0]}${v[1]?` — ${v[1]} ₴`:''}</option>`).join('')}</select>
<div><span>Доставка</span><span>${ship?money(ship):'безкоштовно'}</span></div><div class="tot"><span>Разом</span><span>${money(tot)}</span></div>
<input id="nm" placeholder="Ім'я та прізвище"><input id="ph" placeholder="Телефон +380…"><input id="ct" placeholder="Місто / відділення">
<span class="mut">На балансі: ${money(bal())}</span><button class="btn" id="co">Оформити замовлення</button></div></div>`:`<div class="empty">Кошик порожній. <a href="catalog.html"><b>Перейти до каталогу</b></a></div>`)
+(orders.length?`<h2 style="margin-top:32px">Мої замовлення</h2>${orders.slice().reverse().map(o=>`<div class="ord"><b>№${o.id}</b> · ${o.date} · ${money(o.total)}<br><span class="mut">${o.items.map(esc).join(', ')}</span></div>`).join('')}`:'');
redo=cartPage;if(!c.length)return;
$('#pa').onclick=()=>{const v=$('#pc').value.trim().toUpperCase();if(v&&!PROMO[v])return toast('Такого промокоду немає');ls.set('promo',v);cartPage()};
$('#dl').onchange=e=>{ls.set('deliv',e.target.value);cartPage()};
$('#co').onclick=()=>{const n=$('#nm').value.trim(),ph=$('#ph').value.trim(),ct=$('#ct').value.trim();
if(n.length<2||!/^\+?[\d\s()-]{9,}$/.test(ph)||!ct)return toast('Заповніть ім\'я, телефон і місто');
if(bal()<tot){toast(`Не вистачає ${money(tot-bal())}. Поповніть баланс`);return $('#topup').showModal()}
localStorage.setItem('balance',bal()-tot);const o=ls.get('orders',[]);o.push({id:1000+o.length+1,date:new Date().toLocaleDateString('uk-UA'),total:tot,items:c.map(i=>`${byId(i.id).name} ×${i.q}`)});ls.set('orders',o);ls.set('cart2',[]);ls.set('promo','');badges();toast('Замовлення оформлено ✓');cartPage()}}

function mapPage(){
document.title='Магазини — FishShop';
const shops=[['Київ',[50.4501,30.5234],'Головний магазин: найбільший вибір фідерів і спінінгів'],['Львів',[49.8397,24.0297],'Затишна точка поруч із центром'],['Дніпро',[48.4647,35.0462],'Поплавки та снасті на будь-який бюджет']];
app.innerHTML=`<h1>Наші магазини</h1><div class="mapw"><div class="shops">${shops.map((s,i)=>`<button data-s="${i}"><b>${s[0]}</b><br><span class="mut">${s[2]}</span><br><span class="mut">Пн–Сб 08:00–18:00</span></button>`).join('')}</div><div id="map"></div></div>`;
if(!window.L){$('#map').innerHTML='<div class="empty">Карта недоступна без інтернету</div>';return}
const m=L.map('map').setView([49,31],6);L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap contributors'}).addTo(m);
setTimeout(()=>m.invalidateSize(),200);const mk=shops.map(s=>L.marker(s[1]).addTo(m).bindPopup(`<b>FishShop ${s[0]}</b><br>${s[2]}`));
$$('[data-s]').forEach(b=>b.onclick=()=>{const i=+b.dataset.s;m.flyTo(shops[i][1],12);mk[i].openPopup()})}

shell();badges();({home,catalog,product,cart:cartPage,map:mapPage,spots(){}})[page]();
