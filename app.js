{
const $=id=>document.getElementById(id), KEY='jawla1';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const svg=d=>`<svg class="i" viewBox="0 0 24 24"><path d="${d}"/></svg>`;
const HEART='M12 20C5 15 3 12 3 8.500a4.500 4.500 0 0 1 9-1.500 4.500 4.500 0 0 1 9 1.500C21 12 19 15 12 20z'.replace(/\.500/g,'.5');
const pick=a=>a[Math.floor(Math.random()*a.length)];
const norm=s=>s.toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[\u064b-\u0652]/g,'');
// الحالة: تُحفظ في الجهاز، وتعود كما هي إذا تحدّثت الصفحة
const S=Object.assign({seen:{},fav:{},places:[],toured:{},notes:[],alert:'',asked:'',cur:'istanbul',free:null,kind:'',cat:'',mins:0,run:null,draft:''},read());
function read(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return{}}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}}
const native=window.JawlaApp||null; // جسر تطبيق أندرويد
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
let tt;function toast(msg,label,fn){$('toast').textContent=msg;if(label){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{fn();$('toast').hidden=true};$('toast').append(b)}$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,label?6000:2600)}
const site=id=>SITES.find(s=>s.id===id);
const chips=(el,items,cur,on)=>{el.innerHTML=items.map(([v,t])=>`<button data-v="${v}" aria-pressed="${String(v)===String(cur)}">${t}</button>`).join('');el.onclick=e=>{const b=e.target.closest('button');if(b)on(b.dataset.v)}};

/* ---------- الكرة ---------- */
const cv=$('globe'),cx=cv.getContext('2d');let land=null,W=0,zoom=1,anim=0;
const proj=d3.geoOrthographic().clipAngle(90).precision(.5),path=d3.geoPath(proj,cx);
const here=()=>S.free||PLACES.find(p=>p.id===S.cur)||PLACES[0];
const shown=()=>PLACES.filter(p=>!S.kind||p.kind===S.kind);
function sun(){const n=Date.now()/864e5-10957.5,r=Math.PI/180,g=(357.529+.98560028*n)*r,l=(280.459+.98564736*n+1.915*Math.sin(g)+.02*Math.sin(2*g))*r,e=23.439*r;
 const ra=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l))/r,dec=Math.asin(Math.sin(e)*Math.sin(l))/r,gmst=(280.46062+360.98564737*n)%360;return[((ra-gmst)%360+540)%360-180,dec]}
function draw(){if(!W)return;const R=W/2-3,p=here(),s=sun();proj.translate([W/2,W/2]).scale(R*zoom);cx.clearRect(0,0,W,W);cx.save();cx.beginPath();cx.arc(W/2,W/2,R,0,7);cx.clip();
 const g=cx.createRadialGradient(W*.35,W*.3,R*.1,W/2,W/2,R*1.05);g.addColorStop(0,'#3fb3bd');g.addColorStop(1,'#157786');cx.fillStyle=g;cx.fillRect(0,0,W,W);
 cx.beginPath();path(d3.geoGraticule10());cx.strokeStyle='#ffffff26';cx.lineWidth=1;cx.stroke();
 if(land){cx.beginPath();path(land);cx.fillStyle='#f3d7a0';cx.fill();cx.strokeStyle='#b98f4a';cx.lineWidth=.8;cx.stroke()}
 cx.beginPath();path(d3.geoCircle().center([s[0]+180,-s[1]]).radius(90)());cx.fillStyle='#03222c8c';cx.fill();
 const c=proj.invert([W/2,W/2]),vis=q=>q.lat!==undefined&&d3.geoDistance([q.lon,q.lat],c)<1.5;
 for(const q of shown())if(vis(q)){const[x,y]=proj([q.lon,q.lat]);cx.beginPath();cx.arc(x,y,5,0,7);cx.fillStyle='#fff';cx.fill();cx.strokeStyle='#084753';cx.lineWidth=2;cx.stroke()}
 if(vis(p)){const[x,y]=proj([p.lon,p.lat]);cx.beginPath();cx.moveTo(x,y);cx.bezierCurveTo(x-22,y-24,x-15,y-44,x,y-44);cx.bezierCurveTo(x+15,y-44,x+22,y-24,x,y);cx.fillStyle='#ff6847';cx.fill();cx.strokeStyle='#5a1505';cx.lineWidth=1.5;cx.stroke();cx.beginPath();cx.arc(x,y-29,6,0,7);cx.fillStyle='#fff';cx.fill();
  cx.font='700 23px Markazi';cx.textAlign='center';cx.direction='rtl';cx.lineWidth=5;cx.lineJoin='round';cx.strokeStyle='#052930';const m=cx.measureText(p.name).width/2+6,tx=Math.max(m,Math.min(W-m,x));cx.strokeText(p.name,tx,y+24);cx.fillStyle='#fff';cx.fillText(p.name,tx,y+24)}
 cx.restore()}
