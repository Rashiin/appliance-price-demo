const $=s=>document.querySelector(s),E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const N=(n,d=0)=>n.toLocaleString('fa-IR',{maximumFractionDigits:d}),T=n=>N(n)+' تومان',M=n=>N(n/1e6,1)+' میلیون';
const dig=s=>+String(s).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776).replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/\D/g,'')||0;
const S={m:8,u:1,disc:true,f:'all',q:'',sel:null,cost:{},dec:{},match:{}},SN={h:'حجره',d:'دکه'};
const nice=n=>n.replace(/مدل مدل/,'مدل').replace(/ مدل /,' ');
// one entry per colour, cheapest listing wins
function vars(list){const o={};for(const p of list)for(const v of p.v){const c=v.color||'رنگ نامشخص';if(!o[c]||v.net<o[c].net)o[c]={...v,color:c,url:p.url}}return o}
const hash=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
let base=[],none=0;
for(const p of SNAP.p){const h=vars(p.h),d=vars(p.d),name=nice(p.h[0].name),mk=(c,a,b,k)=>({id:p.k+'|'+c,cat:kind(p.h[0].cat||p.d[0].cat),name,brand:p.h[0].brand,color:c,h:a,d:b,k,urlH:a?.url||p.h[0].url,urlD:b?.url||p.d[0].url,out:{h:!p.h.some(x=>x.v.length),d:!p.d.some(x=>x.v.length)}});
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
function cell(r,s,lo){const v=r[s];return`<span class="num ${v&&pr(v)==lo?'lo':''}">${SN[s]} ${v?N(pr(v)):missing(r,s)}</span>`}
const hx=r=>{let h=((r.h||r.d)?.hex||'').replace(/[^0-9a-f]/gi,'');if(h.length==3)h=h.replace(/./g,'$&$&');h=h.slice(0,6);if(h.length!=6)return'#cfd8d8';return /^0{6}$/.test(h)?'#33474a':'#'+h};
const art=r=>`<svg viewBox="0 0 100 110" style="--c:${hx(r)}" aria-hidden="true"><use href="#a-${r.cat}"/></svg>`;
const KI=['fryer','blender','stick','iron','kettle','coffee','steamer','mixer','stand','cooker','vac','robot','juicer','grinder'],WL=['#bfe9e2','#ffe08a','#ffc9bd','#c9def8'],tint=r=>WL[KI.indexOf(r.cat)%4];
const slow=!matchMedia('(prefers-reduced-motion:reduce)').matches;
const pickS=['HD9270','BLF03PBEU','KLF04PG','BCO431','BLF03PKEU','CGF01PBUK'].map(x=>base.find(r=>r.name.includes(x)&&r.k=='both')).filter(Boolean);
$('#shelf').innerHTML=pickS.map((r,i)=>`<button class="ap" data-id="${E(r.id)}" style="--i:${i}" aria-label="${E(r.name)}، ${E(r.color)}">${art(r)}<span class="pt"><b class="num"></b><small></small></span></button>`).join('');
const shown=[];function shelf(){[...$('#shelf').children].forEach((b,i)=>{const r=pickS[i],k=calc(r),t=b.querySelector('b'),to=S.dec[r.id]?.p||k.p,from=shown[i]??to,t0=performance.now();b.querySelector('.pt').classList.toggle('high',!S.dec[r.id]&&k.st=='high');b.querySelector('small').textContent=S.dec[r.id]?.p?'تأیید شد':k.st=='high'?'گران‌تر از بازار':N((to/k.c-1)*100,1)+'٪ سود';
 cancelAnimationFrame(b.raf);const f=now=>{const q=slow?Math.min(1,(now-t0)/260):1;shown[i]=q==1?to:dn(from+(to-from)*q);t.textContent=N(shown[i]);if(q<1)b.raf=requestAnimationFrame(f)};f(t0)})}
$('#ticks').innerHTML=Array.from({length:31},(_,i)=>`<i style="transform:rotate(${-135+i*9}deg)"></i>`).join('');
function render(){const R=rows().map(r=>({r,k:calc(r)}));R.forEach(o=>o.e=eff(o.r,o.k));const n=f=>f=='all'?R.length:R.filter(o=>o.e==f).length;
 $('#mO').textContent=N(S.m)+'٪';$('#knob i').style.transform=`rotate(${-135+S.m*9}deg)`;[...$('#ticks').children].forEach((x,i)=>x.classList.toggle('on',i<=S.m));$('#uO').textContent=N(S.u,1)+'٪';
 const ok=R.filter(o=>o.e=='ok');$('#bulk').textContent=ok.length?`تأیید ${N(ok.length)} قیمت امن`:'قیمت امنی باقی نمانده';$('#bulk').disabled=!ok.length;
 $('#head').textContent=`${N(R.length)} قیمت بررسی شد، ${N(n('high')+n('doubt'))} مورد به تصمیم شما نیاز دارد`;
 $('#chips').innerHTML=Object.keys(FL).map(f=>`<button type="button" data-f="${f}" aria-pressed="${S.f==f}">${FL[f]} ${N(n(f))}</button>`).join('');
 const L=R.filter(o=>(S.f=='all'||o.e==S.f)&&(o.r.name+' '+o.r.brand+' '+o.r.color).toLowerCase().includes(S.q.toLowerCase()));
 if(!R.some(o=>o.r.id==S.sel))S.sel=R[0].r.id;
 $('#rows').innerHTML=L.map(({r,k,e})=>`<button class="card" style="--t:${tint(r)}" data-id="${E(r.id)}"><span class="pic">${art(r)}<span class="tag ${LB[e][0]}">${LB[e][1]}</span></span><span class="inf"><b class="nm">${E(r.name)}</b><span class="cl">${E(r.color)}</span><span class="sug num">${k.st=='doubt'?'رنگ را تأیید کنید':`${N(S.dec[r.id]?.p||k.p)} <small>تومان</small>`}</span><span class="cmp">${cell(r,'h',k.lo)}${cell(r,'d',k.lo)}</span></span></button>`).join('')||'<p class="empty">موردی با این فیلتر نیست.</p>';
 shelf();
 detail();}
const cur=()=>rows().find(r=>r.id==S.sel);
function why(r,k){if(k.st=='doubt'){const near=Math.abs(r.h.net/r.d.net/med-1)<.002;return`حجره رنگ این مدل را «${E(r.h.color)}» نوشته و دکه «${E(r.d.color)}». ${near?'نسبت قیمت با بقیهٔ کالاهای مشترک می‌خواند، پس احتمالاً یکی هستند.':'نسبت قیمت هم با بقیهٔ کالاها نمی‌خواند، پس ممکن است دو رنگ جدا باشند.'} تا تأیید شما قیمتی پیشنهاد نمی‌شود.`}
 let t=k.st=='high'?`برای رسیدن به سود ${N(S.m)}٪ باید ${T(k.p-k.lo)} گران‌تر از کمترین قیمت بازار بفروشید. یا سود کمتری بپذیرید یا فعلاً این کالا را تبلیغ نکنید.`:k.by=='floor'?'قیمت تا جایی پایین آمد که حداقل سود شما حفظ شود، و هنوز از بازار گران‌تر نیست.':k.two?`${N(S.u,1)}٪ زیر کمترین قیمت بازار است و ${N(k.pct,1)}٪ سود دارد.`:`فقط ${r.h?'حجره':'دکه'} این کالا را موجود دارد. لازم نیست ارزان‌تر بدهید.`;
 for(const s of['h','d'])if(r[s]&&r[s].base>r[s].net)t+=` ${SN[s]} الان تخفیف خورده و ${T(r[s].net)} است${S.disc?'، ولی قیمت اصلی‌اش مبنا قرار گرفت.':'.'}`;return t}
function detail(){const r=cur();if(!r)return;const k=calc(r),D=S.dec[r.id],p=D?.p||k.p,db=k.st=='doubt',ci=$('#cost');
 $('#dTop').innerHTML=`<div class="dp" style="--t:${tint(r)}">${art(r)}</div><div class="esl ${db?'q':k.st=='high'?'h':''}"><div class="n">${E(r.name)}</div><div class="c">${E(r.color)}</div><div class="p num">${db?'؟':N(p)} ${db?'':'<i>تومان</i>'}</div><div class="f">${db?'منتظر تأیید تطبیق':`${N(p-k.c)} تومان سود، ${N((p/k.c-1)*100,1)}٪ روی قیمت خرید`}</div></div><p class="why">${why(r,k)}</p>`;
 const l=[['قیمت خرید',k.c],['کف سود شما',k.fl]];if(r.h)l.push(['حجره',pr(r.h)]);if(r.d)l.push(['دکه',pr(r.d)]);if(!db)l.push(['پیشنهاد',p,1]);l.sort((a,b)=>a[1]-b[1]);const mx=l.at(-1)[1];
 $('#dBot').innerHTML=`<ul class="lad">${l.map(x=>`<li class="${x[2]?'me':''}"><span>${x[0]}</span><span class="t"><i style="width:${x[1]/mx*100}%"></i></span><span class="num">${N(x[1])}</span></li>`).join('')}</ul><div class="act">${D?'<button class="btn" data-a="undo">برگرداندن تصمیم</button>':db?'<button class="btn pri" data-a="yes">یکی هستند</button><button class="btn" data-a="no">دو رنگ جدا هستند</button>':'<button class="btn pri" data-a="ok">تأیید قیمت</button><button class="btn" data-a="rej">رد</button>'}</div><div class="src"><a href="${E(r.urlH)}" target="_blank" rel="noopener noreferrer">صفحهٔ حجره</a><a href="${E(r.urlD)}" target="_blank" rel="noopener noreferrer">صفحهٔ دکه</a></div>`;
 if(document.activeElement!=ci)ci.value=N(k.c)}
let tt;const toast=s=>{$('#toast').textContent=s;$('#toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('#toast').classList.remove('on'),2600)};
let last;const sheet=o=>{$('#det').classList.toggle('open',o);$('#back').classList.toggle('open',o);if(!o&&last)document.querySelector(`[data-id="${CSS.escape(last)}"]`)?.focus()};
$('#m').oninput=e=>{S.m=+e.target.value;render()};$('#u').oninput=e=>{S.u=+e.target.value;render()};$('#disc').onchange=e=>{S.disc=e.target.checked;render()};$('#q').oninput=e=>{S.q=e.target.value.trim();render()};
$('#chips').onclick=e=>{const f=e.target.dataset.f;if(f){S.f=f;render();$(`#chips [data-f=${f}]`).focus()}};
const openD=e=>{const b=e.target.closest('[data-id]');if(!b)return;S.sel=last=b.dataset.id;detail();sheet(true);$('#close').focus({preventScroll:true})};$('#rows').onclick=$('#shelf').onclick=openD;
{const d=$('#dial'),turn=e=>{const b=d.getBoundingClientRect();let a=Math.atan2(e.clientX-b.x-b.width/2,b.y+b.height/2-e.clientY)*180/Math.PI;const v=Math.round((Math.max(-135,Math.min(135,a))+135)/9);if(Math.abs(v-S.m)>20&&e.type=='pointermove')return;if(v!=S.m){S.m=v;$('#m').value=v;render()}};
d.onpointerdown=e=>{e.preventDefault();d.setPointerCapture(e.pointerId);d.onpointermove=turn;turn(e);$('#m').focus({preventScroll:true})};d.onpointerup=d.onpointercancel=()=>d.onpointermove=null}
$('#close').onclick=$('#back').onclick=()=>sheet(false);addEventListener('keydown',e=>{if(e.key=='Escape'&&$('#det').classList.contains('open'))sheet(false)});
$('#cost').oninput=e=>{const v=dig(e.target.value);if(v>0){S.cost[S.sel]=v;delete S.dec[S.sel];render()}};$('#cost').onblur=()=>detail();
$('#det').onclick=e=>{const a=e.target.dataset.a;if(!a)return;const r=cur(),k=calc(r);if(a=='ok'){S.dec[r.id]={p:k.p};toast('قیمت تأیید شد')}if(a=='rej')S.dec[r.id]={no:1};if(a=='undo')delete S.dec[r.id];if(a=='yes'){S.match[r.id]='yes';toast('تطبیق ثبت شد')}if(a=='no'){S.match[r.id]='no';S.sel=r.id+'|h';toast('به دو کالای جدا تبدیل شد')}render()};
$('#bulk').onclick=()=>{let n=0;rows().forEach(r=>{const k=calc(r);if(eff(r,k)=='ok'){S.dec[r.id]={p:k.p};n++}});toast(`${N(n)} قیمت تأیید شد`);render();$('#shelf').classList.remove('hop');void $('#shelf').offsetWidth;$('#shelf').classList.add('hop')};
document.querySelectorAll('[role=tab]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[role=tab]').forEach(x=>x.setAttribute('aria-selected',x==b));const n=document.body.dataset.tab=b.dataset.t;document.querySelectorAll('[data-p]').forEach(x=>x.hidden=x.dataset.p!=n);sheet(false);scrollTo(0,0);if(n=='guard')guard();if(n=='market')chart()});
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
 $('#verd').innerHTML=`<div class="sh ${bad?'bad':''}">${art(r)}<div class="tg"><h3>ربات ساده</h3><div class="big">${N(nv)}</div></div></div><div class="sh good">${art(r)}<div class="tg"><h3>این ربات${block?' جلویش را گرفت':''}</h3><div class="big">${N(block?real:good)}</div></div></div><p class="vt vt1">${bad?`هر فروش <b>${T(loss)}</b> ضرر داشت.`:q>1.15?'این بار شانس آورد، چون قیمت حجره پایین‌تر بود. ولی گزارش بازار خراب می‌شد.':'زیر قیمت خرید نیست، ولی حداقل سود شما را هم بررسی نکرده است.'}</p><p class="vt vt2">${block?`${block}. قیمت شما عوض نشد و مورد برای بررسی مدیر کنار رفت.`:`تغییر عادی است. قیمت تازه با حفظ حداقل سود ${N(S.m)}٪ آمادهٔ تأیید است.`}</p>`}
