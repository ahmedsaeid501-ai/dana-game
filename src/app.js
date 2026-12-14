{
// ================= أدوات =================
const $=id=>document.getElementById(id);
const ar=n=>Number(n).toLocaleString("ar-EG");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const rid=()=>Math.random().toString(36).slice(2,10);
const rnd=n=>Math.floor(Math.random()*n);
function norm(s){return String(s).trim().toLowerCase()
 .replace(/[ً-ٰٟـ]/g,"")
 .replace(/[أإآٱ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/ؤ/g,"و").replace(/ئ/g,"ي")
 .replace(/[^ء-يa-z0-9 ]/g,"").split(/\s+/).filter(Boolean)
 .map(w=>w.length>3&&w.startsWith("ال")?w.slice(2):w).join("")}
function lev(a,b){if(Math.abs(a.length-b.length)>1)return 9;const d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]}
const QS=BANK.map(b=>{const a=b.a.split(",").map(s=>{const[n,p]=s.split(":");const names=n.split("|");return{name:names[0],keys:names.map(norm),p:+p}}).sort((x,y)=>y.p-x.p);const f=Math.min(1,97/a.reduce((s,x)=>s+x.p,0));a.forEach(x=>x.p=+(x.p*f).toFixed(3));return{c:b.c,q:b.q,f:b.f,a}});
function match(q,raw){const k=norm(raw);if(!k)return null;
 for(const a of q.a)if(a.keys.includes(k))return a;
 if(k.length>=5)for(const a of q.a)if(a.keys.some(x=>x.length>=5&&lev(x,k)<=1))return a;return null}
const pts=p=>Math.max(5,Math.round(100-p*3));
const ptsC=(q,p)=>Math.max(5,Math.round(p/q.a[0].p*100));
const score=(q,m,kind)=>m?(kind==="common"?ptsC(q,m.p):pts(m.p)):0;
const TIERS=[[15,"حصاة","شائعة جدًا"],[5,"صدفة","معتادة"],[1.5,"مرجانة","غير متوقعة"],[0.4,"لؤلؤة","نادرة"],[0,"لؤلؤة سوداء","نادرة جدًا"]];
const tier=p=>TIERS.find(t=>p>=t[0]);
const pct=p=>(p<1?p.toLocaleString("ar-EG",{maximumFractionDigits:2}):ar(Math.round(p)))+"٪";
function dKey(d=new Date()){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function dayNum(){const[y,m,d]=dKey().split("-").map(Number);return Math.round((Date.UTC(y,m-1,d)-Date.UTC(2026,11,1))/864e5)+1}
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function shuffled(seed){const r=rng(seed),idx=QS.map((_,i)=>i);for(let i=idx.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[idx[i],idx[j]]=[idx[j],idx[i]]}return idx}
const pick=(seed,n)=>shuffled(seed).slice(0,n);
const daySeed=n=>n*7919+13;
const S={get(k,d){try{const v=localStorage.getItem("dana_"+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem("dana_"+k,JSON.stringify(v))}catch(e){}}};
try{if(!localStorage.getItem("dana_hist")&&localStorage.getItem("ghaws_hist")){S.set("hist",JSON.parse(localStorage.getItem("ghaws_hist")).map(h=>({d:h.date,m:h.mode==="daily"?"daily":"free",t:h.total,dp:h.total*10})))}}catch(e){}
const T=[];const later=(f,ms)=>{const id=setTimeout(f,ms);T.push(id);return id};
let TICK=null;const stopTick=()=>{clearInterval(TICK);TICK=null};
function stopAll(){T.forEach(clearTimeout);T.length=0;stopTick()}
const shake=el=>{el.classList.remove("shake");void el.offsetWidth;el.classList.add("shake")};

// ================= الصوت =================
let AC=null,muted=S.get("mute",false);
function sfx(k){if(muted)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();
 const seq={ok:[[620,.08],[880,.14]],pearl:[[660,.07],[880,.07],[1320,.22]],bad:[[200,.22]],tick:[[1300,.03]],dive:[[420,.5]],pop:[[900,.05]],win:[[523,.1],[659,.1],[784,.1],[1046,.3]]}[k];
 let t=AC.currentTime;for(const[f,d]of seq){const o=AC.createOscillator(),g=AC.createGain();o.type=k==="bad"?"triangle":"sine";o.frequency.setValueAtTime(f,t);if(k==="dive")o.frequency.exponentialRampToValueAtTime(90,t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(k==="tick"?.05:.14,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.02);t+=d*.92}}catch(e){}}
function soundBtn(){$("nSound").innerHTML=muted?`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9h4l5-4v14l-5-4H4zM17 9l5 6M22 9l-5 6"/></svg>`:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9h4l5-4v14l-5-4H4zM17 8q3 4 0 8M19.5 5.5q5 6.5 0 13"/></svg>`;$("nSound").setAttribute("aria-label",muted?"تشغيل الصوت":"كتم الصوت")}

// ================= الرسومات =================
const ART={
turtle:`<svg viewBox="0 0 120 90"><g class="fl" style="transform-origin:86px 66px"><ellipse cx="92" cy="70" rx="14" ry="6" transform="rotate(25 92 70)" fill="#5aa874"/></g><ellipse cx="90" cy="28" rx="13" ry="6" transform="rotate(-25 90 28)" fill="#5aa874"/><g class="fl" style="transform-origin:46px 60px"><path d="M48 60Q30 78 12 82Q28 70 40 55Z" fill="#6cc189"/></g><path d="M46 34Q34 18 16 13Q31 26 40 40Z" fill="#6cc189"/><ellipse cx="66" cy="47" rx="36" ry="25" fill="#2f7a4c"/><ellipse cx="66" cy="45" rx="29" ry="19" fill="#4fa36a"/><g fill="none" stroke="#2f7a4c" stroke-width="2.5"><path d="M56 33l10-5 10 5v11l-10 5-10-5z"/><path d="M56 44l-12 4M76 44l12 4M66 49v13M56 33l-8-6M76 33l8-6"/></g><circle cx="26" cy="44" r="14" fill="#8fd6a2"/><circle cx="21" cy="40" r="4" fill="#0d1d26"/><circle cx="19.6" cy="38.6" r="1.4" fill="#fff"/><path d="M14 49q5 4 10 1" stroke="#0d1d26" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="31" cy="48" r="3" fill="#ff9e9e" opacity=".6"/></svg>`,
fish:`<svg viewBox="0 0 120 80"><path d="M92 40L116 20Q110 40 116 60Z" fill="#ff7a2e"/><path d="M50 20Q62 4 80 17Z" fill="#ff7a2e"/><ellipse cx="58" cy="40" rx="38" ry="23" fill="#ff8c3a"/><path d="M40 18Q46 40 40 62Q53 61 55 40Q53 19 40 18Z" fill="#fff" stroke="#222" stroke-width="2"/><path d="M70 19Q76 40 70 61Q81 58 83 40Q81 22 70 19Z" fill="#fff" stroke="#222" stroke-width="2"/><g class="fl" style="transform-origin:60px 54px"><path d="M58 52Q66 70 54 72Q52 62 58 52Z" fill="#ff7a2e"/></g><circle cx="30" cy="36" r="7" fill="#fff"/><circle cx="29" cy="36" r="4.5" fill="#0d1d26"/><circle cx="27.6" cy="34.6" r="1.5" fill="#fff"/><path d="M20 48q4 3 8 0" stroke="#7a2a0a" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`,
octo:`<svg viewBox="0 0 110 110"><g fill="none" stroke="#e46b93" stroke-width="9" stroke-linecap="round" class="tent"><path d="M30 62Q18 82 28 98Q34 104 26 106"/><path d="M44 66Q40 88 48 104"/><path d="M60 66Q66 88 58 104"/><path d="M76 62Q90 80 82 98Q78 104 86 106"/></g><ellipse cx="54" cy="42" rx="34" ry="32" fill="#f07ea2"/><ellipse cx="44" cy="26" rx="10" ry="6" fill="#fff" opacity=".35"/><circle cx="42" cy="48" r="6" fill="#fff"/><circle cx="41" cy="48" r="4" fill="#1a0d14"/><circle cx="66" cy="48" r="6" fill="#fff"/><circle cx="65" cy="48" r="4" fill="#1a0d14"/><circle cx="33" cy="58" r="4" fill="#ff4f7d" opacity=".5"/><circle cx="75" cy="58" r="4" fill="#ff4f7d" opacity=".5"/><path d="M48 58q6 5 12 0" stroke="#7a1a3a" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>`,
jelly:`<svg viewBox="0 0 100 120"><circle cx="50" cy="45" r="46" fill="#c7a6ff" opacity=".16"/><g fill="none" stroke="#dcc6ff" stroke-width="3" stroke-linecap="round" class="tent" opacity=".9"><path d="M28 56q-6 14 2 26t-2 26"/><path d="M42 58q6 14-2 28t4 24"/><path d="M58 58q-6 14 2 28t-4 24"/><path d="M72 56q6 14-2 26t2 26"/></g><path d="M12 56Q12 12 50 12Q88 12 88 56Q80 62 70 56Q60 63 50 56Q40 63 30 56Q20 62 12 56Z" fill="#b38cff" opacity=".92"/><path d="M24 34Q30 20 44 18" stroke="#fff" stroke-width="4" fill="none" opacity=".5" stroke-linecap="round"/><circle cx="40" cy="40" r="3.5" fill="#20103a"/><circle cx="60" cy="40" r="3.5" fill="#20103a"/><path d="M45 47q5 4 10 0" stroke="#20103a" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`,
whale:`<svg viewBox="0 0 170 90"><path d="M140 44L164 24Q158 44 166 62Z" fill="#53708f"/><path d="M8 34Q8 16 40 16L104 20Q132 26 146 42Q130 64 80 66L34 66Q8 64 8 42Z" fill="#6683a3"/><path d="M30 60Q80 70 128 52Q100 64 60 64Z" fill="#9db4cc"/><path d="M14 52L56 54" stroke="#3f5671" stroke-width="2.5" stroke-linecap="round"/><g class="fl" style="transform-origin:70px 60px"><path d="M66 58Q60 78 76 80Q78 68 74 58Z" fill="#53708f"/></g><circle cx="44" cy="40" r="4.5" fill="#0d1d26"/><circle cx="42.8" cy="38.8" r="1.5" fill="#fff"/><path d="M30 12q4-6 2-10M38 13q6-4 8-10" stroke="#cfefff" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>`,
angler:`<svg viewBox="0 0 130 110"><circle cx="26" cy="18" r="17" fill="#ffe680" opacity=".25"/><path d="M62 40Q50 6 28 14" stroke="#7a6a90" stroke-width="3" fill="none"/><circle cx="26" cy="18" r="7" fill="#fff3a6"/><path d="M104 64L126 46L120 66L126 86Z" fill="#3a2e4c"/><ellipse cx="70" cy="66" rx="40" ry="32" fill="#4a3b60"/><path d="M30 66Q50 92 86 80Q60 78 30 66Z" fill="#1a1024"/><path d="M34 68l5 7 3-8 5 9 3-9 5 9 4-8 5 8 3-7" stroke="#fff" stroke-width="2.4" fill="none" stroke-linejoin="round"/><circle cx="58" cy="52" r="7" fill="#fff"/><circle cx="57" cy="52" r="4" fill="#0d0d16"/><circle cx="55.8" cy="50.8" r="1.4" fill="#fff"/><circle cx="92" cy="60" r="3" fill="#8fe3ff" opacity=".8"/><circle cx="84" cy="80" r="2.5" fill="#8fe3ff" opacity=".8"/></svg>`,
dolphin:`<svg viewBox="0 0 150 80"><path d="M118 36L142 22L136 40L148 54L120 46Z" fill="#4f8fb8"/><path d="M70 28L86 8L92 30Z" fill="#4f8fb8"/><path d="M6 46Q14 40 24 38Q50 24 86 26Q114 30 124 42Q100 58 56 58Q28 58 18 50Q10 50 6 46Z" fill="#6aaed6"/><path d="M24 48Q56 60 100 50Q70 60 40 56Z" fill="#d6edf8"/><circle cx="34" cy="40" r="3.5" fill="#0d1d26"/><path d="M8 46q8 2 16 0" stroke="#2c5f80" stroke-width="2" fill="none"/></svg>`,
hatchet:`<svg viewBox="0 0 100 80"><path d="M70 30L94 20L90 34L96 46Z" fill="#8fa3b8"/><path d="M12 28L64 18L76 32L56 72Q30 70 18 46Z" fill="#c3d0de"/><path d="M18 46Q30 70 56 72" stroke="#8fa3b8" stroke-width="3" fill="none"/><g fill="#7fe8ff" class="glow"><circle cx="28" cy="58" r="2.5"/><circle cx="36" cy="64" r="2.5"/><circle cx="45" cy="67" r="2.5"/><circle cx="54" cy="66" r="2.5"/></g><circle cx="26" cy="32" r="8" fill="#fff"/><circle cx="26" cy="31" r="5.5" fill="#0d1d26"/><circle cx="24" cy="29" r="1.6" fill="#fff"/></svg>`,
squid:`<svg viewBox="0 0 180 90"><g fill="none" stroke="#c4554f" stroke-width="5" stroke-linecap="round" class="tent"><path d="M50 40Q30 30 16 38T4 30"/><path d="M50 44Q28 46 14 56T2 58"/><path d="M50 48Q34 60 22 72T8 80"/><path d="M50 36Q36 20 24 16T10 6"/></g><path d="M150 30L176 22L168 45L176 68L150 60Z" fill="#b3463f"/><path d="M56 30Q100 20 158 30Q170 45 158 60Q100 70 56 60Z" fill="#d0625a"/><circle cx="60" cy="45" r="16" fill="#d0625a"/><circle cx="62" cy="42" r="10" fill="#fff"/><circle cx="61" cy="42" r="7" fill="#0d1d26"/><circle cx="58.5" cy="39.5" r="2.4" fill="#fff"/><g fill="#a33a35" opacity=".6"><circle cx="100" cy="36" r="3"/><circle cx="120" cy="50" r="3"/><circle cx="136" cy="38" r="2.5"/></g></svg>`,
dumbo:`<svg viewBox="0 0 110 100"><g class="fl" style="transform-origin:28px 30px"><ellipse cx="18" cy="26" rx="14" ry="8" transform="rotate(-30 18 26)" fill="#f7b796"/></g><g class="fl" style="transform-origin:82px 30px"><ellipse cx="92" cy="26" rx="14" ry="8" transform="rotate(30 92 26)" fill="#f7b796"/></g><path d="M22 52Q20 86 34 90Q44 80 55 92Q66 80 76 90Q90 86 88 52Z" fill="#e98e6c"/><ellipse cx="55" cy="44" rx="34" ry="30" fill="#f2a07b"/><ellipse cx="44" cy="30" rx="9" ry="5" fill="#fff" opacity=".35"/><circle cx="44" cy="48" r="6" fill="#fff"/><circle cx="44" cy="48" r="4" fill="#20100a"/><circle cx="66" cy="48" r="6" fill="#fff"/><circle cx="66" cy="48" r="4" fill="#20100a"/></svg>`,
cucumber:`<svg viewBox="0 0 130 60"><ellipse cx="66" cy="34" rx="54" ry="15" fill="#b45d8f" opacity=".92"/><g fill="#e8a7c8"><circle cx="34" cy="30" r="3"/><circle cx="52" cy="26" r="3"/><circle cx="70" cy="25" r="3"/><circle cx="88" cy="26" r="3"/><circle cx="104" cy="30" r="3"/></g><g stroke="#e8a7c8" stroke-width="2.5" stroke-linecap="round" class="tent"><path d="M14 30l-8-8M14 34H4M14 38l-8 8"/></g><g stroke="#8a3f6a" stroke-width="2"><path d="M30 48v6M46 49v6M62 49v6M78 49v6M94 48v6"/></g></svg>`,
snail:`<svg viewBox="0 0 130 70"><path d="M10 34Q10 14 38 14Q76 16 124 34Q76 52 38 54Q10 54 10 34Z" fill="#f4c6d4" opacity=".88"/><path d="M50 14Q80 10 110 30" stroke="#e9a3b9" stroke-width="3" fill="none"/><path d="M40 54Q70 62 104 40" stroke="#e9a3b9" stroke-width="3" fill="none"/><circle cx="30" cy="30" r="4" fill="#3a1a26"/><ellipse cx="60" cy="34" rx="14" ry="8" fill="#e98fa9" opacity=".5"/></svg>`,
amphi:`<svg viewBox="0 0 120 80"><g stroke="#d6cdb5" stroke-width="2" stroke-linecap="round"><path d="M30 50l-6 16M44 56l-4 16M58 58v16M72 56l4 16M86 50l6 14"/><path d="M18 34Q6 20 4 6M20 32Q14 14 20 2"/></g><g fill="#efe6cf"><ellipse cx="24" cy="38" rx="12" ry="11"/><ellipse cx="38" cy="44" rx="11" ry="13"/><ellipse cx="52" cy="47" rx="11" ry="13"/><ellipse cx="66" cy="47" rx="11" ry="13"/><ellipse cx="80" cy="44" rx="11" ry="12"/><ellipse cx="93" cy="38" rx="10" ry="10"/><path d="M100 34L116 26L110 42Z"/></g><circle cx="20" cy="34" r="3" fill="#20100a"/></svg>`,
pearl:`<svg viewBox="0 0 120 100"><circle cx="60" cy="56" r="46" fill="#fff4d6" opacity=".2"/><path d="M14 62Q24 18 60 14Q96 18 106 62Q60 50 14 62Z" fill="#9a86ad"/><g stroke="#7d6a8f" stroke-width="3" fill="none"><path d="M60 16V50M60 16Q42 34 34 56M60 16Q78 34 86 56"/></g><circle cx="60" cy="58" r="16" fill="#fff6e4"/><circle cx="54" cy="52" r="5" fill="#fff"/><path d="M14 64Q60 100 106 64Q96 86 60 90Q24 86 14 64Z" fill="#7d6a8f"/></svg>`
};
ART.shrimp=`<svg viewBox="0 0 130 100"><g transform="translate(130,0) scale(-1,1)"><g fill="none" stroke="#f2a48a" stroke-width="2.6" stroke-linecap="round"><path d="M104 40Q86 6 46 4"/><path d="M102 42Q76 16 34 18"/></g><g stroke="#c9503d" stroke-width="3" stroke-linecap="round"><path d="M62 68l-4 12M72 70l-2 12M82 68l1 12M90 64l4 10"/></g><path d="M14 64L2 54L6 72L2 88L20 76Z" fill="#e2644c"/><path d="M14 66L8 80L22 78Z" fill="#f0846a"/><ellipse cx="26" cy="66" rx="11" ry="9" fill="#f27a5e"/><ellipse cx="40" cy="62" rx="12" ry="12" fill="#f5876a"/><ellipse cx="55" cy="56" rx="13" ry="15" fill="#f79377"/><ellipse cx="70" cy="52" rx="13" ry="16" fill="#f89c80"/><path d="M68 34Q100 26 112 40Q114 56 96 64Q78 70 66 64Z" fill="#fba68b"/><path d="M108 38L126 30L112 44Z" fill="#f27a5e"/><g stroke="#d65b45" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M33 56q4 10 0 19M47 48q5 12 0 25M62 40q6 14 0 30"/></g><path d="M22 72Q50 80 92 64" stroke="#ffd2bf" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M76 36Q90 32 100 38" stroke="#ffd9c9" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="100" cy="44" r="7" fill="#1a0d10"/><circle cx="102" cy="41.5" r="2.4" fill="#fff"/><path d="M96 56q5 3 9 -1" stroke="#7a2418" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="88" cy="54" r="3.2" fill="#ff5f6e" opacity=".55"/></g></svg>`;
ART.boat=`<svg viewBox="0 0 190 110"><path d="M96 6V82" stroke="#3b2a1c" stroke-width="5"/><path d="M98 8Q150 40 166 80L98 80Z" fill="#e8dcc0"/><path d="M94 14Q60 50 40 80L94 80Z" fill="#d6c4a0"/><path d="M8 80H182L168 100Q96 108 26 100Z" fill="#7a4e2c"/><path d="M14 86H176" stroke="#a87146" stroke-width="4"/><circle cx="60" cy="92" r="4" fill="#3b2a1c"/><circle cx="96" cy="94" r="4" fill="#3b2a1c"/><circle cx="132" cy="92" r="4" fill="#3b2a1c"/></svg>`;
ART.school=`<svg viewBox="0 0 90 40"><g fill="#6f9bb8">${[[10,10],[30,22],[50,8],[60,28],[78,16]].map(([a,b])=>`<ellipse cx="${a}" cy="${b}" rx="7" ry="3.5"/><path d="M${a+6} ${b}l6-4v8z"/>`).join("")}</g></svg>`;
ART.mjelly=`<svg viewBox="0 0 100 120"><path d="M12 56Q12 12 50 12Q88 12 88 56Z" fill="#9fc8e6"/><g stroke="#9fc8e6" stroke-width="7" fill="none"><path d="M30 58q-6 20 0 40M50 58v44M70 58q6 20 0 40"/></g></svg>`;
// ألوان أزهى وأحلى للكائنات
const RECOLOR={
 shrimp:{"#f27a5e":"#ff7f9a","#f5876a":"#ff8ea6","#f79377":"#ff9cb1","#f89c80":"#ffa8bb","#fba68b":"#ffb4c4","#e2644c":"#f06a8a","#f0846a":"#ff8aa5","#d65b45":"#e0577e","#c9503d":"#d0507a","#ffd2bf":"#ffe0e8","#ffd9c9":"#ffe6ee","#f2a48a":"#ffb0c4"},
 turtle:{"#2f7a4c":"#1f6f78","#4fa36a":"#2fb3a6","#5aa874":"#4cbfa8","#6cc189":"#5fd6c2","#8fd6a2":"#a8f0de","#ff9e9e":"#ff8fb0"},
 fish:{"#ff7a2e":"#ff9f43","#ff8c3a":"#ffb547","#7a2a0a":"#8a4a10"},
 octo:{"#e46b93":"#8f6ff0","#f07ea2":"#b39cff","#ff4f7d":"#ff7fb8","#7a1a3a":"#3a1a6a"},
 jelly:{"#b38cff":"#7fcaf2","#c7a6ff":"#bde6fb","#dcc6ff":"#ffb3c4","#20103a":"#0d2a3a"},
 whale:{"#6683a3":"#5b7fe0","#53708f":"#4a66c8","#3f5671":"#33489a","#9db4cc":"#b8cdf8"},
 angler:{"#4a3b60":"#5a3f86","#3a2e4c":"#46307a"},
 dolphin:{"#6aaed6":"#6cc4f0","#4f8fb8":"#4aa2d8"},
 squid:{"#d0625a":"#ff7f7f","#c4554f":"#f06a78","#b3463f":"#e05a6a","#a33a35":"#c8445a"},
 dumbo:{"#f2a07b":"#ff9fb0","#f7b796":"#ffc2cc","#e98e6c":"#f2849c"}};
for(const k in RECOLOR)for(const[a,b]of Object.entries(RECOLOR[k]))ART[k]=ART[k].split(a).join(b);
const ARTW={whale:96,squid:96,boat:64,pearl:64,school:36,mjelly:18,cucumber:64,snail:64,dolphin:80};
const artKey=id=>ART[{clown:"fish"}[id]||id]?({clown:"fish"}[id]||id):"turtle";
const art=id=>{const k=artKey(id);return PX.img("a_"+k,ART[k],ARTW[k]||64)};
function pearlSVG(p){return PX.img("p_"+(p==null?"x":tier(p)[1]),pearlRaw(p),30,"pearl")}
function pearlRaw(p){if(p==null)return`<svg viewBox="0 0 100 100"><circle cx="50" cy="56" r="26" fill="none" stroke="#5d7a96" stroke-width="5" stroke-dasharray="8 7"/><path d="M38 44l24 24M62 44L38 68" stroke="#ff7a59" stroke-width="5" stroke-linecap="round"/></svg>`;
 const t=tier(p)[1];const col={"حصاة":["#9aa3a6","#5d676b"],"صدفة":["#ffd9c2","#d98b6a"],"مرجانة":["#ff9b7d","#c4452e"],"لؤلؤة":["#fffaf0","#b9a98f"],"لؤلؤة سوداء":["#8a9ab8","#141a2a"]}[t];
 const r=t==="حصاة"?22:t==="صدفة"?25:28,id="g"+rid();
 const glow=(t==="لؤلؤة"||t==="لؤلؤة سوداء")?`<circle cx="50" cy="56" r="${r+12}" fill="${t==="لؤلؤة"?"#fff4d6":"#8fb3ff"}" opacity=".2"/>`:"";
 return`<svg viewBox="0 0 100 100"><defs><radialGradient id="${id}" cx=".35" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="${col[0]}"/><stop offset="1" stop-color="${col[1]}"/></radialGradient></defs>${glow}<ellipse cx="50" cy="86" rx="${r}" ry="5" fill="#000" opacity=".3"/>${t==="صدفة"?`<path d="M25 72Q50 20 75 72Z" fill="url(#${id})"/><g stroke="${col[1]}" stroke-width="2" opacity=".6"><path d="M50 30V72M50 30L36 72M50 30L64 72"/></g>`:`<circle cx="50" cy="56" r="${r}" fill="url(#${id})"/><circle cx="${50-r*.35}" cy="${56-r*.38}" r="${r*.22}" fill="#fff" opacity=".8"/>`}</svg>`}

// ================= العالم والكاميرا =================
const SKY=560,MAXM=11000,MAP=[[0,0],[200,760],[1000,1560],[4000,2760],[6000,3360],[11000,4660]];
const wy=m=>{m=Math.max(0,Math.min(MAXM,m));for(let i=1;i<MAP.length;i++)if(m<=MAP[i][0]){const[a,pa]=MAP[i-1],[b,pb]=MAP[i];return SKY+pa+(m-a)/(b-a)*(pb-pa)}return SKY+MAP[MAP.length-1][1]};
let VIEW="home",DEPTH=0,MENU_DEPTH=320;
function buildWorld(){
 const w=$("world"),H=wy(MAXM)+700;w.style.height=H+"px";
 const R=rng(42);let h=`<canvas id="worldCv"></canvas>`;
 h+=`<div class="d bob" style="left:64%;top:${SKY-104}px;width:170px">${art("boat")}</div>`;
 h+=`<div class="surf" style="top:${SKY-3}px;background-image:url(${PX.waveTile()})"></div>`;
 for(let i=0;i<9;i++){const m=10+R()*190,x=8+R()*80;h+=`<div class="d swim" style="left:${x}%;top:${wy(m)}px;width:84px;animation-delay:${-R()*4}s;opacity:.75">${art("school")}</div>`}
 for(let i=0;i<8;i++){const m=230+R()*800,x=8+R()*80,s=26+R()*20;h+=`<div class="d swim" style="left:${x}%;top:${wy(m)}px;width:${s}px;opacity:.55;animation-duration:${5+R()*4}s">${art("mjelly")}</div>`}
 CREATURES.forEach((c,i)=>{const x=i%2?10+R()*26:60+R()*26,cw=c.id==="whale"||c.id==="squid"?200:c.id==="pearl"?150:120;h+=`<div class="d ${c.id==="pearl"?"":"swim"}" style="left:${x}%;top:${wy(c.m)-cw*.3}px;width:${cw}px;animation-delay:${-i}s">${art(c.id)}</div>`});
 w.innerHTML=h;drawWorld();
}
let worldW=0;
function drawWorld(){const W=innerWidth;if(Math.abs(W-worldW)<2)return;worldW=W;const H=wy(MAXM)+700;
 PX.world($("worldCv"),{w:W,h:H,px:W<760?3:4,sky:SKY,maxm:MAXM,wy,seed:42,depthAt:y=>{if(y<SKY)return 0;for(let i=1;i<MAP.length;i++){const[a,pa]=MAP[i-1],[b,pb]=MAP[i];if(y<=SKY+pb)return a+(y-SKY-pa)/(pb-pa)*(b-a)}return MAXM},
  stops:[[0,"#4b97cf"],[SKY*.55,"#7fbbe0"],[SKY*.9,"#b9def0"],[SKY-1,"#d8eef4"],[SKY,"#3aaac8"],[wy(60),"#2b93b6"],[wy(180),"#22769c"],[wy(400),"#1b5880"],[wy(700),"#18456c"],[wy(1000),"#18375a"],[wy(2500),"#10253f"],[wy(4000),"#0c1b30"],[wy(6000),"#091425"],[wy(10000),"#070e1b"],[wy(10990),"#0a0f19"],[H,"#08090d"]]})}
const zoneOf=m=>[...ZONES].reverse().find(z=>m>=z.from);
function camY(){const H=innerHeight;
 if(VIEW==="home")return-(SKY-H*.6)-scrollY*.55;
 const m=(VIEW==="play"||VIEW==="end")?DEPTH:MENU_DEPTH;return-(wy(m)-H*.5)}
let camRAF=0;
function applyCam(anim){const w=$("world");w.classList.toggle("anim",!!anim);w.style.transform=`translateY(${camY()}px)`;placeBuddy(anim);
 const m=VIEW==="home"?0:(VIEW==="play"||VIEW==="end")?DEPTH:MENU_DEPTH;$("snow").style.opacity=m>120?Math.min(.9,m/1500):0;
 const g=$("gauge");g.classList.toggle("on",VIEW==="play"||VIEW==="end");$("gMk").style.top=(Math.sqrt(Math.min(m,MAXM)/MAXM)*100)+"%";$("gNum").textContent=ar(Math.round(m));$("gZone").textContent=zoneOf(m).name;$("pDepth").textContent=ar(Math.round(DEPTH))}
function placeBuddy(anim){const b=$("buddy"),W=innerWidth,H=innerHeight,bw=W<760?88:118;b.style.width=bw+"px";b.classList.toggle("move",!!anim);let x,y,vis=true;
 if(VIEW==="home"){x=W/2-bw/2;y=H*.6-scrollY*.55-bw*.5}
 else{const gap=(W-800)/2;if(gap<bw+100)vis=false;else{x=90+(gap-90)/2-bw/2;y=H*.46-bw*.35}}
 if(vis){b.style.setProperty("--bx",x+"px");b.style.setProperty("--by",y+"px")}
 b.style.opacity=vis?1:0;b.classList.toggle("tap",VIEW==="home");b.querySelector(".in").classList.toggle("bob",VIEW==="home");b.querySelector(".in").classList.toggle("swim",VIEW!=="home")}
function buddyFx(c){const b=$("buddy");b.classList.remove("hop","sad","joy");void b.offsetWidth;b.classList.add(c);later(()=>b.classList.remove(c),1100)}
function buddyTap(){const b=$("buddy");if(!b.classList.contains("tap"))return;sfx("pop");buddyFx(["joy","spin","wig"][rnd(3)]);
 const r=b.getBoundingClientRect();for(let i=0;i<6;i++){const e=document.createElement("i");e.className="bub";e.style.left=(r.left+r.width*(.3+Math.random()*.4))+"px";e.style.top=(r.top+r.height*.3)+"px";e.style.animationDelay=(i*.08)+"s";e.style.setProperty("--dx",(Math.random()*60-30)+"px");document.body.appendChild(e);setTimeout(()=>e.remove(),1600)}}
function setSkinArt(){if(S.get("skin",null)==null)S.set("skin","shrimp");const s=S.get("skin","turtle");$("buddy").querySelector(".in").innerHTML=art(s);$("mini").innerHTML=art(s)}
function gaugeTicks(){$("gTube").insertAdjacentHTML("beforeend",[200,1000,4000,6000,11000].map(m=>`<span class="tk" style="top:${Math.sqrt(m/MAXM)*100}%">${ar(m)}</span>`).join(""))}
function snow(){$("snow").innerHTML=Array.from({length:22},()=>`<i style="left:${Math.random()*100}%;animation-duration:${12+Math.random()*14}s;animation-delay:${-Math.random()*16}s;opacity:${.3+Math.random()*.6}"></i>`).join("")}

// ================= التنقل =================
const VIEWS=["home","play","end","friends","local","coll","stats","arch"];
function show(v,opts={}){VIEW=v;if(v!=="friends"&&typeof pubUnwatch==="function")pubUnwatch();VIEWS.forEach(x=>$("v-"+x).classList.toggle("on",x===v));if(!opts.keep)window.scrollTo({top:0});applyCam(opts.anim!==false)}
function toast(svg,txt){const t=$("toast");t.innerHTML=(svg||"")+`<div>${txt}</div>`;t.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove("on"),3800)}

// ================= العمق والاكتشاف =================
function addDepth(points){if(points<=0)return;DEPTH+=points*10;applyCam(true);
 const col=S.get("col",[]);for(const c of CREATURES)if(DEPTH>=c.m&&!col.includes(c.id)){col.push(c.id);S.set("col",col);later(()=>{toast(art(c.id),`<b>اكتشاف جديد:</b> ${esc(c.name)}<br><span class="muted" style="font-size:14px">${esc(c.fact)}</span>`);sfx("pearl")},1500)}}

// ================= بطاقة السؤال =================
function askCard(o){stopTick();const q=o.q;
 $("card").innerHTML=`<div class="cat">${esc(q.c)}${o.head?" · "+o.head:""}</div><h2>${esc(q.q)}</h2>${o.end?`<span class="tleft" id="tl"></span><div class="timer"><i id="tb"></i></div>`:""}<form class="ansf" id="af" autocomplete="off"><input id="ai" type="text" placeholder="اكتب إجابتك هنا…" aria-label="إجابتك" maxlength="60" autocomplete="off" spellcheck="false"><button class="pri">${o.btn||"أرسل"}</button></form>${o.extra||""}<div class="hint">${o.hint||"فكّر في إجابة صحيحة لا تخطر على بال الآخرين."}</div>`;
 const inp=$("ai");setTimeout(()=>inp.focus({preventScroll:true}),80);let done=false;
 const fin=(to)=>{if(done)return;done=true;stopTick();o.onAnswer(inp.value.trim(),to)};
 $("af").onsubmit=e=>{e.preventDefault();if(o.onSubmit){o.onSubmit(inp.value.trim(),inp);return}if(!inp.value.trim()){shake($("af"));return}fin(false)};
 if(o.end){let last=-1;const step=()=>{const left=Math.max(0,o.end()-performance.now());const tb=$("tb");if(!tb){stopTick();return}tb.style.transform=`scaleX(${Math.min(1,left/o.span())})`;const s=Math.ceil(left/1000);if(s!==last){last=s;$("tl").textContent=ar(s);if(s<=5&&s>0)sfx("tick")}if(left<=0){if(o.onTimeout){stopTick();o.onTimeout()}else fin(true)}};step();TICK=setInterval(step,100)}
 return{inp,fin}}
const timed=sec=>{const e=performance.now()+sec*1000;return{end:()=>e,span:()=>sec*1000}};
function rowsHTML(list,maxp,meName){return list.map(a=>`<div class="row${a.name===meName?" me":""}"><div class="bx"><i style="width:${Math.max(4,a.p/maxp*100)}%"></i><span>${esc(a.name)}</span></div><em>${pct(a.p)}</em></div>`).join("")}
function allAnsHTML(q){return`<details class="all"><summary>كل الإجابات المقبولة (${ar(q.a.length)})</summary><div class="allans">${q.a.map(a=>`<span>${esc(a.name)}<em>${pct(a.p)}</em></span>`).join("")}</div></details>`}
const factHTML=q=>q.f?`<div class="fact"><b>هل تعلم؟</b> ${esc(q.f)}</div>`:"";
function setBar(label,prog,score){$("pLabel").innerHTML=label;$("pProg").innerHTML=prog||"";$("pScore").textContent=ar(score||0)}
const dotsHTML=(n,i)=>`<span class="dots">${Array.from({length:n},(_,k)=>`<i class="${k<i?"done":k===i?"cur":""}"></i>`).join("")}</span>`;

// ================= الأنماط الفردية =================
let RUN=null;
const MODEINFO={daily:"غوصة اليوم",free:"الغوص الحر",common:"مع التيار",endless:"الغوص اللانهائي",blitz:"سباق الأكسجين",net:"شبكة الصياد",arch:"غوصة من الأرشيف"};
function beginDive(after){stopAll();DEPTH=0;show("play",{anim:false});$("card").innerHTML=`<div style="text-align:center;padding:30px"><h2 style="font-size:44px">استعد للغوص…</h2></div>`;
 const b=$("buddy");VIEW="home";applyCam(false);buddyFx("hop");sfx("dive");
 later(()=>{const s=document.createElement("div");s.className="splash";s.style.left=(innerWidth/2-80)+"px";s.style.top=(innerHeight*.6-20)+"px";document.body.appendChild(s);setTimeout(()=>s.remove(),1100)},450);
 later(()=>{VIEW="play";DEPTH=40;applyCam(true)},700);later(after,1500)}
function startSeq(mode,ids,opts={}){RUN={mode,ids,i:0,res:[],kind:opts.kind||"rare",dur:opts.dur||25,day:opts.day};beginDive(seqAsk)}
function seqAsk(){const r=RUN,q=QS[r.ids[r.i]];setBar(esc(MODEINFO[r.mode])+(r.day?" #"+ar(r.day):""),dotsHTML(r.ids.length,r.i),r.res.reduce((s,x)=>s+x.pts,0));
 askCard({q,head:`السؤال ${ar(r.i+1)} من ${ar(r.ids.length)}`,...timed(r.dur),hint:r.kind==="common"?"قل ما سيقوله أغلب الناس! كلما كانت إجابتك أشيع ربحت أكثر.":null,onAnswer:(raw)=>seqReveal(raw)})}
function soloVerdict(q,raw,m,p,kind){if(m){const t=tier(m.p);return`<div class="verdict">${pearlSVG(m.p)}<div><h3>${esc(t[1])}: ${esc(m.name)}</h3><div class="pts">+${ar(p)}</div><p>إجابة ${t[2]}. يقولها نحو ${pct(m.p)} من الناس${kind==="common"?`، والأشيع «${esc(q.a[0].name)}» بنسبة ${pct(q.a[0].p)}`:""}.</p></div></div>`}
 return`<div class="verdict">${pearlSVG(null)}<div><h3>${raw?"لم تُحسب الإجابة":"انتهى الوقت"}</h3><div class="pts">+${ar(0)}</div><p>${raw?`«${esc(raw)}» ليست ضمن الإجابات المقبولة لهذا السؤال.`:"لم تكتب إجابة قبل انتهاء الوقت."}</p></div></div>`}
function seqReveal(raw){const r=RUN,q=QS[r.ids[r.i]],m=raw?match(q,raw):null,p=score(q,m,r.kind);r.res.push({qi:r.ids[r.i],raw,name:m&&m.name,p:m?m.p:null,pts:p});
 if(m){sfx(m.p<1.5?"pearl":"ok");buddyFx("joy");addDepth(p)}else{sfx("bad");buddyFx("sad")}
 const maxp=q.a[0].p;
 $("card").innerHTML=`<div class="cat">${esc(q.c)} · ${esc(q.q)}</div>${soloVerdict(q,raw,m,p,r.kind)}<div class="cols"><div><h4>الأكثر شيوعًا</h4>${rowsHTML(q.a.slice(0,6),maxp,m&&m.name)}</div><div><h4>لآلئ فاتتك: الأندر</h4>${rowsHTML(q.a.slice(-5).reverse(),maxp,m&&m.name)}</div></div>${factHTML(q)}${allAnsHTML(q)}<div class="next"><button class="pri" id="nx">${r.i<r.ids.length-1?"السؤال التالي":"اعرض النتيجة"}</button></div>`;
 r.i++;setBar($("pLabel").innerHTML,dotsHTML(r.ids.length,r.i),r.res.reduce((s,x)=>s+x.pts,0));
 const nx=$("nx");nx.focus({preventScroll:true});nx.onclick=()=>r.i<r.ids.length?seqAsk():seqEnd()}
function seqEnd(){const r=RUN,total=r.res.reduce((s,x)=>s+x.pts,0);
 if(r.mode==="daily"||r.mode==="arch")S.set("day_"+r.day,{t:total,res:r.res,dp:DEPTH});
 finish({mode:r.mode==="arch"?"daily":r.mode,title:r.mode==="daily"?`انتهت غوصة اليوم #${ar(r.day)}`:r.mode==="arch"?`غوصة الأرشيف #${ar(r.day)}`:MODEINFO[r.mode],total,max:r.ids.length*100,res:r.res,share:shareTxt(r.mode==="arch"?"daily":r.mode,total,r.res,r.day),again:r.mode==="daily"||r.mode==="arch"?null:()=>startMode(r.mode)})}
function shareTxt(mode,total,res,day){const em=res?res.map(r=>r.p==null?"⬛":r.p>=15?"⚪":r.p>=5?"🐚":r.p>=1.5?"🪸":r.p>=0.4?"🦪":"🖤").join(""):"";
 return`دانة 🦪 ${mode==="daily"?"#"+ar(day):MODEINFO[mode]}\n${em}${em?"\n":""}${ar(total)} نقطة · عمق ${ar(Math.round(DEPTH))} م (${zoneOf(DEPTH).name})`}

// الغوص اللانهائي
function startEndless(){RUN={mode:"endless",order:shuffled(rnd(1e9)),i:0,tanks:3,res:[]};beginDive(endAsk)}
const tanksHTML=n=>`<span class="tanks" aria-label="${ar(n)} أسطوانات">${[0,1,2].map(k=>`<i class="${k<n?"full":""}"></i>`).join("")}</span>`;
function endAsk(){const r=RUN,q=QS[r.order[r.i%r.order.length]];setBar("الغوص اللانهائي",tanksHTML(r.tanks),r.res.reduce((s,x)=>s+x.pts,0));
 askCard({q,head:`السؤال ${ar(r.i+1)}`,...timed(20),onAnswer:raw=>{const m=raw?match(q,raw):null,p=score(q,m,"rare");r.res.push({qi:r.order[r.i%r.order.length],raw,name:m&&m.name,p:m?m.p:null,pts:p});let note="";
  if(!m){r.tanks--;note=`<p class="flash no">خسرت أسطوانة أكسجين!</p>`;sfx("bad");buddyFx("sad")}else{addDepth(p);buddyFx("joy");if(m.p<1.5&&r.tanks<3){r.tanks++;note=`<p class="flash ok">إجابة نادرة! استعدت أسطوانة أكسجين</p>`;sfx("pearl")}else sfx("ok")}
  r.i++;setBar("الغوص اللانهائي",tanksHTML(r.tanks),r.res.reduce((s,x)=>s+x.pts,0));const maxp=q.a[0].p;
  $("card").innerHTML=`<div class="cat">${esc(q.c)} · ${esc(q.q)}</div>${soloVerdict(q,raw,m,p,"rare")}${note}<div class="cols"><div><h4>الأكثر شيوعًا</h4>${rowsHTML(q.a.slice(0,5),maxp,m&&m.name)}</div><div><h4>الأندر</h4>${rowsHTML(q.a.slice(-4).reverse(),maxp,m&&m.name)}</div></div>${factHTML(q)}<div class="next"><button class="pri" id="nx">${r.tanks>0?"واصل الغوص":"اعرض النتيجة"}</button></div>`;
  const nx=$("nx");nx.focus({preventScroll:true});nx.onclick=()=>r.tanks>0?endAsk():finish({mode:"endless",title:"نفد الأكسجين!",total:r.res.reduce((s,x)=>s+x.pts,0),res:r.res,sub:`أجبت عن ${ar(r.res.length)} سؤالًا`,share:shareTxt("endless",r.res.reduce((s,x)=>s+x.pts,0)),again:startEndless})}})}

// سباق الأكسجين
function startBlitz(){RUN={mode:"blitz",order:shuffled(rnd(1e9)),i:0,res:[],until:0};beginDive(()=>{RUN.until=performance.now()+90000;blitzAsk()})}
function blitzAsk(){const r=RUN,q=QS[r.order[r.i%r.order.length]];const tot=r.res.reduce((s,x)=>s+x.pts,0);setBar("سباق الأكسجين",`${ar(r.res.filter(x=>x.name).length)} إجابة`,tot);
 const c=askCard({q,head:"أجب بسرعة!",end:()=>r.until,span:()=>90000,btn:"أرسل",extra:`<div class="next" style="justify-content:space-between;align-items:center"><div class="flash" id="fl"></div><button class="sec" id="skip" type="button">تخطَّ السؤال</button></div>`,hint:"الإجابة الخاطئة تكلّفك ٣ ثوانٍ، والتخطي مجاني.",
  onSubmit:(raw,inp)=>{if(!raw)return;const m=match(q,raw);if(m){const p=score(q,m,"rare");r.res.push({qi:r.order[r.i%r.order.length],raw,name:m.name,p:m.p,pts:p});addDepth(p);sfx(m.p<1.5?"pearl":"ok");r.i++;blitzAsk();const f=$("fl");f.className="flash ok";f.textContent=`+${ar(p)} ${m.name}`}else{r.until-=3000;sfx("bad");shake($("af"));const f=$("fl");f.className="flash no";f.textContent="ليست مقبولة −٣ ث";inp.select()}},
  onTimeout:()=>{const total=r.res.reduce((s,x)=>s+x.pts,0);finish({mode:"blitz",title:"انتهى الأكسجين!",total,res:r.res,sub:`${ar(r.res.length)} إجابة صحيحة في ٩٠ ثانية`,share:shareTxt("blitz",total),again:startBlitz})}});
 $("skip").onclick=()=>{r.i++;sfx("pop");blitzAsk()}}

// شبكة الصياد
function startNet(){const qi=rnd(QS.length);RUN={mode:"net",qi,caught:[],until:0};beginDive(()=>{RUN.until=performance.now()+60000;netAsk()})}
function netAsk(){const r=RUN,q=QS[r.qi];const tot=()=>r.caught.reduce((s,x)=>s+x.pts,0);setBar("شبكة الصياد",`${ar(r.caught.length)} صيدة`,0);
 askCard({q,head:"اصطد أكبر عدد ممكن",end:()=>r.until,span:()=>60000,btn:"اصطد",extra:`<div class="flash" id="fl"></div><div class="caught" id="ct"></div>`,hint:"اكتب إجابة واضغط Enter، ثم التالية مباشرة. كل إجابة صحيحة مختلفة تُحسب.",
  onSubmit:(raw,inp)=>{if(!raw)return;const m=match(q,raw),f=$("fl");inp.value="";
   if(!m){sfx("bad");shake($("af"));f.className="flash no";f.textContent=`«${raw}» ليست ضمن القائمة`;return}
   if(r.caught.some(c=>c.name===m.name)){f.className="flash no";f.textContent=`اصطدت «${m.name}» من قبل`;return}
   const p=pts(m.p);r.caught.push({name:m.name,p:m.p,pts:p});addDepth(p);sfx(m.p<1.5?"pearl":"pop");f.className="flash ok";f.textContent=`+${ar(p)}`;
   $("ct").insertAdjacentHTML("beforeend",`<span>${esc(m.name)}<em>+${ar(p)}</em></span>`);setBar("شبكة الصياد",`${ar(r.caught.length)} صيدة`,tot())},
  onTimeout:()=>{const total=tot(),got=new Set(r.caught.map(c=>c.name));const missed=q.a.filter(a=>!got.has(a.name)).slice(-8).reverse();
   finish({mode:"net",title:"سُحبت الشبكة!",total,sub:`اصطدت ${ar(r.caught.length)} من ${ar(q.a.length)} إجابة في «${esc(q.q)}»`,net:{caught:r.caught,missed,q},share:shareTxt("net",total),again:startNet})}})}

// ================= النهاية والإحصاءات =================
function finish(o){stopAll();sfx("win");const hist=S.get("hist",[]);hist.unshift({d:dKey(),m:o.mode,t:o.total,dp:Math.round(DEPTH)});S.set("hist",hist.slice(0,100));
 const before=S.get("totm",0),after=before+Math.round(DEPTH);S.set("totm",after);S.set("maxd",Math.max(S.get("maxd",0),Math.round(DEPTH)));
 const nu=SKINS.filter(s=>s.need>before&&s.need<=after);if(nu.length)later(()=>toast(art(nu[0].id),`<b>كائن جديد انضم إليك:</b> ${esc(nu[0].name)}<br><span class="muted" style="font-size:14px">اختره من صفحة «الكائنات».</span>`),2200);
 let body="";
 if(o.res&&o.res.length&&o.mode!=="blitz"&&o.mode!=="endless")body+=`<div class="pearls">${o.res.map(r=>`<div>${pearlSVG(r.p)}<div>${r.p==null?"لا شيء":esc(tier(r.p)[1])}</div></div>`).join("")}</div>`;
 if(o.res&&o.res.length)body+=`<div class="endt">${o.res.map(r=>`<div class="row"><b>${esc(QS[r.qi].q.replace(/^اذكر /,""))}</b><span>${r.name?esc(r.name):`<span style="color:var(--coral)">${r.raw?esc(r.raw):"—"}</span>`}</span><em>+${ar(r.pts)}</em></div>`).join("")}</div>`;
 if(o.net)body+=`<div class="endt"><h4>صيدك</h4><div class="caught">${o.net.caught.map(c=>`<span>${esc(c.name)}<em>+${ar(c.pts)}</em></span>`).join("")||'<span class="muted">لا شيء</span>'}</div><h4 style="margin-top:16px">لآلئ فاتتك</h4><div class="allans">${o.net.missed.map(a=>`<span>${esc(a.name)}<em>${pct(a.p)}</em></span>`).join("")}</div></div>`;
 $("endBox").innerHTML=`<h2>${esc(o.title)}</h2><div class="total">${ar(o.total)}</div><div class="sub">نقطة${o.max?` من ${ar(o.max)}`:""} · بلغت عمق ${ar(Math.round(DEPTH))} م في ${zoneOf(DEPTH).name}${o.sub?`<br>${o.sub}`:""}</div><div class="fact" style="text-align:start"><b>${zoneOf(DEPTH).name}:</b> ${zoneOf(DEPTH).fact}</div>${body}<pre class="share" id="stx"></pre><div class="btns"><button class="pri" id="eCopy">انسخ النتيجة للمشاركة</button>${o.again?`<button class="sec" id="eAgain">العب مجددًا</button>`:""}<button class="sec" id="eHome">الرئيسية</button></div>`;
 $("stx").textContent=o.share;$("eCopy").onclick=e=>copy(o.share+"\n"+pageURL(),e.currentTarget);if(o.again)$("eAgain").onclick=o.again;$("eHome").onclick=home;show("end")}
const pageURL=()=>location.href.split("#")[0];
async function copy(txt,btn){try{await navigator.clipboard.writeText(txt);btn.textContent="تم النسخ ✓"}catch(e){btn.textContent="انسخ النص يدويًا"}}
function stats(){const h=S.get("hist",[]);const days=new Set(h.filter(x=>x.m==="daily").map(x=>x.d));let streak=0;const d=new Date();for(let k=0;k<500;k++){if(days.has(dKey(d)))streak++;else if(k>0)break;d.setDate(d.getDate()-1)}
 $("statsBox").innerHTML=[[h.length,"غوصة"],[streak,"أيام متتالية"],[h.reduce((m,x)=>Math.max(m,x.t),0),"أفضل نتيجة"],[S.get("maxd",0),"أعمق نقطة (م)"],[S.get("totm",0),"مجموع الأمتار"],[S.get("col",[]).length,`كائن من ${ar(CREATURES.length)}`],[(()=>{try{return Object.keys(localStorage).filter(k=>k.startsWith("dana_day_")).length}catch(e){return 0}})(),"غوصة يومية"],[h.filter(x=>x.m==="party"||x.m==="local").length,"مباراة جماعية"]].map(([v,l])=>`<div><b>${ar(v)}</b><span>${l}</span></div>`).join("");
 $("histBox").innerHTML=h.length?h.slice(0,15).map(x=>`<div class="row" style="grid-template-columns:100px minmax(0,1fr) 70px"><em>${esc(x.d)}</em><div class="bx"><i style="width:${Math.min(100,x.dp/110)}%"></i><span>${esc(MODEINFO[x.m]||({party:"مع الأصدقاء",local:"حفلة على جهاز واحد"})[x.m]||"")} · ${ar(x.dp)} م</span></div><em>${ar(x.t)}</em></div>`).join(""):`<p class="muted">لم تغص بعد. ابدأ بغوصة اليوم!</p>`;show("stats")}
function coll(){const tot=S.get("totm",0),cur=S.get("skin","turtle"),col=S.get("col",[]);$("totM").textContent=ar(tot);
 $("skins").innerHTML=SKINS.map(s=>{const ok=tot>=s.need;return`<button class="skin" data-s="${s.id}" aria-pressed="${s.id===cur}" ${ok?"":"disabled"}>${ok?art(s.id):`<div style="filter:brightness(0) opacity(.35)">${art(s.id)}</div>`}<b>${esc(s.name)}</b><small>${ok?(s.id===cur?"يغوص معك الآن":"اضغط لاختياره"):`يُفتح عند ${ar(s.need)} م`}</small></button>`}).join("");
 $("skins").querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>{S.set("skin",b.dataset.s);setSkinArt();sfx("pop");coll()});
 $("coll").innerHTML=CREATURES.map(c=>{const ok=col.includes(c.id);return`<div class="${ok?"":"lock"}">${art(c.id)}<b>${ok?esc(c.name):"؟؟؟"}</b><small>${ar(c.m)} م · ${zoneOf(c.m).name}</small><p>${ok?esc(c.fact):"اغُص إلى هذا العمق لتكتشفه."}</p></div>`}).join("");show("coll",{keep:VIEW==="coll"})}
function archive(){const n=dayNum();let h="";for(let d=n;d>=1;d--){const r=S.get("day_"+d,null);h+=`<button class="${r?"done":""}" data-d="${d}"><b>#${ar(d)}</b><small>${r?ar(r.t)+" نقطة":d===n?"اليوم":"لم تُلعب"}</small></button>`}
 $("archBox").innerHTML=h;$("archBox").querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{const d=+b.dataset.d,r=S.get("day_"+d,null);if(r)showDay(d,r);else startSeq(d===n?"daily":"arch",pick(daySeed(d),7),{day:d})});show("arch")}
function showDay(d,r){DEPTH=r.dp||r.t*10;finish0(d,r)}
function finish0(d,r){$("endBox").innerHTML=`<h2>غوصة #${ar(d)}</h2><div class="total">${ar(r.t)}</div><div class="sub">لعبت هذه الغوصة من قبل · عمق ${ar(Math.round(DEPTH))} م</div><div class="pearls">${r.res.map(x=>`<div>${pearlSVG(x.p)}<div>${x.p==null?"لا شيء":esc(tier(x.p)[1])}</div></div>`).join("")}</div><div class="endt">${r.res.map(x=>`<div class="row"><b>${esc(QS[x.qi]?QS[x.qi].q.replace(/^اذكر /,""):"")}</b><span>${x.name?esc(x.name):"—"}</span><em>+${ar(x.pts)}</em></div>`).join("")}</div><pre class="share" id="stx"></pre><div class="btns"><button class="pri" id="eCopy">انسخ النتيجة</button><button class="sec" id="eFree">جرّب الغوص الحر</button><button class="sec" id="eHome">الرئيسية</button></div>`;
 const t=shareTxt("daily",r.t,r.res,d);$("stx").textContent=t;$("eCopy").onclick=e=>copy(t+"\n"+pageURL(),e.currentTarget);$("eFree").onclick=()=>startMode("free");$("eHome").onclick=home;show("end")}

// ================= اللعب الجماعي: مشترك =================
const myName=()=>S.get("name","")||"غواص";
function groupScore(q,raws,kind){const ms=raws.map(r=>r?match(q,r):null),cnt={},n=raws.filter(r=>r!=null).length;ms.forEach(m=>{if(m)cnt[m.name]=(cnt[m.name]||0)+1});
 return ms.map(m=>{if(!m)return{m:null,base:0,bonus:0,tot:0,dup:0};const base=score(q,m,kind),c=cnt[m.name];const bonus=kind==="common"?(c-1)*10:(c===1&&n>1?25:0);return{m,base,bonus,tot:base+bonus,dup:c}})}
function grpHTML(q,ents,kind){const res=groupScore(q,ents.map(e=>e.raw),kind);
 return`<div class="grp">${ents.map((e,k)=>{const r=res[k];return`<div class="row" style="${e.me?"background:rgba(255,210,122,.1);border-radius:10px;padding:4px 6px":""}"><b>${art(e.sk)}${esc(e.n)}</b><span>${r.m?esc(r.m.name)+` <span class="chip">${pct(r.m.p)}</span>`:`<span style="color:var(--coral)">${e.raw?esc(e.raw):"لم يُجب"}</span>`}${r.bonus?`<span class="tag2">${kind==="common"?"توافق":"فريدة"} +${ar(r.bonus)}</span>`:""}${r.m&&r.dup>1&&kind!=="common"?`<span class="tag2 dup">قالها ${ar(r.dup)}</span>`:""}</span><em>+${ar(r.tot)}</em></div>`}).join("")}</div>`}
function boardHTML(list){return`<div class="board">${list.map((p,i)=>`<div class="row"><span class="rk">${ar(i+1)}</span><div class="bx"><i style="width:${list[0].t?p.t/list[0].t*100:0}%"></i><span>${esc(p.n)}${p.me?" (أنت)":""}</span></div><em>${ar(p.t)}</em></div>`).join("")}</div>`}
function podiumHTML(list){const top=list.slice(0,3),order=[1,0,2].filter(i=>top[i]);const hgt=[120,86,60];return`<div class="podium">${order.map(i=>`<div>${art(top[i].sk)}<div class="nm">${esc(top[i].n)}</div><div class="st" style="height:${hgt[i]}px">${ar(i+1)}</div></div>`).join("")}</div>`}
function segHTML(label,key,vals,cur,fmt){return`<div class="seg"><span>${label}</span>${vals.map(v=>`<button type="button" data-k="${key}" data-v="${v}" aria-pressed="${v===cur}">${fmt(v)}</button>`).join("")}</div>`}
const KINDS={rare:"نادرة (الأندر يربح)",common:"مع التيار (الأشيع يربح)"};
function optsHTML(c){return`<div class="opts">${segHTML("عدد الأسئلة","n",[5,7,10],c.n,ar)}${segHTML("الوقت","dur",[15,25,40],c.dur,v=>ar(v)+" ث")}${segHTML("طريقة الفوز","kind",["rare","common"],c.kind,v=>KINDS[v])}</div>`}
function bindOpts(box,c,re){box.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{const k=b.dataset.k;c[k]=k==="kind"?b.dataset.v:+b.dataset.v;S.set("pcfg",c);re()})}