const ro=new ResizeObserver(()=>{const w=cv.clientWidth;if(!w)return;const d=Math.min(devicePixelRatio||1,2.5);W=w;cv.width=cv.height=Math.round(w*d);cx.setTransform(cv.width/w,0,0,cv.width/w,0,0);draw()});ro.observe(cv);
function fly(p){cancelAnimationFrame(anim);if(p.lat===undefined)return draw();const a=proj.rotate(),b=[-p.lon,-Math.max(-60,Math.min(60,p.lat-6))],dl=((b[0]-a[0])%360+540)%360-180,t0=performance.now(),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
 if(still){proj.rotate([b[0],b[1]]);return draw()}
 const f=t=>{const k=Math.min(1,Math.max(0,t-t0)/900),e=k<.5?4*k**3:1-((2-2*k)**3)/2;proj.rotate([a[0]+dl*e,a[1]+(b[1]-a[1])*e]);draw();if(k<1)anim=requestAnimationFrame(f)};anim=requestAnimationFrame(f)}
let dn=null;
cv.onpointerdown=e=>{cancelAnimationFrame(anim);dn={x:e.offsetX,y:e.offsetY,r:proj.rotate(),m:0};cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(!dn)return;const dx=e.offsetX-dn.x,dy=e.offsetY-dn.y;if(Math.hypot(dx,dy)>7)dn.m=1;if(dn.m){const k=57.3/proj.scale();proj.rotate([dn.r[0]+dx*k,Math.max(-85,Math.min(85,dn.r[1]-dy*k))]);draw()}};
cv.onpointercancel=()=>dn=null;
cv.onpointerup=e=>{const d=dn;dn=null;if(!d||d.m)return;const xy=[e.offsetX,e.offsetY];if(Math.hypot(xy[0]-W/2,xy[1]-W/2)>W/2-3)return;const c=proj.invert([W/2,W/2]);let best=null,bd=22;
 for(const q of shown()){if(d3.geoDistance([q.lon,q.lat],c)>1.5)continue;const p=proj([q.lon,q.lat]),k=Math.hypot(p[0]-xy[0],p[1]-xy[1]);if(k<bd){bd=k;best=q}}
 if(best)return go(best);const g=proj.invert(xy);if(g&&isFinite(g[0]))freeGo(g[1],g[0])};
