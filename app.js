const $=s=>document.querySelector(s),E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const N=(n,d=0)=>n.toLocaleString('fa-IR',{maximumFractionDigits:d}),T=n=>N(n)+' تومان',M=n=>N(n/1e6,1)+' میلیون';
const dig=s=>+String(s).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776).replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/\D/g,'')||0;
const S={m:8,u:1,disc:true,f:'all',q:'',sel:null,cost:{},dec:{},match:{}},SN={h:'حجره',d:'دکه'};
const nice=n=>n.replace(/مدل مدل/,'مدل').replace(/ مدل /,' ');
// one entry per colour, cheapest listing wins
function vars(list){const o={};for(const p of list)for(const v of p.v){const c=v.color||'رنگ نامشخص';if(!o[c]||v.net<o[c].net)o[c]={...v,color:c,url:p.url}}return o}
const hash=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
let base=[],none=0;
for(const p of SNAP.p){const h=vars(p.h),d=vars(p.d),name=nice(p.h[0].name),mk=(c,a,b,k)=>({id:p.k+'|'+c,name,brand:p.h[0].brand,color:c,h:a,d:b,k,urlH:a?.url||p.h[0].url,urlD:b?.url||p.d[0].url,out:{h:!p.h.some(x=>x.v.length),d:!p.d.some(x=>x.v.length)}});
 const rh=[],rd=[];if(!Object.keys(h).length&&!Object.keys(d).length)none++;
 for(const c in h)d[c]?base.push(mk(c,h[c],d[c],'both')):rh.push(c);for(const c in d)if(!h[c])rd.push(c);
 if(rh.length==1&&rd.length==1)base.push(mk(rh[0]+' / '+rd[0],h[rh[0]],d[rd[0]],'doubt'));
 else{rh.forEach(c=>base.push(mk(c,h[c],null,'solo')));rd.forEach(c=>base.push(mk(c,null,d[c],'solo')))}}
base.sort((a,b)=>(b.name.includes('HD9270')-a.name.includes('HD9270')));
const pairs=base.filter(r=>r.k=='both').map(r=>({r,x:r.h.net/r.d.net})),med=pairs.map(p=>p.x).sort((a,b)=>a-b)[pairs.length>>1];
const lock=pairs.filter(p=>Math.abs(p.x/med-1)<.001),odd=pairs.filter(p=>!lock.includes(p));
const dn=n=>Math.floor(n/1e4)*1e4,up=n=>Math.ceil(n/1e4)*1e4;
function cost(r){const c=S.cost[r.id];if(c)return c;const lo=Math.min(...[r.h,r.d].filter(Boolean).map(v=>v.base));return dn(lo*(.8+hash(r.id)%16/100))}
const pr=v=>v&&(S.disc?v.base:v.net);
function rows(){return base.flatMap(r=>S.match[r.id]=='no'?[{...r,id:r.id+'|h',color:r.h.color,d:null,k:'solo',split:1},{...r,id:r.id+'|d',color:r.d.color,h:null,k:'solo',split:1}]:[r])}
function calc(r){const c=cost(r),a=[pr(r.h),pr(r.d)].filter(Boolean),lo=Math.min(...a),fl=up(c*(1+S.m/100)),two=a.length==2,t=dn(two?lo*(1-S.u/100):lo),p=Math.max(t,fl);
 let st=r.k=='doubt'&&S.match[r.id]!='yes'?'doubt':p>lo?'high':two?'ok':'solo';return{c,lo,fl,two,p,st,by:fl>t?'floor':'market',pct:(p/c-1)*100}}