// ================= اللعب الجماعي عبر الشبكة =================
const NET={pid:rid(),code:null,me:null,src:{bc:new Map(),room:[],tr:[]},kind:"",err:"",lastG:null};
const inClaude=typeof window.claude?.use==="function";
const roomP=inClaude?Promise.resolve().then(()=>window.claude.use("room")).catch(()=>null):Promise.resolve(null);
const wait=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(null),ms))]);
function bcSend(extra){try{NET.bc&&NET.bc.postMessage({...NET.me,...extra})}catch(e){}}
function roster(){const m=new Map();const add=s=>{if(s&&s.pid&&s.pid!==NET.pid){const o=m.get(s.pid);if(!o||(s.ts||0)>=(o.ts||0))m.set(s.pid,s)}};
 NET.src.bc.forEach(add);NET.src.room.forEach(add);NET.src.tr.forEach(add);return[{...NET.me,me:true},...m.values()].sort((a,b)=>a.j-b.j||(a.pid<b.pid?-1:1))}
const effHost=ps=>ps.find(p=>p.host)||ps[0];
async function netJoin(code,asHost,meta){await netLeave();NET.code=code;NET.err="";NET.meta=meta||null;NET.kind="جهاز واحد (تبويبات المتصفح)";NET.lastG=null;NET.waiting=false;
 NET.me={pid:NET.pid,n:myName(),sk:S.get("skin","turtle"),host:!!asHost,j:Date.now(),ts:Date.now(),g:null,an:null,meta:meta||null};
 try{history.replaceState(null,"","#room-"+code)}catch(e){}
 try{NET.bc=new BroadcastChannel("dana-"+code);NET.bc.onmessage=e=>{const d=e.data;if(!d||!d.pid||d.pid===NET.pid)return;if(d.bye)NET.src.bc.delete(d.pid);else NET.src.bc.set(d.pid,{...d,_t:Date.now()});if(d.hello)bcSend();onNet()};
  bcSend({hello:1});NET.bcT=setInterval(()=>{bcSend();const now=Date.now();let ch=false;for(const[k,v]of NET.src.bc)if(now-v._t>8000){NET.src.bc.delete(k);ch=true}if(ch)onNet()},2500)}catch(e){}
 renderLobby();const myCode=code;
 if(inClaude){const room=await wait(roomP,9000);if(NET.code!==myCode)return;
  if(room){try{const nr=await room.join("dana-"+code);if(NET.code!==myCode){nr.leave();return}NET.nr=nr;NET.kind="عبر Claude (مباشر)";
    nr.onPeers(ch=>{NET.src.room=ch.peers.filter(p=>!p.sameTab&&p.presence&&p.presence.s).map(p=>p.presence.s);onNet()},()=>{NET.err="انقطع الاتصال بالغرفة.";renderLobby()});
    nr.presence({s:NET.me}).catch(()=>{})}catch(e){NET.err="تعذّر الانضمام إلى الغرفة عبر Claude. يمكن للاعبين على هذا الجهاز فقط الانضمام."}}
  else NET.err="اللعب عبر الإنترنت لا يعمل في هذا العرض. انشر اللعبة على موقعك، أو جرّب «حفلة على جهاز واحد»."}
 else{try{const mod=await wait(import("https://cdn.jsdelivr.net/npm/trystero@0.27.0/+esm"),12000);if(NET.code!==myCode)return;if(!mod)throw 0;
   const r=mod.joinRoom({appId:"dana-arabic-trivia-game",identity:"none"},"dana-"+code);NET.tr=r;const us=r.makeUserState("p",null);NET.us=us;
   us.onChange(()=>{NET.src.tr=Object.values(us.getAll()).filter(x=>x&&x.pid&&x.pid!==NET.pid);onNet()});us.set({...NET.me}).catch(()=>{});NET.kind="عبر الإنترنت (اتصال مباشر بين الأجهزة)"}
  catch(e){NET.err="تعذّر الاتصال بالإنترنت للعب الجماعي. يعمل الآن بين تبويبات هذا المتصفح فقط."}}
 renderLobby()}