cv.onkeydown=e=>{const m={ArrowLeft:[10,0],ArrowRight:[-10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];if(m){e.preventDefault();const r=proj.rotate();proj.rotate([r[0]+m[0],Math.max(-85,Math.min(85,r[1]+m[1]))]);draw()}};
$('zin').onclick=()=>{zoom=Math.min(6,zoom*1.5);draw()};$('zout').onclick=()=>{zoom=Math.max(1,zoom/1.5);draw()};
function freeGo(lat,lon){const on=land&&d3.geoContains(land,[lon,lat]);S.free={id:'f'+lat.toFixed(2)+','+lon.toFixed(2),name:on?'نقطة على اليابسة':'نقطة في البحر',land:`${Math.abs(lat).toFixed(2)}° ${lat<0?'جنوبًا':'شمالًا'}، ${Math.abs(lon).toFixed(2)}° ${lon<0?'غربًا':'شرقًا'}`,lat,lon,blurb:on?'لا نعرف ما هنا، وهذا أجمل ما فيها. ابدأ بصورة القمر الصناعي أو بالتضاريس.':'ماء من كل جهة. جرّب السفن والرياح لترى ما يمر من هنا.'};save();card();draw()}
function go(p){if(!PLACES.includes(p))S.free=p;else{S.free=null;S.cur=p.id}save();card();fly(p)}
function lensUrls(p){return p.lat===undefined?'':LENSES.filter(l=>!(l[0]==='gmaps'&&p.name==='نقطة في البحر')).map(([id,t,d,u])=>`<a href="${esc(u(p.lat,p.lon,p.z))}" data-s="${id}" target="_blank" rel="noopener">${svg(d)}${t}</a>`).join('')}
const nameUrls=p=>NAMED.map(([id,t,d,u])=>`<a href="${esc(u(encodeURIComponent(p.q||p.name)))}" ${id?`data-s="${id}"`:''} target="_blank" rel="noopener">${svg(d)}${t}</a>`).join('');
function card(){const p=here(),at=p.lat!==undefined,s=sun(),day=at&&d3.geoDistance([p.lon,p.lat],s)<Math.PI/2,kept=S.places.some(q=>q.id===p.id);
 const time=p.tz?new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn',{timeZone:p.tz,weekday:'long',hour:'numeric',minute:'2-digit'}).format(new Date()):'';
 $('card').innerHTML=`<h2>${esc(p.name)}</h2><div class="meta"><span>${esc(p.land)}</span>${time?`<span>${time}</span>`:''}${at?`<span>${day?'الشمس فوق أفقه الآن':'الليل عنده الآن'}</span>`:''}</div><p class="b">${esc(p.blurb)}</p><div class="acts"><button class="btn" id="rnd">فاجئني بمكان</button><button class="btn q" id="keep">${kept?'محفوظ في دفتري':'احفظ المكان'}</button></div>`;
 $('lh').textContent='بمَ تنظر إلى '+p.name+'؟';$('lens').innerHTML=lensUrls(p);$('lens').hidden=$('ls').hidden=!at;const anon=/^f/.test(p.id);$('named').innerHTML=anon?'':nameUrls(p);$('nh').hidden=anon;$('nh').textContent='ابحث عن «'+p.name+'» في';
 $('rnd').onclick=surprise;$('keep').onclick=()=>{const i=S.places.findIndex(q=>q.id===p.id);i<0?S.places.unshift({...p}):S.places.splice(i,1);save();card();toast(i<0?'حُفظ المكان في دفترك':'أزيل المكان من دفترك')}}
function surprise(){const c=here();go(pick(shown().filter(p=>p.id!==c.id)))}
function kinds(){chips($('kinds'),[['','الكل'],...Object.entries(KINDS)],S.kind,v=>{S.kind=v;save();kinds();draw()})}
/* ---------- البحث عن أي اسم ---------- */
// فهرس مدن داخل التطبيق، ثم Open-Meteo للقرى وويكيبيديا للمعالم إن وُجد اتصال، ثم الاسم نفسه إن لم يُعرف له موضع
const flat=t=>norm(t).normalize('NFD').replace(/[\u0300-\u036f\u0640]/g,'').replace(/[^\p{L}\p{N} ]/gu,' ').replace(/\s+/g,' ').trim();
const NET=!window.claude;let gz=null,hits=[],seq=0,pend=null,wait=0;
const land_=(cc,l='ar')=>{try{return new Intl.DisplayNames([l],{type:'region'}).of(cc)}catch{return cc}};
const gazette=()=>gz||=fetch('lib/cities.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{j.keys=j.rows.map(c=>[flat(c[0]),...(c[1]?c[1].split('|').map(flat):[])]);j.lands=Object.keys(j.caps).map(cc=>[cc,flat(land_(cc)),flat(land_(cc,'en'))]);return j}).catch(e=>{gz=null;throw e});
const cityOf=(g,c,name)=>({id:'g'+c[2]+','+c[3],name,land:land_(c[4]),lat:c[2],lon:c[3],tz:g.tz[c[5]],blurb:c[6]?`يسكنها نحو ${c[6].toLocaleString('en')} نسمة بحسب GeoNames.`:'موضع من فهرس GeoNames.'});
function local(g,v){const ex=[],pre=[],inn=[];
 for(const[cc,a,e]of g.lands)if(a===v||e===v||(v.length>2&&(a.startsWith(v)||e.startsWith(v)))){const c=g.rows[g.caps[cc]],p=cityOf(g,c,land_(cc));p.id='c'+cc;p.land='دولة';p.blurb='الكرة الآن على '+(c[1].split('|')[0]||c[0])+'. اضغط على أي موضع حولها لتتابع.';p.z=6;(a===v||e===v?ex:pre).push(p)}
 for(let i=0;i<g.rows.length&&ex.length<5;i++){const k=g.keys[i];let m=-1,t=3;for(let n=0;n<k.length;n++){const q=k[n]===v?(n<2?0:.5):k[n]==='ال'+v?1:k[n].startsWith(v)?1:v.length>3&&k[n].includes(' '+v)?2:3;if(q<t){t=q;m=n}}
  if(t===3||(t===1&&pre.length>5)||(t===2&&inn.length>3))continue;const c=g.rows[i],ar=c[1]?c[1].split('|'):[],p=cityOf(g,c,m>0?ar[m-1]:ar[0]||c[0]);p.s=t;[ex,pre,inn][Math.floor(t)].push(p)}
 return[...ex,...pre,...inn]}
const J=async u=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),8000);try{const r=await fetch(u,{signal:c.signal});if(!r.ok)throw 0;return await r.json()}finally{clearTimeout(t)}};
async function towns(t){const j=await J('https://geocoding-api.open-meteo.com/v1/search?count=6&language=ar&format=json&name='+encodeURIComponent(t));return(j.results||[]).map(x=>({id:'g'+x.latitude+','+x.longitude,name:x.name,land:[x.admin1,x.country].filter(Boolean).join('، '),lat:x.latitude,lon:x.longitude,tz:x.timezone,blurb:x.population?`يسكنها نحو ${x.population.toLocaleString('en')} نسمة بحسب GeoNames.`:'موضع من فهرس GeoNames.'}))}
async function wiki(t){const l=/[\u0600-\u06ff]/.test(t)?'ar':'en',j=await J(`https://${l}.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&generator=search&gsrlimit=8&prop=pageprops%7Cdescription&ppprop=wikibase_item&gsrsearch=`+encodeURIComponent(t));
 const ps=(j.query?.pages||[]).sort((a,b)=>a.index-b.index).filter(p=>p.pageprops?.wikibase_item&&!/توضيح|^قائمة|disambiguation|^List of/.test(p.title));if(!ps.length)return[];
 const w=await J('https://www.wikidata.org/w/api.php?action=query&format=json&formatversion=2&origin=*&prop=coordinates&colimit=max&titles='+ps.map(p=>p.pageprops.wikibase_item).join('%7C')),at={};
 for(const p of w.query?.pages||[]){const c=p.coordinates?.find(c=>(c.globe||'earth')==='earth');if(c)at[p.title]=c}
 return ps.filter(p=>at[p.pageprops.wikibase_item]).map(p=>{const c=at[p.pageprops.wikibase_item];return{id:'w'+p.pageid+l,name:p.title,land:p.description||'من ويكيبيديا',lat:c.lat,lon:c.lon,blurb:'موضعه من ويكيبيديا. اقرأ عنه من زر ويكيبيديا في الأسفل.'}})}