const LB={ok:['ok','آمادهٔ تأیید'],high:['high','گران‌تر از بازار'],doubt:['doubt','تطبیق مشکوک'],solo:['solo-t','فقط یک سایت'],done:['done','تأیید شد'],rej:['rej','رد شد']};
const FL={all:'همه',ok:'آمادهٔ تأیید',high:'گران‌تر از بازار',doubt:'تطبیق مشکوک',solo:'فقط یک سایت',done:'تأییدشده'};
const eff=(r,k)=>S.dec[r.id]?(S.dec[r.id].no?'rej':'done'):k.st;
const missing=(r,s)=>r.out[s]?'ناموجود':'این رنگ را ندارد';
function cell(r,s,lo){const v=r[s];if(!v)return`<span class="num no" data-l="${SN[s]}">${missing(r,s)}</span>`;return`<span class="num ${pr(v)==lo?'lo':''}" data-l="${SN[s]}">${N(pr(v))}</span>`}
const sw=r=>`<i class="sw" style="background:#${E(((r.h||r.d).hex||'cccccc').replace(/[^0-9a-f]/gi,''))}"></i>`;
function render(){const R=rows().map(r=>({r,k:calc(r)}));R.forEach(o=>o.e=eff(o.r,o.k));const n=f=>f=='all'?R.length:R.filter(o=>o.e==f).length;
 $('#mO').textContent=N(S.m)+'٪';$('#uO').textContent=N(S.u,1)+'٪';
 const ok=R.filter(o=>o.e=='ok');$('#bulk').textContent=ok.length?`تأیید ${N(ok.length)} قیمت امن`:'قیمت امنی باقی نمانده';$('#bulk').disabled=!ok.length;
 $('#head').textContent=`${N(R.length)} قیمت بررسی شد، ${N(n('high')+n('doubt'))} مورد به تصمیم شما نیاز دارد`;
 $('#chips').innerHTML=Object.keys(FL).map(f=>`<button data-f="${f}" aria-pressed="${S.f==f}">${FL[f]} ${N(n(f))}</button>`).join('');
 const L=R.filter(o=>(S.f=='all'||o.e==S.f)&&(o.r.name+' '+o.r.brand+' '+o.r.color).toLowerCase().includes(S.q.toLowerCase()));
 if(!R.some(o=>o.r.id==S.sel))S.sel=R[0].r.id;
 $('#rows').innerHTML=L.map(({r,k,e})=>`<button class="row" data-id="${E(r.id)}" aria-current="${r.id==S.sel}"><span><b>${E(r.name)}</b><small>${sw(r)}${E(r.color)}</small></span>${cell(r,'h',k.lo)}${cell(r,'d',k.lo)}<span class="num sug" data-l="پیشنهاد">${k.st=='doubt'?'—':N(S.dec[r.id]?.p||k.p)}</span><span class="tag ${LB[e][0]}">${LB[e][1]}</span></button>`).join('')||'<p class="empty">موردی با این فیلتر نیست.</p>';
 detail();}
const cur=()=>rows().find(r=>r.id==S.sel);
function why(r,k){if(k.st=='doubt'){const near=Math.abs(r.h.net/r.d.net/med-1)<.002;return`حجره رنگ این مدل را «${E(r.h.color)}» نوشته و دکه «${E(r.d.color)}». ${near?'نسبت قیمت با بقیهٔ کالاهای مشترک می‌خواند، پس احتمالاً یکی هستند.':'نسبت قیمت هم با بقیهٔ کالاها نمی‌خواند، پس ممکن است دو رنگ جدا باشند.'} تا تأیید شما قیمتی پیشنهاد نمی‌شود.`}
 let t=k.st=='high'?`برای رسیدن به سود ${N(S.m)}٪ باید ${T(k.p-k.lo)} گران‌تر از کمترین قیمت بازار بفروشید. یا سود کمتری بپذیرید یا فعلاً این کالا را تبلیغ نکنید.`:k.by=='floor'?'قیمت تا جایی پایین آمد که حداقل سود شما حفظ شود، و هنوز از بازار گران‌تر نیست.':k.two?`${N(S.u,1)}٪ زیر کمترین قیمت بازار است و ${N(k.pct,1)}٪ سود دارد.`:`فقط ${r.h?'حجره':'دکه'} این کالا را موجود دارد. لازم نیست ارزان‌تر بدهید.`;
 for(const s of['h','d'])if(r[s]&&r[s].base>r[s].net)t+=` ${SN[s]} الان تخفیف خورده و ${T(r[s].net)} است${S.disc?'، ولی قیمت اصلی‌اش مبنا قرار گرفت.':'.'}`;return t}