function netSet(patch){if(!NET.me)return;Object.assign(NET.me,patch,{ts:Date.now()});bcSend();if(NET.nr)NET.nr.presence({s:NET.me}).catch(()=>{});if(NET.us)NET.us.set({...NET.me}).catch(()=>{});onNet()}
async function netLeave(){if(!NET.code)return;if(PUB.ann===NET.code)pubAnnounce(true,true);bcSend({bye:1});clearInterval(NET.bcT);try{NET.bc&&NET.bc.close()}catch(e){}NET.bc=null;try{NET.nr&&NET.nr.leave()}catch(e){}NET.nr=null;try{NET.tr&&NET.tr.leave()}catch(e){}NET.tr=null;NET.us=null;
 NET.src={bc:new Map(),room:[],tr:[]};NET.code=null;NET.me=null;NET.meta=null;if(PARTY&&PARTY.kind==="online")PARTY=null;try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}}

// ================= الغرف العامة: قائمة عبر مرحّلات Nostr العامة =================
// لا خادم لنا: المضيف ينشر بطاقة صغيرة عن غرفته (الرمز، اسمه، العدد، الحالة) كل نصف دقيقة، وتنتهي صلاحيتها وحدها.
const SIZES={duo:{n:"١ ضد ١",max:2,d:"مواجهة بين لاعبَين"},trio:{n:"ثلاثي",max:3,d:"غرفة من ٣ لاعبين"},mid:{n:"٤–٦",max:6,d:"من ٤ إلى ٦ لاعبين"},big:{n:"٨–١٢",max:12,d:"من ٨ إلى ١٢ لاعبًا"}};
const PUB={tag:"dana-game-rooms-v1",kind:30078,relays:["wss://relay.damus.io","wss://nos.lol","wss://relay.primal.net","wss://relay.nostr.net","wss://relay.snort.social"],rooms:new Map(),state:"",sub:null,ann:null,last:"",lastT:0,msg:""};
const nowS=()=>Math.floor(Date.now()/1000);
const newCode=()=>String(100000+rnd(900000));
function pubLib(){if(!PUB.p)PUB.p=wait(import("https://cdn.jsdelivr.net/npm/nostr-tools@2.26.1/+esm"),12000).then(m=>{if(!m)throw 0;PUB.mod=m;PUB.sk=m.generateSecretKey();PUB.pool=new m.SimplePool();return PUB.pool}).catch(e=>{PUB.p=null;throw e});return PUB.p}
function pubParse(ev){try{const d=JSON.parse(ev.content);if(!d||!/^\d{6}$/.test(d.c)||typeof d.h!=="string")return;const m=Math.min(12,Math.max(2,d.m|0)),pl=Math.min(12,Math.max(0,d.p|0));
 const r={c:d.c,h:d.h.trim().slice(0,18)||"غواص",sk:SKINS.some(k=>k.id===d.sk)?d.sk:"turtle",p:pl,m,s:d.s==="play"?"play":d.s==="closed"?"closed":"lobby",z:SIZES[d.z]?d.z:"mid",t:ev.created_at};
 const o=PUB.rooms.get(r.c);if(!o||o.t<=r.t){PUB.rooms.set(r.c,r);clearTimeout(PUB.rt);PUB.rt=setTimeout(renderRooms,150)}}catch(e){}}