const byName=t=>({id:'n'+t,name:t,q:t,land:'بحث بالاسم',blurb:'لا نعرف له موضعًا على الكرة، لكن يمكنك أن تجول فيه بالاسم عبر هذه المواقع.'});
function merge(list,v){const o=[];for(const p of list)if(!o.some(q=>flat(q.name)===flat(p.name)&&Math.hypot(q.lat-p.lat,q.lon-p.lon)<.3))o.push(p);const k=p=>{if(p.s===.5)return .5;const n=flat(p.name);return n===v?0:n==='ال'+v?1:/^(معركة|غزوة|حصار|مذبحة) /.test(p.name)?3:2};return o.map((p,i)=>[k(p),i,p]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2]).slice(0,9)}
function paint(t,busy){$('hits').hidden=!t;if(!t)return;$('hits').innerHTML=hits.map((p,i)=>`<button data-i="${i}"><b>${esc(p.name)}</b> <span>${esc(p.land)}</span></button>`).join('')+(busy?'<p>يبحث في العالم…</p>':'')+`<button data-i="n">جُل في «${esc(t)}» بالاسم</button>`}
function find(){const t=$('q').value.trim(),v=flat(t),n=++seq;clearTimeout(wait);if(!v){hits=[];paint('');return pend=null}
 const cur=PLACES.filter(p=>flat(p.name+' '+p.land).includes(v)).slice(0,4);hits=merge(cur,v);paint(t,true);
 const a=gazette().then(g=>local(g,v)).catch(()=>[]).then(l=>{if(n===seq){hits=merge([...cur,...l],v);paint(t,NET)}return l});
 const b=NET&&v.length>1?new Promise(ok=>wait=setTimeout(ok,450)).then(()=>n!==seq?[]:Promise.all([towns(t).catch(()=>[]),wiki(t).catch(()=>[])]).then(x=>x.flat())):Promise.resolve([]);
 return pend=Promise.all([a,b]).then(([l,o])=>{if(n!==seq)return;hits=merge([...cur,...l,...o],v);paint(t,false)})}