function detail(){const r=cur();if(!r)return;const k=calc(r),D=S.dec[r.id],p=D?.p||k.p,db=k.st=='doubt',ci=$('#cost');
 $('#dTop').innerHTML=`<div class="esl ${k.st=='doubt'?'doubt':k.st=='high'?'high':''}"><div class="n">${E(r.name)}</div><div class="c">${E(r.color)}</div><div class="p num">${db?'؟':N(p)} ${db?'':'<i>تومان</i>'}</div><div class="f">${db?'منتظر تأیید تطبیق':`${N(p-k.c)} تومان سود، ${N((p/k.c-1)*100,1)}٪ روی قیمت خرید`}</div></div><p class="why">${why(r,k)}</p>`;
 const l=[['قیمت خرید',k.c],['کف سود شما',k.fl]];if(r.h)l.push(['حجره',pr(r.h)]);if(r.d)l.push(['دکه',pr(r.d)]);if(!db)l.push(['پیشنهاد',p,1]);l.sort((a,b)=>a[1]-b[1]);const mx=l.at(-1)[1];
 $('#dBot').innerHTML=`<ul class="lad" style="margin-top:14px">${l.map(x=>`<li class="${x[2]?'me':''}"><span>${x[0]}</span><span class="t"><i style="width:${x[1]/mx*100}%"></i></span><span class="num">${N(x[1])}</span></li>`).join('')}</ul><div class="act">${D?'<button class="btn" data-a="undo">برگرداندن تصمیم</button>':db?'<button class="btn pri" data-a="yes">یکی هستند</button><button class="btn" data-a="no">دو رنگ جدا هستند</button>':'<button class="btn pri" data-a="ok">تأیید قیمت</button><button class="btn" data-a="rej">رد</button>'}</div><div class="src"><a href="${E(r.urlH)}" target="_blank" rel="noopener noreferrer">صفحهٔ حجره</a><a href="${E(r.urlD)}" target="_blank" rel="noopener noreferrer">صفحهٔ دکه</a></div>`;
 if(document.activeElement!=ci)ci.value=N(k.c)}
let tt;const toast=s=>{$('#toast').textContent=s;$('#toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('#toast').classList.remove('on'),2600)};
let last;const sheet=o=>{$('#det').classList.toggle('open',o);$('#back').classList.toggle('open',o);if(!o&&last)document.querySelector(`[data-id="${CSS.escape(last)}"]`)?.focus()};
$('#m').oninput=e=>{S.m=+e.target.value;render()};$('#u').oninput=e=>{S.u=+e.target.value;render()};$('#disc').onchange=e=>{S.disc=e.target.checked;render()};$('#q').oninput=e=>{S.q=e.target.value.trim();render()};
$('#chips').onclick=e=>{const f=e.target.dataset.f;if(f){S.f=f;render();$(`#chips [data-f=${f}]`).focus()}};
$('#rows').onclick=e=>{const b=e.target.closest('[data-id]');if(!b)return;S.sel=last=b.dataset.id;render();if(innerWidth<=1080){sheet(true);$('#close').focus()}else document.querySelector(`[data-id="${CSS.escape(last)}"]`)?.focus()};
$('#close').onclick=$('#back').onclick=()=>sheet(false);addEventListener('keydown',e=>{if(e.key=='Escape'&&$('#det').classList.contains('open'))sheet(false)});
$('#cost').oninput=e=>{const v=dig(e.target.value);if(v>0){S.cost[S.sel]=v;delete S.dec[S.sel];render()}};$('#cost').onblur=()=>detail();
$('#det').onclick=e=>{const a=e.target.dataset.a;if(!a)return;const r=cur(),k=calc(r);if(a=='ok'){S.dec[r.id]={p:k.p};toast('قیمت تأیید شد')}if(a=='rej')S.dec[r.id]={no:1};if(a=='undo')delete S.dec[r.id];if(a=='yes'){S.match[r.id]='yes';toast('تطبیق ثبت شد')}if(a=='no'){S.match[r.id]='no';S.sel=r.id+'|h';toast('به دو کالای جدا تبدیل شد')}render()};
$('#bulk').onclick=()=>{let n=0;rows().forEach(r=>{const k=calc(r);if(eff(r,k)=='ok'){S.dec[r.id]={p:k.p};n++}});toast(`${N(n)} قیمت تأیید شد`);render()};
document.querySelectorAll('[role=tab]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[role=tab]').forEach(x=>{x.setAttribute('aria-selected',x==b);$('#'+x.dataset.t).hidden=x!=b});sheet(false);scrollTo(0,0);if(b.dataset.t=='guard')guard();if(b.dataset.t=='market')chart()});
// guard
const G=base.filter(r=>r.k=='both');$('#gp').innerHTML=G.map((r,i)=>`<option value="${i}">${E(r.name)}، ${E(r.color)}</option>`).join('');
const pre=[['یک صفر کم',.1],['ریال به جای تومان',10],['۴۰٪ ارزان‌تر',.6],['۳٪ ارزان‌تر',.97]];$('#gpre').innerHTML=pre.map(p=>`<button data-x="${p[1]}">${p[0]}</button>`).join('');
const gr=()=>G[+$('#gp').value],setG=x=>{$('#gv').value=N(Math.round(gr().d.net*x));guard()};
function guard(){const r=gr(),old=r.d.net,v=dig($('#gv').value),c=cost(r),q=v/old;$('#gl').textContent=`قیمت تازه در دکه (قبلی ${T(old)})`;
 document.querySelectorAll('#gpre button').forEach(b=>b.setAttribute('aria-pressed',Math.abs(q-b.dataset.x)<.0005));
 if(!v){$('#verd').innerHTML='<div><h3>یک قیمت وارد کنید.</h3></div>';return}
 const u=1-S.u/100,h=pr(r.h),nv=dn(Math.min(v,h)*u),real=Math.max(dn(Math.min(old,h)*u),up(c*(1+S.m/100))),good=Math.max(nv,up(c*(1+S.m/100)));
 const block=q<.12&&q>.08?'یک رقم کم شده':q>8&&q<12?'عدد به ریال است، نه تومان':Math.abs(q-1)>.15?`${N(Math.abs(q-1)*100)}٪ تغییر در یک نوبت عادی نیست`:'';
 const loss=c-nv,bad=loss>0;
 $('#verd').innerHTML=`<div class="${bad?'bad':''}"><h3>ربات ساده</h3><div class="big num">${T(nv)}</div><p>${bad?`همین را روی سایت می‌گذاشت و هر فروش ${T(loss)} ضرر داشت.`:q>1.15?'این بار شانس آورد، چون قیمت حجره پایین‌تر بود. ولی گزارش بازار خراب می‌شد.':'زیر قیمت خرید نیست، ولی حداقل سود شما را هم بررسی نکرده است.'}</p></div><div class="good"><h3>این ربات</h3><div class="big num">${block?'نگه داشت':T(good)}</div><p>${block?`${block}. قیمت فروشگاه شما روی ${T(real)} ماند و مورد برای بررسی مدیر کنار گذاشته شد.`:`تغییر عادی است. قیمت تازه با حفظ حداقل سود ${N(S.m)}٪ آمادهٔ تأیید است.`}</p></div>`}