function pubWatch(){if(PUB.sub||PUB.state==="loading")return;if(inClaude){PUB.state="claude";return}PUB.state="loading";
 pubLib().then(pool=>{if(PUB.sub||VIEW!=="friends"||NET.code){PUB.state="";return}
  PUB.sub=pool.subscribeMany(PUB.relays,{kinds:[PUB.kind],"#t":[PUB.tag],since:nowS()-150},{onevent:pubParse,oneose:()=>{PUB.state="ok";renderRooms()}});
  setTimeout(()=>{if(PUB.state==="loading"){PUB.state="ok";renderRooms()}},6000);clearInterval(PUB.tick);PUB.tick=setInterval(renderRooms,5000)})
 .catch(()=>{PUB.state="err";renderRooms()})}
function pubUnwatch(){try{PUB.sub&&PUB.sub.close()}catch(e){}PUB.sub=null;clearInterval(PUB.tick);if(PUB.state!=="claude")PUB.state=""}
function liveRooms(){const t=nowS();return[...PUB.rooms.values()].filter(r=>r.s!=="closed"&&t-r.t<95).sort((a,b)=>(a.p>=a.m)-(b.p>=b.m)||(a.s==="play")-(b.s==="play")||b.p-a.p||b.t-a.t)}
function renderRooms(){const box=$("roomsBox");if(!box||!box.isConnected)return;const rs=liveRooms();$("rmN").textContent=rs.length?`(${ar(rs.length)})`:"";
 if(PUB.state==="claude"){box.innerHTML=`<p class="muted">قائمة الغرف العامة تعمل على موقع اللعبة. هنا يمكنك اللعب برمز غرفة.</p>`;return}
 if(PUB.state==="err"&&!rs.length){box.innerHTML=`<p class="status bad">تعذّر تحميل الغرف العامة. ما زال بإمكانك إنشاء غرفة خاصة أو الانضمام برمز.</p>`;return}
 if(!rs.length){box.innerHTML=PUB.state==="loading"?`<p class="muted">نبحث عن غرف مفتوحة…</p>`:`<div class="rmempty">${art("jelly")}<p>لا توجد غرف عامة مفتوحة الآن.<br>اضغط «لعب سريع» لتفتح غرفة ينضم إليها الآخرون.</p></div>`;return}
 box.innerHTML=`<div class="rms">${rs.map(r=>{const full=r.p>=r.m;return`<div class="rm${full?" full":""}"><span class="rc">${esc(r.c)}</span>${art(r.sk)}<div class="rmi"><b>${esc(r.h)}</b><small>${ar(r.p)}/${ar(r.m)} · <span class="${r.s==="play"?"pl":""}">${r.s==="play"?"يلعبون الآن":"في الردهة"}</span></small></div>${full?`<span class="rmf">ممتلئة</span>`:`<button class="sec rj" data-j="${esc(r.c)}" aria-label="انضم إلى غرفة ${esc(r.h)}">انضم ◂</button>`}</div>`}).join("")}</div>`}