function choose(i){const t=$('q').value.trim();if(!t)return;const p=hits[i]||byName(t);$('q').value='';seq++;clearTimeout(wait);hits=[];paint('');$('q').blur();go(p.id&&PLACES.find(q=>q.id===p.id)||p)}
$('q').oninput=find;$('q').onfocus=()=>gazette().catch(()=>{});
$('hits').onclick=e=>{const b=e.target.closest('[data-i]');if(b)choose(b.dataset.i)};
$('q').onkeydown=async e=>{if(e.key==='Escape')$('hits').hidden=true;if(e.key!=='Enter')return;const v=flat($('q').value);const n=seq;await pend;if(n!==seq)return;const same=hits.filter(p=>flat(p.name)===v);if(!hits.length||same.length===1)choose(hits.indexOf(same[0]));else $('q').blur()};
// كل فتح لموقع يُحسب زيارة
document.addEventListener('click',e=>{const a=e.target.closest('a[data-s]');if(a){S.seen[a.dataset.s]=today();save();setTimeout(()=>{sites();log()},50)}});

/* ---------- المواقع ---------- */
let open=null;
function sites(){const q=norm($('sq').value.trim()),n=Object.keys(S.seen).length;$('scount').textContent=n?`زرت ${n} من 30`:'لم تبدأ بعد. افتح أول باب.';
 chips($('cats'),[['','الكل'],['fav','المفضلة'],['new','لم أزرها'],...Object.entries(CATS)],S.cat,v=>{S.cat=v;save();sites()});
 const r=SITES.filter(s=>(!q||norm(s.name+s.dom+s.desc).includes(q))&&(!S.cat||(S.cat==='fav'?S.fav[s.id]:S.cat==='new'?!S.seen[s.id]:s.cat===S.cat)));
 $('list').innerHTML=r.map(s=>`<article class="site"><div class="top"><div><h3>${s.name}</h3><span class="dom">${s.dom}</span></div><button class="ic" data-f="${s.id}" aria-pressed="${!!S.fav[s.id]}" aria-label="تفضيل ${s.name}">${svg(HEART)}</button><a class="btn" data-s="${s.id}" href="${s.url}" target="_blank" rel="noopener" aria-label="افتح ${s.name}">افتح</a></div><p>${s.desc} ${S.seen[s.id]?'<span class="seen">زرته</span>':''}</p><details data-d="${s.id}" ${open===s.id?'open':''}><summary>ماذا أفعل فيه؟</summary><ol>${s.steps.map(([t,u])=>`<li>${u?`<a data-s="${s.id}" href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`:t}</li>`).join('')}</ol></details></article>`).join('')||`<p style="padding-block:24px">${S.cat==='fav'?'لا مفضلة بعد. اضغط على القلب بجانب أي موقع.':'لا نتيجة. جرّب كلمة أخرى أو اختر «الكل».'}</p>`;
 $('list').querySelectorAll('details').forEach(d=>d.ontoggle=()=>{if(d.open)open=d.dataset.d;else if(open===d.dataset.d)open=null})}
