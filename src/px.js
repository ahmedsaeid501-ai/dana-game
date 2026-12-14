// ================= محرك البكسل: يحوّل الرسومات إلى بكسل آرت متناسق ويرسم العالم =================
const PX=(()=>{
 const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
 // لوحة ألوان هادئة: كل سطر تدرّج من الداكن إلى الفاتح
 const RAMPS=[
  "#070d18 #0c1626 #13213a #1c2f4e #284268 #375a85 #5279a3",
  "#0c2a36 #123d4a #1b5562 #266f7a #3a8d93 #5aaeab #8ccfc4",
  "#142c4a #1d4470 #2d6296 #4a84b8 #78aad2 #b0d0e6",
  "#16281f #1f3d2e #2e5a3c #437a4c #62995c #8fbd73 #bfd99a",
  "#173a30 #22553f #317552 #4b9868 #70bb85 #a2dcaa",
  "#2a1c18 #45302a #6b4a3a #93694c #b98c62 #d8b383 #ecd6a6 #f6ecd2",
  "#3a1822 #5e2430 #8a3540 #b44e4c #d46e5a #eb9478 #f6bda4",
  "#3a1834 #5a2448 #843a64 #b05a84 #d880a4 #f0b0c8",
  "#221c38 #33294f #4a3d70 #66579a #8d7fc0 #b9aee0",
  "#4a3a1e #7a5f2a #a8843a #d0aa4c #ecc964 #f8e49a",
  "#1e2128 #3a3f4a #5d6573 #8a93a1 #bcc3cc #e6e9ee"
,
  "#7a2244 #a8325a #d04a72 #f06a8a #ff8aa5 #ffb3c4 #ffd9e2",
  "#0f4f50 #1f8f8a #2fb3a6 #5fd6c2 #a8f0de",
  "#8a4a10 #c06a1a #ff9f43 #ffc35a #ffe08a",
  "#2e2070 #4a34a8 #6a4ad0 #8f6ff0 #b39cff #d6c8ff",
  "#1e2c6a #33489a #4a66c8 #5b7fe0 #86a6f2 #b8cdf8",
  "#15507a #2a86c0 #4aa8e0 #7fcaf2 #bde6fb" ].map(r=>r.split(" ").map(hex));
 const PAL=[];RAMPS.forEach((r,ri)=>r.forEach((c,ci)=>PAL.push({c,ri,ci})));
 const near=(r,g,b)=>{let best=PAL[0],bd=1e9;for(const p of PAL){const dr=r-p.c[0],dg=g-p.c[1],db=b-p.c[2];const d=dr*dr*.3+dg*dg*.59+db*db*.11+(dr-dg)*(dr-dg)*.08+(dg-db)*(dg-db)*.08;if(d<bd){bd=d;best=p}}return best};
 const qcache=new Map();
 const quant=(r,g,b)=>{const k=(r>>2)<<12|(g>>2)<<6|(b>>2);let v=qcache.get(k);if(!v){const l=r*.3+g*.59+b*.11;v=near(r*.94+l*.06,g*.94+l*.06,b*.94+l*.06);qcache.set(k,v)}return v};

 // ===== تحويل SVG إلى صورة بكسل =====
 const SPR={},WAIT={};
 const svgURL=s=>"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s.includes("xmlns")?s:s.replace("<svg",'<svg xmlns="http://www.w3.org/2000/svg"'));
 function pixelize(svg,w){return new Promise(res=>{const vb=(svg.match(/viewBox="([^"]+)"/)||[,"0 0 100 100"])[1].split(/[ ,]+/).map(Number);
  const h=Math.max(4,Math.round(w*vb[3]/vb[2])),W=w+2,H=h+2,img=new Image();
  img.onload=()=>{const cv=document.createElement("canvas");cv.width=W;cv.height=H;const x=cv.getContext("2d");x.drawImage(img,1,1,w,h);
   const d=x.getImageData(0,0,W,H),a=d.data,P=new Array(W*H).fill(null);
   for(let i=0;i<W*H;i++){const al=a[i*4+3];if(al>120){const k=al/255;P[i]=quant(a[i*4]/k|0,a[i*4+1]/k|0,a[i*4+2]/k|0)}}
   const at=(x,y)=>x<0||y<0||x>=W||y>=H?null:P[y*W+x];
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,p=P[i],o=i*4;
    if(p){let c=p.c;const R=RAMPS[p.ri];
     if(!at(x,y+1)||!at(x+1,y))c=R[Math.max(0,p.ci-1)];        // ظل خفيف في الحافة السفلية
     else if(!at(x,y-1)&&p.ci<R.length-1)c=R[p.ci+1];           // لمعة على الحافة العليا
     a[o]=c[0];a[o+1]=c[1];a[o+2]=c[2];a[o+3]=255}
    else{const n=at(x-1,y)||at(x+1,y)||at(x,y-1)||at(x,y+1);    // خط إطار بلون داكن من نفس التدرّج
     if(n){const c=RAMPS[n.ri][0];a[o]=c[0]*.45;a[o+1]=c[1]*.45;a[o+2]=c[2]*.55;a[o+3]=255}else a[o+3]=0}}
   x.putImageData(d,0,0);res(cv.toDataURL())};
  img.onerror=()=>res(null);img.src=svgURL(svg)})}
 // يعيد وسم صورة فورًا (رسم SVG مؤقتًا) ثم يستبدلها بنسخة البكسل حين تجهز
 function img(key,svg,w,cls=""){if(!SPR[key]&&!WAIT[key])WAIT[key]=pixelize(svg,w).then(u=>{if(u){SPR[key]=u;document.querySelectorAll(`img[data-px="${key}"]`).forEach(e=>e.src=u)}});
  return`<img class="spr ${cls}" alt="" draggable="false" data-px="${key}" src="${SPR[key]||svgURL(svg)}">`}

 // ===== أدوات العالم =====
 const hsh=(x,y)=>{let h=x*374761393+y*668265263|0;h=(h^h>>>13)*1274126177|0;return((h^h>>>16)>>>0)/4294967296};
 const vn=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
  const a=hsh(xi,yi),b=hsh(xi+1,yi),c=hsh(xi,yi+1),d=hsh(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
 const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-.47);
 const lerp=(a,b,t)=>a+(b-a)*t;

 // يرسم العالم كله على لوحة بدقة منخفضة. stops: [[y بالبكسل الحقيقي, لون]]
 function world(cv,o){const P=o.px,W=Math.ceil(o.w/P),H=Math.ceil(o.h/P);cv.width=W;cv.height=H;cv.style.width=W*P+"px";cv.style.height=H*P+"px";
  const x=cv.getContext("2d"),D=x.createImageData(W,H),a=D.data;
  const st=o.stops.map(([y,c])=>[y/P,hex(c)]);
  const col=y=>{for(let i=1;i<st.length;i++)if(y<=st[i][0]){const[y0,c0]=st[i-1],[y1,c1]=st[i],t=(y-y0)/Math.max(1,y1-y0);return[lerp(c0[0],c1[0],t),lerp(c0[1],c1[1],t),lerp(c0[2],c1[2],t)]}return st[st.length-1][1]};
  const sky=o.sky/P,dep=y=>o.depthAt(y*P);
  // الطبقة الأساسية: تدرّج + نسيج ماء متموّج + أشعة ضوء + تنقيط
  const rowC=[];for(let y=0;y<H;y++)rowC.push(col(y));
  for(let y=0;y<H;y++){const c=rowC[y],m=y<sky?-1:dep(y),under=m>=0;
   const caus=under?Math.max(0,1-m/260):0,tex=under?Math.max(.25,1-m/3000):.35;
   for(let X=0;X<W;X++){let f=1;
    const n=vn(X/18,y/12)*.6+vn(X/5,y/4)*.4;f+=(n-.5)*.14*tex;
    if(under){const rip=Math.sin(y*.62+2.2*Math.sin(X*.07+y*.025)+vn(X/30,y/30)*3);f+=rip*.035*tex+(rip>.75?.05*caus:0);
     const ray=Math.sin((X+y*.45)*.045+Math.sin(X*.013)*2);if(ray>.6)f+=(ray-.6)*.35*Math.max(0,1-m/160)}
    const b=BAY[(y&3)*4+(X&3)]*7,i=(y*W+X)*4;
    a[i]=Math.max(0,Math.min(255,Math.round((c[0]*f+b)/6)*6));a[i+1]=Math.max(0,Math.min(255,Math.round((c[1]*f+b)/6)*6));a[i+2]=Math.max(0,Math.min(255,Math.round((c[2]*f+b)/6)*6));a[i+3]=255}}
  // أدوات رسم بالتعتيم/الإضاءة لتأخذ الأشكال لون الماء من حولها
  const shade=(X,Y,k)=>{X|=0;Y|=0;if(X<0||Y<0||X>=W||Y>=H)return;const i=(Y*W+X)*4;a[i]*=k;a[i+1]*=k;a[i+2]*=k*1.04};
  const put=(X,Y,c,al=1)=>{X|=0;Y|=0;if(X<0||Y<0||X>=W||Y>=H)return;const i=(Y*W+X)*4;a[i]=lerp(a[i],c[0],al);a[i+1]=lerp(a[i+1],c[1],al);a[i+2]=lerp(a[i+2],c[2],al)};
  const M=new Uint8Array(W*H);// قناع الأشكال حتى لا يتضاعف التعتيم
  const CI=new Uint8Array(W*H);let REEF=0;const mark=(X,Y,v)=>{X|=0;Y|=0;if(X<0||Y<0||X>=W||Y>=H)return;const i=Y*W+X;if(v>M[i]){M[i]=v;CI[i]=REEF}};
  const disc=(cx,cy,r,v)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(i*i+j*j<=r*r+r*.8)mark(cx+i,cy+j,v)};
  const R=(()=>{let s=o.seed||7;return()=>{s=s*16807%2147483647;return s/2147483647}})();
  // مرجان متفرّع
  const branch=(x0,y0,len,ang,th,v,d)=>{const x1=x0+Math.cos(ang)*len,y1=y0+Math.sin(ang)*len,steps=Math.ceil(len);
   for(let s=0;s<=steps;s++){const t=s/steps;disc(lerp(x0,x1,t),lerp(y0,y1,t),Math.max(0,Math.round(th*(1-t*.35))),v)}
   if(d>0){const k=1+(R()<.6);for(let i=0;i<=k;i++)branch(x1,y1,len*(.62+R()*.2),ang+(R()-.5)*1.3+(i-k/2)*.5,Math.max(0,th-1),v,d-1)}else disc(x1,y1,th+1,v)};
  const kelp=(x0,y0,h,v)=>{for(let s=0;s<h;s++){const xx=x0+Math.sin(s*.12+x0)*3*(s/h);mark(xx,y0-s,v);mark(xx+1,y0-s,v);if(s%9===4){mark(xx+2,y0-s,v);mark(xx+3,y0-s-1,v)}if(s%9===0){mark(xx-1,y0-s,v);mark(xx-2,y0-s-1,v)}}};
  const sponge=(x0,y0,v)=>{const n=2+(R()*3|0);for(let k=0;k<n;k++){const xx=x0+k*4-n*2,hh=6+R()*12|0;for(let s=0;s<hh;s++){mark(xx,y0-s,v);mark(xx+1,y0-s,v);mark(xx+2,y0-s,v)}mark(xx+1,y0-hh,1)}};
  const rock=(x0,y0,rw,rh,v)=>{for(let j=-rh;j<=0;j++)for(let i=-rw;i<=rw;i++){const e=(i*i)/(rw*rw)+(j*j)/(rh*rh)+(vn((x0+i)/4,(y0+j)/4)-.5)*.6;if(e<1)mark(x0+i,y0+j,v)}};
  const fan=(x0,y0,r,v)=>{for(let k=0;k<9;k++){const an=-Math.PI*(.15+.7*k/8);for(let s=0;s<r;s++){mark(x0+Math.cos(an)*s,y0+Math.sin(an)*s,v)}}for(let rr=r*.4;rr<r;rr+=r*.2)for(let t=0;t<40;t++){const an=-Math.PI*(.15+.7*t/39);mark(x0+Math.cos(an)*rr,y0+Math.sin(an)*rr,v)}};
  const glows=[],REEFC=[null,["#c4566a","#f08aa0"],["#d07a3e","#f2b066"],["#5a8a4a","#9cc878"],["#7a5aa8","#b292e0"]].map(r=>r&&r.map(hex));
  // جدران صخرية على الجانبين تزداد اتساعًا كلما نزلنا
  const wallStart=o.wy(140)/P,wallW=y=>{const m=dep(y);return W*(.015+.06*Math.min(1,m/1500)+.07*Math.max(0,(m-6000)/5000))};
  for(let y=Math.floor(wallStart);y<H;y++){const ease=Math.min(1,(y-wallStart)/60),base=wallW(y)*ease;
   const L=base+vn(y/14,1)*W*.035+vn(y/4,5)*3,Rr=base+vn(y/14,9)*W*.035+vn(y/4,13)*3;
   for(let X=0;X<L;X++)mark(X,y,2);for(let X=W-1;X>W-1-Rr;X--)mark(X,y,2)}
  // مجموعات المرجان والأعشاب على الحافتين
  const edgeX=(y,side)=>{let X=side?W-1:0;const d=side?-1:1;while(X>=0&&X<W&&M[(y|0)*W+X]===2)X+=d;return X};
  for(let y=sky+14;y<H-10;y+=8+R()*22){const m=dep(y);for(const side of[0,1]){if(R()<.25)continue;
    const ex=edgeX(y,side),d=side?-1:1,yy=y|0;
    if(m<220){const t=R();REEF=1+(R()*4|0);if(t<.4)branch(ex+d*(2+R()*6),yy,6+R()*6,-Math.PI/2+(R()-.5)*.6,2,5,3);else if(t<.7)kelp(ex+d*(1+R()*10),yy,20+R()*40|0,5);else if(t<.85)fan(ex+d*4,yy,8+R()*8,5);else sponge(ex+d*5,yy,5);REEF=0;rock(ex,yy,6+R()*8|0,3+R()*3|0,2)}
    else if(m<1500){const t=R();if(t<.35)kelp(ex+d*(1+R()*6),yy,15+R()*30|0,3);else if(t<.6)sponge(ex+d*4,yy,3);else if(t<.8)branch(ex+d*3,yy,5+R()*4,-Math.PI/2-d*.5,1,3,2);else rock(ex+d*3,yy,4+R()*5|0,3,2)}
    else{if(R()<.5)rock(ex+d*2,yy,3+R()*6|0,2+R()*3|0,2);else sponge(ex+d*3,yy,3)}
    if(m>150&&R()<.7)for(let k=0;k<1+R()*3;k++)glows.push([ex+d*(2+R()*12),yy-R()*14,m])}}
  // قاع الخندق
  const floorY=o.wy(o.maxm)/P;for(let y=Math.floor(floorY-6);y<H;y++)for(let X=0;X<W;X++){if(y>floorY+vn(X/10,3)*8-4)mark(X,y,4)}
  // تطبيق القناع: ٢ صخر، ٣ مرجان، ٤ رمل؛ مع إضاءة الحواف العليا
  for(let y=0;y<H;y++)for(let X=0;X<W;X++){const v=M[y*W+X];if(!v)continue;const up=y>0?M[(y-1)*W+X]:0,m=dep(y),lit=Math.max(.0,1-m/1800);
   if(v===4){const g=hsh(X,y),s=hex(g>.93?"#3e3c3a":g>.6?"#2a2a2e":"#232328");put(X,y,s,.9);if(!up)put(X,y,hex("#4a4842"),.85);else if(M[Math.max(0,y-2)*W+X]!==4)put(X,y,hex("#353437"),.8);continue}
   if(v===1){shade(X,y,.35);continue}
   if(v===5){const rc=REEFC[CI[y*W+X]]||REEFC[1];shade(X,y,.7);put(X,y,rc[up===5?0:1],.55);if(up!==5)put(X,y,rc[1],.5);continue}
   const k=v===2?.52:.62;shade(X,y,k);if(up!==v&&up<v)shade(X,y,1.45+lit*.3);else if(v===2&&vn(X/2.5,y/2.5)>.72)shade(X,y,1.18)}
  // سماء: شمس منخفضة وغيوم بكسل
  if(sky>0){const sx=W*.12,sy=sky*.3,sr=Math.max(6,W*.025);for(let j=-sr*2;j<=sr*2;j++)for(let i=-sr*2;i<=sr*2;i++){const d=Math.hypot(i,j);if(d<sr)put(sx+i,sy+j,hex(d<sr-2?"#fff6cf":"#ffe59a"));else if(d<sr*1.8&&((i+j)&1)===0)put(sx+i,sy+j,hex("#fff1b8"),.35)}
   const cloud=(cx,cy,s)=>{const cw=Math.ceil(s*7),ch=Math.ceil(s*3),C=new Uint8Array((cw*2+1)*(ch+2)),ci=(i,j)=>(j+ch+1)*(cw*2+1)+i+cw;
     const blobs=[[-2.4,.7],[-1.2,1.05],[0,1.45],[1.3,1.1],[2.5,.75]];for(const[bx,br]of blobs){const r=br*s*1.15,ox=bx*s*1.25;for(let j=-ch;j<=0;j++)for(let i=-cw;i<=cw;i++)if((i-ox)*(i-ox)+(j+.15*s)*(j+.15*s)*1.15<=r*r)C[ci(i,j)]=1}
     const has=(i,j)=>i>=-cw&&i<=cw&&j>=-ch&&j<=0&&C[ci(i,j)];
     for(let j=-ch;j<=0;j++)for(let i=-cw;i<=cw;i++){if(!has(i,j))continue;let c;
      if(!has(i,j-1))c="#ffffff";else if(!has(i,j+1)||j===0)c="#a9c6dc";else if(!has(i,j-2))c="#f4f9fc";else if(j>-s*.7)c="#d3e4ef";else c="#eaf3f8";put(cx+i,cy+j,hex(c),.96)}};
   [[.3,.18,4],[.62,.1,5],[.86,.32,3.5],[.48,.42,3],[.08,.55,3]].forEach(([fx,fy,s])=>cloud(W*fx,sky*fy,s*Math.max(.9,Math.min(1.6,W/260))));
   // خط السطح
   for(let X=0;X<W;X++){const yy=sky+Math.round(Math.sin(X*.35)*.6);put(X,yy,hex("#cfe3e0"),.9);put(X,yy+1,hex("#8cc3c8"),.6);if((X+((X/7)|0))%5===0)put(X,yy-1,hex("#e8f0ea"),.7)}
   for(let y=Math.floor(sky*.88);y<sky;y++)for(let X=0;X<W;X++)if(((X*7+y*3)%23)===0)put(X,y,hex("#ffffff"),.25)}
  // نقاط مضيئة (ضيائية حيوية)
  const GC=["#ff7fa8","#6fe3ef","#f2d27a","#b39cff"].map(hex);
  glows.forEach(([gx,gy,m],k)=>{const c=GC[k%4],s=m>1000?1:.75;put(gx,gy,c,s);[[1,0],[-1,0],[0,1],[0,-1]].forEach(([i,j])=>put(gx+i,gy+j,c,.35*s))});
  for(let k=0;k<Math.round(H/14);k++){const y=o.wy(1000+R()*9600)/P,X=W*.1+R()*W*.8,c=GC[k%4];put(X,y,c,.8);put(X+1,y,c,.25);put(X-1,y,c,.25);put(X,y+1,c,.25);put(X,y-1,c,.25)}
  x.putImageData(D,0,0)}

 // شريط أمواج صغير متكرر يتحرك على السطح
 function waveTile(){const cv=document.createElement("canvas");cv.width=32;cv.height=4;const x=cv.getContext("2d");
  x.fillStyle="#9fd0cf";for(let i=0;i<32;i++){const y=Math.round(1.5+Math.sin(i/32*Math.PI*2)*1.5);x.fillRect(i,y,1,1)}x.fillStyle="#e3efe8";[3,4,5,19,20].forEach(i=>x.fillRect(i,0,1,1));return cv.toDataURL()}
 return{img,svgURL,world,waveTile,SPR}
})();
