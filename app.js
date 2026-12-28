{
const $=id=>document.getElementById(id), KEY='jawla1';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const svg=d=>`<svg class="i" viewBox="0 0 24 24"><path d="${d}"/></svg>`;
const HEART='M12 20C5 15 3 12 3 8.500a4.500 4.500 0 0 1 9-1.500 4.500 4.500 0 0 1 9 1.500C21 12 19 15 12 20z'.replace(/\.500/g,'.5');
const pick=a=>a[Math.floor(Math.random()*a.length)];
const norm=s=>s.toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[\u064b-\u0652]/g,'');
// الحالة: تُحفظ في الجهاز، وتعود كما هي إذا تحدّثت الصفحة
const S=Object.assign({seen:{},fav:{},places:[],toured:{},notes:[],alert:'',asked:'',cur:'istanbul',free:null,kind:'',cat:'',mins:0,run:null,draft:'',past:[],tab:'wx'},read());
function read(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return{}}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}}
const RC=(/^#rc-([A-HJ-NP-Z2-9]{8})$/.exec(location.hash)||[])[1]&&/^\/jawla\//.test(location.pathname)?location.hash.slice(4):null;
const native=window.JawlaApp||null; // جسر تطبيق أندرويد
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
let tt;function toast(msg,label,fn){$('toast').textContent=msg;if(label){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{fn();$('toast').hidden=true};$('toast').append(b)}$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,label?6000:2600)}
const site=id=>SITES.find(s=>s.id===id);
const chips=(el,items,cur,on)=>{el.innerHTML=items.map(([v,t])=>`<button data-v="${v}" aria-pressed="${String(v)===String(cur)}">${t}</button>`).join('');el.onclick=e=>{const b=e.target.closest('button');if(b)on(b.dataset.v)}};

/* ---------- الكرة ---------- */
const cv=$('globe'),cx=cv.getContext('2d');let land=null,W=0,zoom=1,anim=0,maxZ=6;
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
 cx.restore();if(RC)steer()}
const ro=new ResizeObserver(()=>{const w=cv.clientWidth;if(!w)return;const d=Math.min(devicePixelRatio||1,2.5);W=w;cv.width=cv.height=Math.round(w*d);cx.setTransform(cv.width/w,0,0,cv.width/w,0,0);draw()});ro.observe(cv);
function fly(p){cancelAnimationFrame(anim);if(p.lat===undefined)return draw();const a=proj.rotate(),b=[-p.lon,-Math.max(-85,Math.min(85,p.lat-(RC?0:6)))],dl=((b[0]-a[0])%360+540)%360-180,t0=performance.now(),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
 if(still){proj.rotate([b[0],b[1]]);return draw()}
 const f=t=>{const k=Math.min(1,Math.max(0,t-t0)/900),e=k<.5?4*k**3:1-((2-2*k)**3)/2;proj.rotate([a[0]+dl*e,a[1]+(b[1]-a[1])*e]);draw();if(k<1)anim=requestAnimationFrame(f)};anim=requestAnimationFrame(f)}
let dn=null;
const fingers=new Map();let pinch=null;const gap=()=>{const[a,b]=[...fingers.values()];return Math.max(20,Math.hypot(a[0]-b[0],a[1]-b[1]))};
cv.addEventListener('pointerdown',e=>{fingers.set(e.pointerId,[e.offsetX,e.offsetY]);if(fingers.size===2){pinch={d:gap(),z:zoom};dn=null}});
cv.addEventListener('pointermove',e=>{if(!fingers.has(e.pointerId))return;fingers.set(e.pointerId,[e.offsetX,e.offsetY]);if(pinch&&fingers.size===2){zoom=Math.max(1,Math.min(maxZ,pinch.z*gap()/pinch.d));draw()}});
for(const t of['pointerup','pointercancel'])cv.addEventListener(t,e=>{fingers.delete(e.pointerId);if(fingers.size<2)pinch=null});
cv.addEventListener('wheel',e=>{if(!RC&&!e.ctrlKey)return;e.preventDefault();zoom=Math.max(1,Math.min(maxZ,zoom*Math.exp(-e.deltaY/400)));draw()},{passive:false});
cv.onpointerdown=e=>{if(fingers.size>1)return;cancelAnimationFrame(anim);dn={x:e.offsetX,y:e.offsetY,r:proj.rotate(),m:0};cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(!dn)return;const dx=e.offsetX-dn.x,dy=e.offsetY-dn.y;if(Math.hypot(dx,dy)>7)dn.m=1;if(dn.m){const k=57.3/proj.scale();proj.rotate([dn.r[0]+dx*k,Math.max(-85,Math.min(85,dn.r[1]-dy*k))]);draw()}};
cv.onpointercancel=()=>dn=null;
cv.onpointerup=e=>{const d=dn;dn=null;if(!d||d.m)return;const xy=[e.offsetX,e.offsetY];if(Math.hypot(xy[0]-W/2,xy[1]-W/2)>W/2-3)return;const c=proj.invert([W/2,W/2]);let best=null,bd=22;
 for(const q of shown()){if(d3.geoDistance([q.lon,q.lat],c)>1.5)continue;const p=proj([q.lon,q.lat]),k=Math.hypot(p[0]-xy[0],p[1]-xy[1]);if(k<bd){bd=k;best=q}}
 if(best)return go(best);const g=proj.invert(xy);if(g&&isFinite(g[0]))freeGo(g[1],g[0])};