$('#gp').onchange=()=>setG(.1);$('#gpre').onclick=e=>e.target.dataset.x&&setG(+e.target.dataset.x);$('#gv').oninput=guard;$('#gv').onblur=e=>{const v=dig(e.target.value);if(v)e.target.value=N(v)};
const pg=SNAP.p.flatMap(p=>[...p.h,...p.d]).filter(x=>x.v.length),irr=pg.filter(x=>x.cur=='IRR').length,db=base.filter(r=>r.k=='doubt'),dup=SNAP.p.filter(p=>p.d.length>1||p.h.length>1),ds=base.filter(r=>[r.h,r.d].some(v=>v&&v.base>v.net));
$('#traps').innerHTML=[['واحد پول اشتباه',`هر ${N(irr)} صفحهٔ قیمت‌دار، در دادهٔ داخلی خود واحد را ریال نوشته، ولی عددها تومان است. اگر ربات به این برچسب اعتماد کند، همهٔ قیمت‌ها ده برابر اشتباه می‌شود.`],['رنگ‌ها با هم قاطی می‌شوند',`سرخ‌کن HD9270 در حجره یک صفحه با دو رنگ و دو قیمت است، ولی در دکه برای هر رنگ یک صفحهٔ جدا دارد. ربات هر رنگ را با همان رنگ مقایسه می‌کند.`],['یک کالا، دو اسم رنگ',`در ${N(db.length)} مورد دو سایت برای یک مدل، رنگ متفاوتی نوشته‌اند. این‌ها بدون تأیید شما قیمت نمی‌گیرند.`],['کالای تکراری',`${N(dup.length)} مدل در یک سایت بیش از یک صفحه دارد. ربات آن‌ها را زیر یک کالا جمع کرده است.`],['تخفیف موقت',ds.length?`${E(ds[0].name)} رنگ ${E(ds[0].color)} در حجره از ${T(ds[0].h.base)} به ${T(ds[0].h.net)} رسیده. تصمیم با شماست که ربات دنبال تخفیف موقت برود یا نه.`:'']].map(x=>`<div><b>${x[0]}</b><p>${x[1]}</p></div>`).join('');
// market
const F4=n=>N(n,4);
$('#mh').textContent=`${N(lock.length)} تا از ${N(pairs.length)} قیمت مشترک، دقیقاً یک نسبت ثابت دارند`;
$('#mp').textContent=`حجره تقریباً همیشه ${F4(med)} برابر دکه است. ${odd.length==1?`تنها استثنا ${odd[0].r.name} ${odd[0].r.color} است که حجره برایش تخفیف گذاشته.`:''}`;
$('#mw').textContent=`این نظم اتفاقی به نظر نمی‌رسد. محتمل‌ترین توضیح این است که قیمت هر دو از یک منبع یا یک فرمول می‌آید. اگر ربات فقط همین دو سایت را ببیند، در عمل یک قیمت را دو بار دیده است. برای همین پیشنهاد می‌کنم دست‌کم یک مرجع مستقل دیگر هم اضافه شود تا قیمت واقعی بازار به دست بیاید.`;
$('#mt').innerHTML='<tr><th>محصول</th><th>رنگ</th><th>حجره</th><th>دکه</th><th>نسبت</th></tr>'+pairs.map(({r,x})=>`<tr><td>${E(r.name)}</td><td>${E(r.color)}</td><td>${N(r.h.net)}</td><td>${N(r.d.net)}</td><td>${F4(x)}</td></tr>`).join('');
$('#solo').innerHTML=base.filter(r=>r.k=='solo').map(r=>`<div><span>${E(r.name)}، ${E(r.color)}</span><span>${r.h?'حجره':'دکه'} ${M((r.h||r.d).net)}</span></div>`).join('');
function chart(){const W=Math.max(320,$('#chart').clientWidth),sm=W<600,Rr=6,cols=sm?5:10,H=sm?230:200,x0=.85,x1=1.2,X=v=>20+(v-x0)/(x1-x0)*(W-40),b=H-42;
 let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${N(lock.length)} نقطه روی نسبت ${F4(med)} و ${N(odd.length)} نقطه بیرون از آن" direction="ltr"><line x1="20" x2="${W-20}" y1="${b}" y2="${b}" stroke="#c3ced2"/>`;
 for(const v of[.9,1,1.1,1.2])s+=`<text x="${X(v)}" y="${b+24}" text-anchor="${v==1.2?'start':'middle'}" font-size="13" fill="#51636d">${v==1?'قیمت برابر':N(v,1)}</text><line x1="${X(v)}" x2="${X(v)}" y1="${b}" y2="${b+5}" stroke="#c3ced2"/>`;
 // every locked dot has the same x, so they stack in a block centred on it
 const w=sm?3:3;lock.forEach((p,i)=>{p.cx=X(p.x)+(i%w-1)*14;p.cy=b-10-Math.floor(i/w)*13});odd.forEach((p,i)=>{p.cx=X(p.x);p.cy=b-10-i*13});
 pairs.forEach((p,i)=>s+=`<circle class="dot ${odd.includes(p)?'o':''}" cx="${p.cx}" cy="${p.cy}" r="${Rr}" data-i="${i}" tabindex="${odd.includes(p)||p==lock[0]?0:-1}"/>`);
 if(odd[0])s+=`<text x="${odd[0].cx}" y="${odd[0].cy-16}" text-anchor="middle" font-size="13" font-weight="600" fill="#12222b">${sm?'HD9270 تخفیفی':'HD9270 مشکی، تخفیف‌دار'}</text>`;
 s+=`<text x="${X(med)-30}" y="${b-70}" text-anchor="start" font-size="14" font-weight="700" fill="#12222b">${N(lock.length)} کالا روی ${F4(med)}</text>`;
 $('#chart').innerHTML=s+'</svg>'}
const tip=e=>{const i=e.target.dataset?.i;if(i==null){$('#tip').hidden=true;return}const p=pairs[i],a=e.target.getBoundingClientRect(),f=$('#tip').parentNode.getBoundingClientRect(),t=$('#tip');t.textContent=`${p.r.name}، ${p.r.color}: ${F4(p.x)}`;t.hidden=false;t.style.left=Math.min(f.width-125,Math.max(125,a.x+6-f.x))+'px';t.style.top=a.y-f.y+'px'};
$('#chart').onpointerover=tip;$('#chart').onfocus=tip;$('#chart').addEventListener('focusin',tip);$('#chart').onpointerleave=()=>$('#tip').hidden=true;addEventListener('resize',()=>{if(!$('#market').hidden)chart()});
$('#stamp').textContent='برداشت قیمت: '+new Date(SNAP.at).toLocaleString('fa-IR',{timeZone:'Asia/Tehran',day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'});
$('#sub').textContent=`${N(SNAP.p.length)} مدل مشترک حجره و دکه، رنگ به رنگ مقایسه شده. ${N(none)} مدل در هر دو سایت ناموجود بود. قیمت‌ها به تومان است.`;
render();setG(.1);