$('sq').oninput=sites;$('list').onclick=e=>{const b=e.target.closest('[data-f]');if(b){const k=b.dataset.f;S.fav[k]?delete S.fav[k]:S.fav[k]=1;save();sites()}};

/* ---------- الجولات ---------- */
function tours(){const r=S.run&&TOURS.find(t=>t.id===S.run.id);$('tpick').hidden=!!r;$('trun').hidden=!r;
 if(!r){chips($('mins'),[[0,'أي وقت'],[5,'5 دقائق'],[15,'15 دقيقة'],[20,'20 دقيقة']],S.mins,v=>{S.mins=+v;save();tours()});
  $('tlist').innerHTML=TOURS.filter(t=>!S.mins||t.min===S.mins).map(t=>`<button class="tour" data-t="${t.id}"><b>${t.min}<small>دقيقة</small></b><span><h3>${t.name}</h3>${t.desc}<br><span style="color:var(--dim)">${t.stops.length} محطات${S.toured[t.id]?'، أتممتها':''}</span></span></button>`).join('');return}
 const n=r.stops.length,i=S.run.i;
 if(i>=n){$('trun').innerHTML=`<h2>أتممت «${r.name}»</h2><div class="bar"><i style="width:100%"></i></div><p>ما أغرب شيء رأيته؟ دوّنه قبل أن تنساه.</p><div class="acts" style="margin-top:14px"><a class="btn" href="#log" id="tn">اكتب في دفتري</a><button class="btn q" id="tq">جولة أخرى</button></div>`;$('tn').onclick=()=>{S.run=null;save()};$('tq').onclick=()=>{S.run=null;save();tours()};return}
 const[sid,k]=r.stops[i],s=site(sid),st=s.steps[k],next=s.steps[k+1];
 $('trun').innerHTML=`<h2>${r.name}</h2><div class="bar"><i style="width:${i/n*100}%"></i></div><p style="color:var(--dim)">المحطة ${i+1} من ${n}</p><div id="stop"><h3>${s.name}</h3><span class="dom">${s.dom}</span><p>${st[0]}${next&&!next[1]?'. ثم '+next[0]:''}.</p><a class="btn" data-s="${sid}" href="${esc(st[1])}" target="_blank" rel="noopener">افتح المحطة</a></div><div class="acts"><button class="btn" id="tx">${i+1<n?'المحطة التالية':'أنهِ الجولة'}</button>${i?'<button class="btn q" id="tp">السابقة</button>':''}<button class="btn q" id="tq">اخرج من الجولة</button></div>`;
 $('tx').onclick=()=>{S.run.i++;if(S.run.i>=n)S.toured[r.id]=today();save();tours();log()};if(i)$('tp').onclick=()=>{S.run.i--;save();tours()};$('tq').onclick=()=>{S.run=null;save();tours()}}
$('tlist').onclick=e=>{const b=e.target.closest('[data-t]');if(b){S.run={id:b.dataset.t,i:0};save();tours();scrollTo(0,0)}};