cv.onkeydown=e=>{const m={ArrowLeft:[10,0],ArrowRight:[-10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];if(m){e.preventDefault();const r=proj.rotate();proj.rotate([r[0]+m[0],Math.max(-85,Math.min(85,r[1]+m[1]))]);draw()}};
$('zin').onclick=()=>{zoom=Math.min(maxZ,zoom*1.5);draw()};$('zout').onclick=()=>{zoom=Math.max(1,zoom/1.5);draw()};
function freeGo(lat,lon){const on=land&&d3.geoContains(land,[lon,lat]);S.free={id:'f'+lat.toFixed(2)+','+lon.toFixed(2),name:on?'نقطة على اليابسة':'نقطة في البحر',land:`${Math.abs(lat).toFixed(2)}° ${lat<0?'جنوبًا':'شمالًا'}، ${Math.abs(lon).toFixed(2)}° ${lon<0?'غربًا':'شرقًا'}`,lat,lon,blurb:on?'لا نعرف ما هنا، وهذا أجمل ما فيها. ابدأ بصورة القمر الصناعي أو بالتضاريس.':'ماء من كل جهة. جرّب السفن والرياح لترى ما يمر من هنا.'};save();card();draw()}
function go(p){if(!PLACES.includes(p))S.free=p;else{S.free=null;S.cur=p.id}save();card();if(RC&&p.lat!==undefined){tell({name:p.name});zoom=Math.min(maxZ,16000000/Math.max(6000,height(p)))}fly(p)}
function lensUrls(p){return p.lat===undefined?'':LENSES.filter(l=>!(l[0]==='gmaps'&&p.name==='نقطة في البحر')).map(([id,t,d,u])=>`<a href="${esc(u(p.lat,p.lon,p.z))}" data-s="${id}" target="_blank" rel="noopener">${svg(d)}${t}</a>`).join('')}
const nameUrls=p=>NAMED.map(([id,t,d,u])=>`<a href="${esc(u(encodeURIComponent(p.q||p.name)))}" ${id?`data-s="${id}"`:''} target="_blank" rel="noopener">${svg(d)}${t}</a>`).join('');
function card(){const p=here(),at=p.lat!==undefined,s=sun(),day=at&&d3.geoDistance([p.lon,p.lat],s)<Math.PI/2,kept=S.places.some(q=>q.id===p.id);
 const time=p.tz?new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn',{timeZone:p.tz,weekday:'long',hour:'numeric',minute:'2-digit'}).format(new Date()):'';
 $('card').innerHTML=`<h2>${esc(p.name)}</h2><div class="meta"><span>${esc(p.land)}</span>${time?`<span>${time}</span>`:''}${at?`<span>${day?'الشمس فوق أفقه الآن':'الليل عنده الآن'}</span>`:''}</div><p class="b">${esc(p.blurb)}</p><div class="acts">${at?'<button class="btn" id="down">اهبط إليه</button>':''}<button class="btn q" id="keep">${kept?'محفوظ':'احفظ'}</button>${at?'<button class="btn q" id="shr">مشاركة</button>':''}</div>`;
 $('lh').textContent='بمَ تنظر إلى '+p.name+'؟';$('lens').innerHTML=lensUrls(p);$('lens').hidden=$('ls').hidden=!at;const anon=/^f/.test(p.id);$('named').innerHTML=anon?'':nameUrls(p);$('nh').hidden=anon;$('nh').textContent='ابحث عن «'+p.name+'» في';eye(p,at);
 live(p);if(at){$('down').onclick=()=>$('ego').click();$('shr').onclick=()=>share(p)}$('keep').onclick=()=>{const i=S.places.findIndex(q=>q.id===p.id);i<0?S.places.unshift({...p}):S.places.splice(i,1);save();card();toast(i<0?'حُفظ المكان في دفترك':'أزيل المكان من دفترك')}}
/* ---------- مشاركة المكان مع تطبيقات الملاحة ---------- */
const droid=!!native||/Android/i.test(navigator.userAgent),apple=!droid&&/iPhone|iPad|Macintosh/.test(navigator.userAgent);
function navUrls(p){const c=p.lat.toFixed(5)+','+p.lon.toFixed(5),n=encodeURIComponent(p.name.replace(/[()]/g,' '));return[
 droid&&['كل تطبيقات الملاحة في هاتفك',`geo:${c}?q=${c}(${n})`],
 droid&&['مسار',`masar://go?lat=${p.lat.toFixed(5)}&lon=${p.lon.toFixed(5)}&name=${n}`],
 ['خرائط جوجل',`https://www.google.com/maps/dir/?api=1&destination=${c}`],
 ['ويز',`https://waze.com/ul?ll=${c}&navigate=yes`],
 apple&&['خرائط أبل',`https://maps.apple.com/?daddr=${c}`]].filter(Boolean)}
async function copy(t){try{await navigator.clipboard.writeText(t);return true}catch{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();const ok=document.execCommand('copy');a.remove();return ok}}
function share(p){const d=$('sdlg'),c=p.lat.toFixed(5)+','+p.lon.toFixed(5),url='https://www.google.com/maps/search/?api=1&query='+c;
 $('sh').textContent='اذهب إلى '+p.name;
 $('snav').innerHTML=navUrls(p).map(([t,u],i)=>`<a class="btn${i?' q':''}" href="${esc(u)}"${/^https/.test(u)?' target="_blank" rel="noopener"':''}>${t}</a>`).join('');
 $('snav').querySelectorAll('a').forEach(a=>a.onclick=()=>{d.close();
  if(!/^https/.test(a.href))setTimeout(()=>{if(!document.hidden&&document.hasFocus())toast(a.href.startsWith('masar')?'لم يفتح «مسار». تأكد أنه مثبت على هذا الجهاز':'لا يوجد تطبيق ملاحة على هذا الجهاز')},2000)});
 $('ssend').hidden=!native?.share&&!navigator.share;
 $('ssend').onclick=()=>{d.close();const t=p.name+'\n'+url;native?.share?native.share(t):navigator.share({title:p.name,text:p.name,url}).catch(()=>{})};
 $('scopy').onclick=async()=>{d.close();toast(await copy(c)?'نُسخت الإحداثيات':'تعذّر النسخ. الإحداثيات: '+c)};
 $('sclose').onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()};d.showModal()}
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
function paint(t,busy){delete $('hits').dataset.past;$('qd').setAttribute('aria-expanded',false);$('hits').hidden=!t;if(!t)return;$('hits').innerHTML=hits.map((p,i)=>`<button data-i="${i}"><b>${esc(p.name)}</b> <span>${esc(p.land)}</span></button>`).join('')+(busy?'<p>يبحث في العالم…</p>':'')+`<button data-i="n">جُل في «${esc(t)}» بالاسم</button>`}
function find(){const t=$('q').value.trim(),v=flat(t),n=++seq;clearTimeout(wait);if(!v){hits=[];paint('');return pend=null}
 const cur=PLACES.filter(p=>flat(p.name+' '+p.land).includes(v)).slice(0,4);hits=merge(cur,v);paint(t,true);
 const a=gazette().then(g=>local(g,v)).catch(()=>[]).then(l=>{if(n===seq){hits=merge([...cur,...l],v);paint(t,NET)}return l});
 const b=NET&&v.length>1?new Promise(ok=>wait=setTimeout(ok,450)).then(()=>n!==seq?[]:Promise.all([towns(t).catch(()=>[]),wiki(t).catch(()=>[])]).then(x=>x.flat())):Promise.resolve([]);
 return pend=Promise.all([a,b]).then(([l,o])=>{if(n!==seq)return;hits=merge([...cur,...l,...o],v);paint(t,false)})}