async function quickPlay(){const z=S.get("psize","mid");$("qp").disabled=true;$("qp").firstChild.textContent="نبحث عن غرفة…";
 pubWatch();for(let k=0;k<10&&PUB.state==="loading";k++)await new Promise(r=>setTimeout(r,400));
 const r=liveRooms().find(r=>r.z===z&&r.s==="lobby"&&r.p<r.m&&r.p>0);
 if(r)netJoin(r.c,false);else netJoin(newCode(),true,{pub:1,max:SIZES[z].max,z})}
function pubAnnounce(force,closing){if(inClaude)return;const code=NET.code,mt=NET.meta;if(!code)return;
 const ps=roster(),host=effHost(ps),mine=host.pid===NET.pid,on=mt&&mt.pub&&mine&&!closing;
 if(!on&&PUB.ann!==code)return;
 const info={v:1,c:code,h:NET.me.n,sk:NET.me.sk,p:ps.length,m:mt?mt.max:12,z:mt?mt.z:"mid",s:on?(PARTY&&PARTY.kind==="online"&&PARTY.phase!=="final"?"play":"lobby"):"closed"};
 const sig=JSON.stringify(info),t=Date.now();if(!force&&sig===PUB.last&&t-PUB.lastT<30000)return;if(!force&&!closing&&t-PUB.lastT<4000){clearTimeout(PUB.at);PUB.at=setTimeout(()=>pubAnnounce(false),4100-(t-PUB.lastT));return}
 PUB.last=sig;PUB.lastT=t;PUB.ann=on?code:null;
 const send=()=>{try{const ev=PUB.mod.finalizeEvent({kind:PUB.kind,created_at:nowS(),tags:[["d","dana-room-"+code],["t",PUB.tag],["expiration",String(nowS()+(on?150:30))]],content:sig},PUB.sk);PUB.pool.publish(PUB.relays,ev).forEach(p=>p.catch(()=>{}))}catch(e){}};
 if(PUB.pool)send();else pubLib().then(send).catch(()=>{})}
