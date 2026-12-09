(()=>{
const U=()=>ls.get('fs_users',[]),SP=()=>ls.get('fs_spots',[]),save=v=>ls.set('fs_spots',v);
const me=()=>U().find(u=>u.id==ls.get('fs_user',0))||null;
const FISH=['щука','окунь','короп','карась','лящ','сом','судак','білий амур'];
const H=async s=>{const b=new TextEncoder().encode('fishshop:'+s);if(!crypto.subtle)return btoa(String.fromCharCode(...b));return[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('')};
document.title='Карта кльову — FishShop';
app.innerHTML=`<div class="bar"><h1 style="margin:0">🐟 Карта кльову</h1><div id="auth"></div></div>
<div class="bar"><div class="fl"><select id="ff"><option value="">Усі види риби</option>${FISH.map(f=>`<option>${f}</option>`).join('')}</select><select id="fd"><option value="0">Весь час</option><option value="7">За останні 7 днів</option><option value="30">За місяць</option></select><label><input type="checkbox" id="fo"> Лише мої</label></div><span class="mut" id="hint"></span></div><div id="sm"></div>
<dialog id="au"><form id="af"><h2 id="at"></h2><input name="nick" placeholder="Нікнейм" maxlength="20"><input name="email" type="email" placeholder="Email" required><input name="pw" type="password" placeholder="Пароль (від 6 символів)" minlength="6" required><p class="err" id="ae"></p><button class="btn">Продовжити</button><button type="button" class="btn alt" id="ax">Закрити</button><p class="mut" id="sw" style="cursor:pointer;margin:0"></p></form></dialog>
<dialog id="sf"><form id="fm2"><h2 id="ft"></h2><input name="title" placeholder="Назва водойми / місця" required maxlength="80"><textarea name="desc" rows="3" maxlength="500" placeholder="Умови: глибина, течія, дно…"></textarea><div class="fl">${FISH.map(f=>`<label><input type="checkbox" name="fish" value="${f}">${f}</label>`).join('')}</div><input name="gear" maxlength="200" placeholder="Снасть та наживка"><select name="pid"><option value="">Товар з нашого магазину (необов'язково)</option>${PRODUCTS.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select><label class="fl"><input type="checkbox" name="priv"> Видима лише мені (щоденник)</label><p class="mut" id="co2"></p><p class="err" id="fe"></p><button class="btn">Зберегти</button><button type="button" class="btn alt" id="fx">Скасувати</button></form></dialog>
<dialog id="pf"></dialog>`;
const OSM=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap contributors'});
const SAT=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'Tiles © Esri'});
const m=L.map('sm',{layers:[OSM]}).setView([49,31],6);L.control.layers({'Карта':OSM,'Супутник':SAT}).addTo(m);
const cl=L.markerClusterGroup();m.addLayer(cl);setTimeout(()=>m.invalidateSize(),200);
const need=()=>{if(me())return true;setMode(0);$('#au').showModal();return false};
function pop(id){const s=SP().find(x=>x.id==id),u=me(),p=s.pid&&byId(s.pid),lk=u&&s.likes.includes(u.id);
return`<div class="sp"><h3>${esc(s.title)}${s.priv?' 🔒':''}</h3><div class="mut">👤 ${esc(s.nick)} · ${new Date(s.ts).toLocaleDateString('uk-UA')}</div>${s.desc?`<p>${esc(s.desc)}</p>`:''}<div>${s.fish.map(f=>`<span class="tg">${esc(f)}</span>`).join('')}</div>${s.gear?`<p><b>Снасть/наживка:</b> ${esc(s.gear)}</p>`:''}${p?`<p>🛒 <a href="product.html?id=${p.id}">${esc(p.name)}</a></p>`:''}<button class="btn ${lk?'alt':''}" data-act="like" data-id="${s.id}">${lk?'✓ Кльов підтверджено':'👍 Підтвердити кльов'} · ${s.likes.length}</button><div class="cm">${s.cm.map(c=>`<p><b>${esc(c.nick)}:</b> ${esc(c.text)}</p>`).join('')}</div>${u?`<form data-id="${s.id}"><input name="t" placeholder="Коментар" maxlength="300" required><button class="btn" style="width:auto;margin:0">OK</button></form>`:'<p class="mut">Увійдіть, щоб коментувати та підтверджувати</p>'}</div>`}
m.on('popupopen',e=>{const el=e.popup.getElement();
el.onclick=ev=>{const b=ev.target.closest('[data-act=like]');if(!b||!need())return;const u=me(),a=SP(),s=a.find(x=>x.id==b.dataset.id);s.likes=s.likes.includes(u.id)?s.likes.filter(x=>x!=u.id):[...s.likes,u.id];save(a);e.popup.setContent(pop(s.id))};
el.onsubmit=ev=>{ev.preventDefault();if(!need())return;const f=ev.target,u=me(),a=SP(),s=a.find(x=>x.id==f.dataset.id),t=f.t.value.trim();if(!t)return;s.cm.push({nick:u.nick,text:t,ts:Date.now()});save(a);e.popup.setContent(pop(s.id))}});
function draw(){const u=me(),f=$('#ff').value,d=+$('#fd').value,o=$('#fo').checked;cl.clearLayers();
SP().filter(s=>(!s.priv||(u&&s.uid==u.id))&&(!f||s.fish.includes(f))&&(!d||Date.now()-s.ts<d*864e5)&&(!o||(u&&s.uid==u.id))).forEach(s=>cl.addLayer(L.marker([s.lat,s.lng]).bindPopup(()=>pop(s.id),{maxWidth:300})))}
['ff','fd','fo'].forEach(i=>$('#'+i).onchange=draw);
m.on('click',e=>{if(need())openForm({lat:+e.latlng.lat.toFixed(5),lng:+e.latlng.lng.toFixed(5)})});
let cur={};
function openForm(s){cur=s;const f=$('#fm2');f.reset();$('#fe').textContent='';$('#ft').textContent=s.id?'Редагувати точку':'Нова точка';$('#co2').textContent=`Координати: ${s.lat}, ${s.lng}`;
if(s.id){f.elements.title.value=s.title;f.desc.value=s.desc;f.gear.value=s.gear;f.pid.value=s.pid||'';f.priv.checked=s.priv;$$('[name=fish]',f).forEach(c=>c.checked=s.fish.includes(c.value))}$('#sf').showModal()}
$('#fx').onclick=()=>$('#sf').close();
$('#fm2').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),fish=f.getAll('fish'),u=me();if(!u)return;if(!fish.length)return $('#fe').textContent='Оберіть хоча б один вид риби';
const d={title:f.get('title').trim(),desc:f.get('desc').trim(),fish,gear:f.get('gear').trim(),pid:+f.get('pid')||0,priv:!!f.get('priv')};
let a=SP();a=cur.id?a.map(s=>s.id==cur.id&&s.uid==u.id?{...s,...d}:s):[...a,{id:Date.now(),uid:u.id,nick:u.nick,ts:Date.now(),lat:cur.lat,lng:cur.lng,likes:[],cm:[],...d}];save(a);$('#sf').close();draw();m.closePopup();toast('Точку збережено ✓')};
let reg=0;function setMode(r){reg=r;$('#at').textContent=r?'Реєстрація':'Вхід';$('#af').nick.hidden=!r;$('#af').nick.required=!!r;$('#ae').textContent='';$('#sw').textContent=r?'Вже є акаунт? Увійти':'Немає акаунту? Зареєструватися'}
$('#sw').onclick=()=>setMode(!reg);$('#ax').onclick=()=>$('#au').close();
$('#af').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),em=f.get('email').trim().toLowerCase(),h=await H(f.get('pw')),us=U(),er=t=>$('#ae').textContent=t;
if(reg){const nick=f.get('nick').trim();if(nick.length<2)return er('Нікнейм від 2 символів');if(us.some(u=>u.email==em))return er('Цей email уже зареєстровано');if(us.some(u=>u.nick.toLowerCase()==nick.toLowerCase()))return er('Нікнейм зайнятий');const u={id:Date.now(),nick,email:em,h};ls.set('fs_users',[...us,u]);ls.set('fs_user',u.id)}
else{const u=us.find(x=>x.email==em&&x.h==h);if(!u)return er('Невірний email або пароль');ls.set('fs_user',u.id)}
$('#au').close();e.target.reset();authBar();draw();toast('Вітаємо!')};
function authBar(){const u=me();$('#auth').innerHTML=u?`<span class="mut">👤 <b>${esc(u.nick)}</b></span> <button class="btn alt" data-a="pf">Мої точки</button> <button class="btn alt" data-a="out">Вийти</button>`:`<button class="btn alt" data-a="in">Увійти</button> <button class="btn" data-a="up">Реєстрація</button>`;$('#hint').textContent=u?'Клікніть по карті, щоб додати точку':'Перегляд відкритий усім. Щоб додати точку — увійдіть'}
$('#auth').onclick=e=>{const a=e.target.dataset.a;if(a=='in'||a=='up'){setMode(a=='up');$('#au').showModal()}if(a=='out'){ls.set('fs_user',0);authBar();draw();m.closePopup()}if(a=='pf')profile()};
function profile(){const u=me(),my=SP().filter(s=>s.uid==u.id);$('#pf').innerHTML=`<h2>Мої точки (${my.length})</h2>${my.map(s=>`<div class="ord"><b>${esc(s.title)}</b>${s.priv?' 🔒':''}<br><span class="mut">${s.fish.map(esc).join(', ')} · 👍 ${s.likes.length}</span><br><button class="btn alt" data-act="go" data-id="${s.id}">На карті</button> <button class="btn alt" data-act="ed" data-id="${s.id}">Редагувати</button> <button class="btn alt" data-act="rm" data-id="${s.id}">Видалити</button></div>`).join('')||'<p class="mut">Ви ще не додали жодної точки.</p>'}<button class="btn" data-act="x">Закрити</button>`;if(!$('#pf').open)$('#pf').showModal()}
$('#pf').onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.act,id=b.dataset.id,s=SP().find(x=>x.id==id);
if(a=='x')$('#pf').close();if(a=='go'){$('#pf').close();m.setView([s.lat,s.lng],15)}if(a=='ed'){$('#pf').close();openForm(s)}
if(a=='rm'&&confirm('Видалити цю точку?')){save(SP().filter(x=>!(x.id==id&&x.uid==me().id)));draw();profile()}};
authBar();draw();
})();