function choose(i){const t=$('q').value.trim();if(!t)return;const p=hits[i]||byName(t);remember(p);$('q').value='';seq++;clearTimeout(wait);hits=[];paint('');$('q').blur();go(p.id&&PLACES.find(q=>q.id===p.id)||p)}
// السجل: آخر ما اختاره المستخدم من البحث، خمسة ثم «المزيد»
const keep=p=>PLACES.find(q=>q.id===p.id)||p;
function remember(p){S.past=[{id:p.id,name:p.name,land:p.land,lat:p.lat,lon:p.lon,tz:p.tz,q:p.q,z:p.z,blurb:p.blurb},...S.past.filter(q=>q.id!==p.id)].slice(0,50);save()}
function past(all){seq++;clearTimeout(wait);pend=null;const a=all?S.past:S.past.slice(0,5);$('hits').dataset.past=1;$('hits').hidden=false;$('qd').setAttribute('aria-expanded',true);
 $('hits').innerHTML=a.length?a.map((p,i)=>`<button data-h="${i}"><b>${esc(p.name)}</b> <span>${esc(p.land)}</span></button>`).join('')+(!all&&S.past.length>5?`<button data-h="more">المزيد (${S.past.length-5})</button>`:all||S.past.length<6?'<button data-h="clear">امسح السجل</button>':''):'<p>لا نتائج سابقة بعد. ابحث عن مكان فيُحفظ هنا.</p>'}
const shut=()=>{$('hits').hidden=true;$('qd').setAttribute('aria-expanded',false)};
$('qd').onclick=()=>{if(!$('hits').hidden&&$('hits').dataset.past)return shut();past()};
$('hits').addEventListener('click',e=>{const h=e.target.closest('[data-h]')?.dataset.h;if(h===undefined)return;if(h==='more'){past(true);return $('hits').querySelectorAll('button')[5]?.focus()}if(h==='clear'){const old=S.past;S.past=[];save();shut();return toast('مُسح سجل البحث','تراجع',()=>{S.past=old;save()})}const p=S.past[h];$('q').value='';shut();remember(p);go(keep(p))});
$('hits').onkeydown=e=>{const b=[...$('hits').querySelectorAll('button')],i=b.indexOf(document.activeElement);if(e.key==='ArrowDown'){e.preventDefault();b[Math.min(i+1,b.length-1)]?.focus()}if(e.key==='ArrowUp'){e.preventDefault();i>0?b[i-1].focus():$('q').focus()}if(e.key==='Escape'){shut();$('q').focus()}};
$('q').oninput=find;$('q').onfocus=()=>gazette().catch(()=>{});
$('hits').onclick=e=>{const b=e.target.closest('[data-i]');if(b)choose(b.dataset.i)};
$('q').onkeydown=async e=>{if(e.key==='Escape')shut();if(e.key==='ArrowDown'){e.preventDefault();if(!$('q').value.trim()&&$('hits').hidden)past();return $('hits').querySelector('button')?.focus()}if(e.key!=='Enter')return;const v=flat($('q').value);const n=seq;await pend;if(n!==seq)return;const same=hits.filter(p=>flat(p.name)===v);if(!hits.length||same.length===1)choose(hits.indexOf(same[0]));else $('q').blur()};
// كل فتح لموقع يُحسب زيارة
document.addEventListener('click',e=>{const a=e.target.closest('a[data-s]');if(a){S.seen[a.dataset.s]=today();save();setTimeout(()=>{sites();log()},50)}});