setInterval(()=>{if(NET.code&&NET.meta&&NET.meta.pub)pubAnnounce(false)},10000);

let PARTY=null;
function onNet(){if(!NET.code)return;const ps=roster(),host=effHost(ps);
 if(host.pid!==NET.pid&&host.meta)NET.meta=host.meta;else if(host.pid===NET.pid&&NET.meta&&!NET.me.meta)NET.me.meta=NET.meta;
 if(NET.meta&&host.pid!==NET.pid&&ps.length>NET.meta.max&&ps.findIndex(p=>p.me)>=NET.meta.max&&!(PARTY&&PARTY.kind==="online"&&PARTY.phase!=="final")){PUB.msg=`الغرفة ${NET.code} ممتلئة. جرّب غرفة أخرى.`;netLeave().then(()=>{if(VIEW==="friends")renderLobby()});return}
 pubAnnounce(false);
 if(VIEW==="friends")renderLobby();
 if(PARTY&&PARTY.kind==="online"){if(PARTY.phase==="wait")onWait();if(PARTY.phase==="reveal")drawReveal()}
 const g=host&&host.g;
 if(g&&!g.done&&g.id!==NET.lastG&&(!PARTY||PARTY.phase==="final")){NET.lastG=g.id;
  if((g.q||0)>0&&!(host.me)){NET.waiting=true;if(VIEW==="friends")renderLobby();return}
  NET.waiting=false;startOnline(g)}}