$('#gp').onchange=()=>setG(.1);$('#gpre').onclick=e=>e.target.dataset.x&&setG(+e.target.dataset.x);$('#gv').oninput=guard;$('#gv').onblur=e=>{const v=dig(e.target.value);if(v)e.target.value=N(v)};
const pg=SNAP.p.flatMap(p=>[...p.h,...p.d]).filter(x=>x.v.length),irr=pg.filter(x=>x.cur=='IRR').length,db=base.filter(r=>r.k=='doubt'),dup=SNAP.p.filter(p=>p.d.length>1||p.h.length>1),ds=base.filter(r=>[r.h,r.d].some(v=>v&&v.base>v.net));
$('#traps').innerHTML=[['واحد پول اشتباه',`هر ${N(irr)} صفحهٔ قیمت‌دار، در دادهٔ داخلی خود واحد را ریال نوشته، ولی عددها تومان است. اگر ربات به این برچسب اعتماد کند، همهٔ قیمت‌ها ده برابر اشتباه می‌شود.`],['رنگ‌ها با هم قاطی می‌شوند',`سرخ‌کن HD9270 در حجره یک صفحه با دو رنگ و دو قیمت است، ولی در دکه برای هر رنگ یک صفحهٔ جدا دارد. ربات هر رنگ را با همان رنگ مقایسه می‌کند.`],['یک کالا، دو اسم رنگ',`در ${N(db.length)} مورد دو سایت برای یک مدل، رنگ متفاوتی نوشته‌اند. این‌ها بدون تأیید شما قیمت نمی‌گیرند.`],['کالای تکراری',`${N(dup.length)} مدل در یک سایت بیش از یک صفحه دارد. ربات آن‌ها را زیر یک کالا جمع کرده است.`],['تخفیف موقت',ds.length?`${E(ds[0].name)} رنگ ${E(ds[0].color)} در حجره از ${T(ds[0].h.base)} به ${T(ds[0].h.net)} رسیده. تصمیم با شماست که ربات دنبال تخفیف موقت برود یا نه.`:'']].map(x=>`<div><b>${x[0]}</b><p>${x[1]}</p></div>`).join('');
// market
const F4=n=>N(n,4);
$('#mh').textContent=`${N(lock.length)} تا از ${N(pairs.length)} قیمت مشترک، دقیقاً یک نسبت ثابت دارند`;
$('#mp').textContent=`حجره تقریباً همیشه ${F4(med)} برابر دکه است. ${odd.length==1?`تنها استثنا ${odd[0].r.name} ${odd[0].r.color} است که حجره برایش تخفیف گذاشته.`:''}`;
$('#mw').textContent=`این نظم اتفاقی به نظر نمی‌رسد. محتمل‌ترین توضیح این است که قیمت هر دو از یک منبع یا یک فرمول می‌آید. اگر ربات فقط همین دو سایت را ببیند، در عمل یک قیمت را دو بار دیده است. برای همین پیشنهاد می‌کنم دست‌کم یک مرجع مستقل دیگر هم اضافه شود تا قیمت واقعی بازار به دست بیاید.`;
$('#mt').innerHTML='<tr><th>محصول</th><th>رنگ</th><th>حجره</th><th>دکه</th><th>نسبت</th></tr>'+pairs.map(({r,x})=>`<tr><td>${E(r.name)}</td><td>${E(r.color)}</td><td>${N(r.h.net)}</td><td>${N(r.d.net)}</td><td>${F4(x)}</td></tr>`).join('');
$('#solo').innerHTML=base.filter(r=>r.k=='solo').map(r=>`<div>${art(r)}<span><b>${E(r.name)}</b>${r.h?'حجره':'دکه'}، ${M((r.h||r.d).net)}</span></div>`).join('');
function chart(){const W=Math.max(300,$('#chart').clientWidth),sm=W<600,c=sm?4:W<900?6:10,z=sm?36:52,H=Math.ceil(lock.length/c)*z*1.1+(sm?116:104),x0=.85,x1=sm?1.24:1.2,X=v=>10+(v-x0)/(x1-x0)*(W-20),b=H-54;let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${N(lock.length)} کالا روی نسبت ${F4(med)} و ${N(odd.length)} کالا بیرون از آن">`;
 for(const v of[.9,1,1.1,1.2])s+=`<path d="M${X(v)} ${b}v8" stroke="#0f2f2e" stroke-width="2"/><text x="${X(v)}" y="${b+32}" text-anchor="middle" font-size="15" fill="#0f2f2e">${v==1?'قیمت برابر':N(v,1)}</text>`;
 const top=b-Math.ceil(lock.length/c)*z*1.1,mid=Math.min(X(med),W-c*z/2);
 pairs.forEach((p,i)=>{const o=odd.includes(p),n=lock.indexOf(p),w=o?z*1.7:z,x=o?X(p.x)-w/2:mid-c*z/2+n%c*z,y=o?b-w*1.1+4:b-(Math.floor(n/c)+1)*z*1.1+3;s+=`<g class="dot" data-i="${i}" tabindex="${o||!n?0:-1}" style="--c:${hx(p.r)}"><rect x="${x}" y="${y}" width="${w}" height="${w*1.1}" fill="transparent"/><use href="#a-${p.r.cat}" x="${x+1}" y="${y}" width="${w-2}" height="${w*1.1-2}"/></g>`});
 s+=`<text x="${mid}" y="${top-16}" text-anchor="middle" font-size="${sm?20:26}" font-weight="900" fill="#0f2f2e">${N(lock.length)} کالا روی ${F4(med)}</text>`;
 if(odd[0])s+=`<text x="${Math.max(X(odd[0].x),54)}" y="${b-z*1.87-10}" text-anchor="middle" font-size="15" font-weight="700" fill="#0f2f2e">تنها استثنا</text>`;
 $('#chart').innerHTML=s+'</svg>'}
const tip=e=>{const i=e.target.closest?.('[data-i]')?.dataset.i;if(i==null){$('#tip').hidden=true;return}const p=pairs[i],a=e.target.closest('[data-i]').getBoundingClientRect(),f=$('#tip').parentNode.getBoundingClientRect(),t=$('#tip');t.textContent=`${p.r.name}، ${p.r.color}: ${F4(p.x)}`;t.hidden=false;t.style.left=Math.min(f.width-125,Math.max(125,a.x+a.width/2-f.x))+'px';t.style.top=a.y-f.y+'px'};
$('#chart').onpointerover=tip;$('#chart').onfocus=tip;$('#chart').addEventListener('focusin',tip);$('#chart').onpointerleave=()=>$('#tip').hidden=true;addEventListener('resize',()=>{if(document.body.dataset.tab=='market')chart()});
$('#stamp').textContent='برداشت قیمت: '+new Date(SNAP.at).toLocaleString('fa-IR',{timeZone:'Asia/Tehran',day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'});
$('#sub').textContent=`${N(SNAP.p.length)} مدل مشترک حجره و دکه، رنگ به رنگ مقایسه شده. ${N(none)} مدل در هر دو سایت ناموجود بود. قیمت‌ها به تومان است.`;
render();setG(.1);