/* ---------- المكان الآن: الطقس، وأحدث الصور، والأكثر خضرة ---------- */
const WX=[[[0],'صحو','sun'],[[1,2],'غائم جزئيًا','part'],[[3],'غائم','cloud'],[[45,48],'ضباب','fog'],[[51,53,55,56,57],'رذاذ','rain'],[[61,63,65,66,67,80,81,82],'مطر','rain'],[[71,73,75,77,85,86],'ثلج','snow'],[[95,96,99],'عواصف رعدية','storm']];
const SUN='M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10M12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M4 20l2-2M18 6l2-2',CLD='M7 18a4 4 0 0 1 0-8 6 6 0 0 1 11-1 4.500 4.500 0 0 1 0 9z'.replace(/\.500/g,'.5'),UP='M7 14a4 4 0 0 1 0-8 6 6 0 0 1 11-1 4.500 4.500 0 0 1 0 9z'.replace(/\.500/g,'.5');
const WI={sun:SUN,part:'M8 3v2M2 9h2M4 5l1 1M12 5l-1 1M5 10a3.500 3.500 0 0 1 6-2M9 20a3.500 3.500 0 0 1 0-7 5 5 0 0 1 9-1 4 4 0 0 1 0 8z'.replace(/\.500/g,'.5'),cloud:CLD,fog:'M4 8h16M4 12h12M8 16h12M4 20h10',rain:UP+'M8 18l-1 3M12 18l-1 3M16 18l-1 3',snow:UP+'M8 19h.01M12 21h.01M16 19h.01',storm:UP+'M13 13l-3 5h4l-3 5'};
const wx=c=>WX.find(w=>w[0].includes(c))||WX[2];
const memo=new Map(),once=(k,f)=>{const m=memo.get(k);if(m&&Date.now()-m.t<18e5)return m.v;const v=f();memo.set(k,{t:Date.now(),v});v.catch(()=>memo.delete(k));return v};
// الخدمات المجانية تتعثر أحيانًا لحظة، فنعيد المحاولة مرتين قبل إظهار الخطأ
const again=async(f,n=2)=>{for(;;)try{return await f()}catch(e){if(!n--)throw e;await new Promise(r=>setTimeout(r,1200))}};
const TABS=[['wx','الطقس 5 أيام'],['sat','أحدث الصور'],['green','الأكثر خضرة']];
let liveKey='',liveT=0;
const ymd=n=>new Date(Date.now()-n*864e5).toISOString().slice(0,10);
const dayName=(d,o)=>new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn',{timeZone:'UTC',...o}).format(new Date(d+'T12:00:00Z'));
const out=(u,t,s)=>`<a class="btn q" ${s?`data-s="${s}"`:''} href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`;
const lens=(id,p)=>LENSES.find(l=>l[0]===id)[3](p.lat,p.lon,p.z);
function live(p){const at=p.lat!==undefined&&!RC;$('live').hidden=!at;if(!at){liveKey='';return}
 const k=p.id+p.name+S.tab;if(k===liveKey)return;liveKey=k;clearTimeout(liveT);
 $('ltabs').innerHTML=TABS.map(([v,t])=>`<button role="tab" data-v="${v}" aria-selected="${v===S.tab}">${t}</button>`).join('');
 const box=$('lbox'),mine=()=>k===liveKey,L={wx:[weather,'windy','الطقس المفصل في Windy'],sat:[pictures,'zoom','صور كل 10 دقائق في Zoom Earth'],green:[greenest,'worldview','خرائط ناسا اليومية']}[S.tab];
 const fail=m=>{box.innerHTML=`<p>${m}</p><div class="acts">${NET?'<button class="btn" id="lre">أعد المحاولة</button>':''}${out(lens(L[1],p),L[2],L[1])}</div>`;if(NET)$('lre').onclick=()=>{liveKey='';live(p)}};
 if(!NET)return fail('البيانات الحية تظهر في الموقع العام وتطبيق أندرويد. ومن هنا تفتحها في موقعها:');
 box.innerHTML='<p class="load">نجلب أحدث البيانات…</p>';
 liveT=setTimeout(()=>L[0](p,box,mine).catch(()=>mine()&&fail('تعذّر جلب البيانات الآن. تحقّق من الاتصال.')),450)}
$('ltabs').onclick=e=>{const b=e.target.closest('[data-v]');if(b){S.tab=b.dataset.v;save();live(here())}};

async function weather(p,box,mine){const j=await once('w'+p.id,()=>again(()=>J(`https://api.open-meteo.com/v1/forecast?latitude=${f4(p.lat)}&longitude=${f4(p.lon)}&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=5`)));if(!mine())return;
 const c=j.current,d=j.daily,n=Math.round;
 box.innerHTML=`<div class="wnow">${svg(WI[wx(c.weather_code)[2]])}<b dir="ltr">${n(c.temperature_2m)}°</b><span>${wx(c.weather_code)[1]} الآن<br>الرياح ${n(c.wind_speed_10m)} كم/س، الرطوبة ${n(c.relative_humidity_2m)}%</span></div><ol class="wx">${d.time.map((t,i)=>{const w=wx(d.weather_code[i]),r=d.precipitation_probability_max[i];return`<li><b>${i?dayName(t,{weekday:'long'}):'اليوم'}</b>${svg(WI[w[2]])}<small>${w[1]}</small><strong dir="ltr">${n(d.temperature_2m_max[i])}°</strong><span dir="ltr">${n(d.temperature_2m_min[i])}°</span><small>${r==null?'':`مطر ${n(r)}%`}</small></li>`}).join('')}</ol><p class="src">من Open-Meteo. <a data-s="windy" href="${esc(lens('windy',p))}" target="_blank" rel="noopener">التفاصيل في Windy</a></p>`}