function renderLobby(){const box=$("frBox");
 $("v-friends").classList.toggle("wide",!NET.code);
 if(!NET.code){pubWatch();const tot=S.get("totm",0),cur=S.get("skin","turtle"),z=S.get("psize","mid");
  box.innerHTML=`<div class="lob"><div class="card"><div class="lobh"><h4>من سيغوص؟</h4><button class="lnk" id="lHow">كيف تلعب؟</button></div>
  <label for="nm" class="sr">اسمك في اللعبة</label><input type="text" id="nm" maxlength="18" value="${esc(S.get("name",""))}" placeholder="اسمك في اللعبة، مثلًا: لؤلؤ" autocomplete="off">
  <div class="skins mini" id="lSk">${SKINS.map(k=>{const ok=tot>=k.need;return`<button class="skin" data-s="${k.id}" aria-pressed="${k.id===cur}" ${ok?"":"disabled"} title="${esc(k.name)}">${ok?art(k.id):`<div style="filter:brightness(0) opacity(.35)">${art(k.id)}</div>`}<b>${esc(k.name.split(" ").pop())}</b><small>${ok?(k.id===cur?"معك":"\u00a0"):`${ar(k.need/1000)} ألف م`}</small></button>`}).join("")}</div>
  <h4 style="margin-top:18px">العب الآن</h4><div class="seg sz">${Object.entries(SIZES).map(([k,v])=>`<button type="button" data-z="${k}" aria-pressed="${k===z}">${v.n}</button>`).join("")}</div><p class="muted szd">${SIZES[z].d} في «لعب سريع». الغرفة الخاصة تتسع حتى ١٢ لاعبًا.</p>
  <div class="two"><button class="pri big2" id="qp">لعب سريع<small>غرفة عامة مع غواصين من كل مكان</small></button><button class="sec big2" id="mk">غرفة خاصة<small>برمز ترسله لأصدقائك</small></button></div>
  <h4 style="margin-top:18px">عندك رمز غرفة؟</h4><form id="jf" class="ansf"><input inputmode="numeric" id="jc" maxlength="6" placeholder="الرمز من ٦ أرقام" aria-label="رمز الغرفة" style="direction:ltr;text-align:center;letter-spacing:.2em"><button class="sec">انضم</button></form>
  ${PUB.msg?`<p class="status bad">${esc(PUB.msg)}</p>`:""}<p class="status">في الغرف العامة يرى الغرباء اسمك في اللعبة، فاختر اسمًا لا يكشف هويتك. لا إنترنت؟ جرّب <button class="lnk" id="toLocal">حفلة على جهاز واحد</button>.</p></div>
  <div class="card rmc"><div class="lobh"><h4>الغرف العامة <span id="rmN"></span></h4><button class="lnk" id="rmR">تحديث</button></div><div id="roomsBox" aria-live="polite"></div></div></div>`;
  PUB.msg="";renderRooms();
  const saveName=()=>{const v=$("nm").value.trim().slice(0,18);S.set("name",v)};
  const needName=()=>{saveName();if(!S.get("name","")){shake($("nm"));$("nm").focus();return true}return false};
  $("nm").oninput=saveName;
  $("lSk").querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>{S.set("skin",b.dataset.s);setSkinArt();sfx("pop");saveName();renderLobby()});
  box.querySelectorAll("[data-z]").forEach(b=>b.onclick=()=>{S.set("psize",b.dataset.z);saveName();renderLobby()});
  $("lHow").onclick=()=>{home();setTimeout(()=>$("howSec").scrollIntoView({behavior:"smooth"}),50)};
  $("rmR").onclick=()=>{pubUnwatch();PUB.rooms.clear();pubWatch();renderRooms()};
  $("qp").onclick=()=>{if(!needName())quickPlay()};
  $("mk").onclick=()=>{if(!needName())netJoin(newCode(),true,{pub:0,max:12,z:"big"})};
  $("jf").onsubmit=e=>{e.preventDefault();const v=$("jc").value.replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/\D/g,"");if(needName())return;if(v.length!==6){shake($("jf"));return}netJoin(v,false)};
  $("roomsBox").onclick=e=>{const b=e.target.closest("[data-j]");if(!b)return;if(needName())return;netJoin(b.dataset.j,false)};
  $("toLocal").onclick=localSetup;if(NET.pending){$("jc").value=NET.pending;NET.pending=null}return}
 pubUnwatch();
 const ps=roster(),host=effHost(ps),amHost=host.pid===NET.pid,c=NET.cfg||(NET.cfg=S.get("pcfg",{n:7,dur:25,kind:"rare"}));
 const focused=document.activeElement&&box.contains(document.activeElement)?document.activeElement.id:null;
 const mt=NET.meta;box.innerHTML=`<div class="card"><p class="muted" style="text-align:center;margin:0">رمز الغرفة${mt?` · ${mt.pub?"غرفة عامة · "+esc((SIZES[mt.z]||{}).n||""):"غرفة خاصة"}`:""}</p><div class="code">${esc(NET.code)}</div><div class="btns" style="margin-top:6px"><button class="sec" id="inv">انسخ دعوة الأصدقاء</button></div>
 <h4 style="margin-top:20px">الغواصون في الغرفة (${ar(ps.length)}${mt?" من "+ar(mt.max):""})</h4><div class="plist">${ps.map(p=>`<div>${art(p.sk)}<b>${esc(p.n)}</b>${p.me?' <span class="chip">أنت</span>':""}<small>${p.pid===host.pid?"المضيف":""}</small></div>`).join("")}</div>
 ${NET.waiting?`<p class="fact">هناك جولة جارية الآن. ستنضم تلقائيًا إلى الجولة التالية.</p>`:""}
 ${amHost&&mt&&!inClaude?`<label class="pubt"><input type="checkbox" id="pubT" ${mt.pub?"checked":""}> اعرض الغرفة في قائمة الغرف العامة ليتمكّن أي أحد من الانضمام</label>`:""}
 ${amHost?`${optsHTML(c)}<button class="pri" id="st" style="width:100%">ابدأ الجولة${ps.length<2?" (حتى لو كنت وحدك)":""}</button>`:`<p class="fact">بانتظار المضيف «${esc(host.n)}» ليبدأ الجولة…</p>`}
 <p class="status">الاتصال: ${esc(NET.kind)}</p>${NET.err?`<p class="status bad">${esc(NET.err)}</p>`:""}<div class="btns"><button class="ghost" id="lv">غادر الغرفة</button></div></div>`;
 $("inv").onclick=e=>copy(`انضم إليّ في لعبة «دانة» 🦪\nرمز الغرفة: ${NET.code}\n${pageURL()}#room-${NET.code}`,e.currentTarget);
 $("lv").onclick=async()=>{await netLeave();renderLobby()};
 if($("pubT"))$("pubT").onchange=e=>{NET.meta={...NET.meta,pub:e.target.checked?1:0};netSet({meta:NET.meta});pubAnnounce(true)};
 if(amHost){bindOpts(box,c,renderLobby);$("st").onclick=()=>{S.set("pcfg",c);netSet({g:{id:rid(),seed:rnd(1e9),n:c.n,dur:c.dur,kind:c.kind,q:0}})}}
 if(focused&&$(focused))$(focused).focus()}
function partEnts(i){const g=PARTY.g;return roster().filter(p=>p.an&&p.an.gid===g.id).map(p=>({n:p.n,sk:p.sk,me:!!p.me,raw:p.an.a&&typeof p.an.a[i]==="string"?p.an.a[i]:null,a:p.an.a||[]}))}
function partTotals(upto){const g=PARTY.g,ents=roster().filter(p=>p.an&&p.an.gid===g.id),tot=ents.map(()=>0);
 for(let i=0;i<=upto;i++){const q=QS[PARTY.ids[i]];const res=groupScore(q,ents.map(p=>p.an.a&&typeof p.an.a[i]==="string"?p.an.a[i]:null),g.kind);res.forEach((r,k)=>tot[k]+=r.tot)}
 return ents.map((p,k)=>({n:p.n,sk:p.sk,me:!!p.me,t:tot[k]})).sort((a,b)=>b.t-a.t)}
function startOnline(g){stopAll();PARTY={kind:"online",g,ids:pick(g.seed,g.n),i:0,phase:"count"};netSet({an:{gid:g.id,a:[]}});pubAnnounce(false);
 beginDive(()=>onlineAsk(0))}
function onlineAsk(i){const P=PARTY;if(!P||P.kind!=="online")return;P.i=i;P.phase="ask";const q=QS[P.ids[i]],g=P.g;
 if(effHost(roster()).pid===NET.pid)netSet({g:{...g,q:i}});
 const me=partTotals(Math.max(0,i-1)).find(p=>p.me);setBar(`غرفة ${esc(NET.code)}`,dotsHTML(g.n,i),i?(me?me.t:0):0);
 P.qEnd=performance.now()+g.dur*1000;
 askCard({q,head:`السؤال ${ar(i+1)} من ${ar(g.n)}`,...timed(g.dur),hint:g.kind==="common"?"قل ما سيقوله أغلب الناس. ومن يتفق معك من أصدقائك يمنحك مكافأة.":"إجابة لم يقلها أحد من أصدقائك = مكافأة ٢٥ نقطة.",
  onAnswer:raw=>{const a=[...(NET.me.an&&NET.me.an.gid===g.id?NET.me.an.a:[])];a[i]=raw;P.phase="wait";netSet({an:{gid:g.id,a}});sfx("pop");onWait();later(()=>goReveal(i),Math.max(0,P.qEnd-performance.now())+2500)}})}
function onWait(){const P=PARTY,i=P.i,ents=partEnts(i),left=ents.filter(e=>e.raw==null);
 if(!left.length){goReveal(i);return}
 $("card").innerHTML=`<div class="cat">${esc(QS[P.ids[i]].q)}</div><h2 style="font-size:34px;margin:10px 0">تم إرسال إجابتك</h2><p class="muted">بانتظار: ${left.map(e=>esc(e.n)).join("، ")}</p><div class="plist">${ents.map(e=>`<div>${art(e.sk)}<b>${esc(e.n)}</b><small>${e.raw!=null?"أجاب ✓":"يفكّر…"}</small></div>`).join("")}</div>`}
function goReveal(i){const P=PARTY;if(!P||P.kind!=="online"||P.i!==i||P.phase==="reveal"||P.phase==="final")return;stopTick();P.phase="reveal";
 const r=groupScore(QS[P.ids[i]],partEnts(i).map(e=>e.raw),P.g.kind)[partEnts(i).findIndex(e=>e.me)];if(r&&r.tot){addDepth(r.tot);sfx(r.m.p<1.5?"pearl":"ok");buddyFx("joy")}else{sfx("bad");buddyFx("sad")}
 P.revEnd=performance.now()+10000;drawReveal();later(()=>{if(PARTY===P)i+1<P.g.n?onlineAsk(i+1):onlineFinal()},10000)}
function drawReveal(){const P=PARTY,i=P.i,q=QS[P.ids[i]],tot=partTotals(i),me=tot.find(p=>p.me);setBar(`غرفة ${esc(NET.code)}`,dotsHTML(P.g.n,i+1),me?me.t:0);
 $("card").innerHTML=`<div class="cat">${esc(q.c)} · السؤال ${ar(i+1)} من ${ar(P.g.n)}</div><h2 style="font-size:34px;margin:6px 0 14px">${esc(q.q)}</h2>${grpHTML(q,partEnts(i),P.g.kind)}<div class="cols" style="margin-top:18px"><div><h4>الترتيب</h4>${boardHTML(tot)}</div><div><h4>${P.g.kind==="common"?"الأكثر شيوعًا":"أندر الإجابات"}</h4>${rowsHTML(P.g.kind==="common"?q.a.slice(0,5):q.a.slice(-5).reverse(),q.a[0].p)}</div></div>${factHTML(q)}<div class="timer" style="margin-top:16px"><i id="rb"></i></div><p class="muted" style="font-size:14px;margin:0">${i+1<P.g.n?"السؤال التالي بعد لحظات…":"النتيجة النهائية بعد لحظات…"}</p>`;
 const rb=$("rb");const step=()=>{if(!rb.isConnected)return;rb.style.transform=`scaleX(${Math.max(0,(P.revEnd-performance.now())/10000)})`;requestAnimationFrame(step)};step()}
function onlineFinal(){const P=PARTY;P.phase="final";pubAnnounce(false);const tot=partTotals(P.g.n-1),me=tot.find(p=>p.me),rank=tot.indexOf(me)+1;
 const hist=S.get("hist",[]);hist.unshift({d:dKey(),m:"party",t:me?me.t:0,dp:Math.round(DEPTH)});S.set("hist",hist.slice(0,100));S.set("totm",S.get("totm",0)+Math.round(DEPTH));S.set("maxd",Math.max(S.get("maxd",0),Math.round(DEPTH)));sfx("win");
 $("endBox").innerHTML=`<h2>${rank===1?"أنت بطل الأعماق!":"انتهت الجولة"}</h2>${podiumHTML(tot)}<div class="endt">${boardHTML(tot)}</div><div class="btns"><button class="pri" id="bk">العودة إلى الغرفة</button></div>`;
 $("bk").onclick=()=>{show("friends");renderLobby()};show("end")}

// ================= حفلة على جهاز واحد =================
let LP=null;
function localSetup(){stopAll();const c=S.get("lcfg",{n:5,dur:25,kind:"rare"}),names=S.get("lnames",["",""]);
 const draw=()=>{$("locBox").innerHTML=`<p class="muted" style="margin-top:0">يتناوب اللاعبون على الجهاز نفسه؛ كل لاعب يجيب وحده ثم يمرّر الجهاز. في الكشف تظهر إجابات الجميع، ومن يتفرّد بإجابة يحصل على مكافأة.</p><h4>اللاعبون</h4><div class="names">${names.map((n,i)=>`<div><input type="text" data-i="${i}" maxlength="18" value="${esc(n)}" placeholder="اسم اللاعب ${ar(i+1)}" aria-label="اسم اللاعب ${ar(i+1)}">${names.length>2?`<button class="sec" data-del="${i}" aria-label="احذف">✕</button>`:""}</div>`).join("")}</div>${names.length<8?`<button class="ghost" id="addP">+ أضف لاعبًا</button>`:""}${optsHTML(c)}<button class="pri" id="lgo" style="width:100%">ابدأ الحفلة</button>`;
  $("locBox").querySelectorAll("[data-i]").forEach(i=>i.oninput=()=>{names[+i.dataset.i]=i.value;S.set("lnames",names)});
  $("locBox").querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{names.splice(+b.dataset.del,1);S.set("lnames",names);draw()});
  if($("addP"))$("addP").onclick=()=>{names.push("");draw();$("locBox").querySelector(`[data-i="${names.length-1}"]`).focus()};
  bindOpts($("locBox"),c,draw);S.set("lcfg",c);
  $("lgo").onclick=()=>{const ps=names.map((n,i)=>(n.trim()||"لاعب "+ar(i+1)).slice(0,18));const sk=SKINS.map(s=>s.id);LP={ps:ps.map((n,i)=>({n,sk:sk[i%sk.length]})),c:{...c},ids:pick(rnd(1e9),c.n),i:0,t:0,ans:[]};beginDive(localTurn)}};
 draw();show("local")}
function localTurn(){const L=LP,p=L.ps[L.t],q=QS[L.ids[L.i]];setBar("حفلة على جهاز واحد",dotsHTML(L.c.n,L.i),0);$("pScore").textContent="—";
 $("card").innerHTML=`<div class="handoff">${`<div style="width:120px;margin:auto">${art(p.sk)}</div>`}<p class="muted">السؤال ${ar(L.i+1)} من ${ar(L.c.n)} · مرّر الجهاز إلى</p><h2>${esc(p.n)}</h2><button class="pri" id="rdy">أنا جاهز</button></div>`;
 $("rdy").focus({preventScroll:true});$("rdy").onclick=()=>askCard({q,head:`دور ${esc(p.n)}`,...timed(L.c.dur),hint:L.c.kind==="common"?"قل ما سيقوله أغلب الناس.":"إجابة لم يقلها غيرك = مكافأة ٢٥ نقطة.",onAnswer:raw=>{(L.ans[L.i]=L.ans[L.i]||[])[L.t]=raw;sfx("pop");L.t++;if(L.t<L.ps.length)localTurn();else localReveal()}})}