/* ---------- الدفتر ---------- */
const when=t=>new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn',{day:'numeric',month:'long',year:'numeric',hour:'numeric',minute:'2-digit'}).format(t);
function log(){$('nums').innerHTML=[[Object.keys(S.seen).length+'/30','موقعًا زرته'],[Object.keys(S.toured).length+'/'+TOURS.length,'جولات أتممتها'],[S.notes.length,'اكتشافات دونتها']].map(([b,t])=>`<div><b dir="ltr" style="text-align:right">${b}</b>${t}</div>`).join('');
 $('saved').innerHTML=S.places.map((p,i)=>`<button data-i="${i}">${esc(p.name)}${p.tz?'':' '+esc(p.land)}</button>`).join('')||'<p style="color:var(--dim)">احفظ مكانًا من الكرة فيظهر هنا.</p>';
 $('notes').innerHTML=S.notes.map((n,i)=>`<div class="note"><div><p>${esc(n.t)}</p><small>${when(n.d)}</small></div><button class="ic" data-x="${i}" aria-label="احذف">${svg('M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13')}</button></div>`).join('')}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.find'))$('hits').hidden=true});
$('saved').onclick=e=>{const b=e.target.closest('[data-i]');if(b){const p=S.places[b.dataset.i];go(PLACES.find(q=>q.id===p.id)||p);location.hash='map'}};
$('ntext').oninput=()=>{S.draft=$('ntext').value;save()};
$('nform').onsubmit=e=>{e.preventDefault();const t=$('ntext').value.trim();if(!t)return $('ntext').focus();S.notes.unshift({t,d:Date.now()});S.draft=$('ntext').value='';save();log();toast('أضيف إلى دفترك')};
$('notes').onclick=e=>{const b=e.target.closest('[data-x]');if(b){const i=+b.dataset.x,n=S.notes.splice(i,1)[0];save();log();toast('حُذف الاكتشاف','تراجع',()=>{S.notes.splice(i,0,n);save();log()})}};
$('copy').onclick=async()=>{const t='دفتر اكتشافاتي في «جولة»\n\nالأماكن: '+(S.places.map(p=>p.name+'، '+p.land).join(' | ')||'لا شيء')+'\n\n'+S.notes.map(n=>when(n.d)+'\n'+n.t).join('\n\n');try{await navigator.clipboard.writeText(t);toast('نُسخ الدفتر')}catch{$('ntext').value=t;$('ntext').select();toast('تعذّر النسخ. النص محدد في الخانة، انسخه يدويًا')}};

/* ---------- التنبيه اليومي ---------- */
const ASK='هل تريد أن تأخذ جولة؟';
const p2=n=>String(n).padStart(2,'0');
const nice=t=>{const[h,m]=t.split(':').map(Number);return `${h%12||12}:${p2(m)} ${h<12?'ص':'م'}`};
function bell(){$('belltxt').textContent=S.alert?'كل يوم '+nice(S.alert):'التنبيه اليومي';$('aoff').hidden=!S.alert}
function stamps(t){const[h,m]=t.split(':').map(Number),d=new Date();if(d.getHours()*60+d.getMinutes()>=h*60+m)d.setDate(d.getDate()+1);d.setHours(h,m,0,0);const f=x=>`${x.getFullYear()}${p2(x.getMonth()+1)}${p2(x.getDate())}T${p2(x.getHours())}${p2(x.getMinutes())}00`;return[f(d),f(new Date(+d+9e5))]}
function links(){const t=$('atime').value;if(!t)return;const[a,b]=stamps(t),tz=Intl.DateTimeFormat().resolvedOptions().timeZone;$('gcal').href='https://calendar.google.com/calendar/render?action=TEMPLATE&'+new URLSearchParams({text:ASK,dates:a+'/'+b,ctz:tz,recur:'RRULE:FREQ=DAILY',details:'افتح تطبيق «جولة» واختر وجهة اليوم.'})}
$('bell').onclick=()=>{$('atime').value=S.alert||'20:30';$('amsg').textContent='';links();$('aweb').hidden=!!native;$('adlg').showModal()};
$('atime').oninput=links;$('aclose').onclick=()=>$('adlg').close();
function setAlert(){const t=$('atime').value;if(!t){$('amsg').textContent='اختر الوقت أولًا.';return false}S.alert=t;const[h,m]=t.split(':').map(Number),d=new Date();S.asked=d.getHours()*60+d.getMinutes()>=h*60+m?today():'';save();bell();native?.setDaily(h,m);return true}
$('asave').onclick=()=>{if(setAlert()){$('adlg').close();toast(native?'سيصلك التنبيه كل يوم '+nice(S.alert):'حُفظ الوقت. يظهر السؤال هنا عند فتح التطبيق')}};
$('gcal').onclick=()=>setAlert();
$('aoff').onclick=()=>{S.alert='';save();bell();native?.cancelDaily();$('adlg').close();toast(native?'أُوقف التنبيه':'أُوقف هنا. احذف الموعد من تقويمك إن كنت أضفته')};
function check(){if(!S.alert||S.asked===today())return;const[h,m]=S.alert.split(':').map(Number),d=new Date();if(d.getHours()*60+d.getMinutes()>=h*60+m)$('ask').hidden=false}
const answered=()=>{S.asked=today();save();$('ask').hidden=true};
function take(){answered();location.hash='map';show();S.kind='';kinds();surprise();scrollTo(0,0)}
$('askyes').onclick=take;$('askno').onclick=answered;
// ملف التقويم: داخل Claude يُحفظ عبر أداته، وفي الموقع العام يُنزَّل مباشرة
function icsText(){const[a,b]=stamps(S.alert),u=new Date().toISOString().replace(/[-:]|\.\d+/g,'');
 return['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Jawla//AR','BEGIN:VEVENT','UID:jawla-daily@jawla','DTSTAMP:'+u,'DTSTART:'+a,'DTEND:'+b,'RRULE:FREQ=DAILY','SUMMARY:'+ASK,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+ASK,'TRIGGER:PT0S','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n')}