// صورة من خدمة ناسا GIBS: نصف عرض المنطقة بالدرجات
const box4=(p,h,wide=1)=>{const w=Math.min(20,h*wide/Math.max(.15,Math.cos(p.lat*Math.PI/180)));return[p.lon-w,Math.max(-90,p.lat-h),p.lon+w,Math.min(90,p.lat+h)]};
const gibs=(layer,b,w,h,t,png)=>`https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&SRS=EPSG:4326&STYLES=&LAYERS=${layer}&BBOX=${b.map(f4).join()}&WIDTH=${w}&HEIGHT=${h}&FORMAT=image/${png?'png&TRANSPARENT=true':'jpeg'}${t?'&TIME='+t:''}`;
const pic=(u,cors)=>new Promise((ok,no)=>{const i=new Image();if(cors)i.crossOrigin='anonymous';const t=setTimeout(()=>{i.src='';no(Error('مهلة'))},25000);i.onload=()=>{clearTimeout(t);ok(i)};i.onerror=()=>{clearTimeout(t);no(Error('صورة'))};i.src=u});
function pixels(i,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingEnabled=false;x.drawImage(i,0,0,w,h);return x.getImageData(0,0,w,h).data}
// الأسود الخالص يعني أن القمر لم يمر بعد أو أن المكان في الليل القطبي
const filled=i=>{const d=pixels(i,40,30);let n=0;for(let k=0;k<d.length;k+=4)if(d[k]+d[k+1]+d[k+2]>36)n++;return n/1200};
const stac=(p,q)=>again(()=>J(`https://earth-search.aws.element84.com/v1/search?collections=sentinel-2-l2a&sortby=-properties.datetime&bbox=${[p.lon-.01,p.lat-.01,p.lon+.01,p.lat+.01].map(f4).join()}${q}`),1);
// أحدث اللقطات، فإن كانت كلها غائمة نضيف آخر لقطة صافية مهما قدمت
async function near2(p){const a=await stac(p,'&limit=4'),f=a.features||[];if(f.length&&!f.some(x=>x.properties['eo:cloud_cover']<25)){const b=await stac(p,'&limit=1&query='+encodeURIComponent('{"eo:cloud_cover":{"lt":20}}')).catch(()=>null);f.push(...(b?.features||[]))}return{features:f}}
async function pictures(p,box,mine){
 const b=box4(p,1.5,4/3),day=n=>once('s'+p.id+ymd(n),async()=>{const u=gibs('VIIRS_NOAA20_CorrectedReflectance_TrueColor',b,800,600,ymd(n));const i=await pic(u,true);return{u,d:ymd(n),ok:filled(i)>.6}});
 const [nasa,sen]=await Promise.all([Promise.all([0,1,2,3].map(n=>day(n).catch(()=>null))),once('e'+p.id,()=>near2(p)).catch(()=>null)]);if(!mine())return;
 const got=nasa.filter(x=>x?.ok).slice(0,3),f=(sen?.features||[]).map(x=>({u:x.assets?.thumbnail?.href,d:x.properties?.datetime?.slice(0,10),c:Math.round(x.properties?.['eo:cloud_cover']??0)})).filter(x=>/^https:\/\//.test(x.u||'')&&x.d),clear=f.find(x=>x.c<25),two=[f[0],clear&&clear!==f[0]?clear:null].filter(Boolean);
 if(!got.length&&!two.length){if(nasa.every(x=>!x))throw 0;box.innerHTML=`<p>لا صورة نهارية واضحة هنا في الأيام الأخيرة. قد يكون المكان في ليل طويل.</p><div class="acts">${out(lens('zoom',p),'افتح Zoom Earth','zoom')}</div>`;return}
 const fig=(u,t,m,l)=>`<figure><img src="${esc(u)}" alt="${esc(t)} فوق ${esc(p.name)}" loading="lazy"><figcaption><b>${t}</b> ${m}${l||''}</figcaption></figure>`,D=d=>dayName(d,{weekday:'long',day:'numeric',month:'long',...(d.slice(0,4)===ymd(0).slice(0,4)?{}:{year:'numeric'})});
 box.innerHTML=`<div class="pics">${got.map((x,i)=>fig(x.u,D(x.d),i?'المنطقة كلها':'أحدث صورة للمنطقة كلها')).join('')}${two.map((x,i)=>fig(x.u,D(x.d),`${i?'أوضح لقطة قريبة':'أحدث لقطة قريبة'}، الغيوم ${x.c}%`)).join('')}</div><p class="src">الواسعة من ناسا، والقريبة من Copernicus Sentinel-2.</p><div class="acts">${out(lens('zoom',p),'صور كل 10 دقائق','zoom')}${two[0]?out(`https://browser.dataspace.copernicus.eu/?zoom=13&lat=${f4(p.lat)}&lng=${f4(p.lon)}`,'كبّر اللقطة القريبة'):''}</div>`;
 box.querySelectorAll('img').forEach(i=>i.onerror=()=>i.closest('figure').remove())}

// مقياس ناسا: لون كل درجة من مؤشر الغطاء النباتي حتى 0.6، وما فوقها يُقدَّر من عتمة الأخضر
const VI=[[241,236,236,0],[236,226,226,.02],[226,216,216,.03],[224,218,210,.05],[229,219,205,.07],[225,210,197,.08],[221,201,188,.1],[215,196,179,.11],[209,192,171,.12],[205,186,158,.13],[200,181,165,.14],[192,176,150,.15],[185,171,155,.16],[180,165,149,.17],[176,159,142,.18],[176,155,137,.19],[177,152,131,.2],[176,146,120,.22],[169,137,110,.24],[161,128,99,.26],[154,110,89,.28],[150,90,70,.29],[191,222,119,.3],[176,207,104,.32],[164,198,61,.35],[150,186,32,.38],[135,179,10,.41],[120,173,0,.44],[100,166,0,.47],[86,161,0,.5],[78,148,0,.54],[67,141,0,.57],[57,135,0,.6]];
const vi=(r,g,b)=>{if(Math.max(r,g,b)-Math.min(r,g,b)<3)return 0;if(r<57&&g>r&&g>b)return r>3?.6+(57-r)/57*.2:Math.min(1,.8+Math.max(0,100-g)/400);let m=1e9,v=0;for(const q of VI){const d=(r-q[0])**2+(g-q[1])**2+(b-q[2])**2;if(d<m){m=d;v=q[3]}}return v};
/** أخضر بقعة قياسًا بما حولها داخل الدائرة، بعد استثناء المزارع. km عرض البكسل بالكيلومتر.
 *  المزرعة: ما صنّفته خريطة الأراضي محاصيل وما جاوره، وكل رقعة خضراء صغيرة منعزلة بلا أشجار (حقل رشاش محوري). */
function greenSpot(nd,lc,N,km){
 const n=N*N,V=new Float32Array(n),K=new Uint8Array(n),M=N+1,hit=(i,q)=>Math.abs(lc[i]-q[0])+Math.abs(lc[i+1]-q[1])+Math.abs(lc[i+2]-q[2])<70;
 for(let p=0,i=0;p<n;p++,i+=4){V[p]=nd[i+3]>100?vi(nd[i],nd[i+1],nd[i+2]):0;K[p]=hit(i,[255,219,92])?1:hit(i,[53,130,33])||hit(i,[135,209,158])?2:hit(i,[26,91,171])?3:hit(i,[237,2,42])?4:0}
 // في الأرض الجافة كل خضرة شديدة ريّ زراعي، ما لم تكن أشجارًا أو داخل عمران
 let sv=0,sn=0;for(let p=0;p<n;p++)if(V[p]>0&&K[p]!==3){sv+=V[p];sn++}const dry=sv/(sn||1)<.2;
 // رقع خضراء متصلة: الصغيرة الخالية من الأشجار تُعد حقولًا
 const seen=new Uint8Array(n),st=[];for(let s=0;s<n;s++){if(seen[s]||V[s]<.28)continue;const c=[s];let t=0,f=0,u=0;seen[s]=1;st.push(s);while(st.length){const p=st.pop(),x=p%N;if(K[p]===2)t++;if(K[p]===1)f++;if(K[p]===4)u++;for(const q of[x?p-1:-1,x<N-1?p+1:-1,p-N,p+N])if(q>=0&&q<n&&!seen[q]&&V[q]>=.28){seen[q]=1;st.push(q);c.push(q)}}const z=c.length,ok=dry?t/z>.15||(u/z>.12&&f/z<.1):t/z>=.25||(z*km*km>=1.5&&f/z<=.15);if(!ok)for(const p of c)K[p]=1}
 const sum=f=>{const S=new Float64Array(M*M);for(let y=0;y<N;y++){let r=0;for(let x=0;x<N;x++){r+=f(y*N+x);S[(y+1)*M+x+1]=S[y*M+x+1]+r}}return S},A=sum(p=>K[p]===1||K[p]===3?0:V[p]),C=sum(p=>+(K[p]===1)),T=sum(p=>+(K[p]===2)),W=sum(p=>+(K[p]===3||V[p]===0));
 const win=(S,x,y,R)=>{const a=Math.max(0,x-R),b=Math.min(N,x+R+1),c=Math.max(0,y-R)*M,d=Math.min(N,y+R+1)*M;return(S[d+b]-S[d+a]-S[c+b]+S[c+a])/((b-a)*(d-c)/M)};
 const R=Math.max(2,Math.round(.75/km)),R2=Math.round(2/km),h=N/2;let all=0,cnt=0,list=[];
 for(let y=R;y<N-R;y++)for(let x=R;x<N-R;x++){const p=y*N+x,d=Math.hypot(x+.5-h,y+.5-h)*km;if(d>50)continue;if(K[p]!==3&&V[p]>0){all+=V[p];cnt++}
  if(win(W,x,y,R)>.35)continue;const t=win(T,x,y,R),c=win(C,x,y,R);if(t>.4?c>.12:c>.02||win(C,x,y,R2)>.04)continue;list.push([win(A,x,y,R),d,x,y,t])}
 const mean=all/(cnt||1);if(!list.length)return{mean,best:null};let top=0;for(const l of list)if(l[0]>top)top=l[0];
 // الأقرب بين المتقاربة في الخضرة
 let b=null;for(const l of list)if(l[0]>=top*.93&&(!b||l[1]<b[1]))b=l;return{mean,best:{score:b[0],x:(b[2]+.5)/N,y:(b[3]+.5)/N,t:b[4],km:b[1]}}}
const DIR=['الشمال','الشمال الشرقي','الشرق','الجنوب الشرقي','الجنوب','الجنوب الغربي','الغرب','الشمال الغربي'];
function bearing(a,b){const k=Math.PI/180,dx=(b.lon-a.lon)*Math.cos(a.lat*k),dy=b.lat-a.lat;return DIR[Math.round(((Math.atan2(dx,dy)/k)+360)%360/45)%8]}
const near=async(lat,lon)=>{const g=await gazette();let b=null,bd=.6;for(const c of g.rows){const d=Math.hypot(c[2]-lat,(c[3]-lon)*Math.cos(lat*Math.PI/180));if(c[1]&&d<bd){bd=d;b=c}}return b&&{km:bd*111,name:b[1].split('|')[0],land:land_(b[4]),tz:g.tz[b[5]]}};
// أنواع الأرض بدقة 10 أمتار. الخدمة تمدّ الحدود إن لم تتناسب مع أبعاد الصورة، فنطلب أبعادًا مناسبة ثم نمطّها
const cover=(b,n)=>`https://ic.imagery1.arcgis.com/arcgis/rest/services/Sentinel2_10m_LandCover/ImageServer/exportImage?bbox=${b.map(f4).join()}&bboxSR=4326&imageSR=4326&size=${n},${Math.max(40,Math.round(n*(b[3]-b[1])/(b[2]-b[0])))}&format=png&interpolation=RSP_NearestNeighbor&f=image`;
const aerial=q=>{const h=.011,w=h*1.5/Math.max(.15,Math.cos(q.lat*Math.PI/180));return`https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=${[q.lon-w,q.lat-h,q.lon+w,q.lat+h].map(x=>x.toFixed(5)).join()}&bboxSR=4326&imageSR=3857&size=720,480&format=jpg&f=image`};
async function greenest(p,box,mine){const b=box4(p,.45),N=480,u=gibs('MODIS_Terra_L3_NDVI_16Day',b,N,N,'',true);
 const g=await once('g'+p.id,async()=>{const[nd,lc]=await Promise.all([again(()=>pic(u,true)),again(()=>pic(cover(b,N),true))]);return greenSpot(pixels(nd,N,N),pixels(lc,N,N),N,.9*111.2/N)});if(!mine())return;
 if(!g.best){box.innerHTML=`<p>في حدود 50 كم من ${esc(p.name)} لا تظهر إلا مزارع أو ماء، فلا بقعة طبيعية نرشّحها.</p>`;return}
 const o=g.best,q={lat:b[3]-(b[3]-b[1])*o.y,lon:b[0]+(b[2]-b[0])*o.x},c=await near(q.lat,q.lon).catch(()=>null);if(!mine())return;
 const km=Math.round(d3.geoDistance([p.lon,p.lat],[q.lon,q.lat])*6371),title=c&&c.km<12&&flat(c.name)!==flat(p.name)?'قرب '+c.name:km<2?'عند '+p.name:'نحو '+bearing(p,q)+' من '+p.name,k=o.score/(g.mean||1),more=k>=1.3?`خضرتها ${k<1.75?'مرة ونصف':k<2.5?'ضعف':k.toFixed(0)+' أضعاف'} متوسط المنطقة.`:'خضرتها قريبة من متوسط المنطقة، فالخضرة حولك متقاربة.';
 box.innerHTML=`<h3>${esc(title)}</h3><p>أقرب الأخضر في حدود 50 كم: على بعد ${km<2?'أقل من كيلومترين':km+' كم'} من ${esc(p.name)}${km<2?'':'، نحو '+bearing(p,q)}. ${more}</p><div class="duo"><figure><img src="${esc(aerial(q))}" alt="صورة جوية للبقعة" loading="lazy"><figcaption>البقعة من الجو</figcaption></figure><figure><div class="gmap"><img src="${esc(u)}" alt="خريطة الخضرة حول ${esc(p.name)}"><i class="me" title="${esc(p.name)}"></i><i class="ring" style="left:${(o.x*100).toFixed(1)}%;top:${(o.y*100).toFixed(1)}%"></i></div><figcaption>موضعها، والنقطة مكانك</figcaption></figure></div><div class="acts"><button class="btn" id="gto">خذني إليها</button><button class="btn q" id="gdv">اهبط إليها</button></div><p class="src">دون المزارع والرشاشات قدر ما تميّزه الخرائط. الخضرة من ناسا (آخر 16 يومًا متاحة)، والأراضي والصورة الجوية من Esri، والصورة قد تكون أقدم.</p>`;
 box.querySelector('.duo img').onerror=e=>e.target.closest('figure').remove();
 const spot={id:'v'+q.lat.toFixed(3)+','+q.lon.toFixed(3),name:'أخضر بقعة '+title,land:c?.land||p.land,lat:q.lat,lon:q.lon,tz:c?.tz||p.tz,blurb:`أخضر بقعة في حدود 50 كم من ${p.name}، دون المزارع.`};
 $('gto').onclick=()=>{go(spot);scrollTo({top:0,behavior:'smooth'})};$('gdv').onclick=()=>{go(spot);$('ego').click()}}

/* ---------- راقب الأرض: الهبوط والرحلات والمقود ---------- */
const EYE=/^\/jawla\//.test(location.pathname)?location.origin:'http://77.216.214.206:4173';
const eyeUrl=(q,lat=24,lon=45,l='')=>`${EYE}/?lang=ar&welcome=0&embed=1&${new URLSearchParams(q)}#lat=${f4(lat)}&lon=${f4(lon)}&alt=16000000&heading=0&pitch=-90&v=2&l=${l}`;
const height=p=>/^c/.test(p.id)&&p.land==='دولة'?1500000:p.kind==='sea'?120000:p.kind==='nature'?40000:/^f/.test(p.id)?60000:5000;
const diveUrl=(p,l,alt)=>eyeUrl({jw:'dive',n:p.name,lat:f4(p.lat),lon:f4(p.lon),alt:alt||height(p)},p.lat,p.lon,l);
function eye(p,at){$('eye').hidden=!at;if(!at)return;$('eh').textContent='اهبط إلى '+p.name;$('ego').href=diveUrl(p,'');$('efl').href=diveUrl(p,'f',260000);$('equ').href=diveUrl(p,'e',2600000);$('esa').href=diveUrl(p,'s',14000000)}
// الكرة تندفع نحو المكان ثم يغمر لون البحر الشاشة، وباللون نفسه تبدأ الصفحة الأخرى
let diving=0;
const surface=()=>{diving=0;$('plunge').className='';zoom=1;draw()};
$('eye').addEventListener('click',e=>{const a=e.target.closest('a');if(!a||window.claude||e.ctrlKey||e.metaKey||matchMedia('(prefers-reduced-motion:reduce)').matches)return;e.preventDefault();if(diving)return;diving=1;const p=here(),r=proj.rotate(),t0=performance.now(),dl=((-p.lon-r[0])%360+540)%360-180;scrollTo({top:0});$('plunge').className='on';
 const f=t=>{if(!diving)return;const k=Math.min(1,Math.max(0,t-t0)/1300);proj.rotate([r[0]+dl*Math.min(1,k*1.6),r[1]+(-p.lat-r[1])*Math.min(1,k*1.6)]);zoom=Math.exp(k*k*4);draw();if(k<1)return requestAnimationFrame(f);location.href=a.href;setTimeout(surface,2500)};requestAnimationFrame(f)});
addEventListener('pageshow',e=>{if(e.persisted)surface()});
const FILMS=[['pulse','نبض الأرض الآن','طائرات لندن والخليج، وزلازل اليابان، ثم أقمار فوق رأسك.',4,'f'],['cities','حواضر الحضارة','من قرطبة إلى سمرقند مرورًا بفاس والقاهرة ودمشق وبغداد.',6,''],['extremes','أطراف الأرض','من قمة إيفرست إلى البحر الميت والأخدود العظيم والربع الخالي.',5,'']];
function films(){const m=S.places.filter(p=>p.lat!==undefined).slice(0,15),a=[...FILMS.map(([t,n,d,c,l])=>[eyeUrl({jw:'tour',t},24,45,l),n,d,c])];
 if(m.length>1)a.unshift([eyeUrl({jw:'tour',t:'mine',p:JSON.stringify(m.map(p=>[p.name,f4(p.lat),f4(p.lon)]))},m[0].lat,m[0].lon),'رحلة أماكني','تطير بك فوق الأماكن التي حفظتها في دفترك.',m.length]);
 $('films').innerHTML=a.map(([u,n,d,c])=>`<a class="film" href="${esc(u)}" target="${open_?'_self':'_blank'}" rel="noopener"><h3>${n}</h3><span>${d}</span><small>${c} محطات</small></a>`).join('')+(m.length>1?'':'<p>احفظ مكانين من الكرة، فتظهر هنا رحلة خاصة بأماكنك.</p>');$('tv').textContent=EYE.replace('http://','')+'/tv'}
$('tvc').onclick=async()=>{try{await navigator.clipboard.writeText(EYE+'/tv');toast('نُسخ العنوان')}catch{toast('اكتب العنوان كما هو في متصفح الشاشة')}};
// المقود: ما تنظر إليه هنا تعرضه الشاشة الكبيرة
let steerT=0,busy=false,queue=null,pitch=-90,lost=false;
function tell(m){queue={...queue,...m,id:Date.now()};pump()}
async function pump(){if(busy||!queue||lost)return;busy=true;const m=queue;queue=null;try{const x=await fetch('/jawla-link/'+RC,{method:'POST',body:JSON.stringify(m)});if(x.status===410){lost=true;$('rcs').textContent='انقطعت الشاشة. صوّر الرمز الظاهر عليها من جديد.'}else if(x.ok)$('rcs').textContent='حرّك الكرة، وانظر إلى الشاشة الكبيرة'}catch{$('rcs').textContent='الاتصال ضعيف، نعيد المحاولة…'}await new Promise(r=>setTimeout(r,70));busy=false;pump()}
function steer(){if(!W)return;const[a,b]=proj.rotate(),k=[((-a+540)%360+360)%360-180,Math.max(-89,Math.min(89,-b)),16000000/zoom];const sig=k.map(x=>x.toFixed(5)).join()+pitch;if(sig===steerT)return;steerT=sig;tell({lat:k[1],lon:k[0],alt:k[2],pitch})}
function remote(){document.body.classList.add('rc');maxZ=20000;$('rcbar').hidden=false;$('rctools').hidden=false;$('rctools').onclick=e=>{const b=e.target.closest('[data-l]');if(!b)return;const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);tell({layer:b.dataset.l,on})};$('tilt').oninput=()=>{pitch=-90+Number($('tilt').value);steer()};$('rcx').onclick=()=>{tell({bye:true});setTimeout(()=>location.href='./',300)};tell({hello:true})}