function localTotals(upto){const L=LP,tot=L.ps.map(()=>0);for(let i=0;i<=upto;i++)groupScore(QS[L.ids[i]],L.ans[i],L.c.kind).forEach((r,k)=>tot[k]+=r.tot);return L.ps.map((p,k)=>({...p,t:tot[k]})).sort((a,b)=>b.t-a.t)}
function localReveal(){const L=LP,i=L.i,q=QS[L.ids[i]],tot=localTotals(i);sfx("ok");const best=Math.max(...groupScore(q,L.ans[i],L.c.kind).map(r=>r.tot));addDepth(best);
 setBar("حفلة على جهاز واحد",dotsHTML(L.c.n,i+1),0);$("pScore").textContent="—";
 $("card").innerHTML=`<div class="cat">${esc(q.c)} · السؤال ${ar(i+1)} من ${ar(L.c.n)}</div><h2 style="font-size:34px;margin:6px 0 14px">${esc(q.q)}</h2>${grpHTML(q,L.ps.map((p,k)=>({...p,raw:L.ans[i][k]})),L.c.kind)}<div class="cols" style="margin-top:18px"><div><h4>الترتيب</h4>${boardHTML(tot)}</div><div><h4>أندر الإجابات</h4>${rowsHTML(q.a.slice(-5).reverse(),q.a[0].p)}</div></div>${factHTML(q)}${allAnsHTML(q)}<div class="next"><button class="pri" id="nx">${i+1<L.c.n?"السؤال التالي":"النتيجة النهائية"}</button></div>`;
 $("nx").onclick=()=>{L.i++;L.t=0;if(L.i<L.c.n)localTurn();else localFinal()}}
function localFinal(){const tot=localTotals(LP.c.n-1);sfx("win");const hist=S.get("hist",[]);hist.unshift({d:dKey(),m:"local",t:tot[0].t,dp:Math.round(DEPTH)});S.set("hist",hist.slice(0,100));S.set("totm",S.get("totm",0)+Math.round(DEPTH));
 $("endBox").innerHTML=`<h2>الفائز: ${esc(tot[0].n)}</h2>${podiumHTML(tot)}<div class="endt">${boardHTML(tot)}</div><div class="btns"><button class="pri" id="la">جولة جديدة</button><button class="sec" id="lh">الرئيسية</button></div>`;
 $("la").onclick=localSetup;$("lh").onclick=home;show("end")}

// ================= الرئيسية =================
const IC={
daily:`<svg viewBox="0 0 44 44" fill="none" stroke="#ffd27a" stroke-width="3"><rect x="6" y="9" width="32" height="29" rx="6"/><path d="M6 17h32M14 5v8M30 5v8"/><circle cx="22" cy="28" r="5" fill="#ffd27a"/></svg>`,
friends:`<svg viewBox="0 0 44 44" fill="none" stroke="#ff9a7d" stroke-width="3"><circle cx="16" cy="15" r="6"/><circle cx="30" cy="17" r="5"/><path d="M4 36c1-8 7-11 12-11s11 3 12 11M26 26c5-1 12 1 14 9"/></svg>`,
endless:`<svg viewBox="0 0 44 44" fill="none" stroke="#58d3e6" stroke-width="3"><path d="M8 22c0-7 8-7 14 0s14 7 14 0-8-7-14 0-14 7-14 0z"/></svg>`,
blitz:`<svg viewBox="0 0 44 44" fill="none" stroke="#ffd27a" stroke-width="3"><circle cx="22" cy="25" r="14"/><path d="M22 25V16M17 5h10M34 12l3-3"/></svg>`,
net:`<svg viewBox="0 0 44 44" fill="none" stroke="#a9cdd6" stroke-width="2.5"><path d="M6 8h32L30 38H14z"/><path d="M10 18h24M12 28h20M17 8l5 30M27 8l-5 30"/></svg>`,
common:`<svg viewBox="0 0 44 44" fill="none" stroke="#58d3e6" stroke-width="3"><path d="M4 26q6-6 12 0t12 0 12 0M4 34q6-6 12 0t12 0 12 0M22 4v14M16 10l6-6 6 6"/></svg>`,
local:`<svg viewBox="0 0 44 44" fill="none" stroke="#ff9a7d" stroke-width="3"><rect x="13" y="4" width="18" height="36" rx="4"/><path d="M19 34h6"/><circle cx="22" cy="18" r="4"/></svg>`,
free:`<svg viewBox="0 0 44 44" fill="none" stroke="#a9cdd6" stroke-width="3"><circle cx="16" cy="28" r="7"/><circle cx="30" cy="14" r="5"/><circle cx="32" cy="32" r="3"/></svg>`,
arch:`<svg viewBox="0 0 44 44" fill="none" stroke="#ffd27a" stroke-width="3"><path d="M6 14l16-8 16 8-16 8z"/><path d="M6 22l16 8 16-8M6 30l16 8 16-8"/></svg>`};
const MODES=[
 {id:"daily",n:"غوصة اليوم",d:"سبعة أسئلة جديدة كل يوم، يلعبها الجميع. شارك نتيجتك وقارنها بأصدقائك.",c:["٧ أسئلة","٢٥ ثانية"]},
 {id:"friends",big:1,n:"العب مع الآخرين",d:"انضم إلى غرفة عامة بضغطة «لعب سريع»، أو أنشئ غرفة خاصة وأرسل رمزها لأصدقائك، فتجيبون على الأسئلة نفسها في الوقت نفسه وترون إجابات بعضكم. من يتفرّد بإجابة لم يقلها غيره يحصل على ٢٥ نقطة إضافية.",c:["غرف عامة","رمز من ٦ أرقام","حتى ١٢ لاعبًا"]},
 {id:"endless",n:"الغوص اللانهائي",d:"أسئلة بلا نهاية ومعك ٣ أسطوانات أكسجين. الإجابة الخاطئة تستهلك واحدة، والإجابة النادرة تعيد ملء واحدة.",c:["٣ أسطوانات","٢٠ ثانية"]},
 {id:"blitz",n:"سباق الأكسجين",d:"٩٠ ثانية لتجيب عن أكبر عدد من الأسئلة. التخطي مجاني، والإجابة الخاطئة تكلّفك ٣ ثوانٍ.",c:["٩٠ ثانية","سرعة"]},
 {id:"net",n:"شبكة الصياد",d:"فئة واحدة و٦٠ ثانية: اصطد أكبر عدد من الإجابات الصحيحة المختلفة، ولكل واحدة نقاط ندرتها.",c:["فئة واحدة","٦٠ ثانية"]},
 {id:"common",n:"مع التيار",d:"العكس تمامًا: قل ما يقوله الجميع. كلما كانت إجابتك أكثر شيوعًا ربحت أكثر.",c:["٧ أسئلة","٢٠ ثانية"]},
 {id:"local",n:"حفلة على جهاز واحد",d:"من ٢ إلى ٨ لاعبين يتناوبون على هاتف واحد، ولا يرى أحد إجابة غيره حتى لحظة الكشف.",c:["بلا إنترنت","٢–٨ لاعبين"]},
 {id:"free",n:"الغوص الحر",d:"سبعة أسئلة عشوائية متى شئت، بلا انتظار للغد.",c:["٧ أسئلة","٢٥ ثانية"]},
 {id:"arch",n:"الأرشيف",d:"فاتتك غوصة؟ العب أي غوصة يومية سابقة.",c:["كل الأيام"]}];
function startMode(id){stopAll();if(PARTY&&PARTY.kind!=="online")PARTY=null;
 if(id==="daily"){const n=dayNum(),r=S.get("day_"+n,null);if(r)return showDay(n,r);return startSeq("daily",pick(daySeed(n),7),{day:n})}
 if(id==="free")return startSeq("free",pick(rnd(1e9),7));
 if(id==="common")return startSeq("common",pick(rnd(1e9),7),{kind:"common",dur:20});
 if(id==="endless")return startEndless();if(id==="blitz")return startBlitz();if(id==="net")return startNet();
 if(id==="friends"){show("friends");return renderLobby()}if(id==="local")return localSetup();if(id==="arch")return archive()}
function home(){stopAll();if(PARTY&&PARTY.kind==="local")PARTY=null;const n=dayNum(),r=S.get("day_"+n,null);
 $("dayNote").textContent=r?`أنهيت غوصة اليوم #${ar(n)} بـ ${ar(r.t)} نقطة، فالزر يبدأ لك غوصًا حرًا بأسئلة جديدة. نتيجتك محفوظة في الأرشيف.`:`غوصة اليوم #${ar(n)} بانتظارك · ${ar(QS.length)} سؤالًا في بنك الأسئلة`;
 $("bDaily").textContent="▼ ابدأ الغوص ▼";show("home")}
function initHome(){$("modes").innerHTML=MODES.map(m=>`<button class="mode${m.big?" big":""}" data-m="${m.id}">${IC[m.id]}<h3>${m.n}</h3><p>${m.d}</p><span class="chips">${m.c.map(x=>`<span class="chip">${x}</span>`).join("")}</span></button>`).join("");
 $("modes").querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{sfx("pop");startMode(b.dataset.m)});
 $("tiers").innerHTML=TIERS.map((t,i)=>{const p=[25,8,3,.8,.1][i];return`<div class="zone"><div style="display:flex;align-items:center;gap:10px"><div style="width:56px;flex:none">${pearlSVG(p)}</div><div><b>${t[1]}</b><span>${i===0?"١٥٪ فأكثر":i===4?"أقل من ٠٫٤٪":`${pct(t[0])} – ${pct(TIERS[i-1][0])}`}</span></div></div><p>إجابة ${t[2]}. مثال: ${p>=15?"«تفاح» حين يُسأل عن فاكهة":p>=5?"«عنب»":p>=1.5?"«رمان»":p>=.4?"«أفوكادو»":"«رامبوتان»"} · ${p>=15?"تقريبًا ٥–٥٥ نقطة":p>=5?"٥٥–٨٥ نقطة":p>=1.5?"٨٥–٩٥ نقطة":"٩٥–١٠٠ نقطة"}</p></div>`}).join("")+`<p class="muted" style="margin:6px 0 0">النقاط = ١٠٠ ناقص ثلاثة أضعاف نسبة من قالوا إجابتك (بحد أدنى ٥). الإجابة الخاطئة تأخذ صفرًا. نتسامح مع الهمزات والتاء المربوطة و«ال» التعريف وخطأ إملائي واحد.</p>`;
 $("zonesList").innerHTML=ZONES.map((z,i)=>`<div class="zone" style="border-inline-start:6px solid ${z.col}"><div><b>${z.name}</b><span>${ar(z.from)} – ${ar(ZONES[i+1]?ZONES[i+1].from:11000)} م</span></div><p>${z.fact}</p></div>`).join("")}

// ================= الربط =================
$("goHome").onclick=async()=>{if(PARTY&&PARTY.kind==="online"&&PARTY.phase!=="final"){await netLeave()}home()};
$("bDaily").onclick=()=>startMode(S.get("day_"+dayNum(),null)?"free":"daily");$("bFriends").onclick=()=>startMode("friends");$("bArch").onclick=archive;
$("bHow").onclick=()=>$("howSec").scrollIntoView({behavior:"smooth"});
$("nColl").onclick=coll;$("buddy").onclick=buddyTap;$("nStats").onclick=stats;
$("nSound").onclick=()=>{muted=!muted;S.set("mute",muted);soundBtn();sfx("pop")};
let raf=0;addEventListener("scroll",()=>{if(VIEW!=="home"||raf)return;raf=requestAnimationFrame(()=>{raf=0;applyCam(false)})},{passive:true});
addEventListener("resize",()=>{applyCam(false);clearTimeout(drawWorld.t);drawWorld.t=setTimeout(drawWorld,250)});
addEventListener("pagehide",()=>{if(NET.code){bcSend({bye:1});if(PUB.ann===NET.code)pubAnnounce(true,true)}});
buildWorld();gaugeTicks();snow();setSkinArt();soundBtn();initHome();home();
const hashRoom=()=>{const hm=location.hash.match(/^#room-(\d{6})$/);if(hm&&hm[1]!==NET.code){NET.pending=hm[1];startMode("friends")}};hashRoom();addEventListener("hashchange",hashRoom);
}