function icsOn(put){$('ics').hidden=false;$('ics').onclick=async()=>{if(!setAlert())return;try{await put(icsText());$('amsg').textContent='افتح الملف ليُضاف الموعد إلى تقويمك.'}catch{$('amsg').textContent='لم يُحفظ الملف. جرّب تقويم Google.'}}}
const open_=!native&&!window.claude&&/(^localhost|\.github\.io)$/.test(location.hostname);
if(!native&&window.claude?.use)claude.use('downloads').then(dl=>dl&&icsOn(data=>dl.save({filename:'jawla-daily.ics',data}))).catch(()=>{});
if(open_){icsOn(t=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/calendar'}));a.download='jawla-daily.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3)});
 navigator.serviceWorker?.register('sw.js').catch(()=>{});
 // التثبيت على الشاشة الرئيسية
 let ev=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;$('inst').hidden=false});addEventListener('appinstalled',()=>$('inst').hidden=true);
 $('inst').onclick=async()=>{if(!ev)return;ev.prompt();await ev.userChoice;ev=null;$('inst').hidden=true}}

/* ---------- التنقل والبدء ---------- */
const VIEWS=['map','sites','tours','log'];
function show(){let h=location.hash.slice(1);if(h==='now'){history.replaceState(null,'','#map');h='map';setTimeout(take,300)}const v=VIEWS.includes(h)?h:'map';for(const x of VIEWS)$('v-'+x).hidden=x!==v;document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));if(v==='log')log();if(v==='sites')sites();if(v==='tours')tours()}
addEventListener('hashchange',()=>{show();scrollTo(0,0)});
$('ntext').value=S.draft;kinds();card();const p0=here();proj.rotate([-p0.lon,-Math.max(-60,Math.min(60,p0.lat-6))]);show();bell();check();
setInterval(()=>{check();if(!$('v-map').hidden&&!dn){draw();const t=$('card').querySelector('.meta');if(t&&document.activeElement?.closest?.('#card')==null)card()}},30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
Promise.all([400,600,700].map(w=>document.fonts.load(w+' 20px Markazi','جولة'))).then(draw).catch(()=>{});
fetch('lib/land.json').then(r=>r.json()).then(j=>{land=topojson.feature(j,j.objects.land);draw()}).catch(()=>toast('تعذّر تحميل اليابسة. أعد فتح الصفحة'));
}