/* ---------- المواقع ---------- */
let open=null;
function sites(){const q=norm($('sq').value.trim()),n=Object.keys(S.seen).length;$('scount').textContent=n?`زرت ${n} من 30`:'لم تبدأ بعد. افتح أول باب.';
 chips($('cats'),[['','الكل'],['fav','المفضلة'],['new','لم أزرها'],...Object.entries(CATS)],S.cat,v=>{S.cat=v;save();sites()});
 const r=SITES.filter(s=>(!q||norm(s.name+s.dom+s.desc).includes(q))&&(!S.cat||(S.cat==='fav'?S.fav[s.id]:S.cat==='new'?!S.seen[s.id]:s.cat===S.cat)));
 $('list').innerHTML=r.map(s=>`<article class="site"><div class="top"><div><h3>${s.name}</h3><span class="dom">${s.dom}</span></div><button class="ic" data-f="${s.id}" aria-pressed="${!!S.fav[s.id]}" aria-label="تفضيل ${s.name}">${svg(HEART)}</button><a class="btn" data-s="${s.id}" href="${s.url}" target="_blank" rel="noopener" aria-label="افتح ${s.name}">افتح</a></div><p>${s.desc} ${S.seen[s.id]?'<span class="seen">زرته</span>':''}</p><details data-d="${s.id}" ${open===s.id?'open':''}><summary>ماذا أفعل فيه؟</summary><ol>${s.steps.map(([t,u])=>`<li>${u?`<a data-s="${s.id}" href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`:t}</li>`).join('')}</ol></details></article>`).join('')||`<p style="padding-block:24px">${S.cat==='fav'?'لا مفضلة بعد. اضغط على القلب بجانب أي موقع.':'لا نتيجة. جرّب كلمة أخرى أو اختر «الكل».'}</p>`;
 $('list').querySelectorAll('details').forEach(d=>d.ontoggle=()=>{if(d.open)open=d.dataset.d;else if(open===d.dataset.d)open=null})}
$('sq').oninput=sites;$('list').onclick=e=>{const b=e.target.closest('[data-f]');if(b){const k=b.dataset.f;S.fav[k]?delete S.fav[k]:S.fav[k]=1;save();sites()}};

/* ---------- الجولات ---------- */
function tours(){films();const r=S.run&&TOURS.find(t=>t.id===S.run.id);$('tpick').hidden=!!r;$('trun').hidden=!r;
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
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.find'))shut()});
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
 let ev=null;if($('inst'))addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;$('inst').hidden=false});addEventListener('appinstalled',()=>{if($('inst'))$('inst').hidden=true});
 if($('inst'))$('inst').onclick=async()=>{if(!ev)return;ev.prompt();await ev.userChoice;ev=null;$('inst').hidden=true}}

/* ---------- التنقل والبدء ---------- */
const landOk=fetch('lib/land.json').then(r=>r.json()).then(j=>{land=topojson.feature(j,j.objects.land);draw()}).catch(()=>toast('تعذّر تحميل اليابسة. أعد فتح الصفحة'));
const VIEWS=['map','sites','tours','log'];
const landed=t=>{const m=/^at=(-?[\d.]{1,9}),(-?[\d.]{1,9})$/.exec(t);return m&&Math.abs(+m[1])<=90&&Math.abs(+m[2])<=180?[+m[1],+m[2]]:null};
function show(){let h=location.hash.slice(1);const at=landed(h);if(at){history.replaceState(null,'','#map');h='map';landOk.then(()=>{const q=PLACES.find(p=>Math.hypot(p.lat-at[0],p.lon-at[1])<.08);if(q)return go(q);freeGo(...at);fly(S.free);toast('وصلت من «راقب الأرض». واصل جولتك من هنا');gazette().then(g=>{let b=null,bd=.35;for(const c of g.rows){const d=Math.hypot(c[2]-at[0],(c[3]-at[1])*Math.cos(at[0]*Math.PI/180));if(d<bd){bd=d;b=c}}if(b&&S.free&&S.free.lat===at[0]){S.free={...S.free,name:(bd<.06?'':'قرب ')+(b[1].split('|')[0]||b[0]),land:land_(b[4]),tz:g.tz[b[5]],blurb:'المكان الذي كنت تنظر إليه في «راقب الأرض».'};save();card();draw()}}).catch(()=>{})})}if(h==='now'){history.replaceState(null,'','#map');h='map';setTimeout(take,300)}const v=VIEWS.includes(h)?h:'map';for(const x of VIEWS)$('v-'+x).hidden=x!==v;document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));if(v==='log')log();if(v==='sites')sites();if(v==='tours')tours()}
addEventListener('hashchange',()=>{show();scrollTo(0,0)});
$('ntext').value=S.draft;kinds();card();const p0=here();proj.rotate([-p0.lon,-Math.max(-60,Math.min(60,p0.lat-6))]);show();bell();check();
if(RC)remote();
setInterval(()=>{check();if(!$('v-map').hidden&&!dn){draw();const t=$('card').querySelector('.meta');if(t&&document.activeElement?.closest?.('#card')==null)card()}},30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
Promise.all([400,600,700].map(w=>document.fonts.load(w+' 20px Markazi','جولة'))).then(draw).catch(()=>{});
}
