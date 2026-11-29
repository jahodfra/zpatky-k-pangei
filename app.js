{
const $=id=>document.getElementById(id),RAD=Math.PI/180,KM=111.2;
// ---------- kvaterniony [w,x,y,z] ----------
const mul=(a,b)=>[a[0]*b[0]-a[1]*b[1]-a[2]*b[2]-a[3]*b[3],a[0]*b[1]+a[1]*b[0]+a[2]*b[3]-a[3]*b[2],a[0]*b[2]-a[1]*b[3]+a[2]*b[0]+a[3]*b[1],a[0]*b[3]+a[1]*b[2]-a[2]*b[1]+a[3]*b[0]];
const inv=q=>[q[0],-q[1],-q[2],-q[3]];
const norm=q=>{const l=Math.hypot(...q)||1;return q.map(n=>n/l)};
const slerp=(a,b,u)=>{let d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3];if(d<0){b=b.map(n=>-n);d=-d}if(d>.9999)return norm(a.map((n,i)=>n+(b[i]-n)*u));const th=Math.acos(d),s=Math.sin(th);return a.map((n,i)=>(n*Math.sin((1-u)*th)+b[i]*Math.sin(u*th))/s)};
const rot=(q,p)=>{const[w,x,y,z]=q,[a,b,c]=p,tx=2*(y*c-z*b),ty=2*(z*a-x*c),tz=2*(x*b-y*a);return[a+w*tx+y*tz-z*ty,b+w*ty+z*tx-x*tz,c+w*tz+x*ty-y*tx]};
const vec=(lo,la)=>[Math.cos(la*RAD)*Math.cos(lo*RAD),Math.cos(la*RAD)*Math.sin(lo*RAD),Math.sin(la*RAD)];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],ang=(a,b)=>Math.acos(Math.max(-1,Math.min(1,dot(a,b))))/RAD;
const arc=(a,b)=>norm([1+dot(a,b),a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]);
const toLL=p=>[Math.atan2(p[1],p[0])/RAD,Math.asin(Math.max(-1,Math.min(1,p[2])))/RAD];
// kvaternion -> úhly pro d3.geoRotation
const euler=q=>{const[w,x,y,z]=q;return[Math.atan2(-2*(x*y-w*z),1-2*(y*y+z*z))/RAD,-Math.asin(Math.max(-1,Math.min(1,2*(x*z+w*y))))/RAD,Math.atan2(-2*(y*z-w*x),1-2*(x*x+y*y))/RAD]};
// ---------- data ----------
const dec=r=>{const o=[];let x=0,y=0;for(let i=0;i<r.length;i+=2){x+=r[i];y+=r[i+1];o.push([x/DATA.q,y/DATA.q])}o.push(o[0]);return o};
const dec5=r=>{const o=[];let x=0,y=0;for(let i=0;i<r.length;i+=2){x+=r[i];y+=r[i+1];o.push([x/5,y/5])}return o};
const grp=g=>g.map(([b,rs])=>({b:b||9999,geo:{type:'MultiPolygon',coordinates:rs.map(r=>[dec(r)])}}));
const P=DATA.plates.map(p=>{const q=[];for(let i=0;i<p.q.length;i+=4)q.push(norm(p.q.slice(i,i+4)));return{id:p.id,k:p.k,q,land:grp(p.land),shelf:grp(p.shelf),pose:q[0]}});
const PB={};for(const t in DATA.pb)PB[t]={r:{type:'MultiLineString',coordinates:DATA.pb[t].r.map(dec5)},s:{type:'MultiLineString',coordinates:DATA.pb[t].s.map(dec5)}};
const B={EUR:['Eurasie',301,'#e8dcae',70,52],NAM:['Severní Amerika',101,'#cfd69c',-100,46],GRN:['Grónsko',102,'#eef0e4',-41,72],SAM:['Jižní Amerika',201,'#b5cd92',-59,-12],AFR:['Afrika',701,'#dcc887',18,6],ARB:['Arábie',503,'#e2c07a',46,24],MDG:['Madagaskar',702,'#c6d2a0',47,-20],IND:['Indie',501,'#e5a973',78,21],AUS:['Austrálie',801,'#e0b483',134,-25],ANT:['Antarktida',802,'#f3f6f4',80,-80]};
for(const k in B)B[k].main=P.findIndex(p=>p.id===B[k][1]);
const auto=(i,t)=>{const f=Math.max(0,Math.min(200,t))/DATA.step,a=Math.min(f|0,39);return slerp(P[i].q[a],P[i].q[a+1],f-a)};
for(const m of DATA.mtn){const pk=[];m.p.forEach((a,i)=>{pk.push([vec(a[0],a[1]),a[2],1]);const b=m.p[i+1];if(b&&ang(vec(a[0],a[1]),vec(b[0],b[1]))<8){const n=Math.max(1,Math.round(ang(vec(a[0],a[1]),vec(b[0],b[1]))/1.8));for(let j=1;j<n;j++){const u=j/n;pk.push([vec(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u),u<.5?a[2]:b[2],.72+.28*((j*7919+i*31)%10)/10])}}});m.pk=pk}
const FOSC={mes:'#36c5f0',cyn:'#ff9d2e',lys:'#c58bff',glo:'#3ddc6a'};
// Himálaj a Tibet sledují Indii, Zagros Arábii
const TIE={'Himálaj':'IND','Tibet':'IND','Zagros':'ARB','Jižní Alpy':null};
const ERA=[[0,2.6,'#F9F97F','čtvrtohory',''],[2.6,5.3,'#FFFF99','neogén, pliocén',''],[5.3,23,'#FFEF3A','neogén, miocén','Neogén'],[23,33.9,'#FDC07A','paleogén, oligocén',''],[33.9,56,'#FDB46C','paleogén, eocén','Paleogén'],[56,66,'#FDA75F','paleogén, paleocén',''],[66,100.5,'#A6D84A','svrchní křída','Křída'],[100.5,145,'#8CCD57','spodní křída',''],[145,161.5,'#B3E3EE','svrchní jura',''],[161.5,174.7,'#80CFD8','střední jura','Jura'],[174.7,201.4,'#52B6D4','spodní jura','']];
for(const p of P){const a=[];for(const f of[...p.land,...p.shelf])for(const r of f.geo.coordinates)for(const q of r[0])a.push(vec(...q));const c=[0,0,0];for(const q of a)for(let i=0;i<3;i++)c[i]+=q[i];const l=Math.hypot(...c)||1;p.c=c.map(n=>n/l);p.r=Math.max(0,...a.map(q=>ang(p.c,q)))}
// ---------- zadání ----------
const S=[
{t0:0,t1:25,cam:[41,21,2.5],ghost:1,h:'Zavři Rudé moře',
 txt:'Začínáme v současnosti. Arábie se od Afriky odtrhla teprve nedávno a v trhlině se zrodilo moře. Přitáhni Arábii zpátky k africkému břehu a sleduj pohoří Zagros v Íránu.',
 tasks:[{k:'ARB',p:'AFR',hint:'k Africe'}],
 facts:['Rudé moře a Adenský záliv zmizely. Jsou to zárodky oceánu: jejich dno se rozestupuje i dnes, zhruba o centimetr až dva za rok.','Pohoří Zagros zmizelo také. Zvrásnilo se teprve tím, jak Arábie narazila do Íránu.','Arábie je dnes samostatná deska. Když se pohneme zpět v čase, stává se součástí africké.']},
{t0:25,t1:60,cam:[98,-8,1.12],ghost:1,h:'Odsuň Indii od Asie',
 txt:'Indie dnes tlačí do Asie. Odtáhni ji na jih přes rovník a Austrálii přisuň blíž k Antarktidě. Bílý obrys ukazuje, kde ležely.',
 tasks:[{k:'IND',p:'EUR',hint:'na jih od Asie'},{k:'AUS',p:'ANT',hint:'k Antarktidě'}],
 facts:['Himálaj je pryč. Indie narazila do Asie asi před 50 miliony let a hory se zvedají dodnes. Vápenec na vrcholu Everestu vznikl na mořském dně.','Mezi Indií a Asií se otevřel oceán Tethys. Jeho dno se později zasunulo pod Asii.','Když se Austrálie od Antarktidy oddělila, mohl kolem Antarktidy začít obíhat studený mořský proud. To přispělo k jejímu zalednění před 34 miliony let.']},
{t0:60,t1:90,cam:[18,-24,1.02],ghost:0,h:'Najdi Indii souseda',
 txt:'Před 66 miliony let vyhynuli neptačí dinosauři. Jdeme ještě před ně. Indie tehdy ležela hned vedle jednoho velkého ostrova u Afriky. A Jižní Amerika začíná zužovat Atlantik.',
 tasks:[{k:'IND',p:'MDG',hint:'k Madagaskaru'},{k:'SAM',p:'AFR',hint:'blíž k Africe'}],
 facts:['Indie a Madagaskar k sobě patřily. Oddělily se asi před 88 miliony let.','Všimni si rychlosti Indie v přehledu nahoře. Patřila k nejrychlejším známým deskám. Nehty rostou zhruba 4 cm za rok.','Atlantik je o poznání užší. Uprostřed něj je hřbet, kde vzniká nové dno. Při cestě zpět ho ubývá.']},
{t0:90,t1:140,cam:[14,-38,1.02],ghost:0,fos:1,h:'Složení Gondwany',
 txt:'Zapadne brazilský výběžek do Guinejského zálivu? Přisuň Jižní Ameriku k Africe a pak k Africe připoj i Antarktidu. Austrálie se veze s ní. Pomůžou ti barevné zkameněliny.',
 tasks:[{k:'SAM',p:'AFR',hint:'do Guinejského zálivu'},{k:'ANT',p:'AFR',with:['AUS'],hint:'k jihovýchodní Africe'}],
 facts:['Mesosaurus žil ve sladkých až brakických vodách a oceán by nepřeplaval. Jeho kosti se přesto našly v Brazílii i v jižní Africe.','Glossopteris byla semenná rostlina z permu. Její listy známe ze všech jižních kontinentů, i z Antarktidy.','Pobřeží nesedí dokonale. Lépe do sebe zapadají okraje šelfů, světle modré lemy pod mořem.']},
{t0:140,t1:200,cam:[8,-14,.98],ghost:0,fos:1,h:'Poslední dílky: Pangea',
 txt:'Zbývá zavřít střední Atlantik a přirazit východní Gondwanu. Severní Ameriku přitáhni k severozápadní Africe. Antarktida s sebou veze Austrálii, Indii i Madagaskar.',
 tasks:[{k:'NAM',p:'AFR',hint:'k severozápadní Africe'},{k:'ANT',p:'AFR',with:['AUS','IND','MDG'],hint:'k východní Africe'}],
 facts:['Tohle je Pangea, superkontinent těsně před rozpadem. Na východě se do něj zařezává oceán Tethys.','Appalačské pohoří a hory Skandinávie při cestě zpět rostou. Vznikly při starších srážkách a od té doby je obrušuje eroze.','Pangea nebyla první. Před ní existovaly další superkontinenty, třeba Rodinie asi před miliardou let.']}];
const EV=[[0,'Dnešní svět. Atlantik se rozšiřuje asi o 2,5 cm za rok, Himálaj stále roste.'],[15,'Jižní Alpy Nového Zélandu ještě nestojí, Zagros se teprve zvedá.'],[25,'Arábie je součástí Afriky. Rudé moře neexistuje.'],[38,'Antarktida se odděluje od Austrálie a začíná se ochlazovat. Himálaj je na počátku.'],[50,'Indie naráží do Asie.'],[66,'Dopad planetky a konec neptačích dinosaurů. V Indii se vylévají dekkánské čediče.'],[88,'Indie se trhá od Madagaskaru.'],[105,'Jižní Amerika a Afrika ztrácejí poslední pevné spojení.'],[135,'Začíná se otevírat jižní Atlantik.'],[165,'Východní Gondwana se odděluje od Afriky.'],[185,'Mezi Severní Amerikou a Afrikou se rodí střední Atlantik.'],[200,'Pangea, než se začala rozpadat.']];
// ---------- stav ----------
let st={stage:0,mode:'play',t:0,fin:false,rel:null,done:null},tasks=[],ghost=true,cam={lo:41,la:21,z:2.5},camTo=null,drag=null,anim=null,playing=false,dirty=true,showEnd=false,freeT=0,hov=-1;
const ly={N:1,M:1,F:0,B:0};
const prep=(i,keep)=>{const s=S[i];tasks=s.tasks.map(d=>{const L=B[d.k].main,M=B[d.p].main,r0=mul(inv(auto(M,s.t0)),auto(L,s.t0)),r1=mul(inv(auto(M,s.t1)),auto(L,s.t1)),c=vec(B[d.k][3],B[d.k][4]),c1=rot(r1,c),d0=ang(rot(r0,c),c1);return{...d,L,M,r0,r1,c,c1,d0,rel:r0,prog:0,ok:false,grp:[d.k,...(d.with||[])]}});
 if(keep)tasks.forEach((k,j)=>{if(keep.done[j]){k.rel=k.r1;k.prog=1;k.ok=true}});
 st.stage=i;showEnd=tasks.every(k=>k.ok);ghost=!!s.ghost;if(!keep||!showEnd)st.t=s.t0;if(showEnd)st.t=s.t1;else st.t=s.t0+(s.t1-s.t0)*avg();
 if(s.fos&&!ly.F){ly.F=1;$('lyF').checked=true;legend()}};
const avg=()=>tasks.reduce((a,k)=>a+k.prog,0)/tasks.length;
const dist=k=>ang(rot(k.rel,k.c),k.c1),thr=k=>Math.max(.8,Math.min(4.5,k.d0*.3));
const curT=()=>st.mode==='free'?freeT:st.t;
const fly=(lo,la,z)=>{camTo={lo,la,z};dirty=true};
const home=()=>{const c=S[st.stage].cam;fly(...c)};
// poloha všech desek
const pose=()=>{const t=curT();P.forEach((p,i)=>p.pose=auto(i,t));if(st.mode==='free')return;
 for(const k of tasks){const lead=mul(P[k.M].pose,k.rel),adj=mul(lead,inv(auto(k.L,t)));P.forEach((p,i)=>{if(k.grp.includes(p.k))p.pose=mul(adj,auto(i,t))})}};
// ---------- vykreslení ----------
const cv=$('cv'),cx=cv.getContext('2d');let W=0,H=0,R=1,CX=0,CY=0;
const proj=d3.geoOrthographic().precision(0).clipAngle(90),path=d3.geoPath(proj,cx);
const view=()=>mul([Math.cos(cam.la*RAD/2),0,Math.sin(cam.la*RAD/2),0],[Math.cos(-cam.lo*RAD/2),0,0,Math.sin(-cam.lo*RAD/2)]);
const geom=()=>{const wide=W>=520&&innerWidth>=900;R=Math.min(W,H)*(wide?.47:.46);CX=W/2;CY=H/2;R*=cam.z};
const pt=(p)=>[CX+R*p[1],CY-R*p[2],p[0]];
const at=v=>{proj.rotate(euler(v))};
const heightAt=(h,t)=>{if(t<=h[0][0])return h[0][1];for(let i=1;i<h.length;i++)if(t<=h[i][0]){const u=(t-h[i-1][0])/(h[i][0]-h[i-1][0]);return h[i-1][1]+(h[i][1]-h[i-1][1])*u}return h[h.length-1][1]};
const tFor=n=>{const k=st.mode==='play'&&TIE[n]&&tasks.find(k=>k.k===TIE[n]);return k?S[st.stage].t0+(S[st.stage].t1-S[st.stage].t0)*k.prog:curT()};
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const eraCol=t=>{if(t<.4)return'#fef2e0';const i=ERA.findIndex(e=>t<e[1]),j=i<0?ERA.length-1:i,e=ERA[j],n=ERA[Math.min(j+1,ERA.length-1)],u=Math.max(0,1-(e[1]-t)/3)*.5,a=hex(e[2]),b=hex(n[2]);return'#'+a.map((x,m)=>Math.round((x+(b[m]-x)*u)*.72+255*.28).toString(16).padStart(2,'0')).join('')};
function draw(){
 geom();const v=view(),t=curT();cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);proj.scale(R).translate([CX,CY]);
 const circ=()=>{cx.beginPath();cx.arc(CX,CY,R,0,7)};
 let g=cx.createRadialGradient(CX-R*.35,CY-R*.4,R*.1,CX,CY,R);g.addColorStop(0,'#1f6a80');g.addColorStop(1,'#0e3b50');circ();cx.fillStyle=g;cx.fill();
 cx.save();circ();cx.clip();
 at(v);cx.beginPath();path(d3.geoGraticule10());cx.strokeStyle='#ffffff1f';cx.lineWidth=1;cx.stroke();
 cx.beginPath();path(EQ);cx.strokeStyle='#ffffff88';cx.lineWidth=1.5;cx.stroke();
 if(ly.B){const b=PB[Math.round(t/10)*10];cx.lineJoin='round';cx.beginPath();path(b.r);cx.strokeStyle='#ff6f91';cx.lineWidth=2.5;cx.stroke()}
 const active=st.mode==='play'?tasks:[];
 const isHot=k=>active.some(a=>!a.ok&&a.grp.includes(k)),isGrp=(k)=>active.find(a=>a.grp.includes(k));
 // obrys cíle
 if(ghost&&!showEnd)for(const k of active)if(!k.ok){const lead=mul(P[k.M].pose,k.r1),s=S[st.stage],adj=mul(lead,inv(auto(k.L,s.t1)));
  for(const step of[0,1]){P.forEach((p,i)=>{if(!k.grp.includes(p.k))return;at(mul(v,mul(adj,auto(i,s.t1))));cx.beginPath();for(const f of p.land)path(f.geo);if(step){cx.fillStyle='#7fb4c2';cx.fill();cx.strokeStyle='#7fb4c2';cx.lineWidth=1;cx.stroke()}else{cx.strokeStyle='#fff';cx.lineWidth=6;cx.lineJoin='round';cx.stroke()}})}}
 const order=P.map((p,i)=>i).sort((a,b)=>(isHot(P[a].k)?1:0)-(isHot(P[b].k)?1:0));
 const pass=(key,fill)=>{for(const i of order){const p=P[i];if(!p[key].length||p.r<80&&rot(v,rot(p.pose,p.c))[0]<-Math.sin(p.r*RAD))continue;at(mul(v,p.pose));cx.beginPath();for(const f of p[key])if(t<=f.b)path(f.geo);const c=fill(p);cx.fillStyle=c;cx.strokeStyle=c;cx.lineWidth=Math.max(1.2,R*.0042);cx.lineJoin='round';cx.fill();cx.stroke()}};
 pass('shelf',p=>isHot(p.k)?'#7f8f96':'#43899b');
 pass('land',p=>isHot(p.k)?(hov===p.k||drag&&drag.k&&drag.k.grp.includes(p.k)?'#ff7457':'#f2502f'):B[p.k][2]);
 if(ly.B){at(v);const b=PB[Math.round(t/10)*10];cx.beginPath();path(b.s);cx.strokeStyle='#ffe14a';cx.lineWidth=2.5;cx.stroke()}
 if(ly.M)mountains(v);
 if(ly.F)for(const f of DATA.fos)for(const[lo,la,i]of f.p){const a=pt(rot(v,rot(P[i].pose,vec(lo,la))));if(a[2]<.12)continue;fossil(f.id,a[0],a[1],Math.max(7,Math.min(13,R*.023)))}
 cx.restore();
 g=cx.createRadialGradient(CX-R*.3,CY-R*.35,R*.5,CX,CY,R);g.addColorStop(0,'#0000');g.addColorStop(1,'#00141e66');circ();cx.fillStyle=g;cx.fill();
 if(ly.N)names(v);
 if(!showEnd&&!drag)for(const k of active)if(!k.ok)arrow(k,v);
}
const EQ={type:'LineString',coordinates:[...Array(73)].map((_,i)=>[-180+i*5,0])};
function mountains(v){const L=[],rs=Math.min(W,H)*.46*Math.sqrt(cam.z);for(const m of DATA.mtn){const h=heightAt(m.h,tFor(m.n));if(h<.03)continue;for(const[p,i,f]of m.pk){const a=pt(rot(v,rot(P[i].pose,p)));if(a[2]<.15)continue;L.push([a[0],a[1],h*m.s*f*rs*.085*Math.sqrt(a[2])])}}
 L.sort((a,b)=>a[1]-b[1]);for(const[x,y,h]of L){const w=Math.max(2.5,h*.52);cx.beginPath();cx.moveTo(x-w,y);cx.lineTo(x,y-h);cx.lineTo(x+w*.1,y);cx.fillStyle='#a58a66';cx.fill();cx.beginPath();cx.moveTo(x+w,y);cx.lineTo(x,y-h);cx.lineTo(x+w*.1,y);cx.fillStyle='#5d4833';cx.fill();
 if(h>13){cx.beginPath();cx.moveTo(x-w*.36,y-h*.64);cx.lineTo(x,y-h);cx.lineTo(x+w*.36,y-h*.64);cx.lineTo(x+w*.1,y-h*.74);cx.lineTo(x-w*.1,y-h*.6);cx.fillStyle='#fff';cx.fill()}}}
function fossil(id,x,y,r){cx.beginPath();cx.arc(x,y,r,0,7);cx.fillStyle='#10262e';cx.fill();cx.strokeStyle=FOSC[id];cx.lineWidth=2;cx.stroke();cx.fillStyle=FOSC[id];cx.beginPath();
 if(id==='glo'){cx.ellipse(x,y,r*.28,r*.68,.5,0,7)}else if(id==='mes'){cx.ellipse(x,y,r*.68,r*.22,-.5,0,7)}else if(id==='cyn'){cx.moveTo(x-r*.55,y+r*.4);cx.lineTo(x,y-r*.6);cx.lineTo(x+r*.55,y+r*.4)}else cx.rect(x-r*.4,y-r*.4,r*.8,r*.8);cx.fill()}
let boxes=[];
function text(s,x,y,size,w=600){cx.font=w+' '+size+'px "Barlow Condensed","Arial Narrow",sans-serif';const hw=cx.measureText(s).width/2+4,hh=size*.6;let yy=null;for(const o of[0,-20,20])if(!boxes.some(b=>Math.abs(b[0]-x)<b[2]+hw&&Math.abs(b[1]-y-o)<b[3]+hh)){yy=y+o;break}if(yy===null)return;y=yy;boxes.push([x,y,hw,hh]);cx.textAlign='center';cx.textBaseline='middle';cx.lineWidth=4;cx.lineJoin='round';cx.strokeStyle='#0c2a36';cx.strokeText(s,x,y);cx.fillStyle='#fff';cx.fillText(s,x,y)}
function names(v){boxes=[];for(const k in B){const b=B[k],a=pt(rot(v,rot(P[b.main].pose,vec(b[3],b[4]))));if(a[2]<.3||a[0]<40||a[0]>W-40||a[1]<16||a[1]>H-16)continue;text(b[0],a[0],a[1],16)}
 if(ly.M&&cam.z*Math.min(W,H)>500)for(const m of DATA.mtn){if(!['Himálaj','Zagros','Andy','Appalačské pohoří','Ural','Alpy','Skandinávské hory','Skalnaté hory'].includes(m.n))continue;const h=heightAt(m.h,tFor(m.n));if(h<.12)continue;const q=m.p[m.p.length>>1],a=pt(rot(v,rot(P[q[2]].pose,vec(q[0],q[1]))));if(a[2]<.35)continue;text(m.n,a[0],a[1]+11,14,500)}}
function arrow(k,v){const a=pt(rot(v,rot(P[k.L].pose,k.c))),w=rot(mul(P[k.M].pose,k.r1),k.c),b=pt(rot(v,w));if(a[2]<.1||!ghost)return;const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);if(l<26)return;const ux=dx/l,uy=dy/l,s=Math.min(16,l*.2),x0=a[0]+ux*s,y0=a[1]+uy*s,x1=b[0],y1=b[1];cx.strokeStyle='#fff';cx.lineWidth=4;cx.lineCap='round';cx.beginPath();cx.moveTo(x0,y0);cx.lineTo(x1-ux*8,y1-uy*8);cx.stroke();cx.fillStyle='#fff';cx.beginPath();cx.moveTo(x1,y1);cx.lineTo(x1-ux*15-uy*8,y1-uy*15+ux*8);cx.lineTo(x1-ux*15+uy*8,y1-uy*15-ux*8);cx.fill()}
// ---------- ukazatel ----------
const unproj=(x,y)=>{const a=(x-CX)/R,b=(CY-y)/R,s=a*a+b*b;if(s>1)return null;return rot(inv(view()),[Math.sqrt(1-s),a,b])};
const hit=(w)=>{if(!w||st.mode!=='play'||showEnd)return null;for(const k of tasks){if(k.ok)continue;for(const p of P){if(!k.grp.includes(p.k))continue;const l=rot(inv(p.pose),w),ll=toLL(l);for(const f of[...p.land,...p.shelf])if(d3.geoContains(f.geo,ll))return k}
 for(const g of k.grp){const b=B[g];if(ang(rot(P[b.main].pose,vec(b[3],b[4])),w)<3/cam.z+(k.d0<5?3:4))return k}}return null};
const xy=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const ptrs=new Map();let pinch=0;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);const[x,y]=xy(e);ptrs.set(e.pointerId,[x,y]);camTo=null;
 if(ptrs.size===2){drag=null;const[a,b]=[...ptrs.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);return}
 if(anim)return;geom();const w=unproj(x,y),k=hit(w);
 drag=k?{k,g:rot(inv(mul(P[k.M].pose,k.rel)),w),x,y}:{x,y};cv.classList.add('drag');dirty=true});
let hovT=0;
cv.addEventListener('pointermove',e=>{const[x,y]=xy(e);if(ptrs.has(e.pointerId))ptrs.set(e.pointerId,[x,y]);
 if(ptrs.size===2){const[a,b]=[...ptrs.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom(d/pinch);pinch=d;return}
 if(!drag){if(e.timeStamp-hovT>70){hovT=e.timeStamp;const k=hit(unproj(x,y));cv.classList.toggle('over',!!k);const n=k?k.k:-1;if(n!==hov){hov=n;dirty=true}}return}
 if(drag.k){drag.x=x;drag.y=y}else{const f=1/(R*RAD);cam.lo-=(x-drag.x)*f;cam.la=Math.max(-89,Math.min(89,cam.la+(y-drag.y)*f));drag.x=x;drag.y=y}dirty=true});
const up=e=>{ptrs.delete(e.pointerId);pinch=0;if(drag){drag=null;cv.classList.remove('drag');dirty=true;ui()}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
const zoom=f=>{cam.z=Math.max(.8,Math.min(5,cam.z*f));camTo=null;dirty=true};
cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0012))},{passive:false});
cv.addEventListener('keydown',e=>{const s=6/cam.z,m={ArrowLeft:[-s,0],ArrowRight:[s,0],ArrowUp:[0,s],ArrowDown:[0,-s]}[e.key];if(m){e.preventDefault();cam.lo+=m[0];cam.la=Math.max(-89,Math.min(89,cam.la+m[1]));camTo=null;dirty=true}else if(e.key==='+')zoom(1.2);else if(e.key==='-')zoom(1/1.2)});
$('zin').onclick=()=>zoom(1.3);$('zout').onclick=()=>zoom(1/1.3);$('zhome').onclick=()=>st.mode==='play'?home():fly(20,0,1);
// tažení: bod pod prstem drží, natočení se plynule dorovnává podle postupu
function applyDrag(){const k=drag.k;let x=drag.x,y=drag.y;const dx=x-CX,dy=y-CY,l=Math.hypot(dx,dy),m=R*.97;if(l>m){x=CX+dx/l*m;y=CY+dy/l*m}const w=unproj(x,y);if(!w)return;
 const s=slerp(k.r0,k.r1,k.prog),want=rot(inv(P[k.M].pose),w);k.rel=norm(mul(arc(rot(s,drag.g),want),s));
 const d=dist(k);k.prog=Math.max(0,Math.min(1,1-d/k.d0));
 if(d<thr(k)){drag=null;cv.classList.remove('drag');finish(k,350)}}
function finish(k,ms){anim={k,from:k.rel,t0:performance.now(),ms};dirty=true}
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let last=0;
function frame(now){requestAnimationFrame(frame);const dtm=Math.min(60,now-last);last=now;
 if(camTo){const f=still?1:1-Math.exp(-dtm/220);let d=((camTo.lo-cam.lo+540)%360+360)%360-180;cam.lo+=d*f;cam.la+=(camTo.la-cam.la)*f;cam.z+=(camTo.z-cam.z)*f;if(Math.abs(d)+Math.abs(camTo.la-cam.la)+Math.abs(camTo.z-cam.z)<.02)camTo=null;dirty=true}
 if(st.mode==='play'){
  if(drag&&drag.k&&dirty){applyDrag()}
  if(anim){const u=Math.min(1,(now-anim.t0)/anim.ms),e=u*u*(3-2*u),k=anim.k;k.rel=slerp(anim.from,k.r1,e);k.prog=Math.max(k.prog,Math.min(1,1-dist(k)/k.d0));dirty=true;if(u>=1){k.rel=k.r1;k.prog=1;k.ok=true;anim=null;const nx=tasks.find(q=>q.auto&&!q.ok);if(nx)finish(nx,2200);ui()}}
  const s=S[st.stage],tt=s.t0+(s.t1-s.t0)*avg();if(Math.abs(tt-st.t)>.02){st.t+=(tt-st.t)*(still?1:1-Math.exp(-dtm/110));dirty=true}else if(st.t!==tt){st.t=tt;dirty=true}
  if(!showEnd&&tasks.every(k=>k.ok)&&Math.abs(st.t-s.t1)<.02){st.t=s.t1;showEnd=true;ui()}
 }else if(playing){freeT+=dtm*.012*playing;if(freeT>=200||freeT<=0){freeT=Math.max(0,Math.min(200,freeT));playing=0;ui()}dirty=true}
 if(dirty){dirty=!!(drag&&drag.k&&Math.abs(st.t-(S[st.stage].t0+(S[st.stage].t1-S[st.stage].t0)*avg()))>.02);pose();draw();live()}}
// ---------- panel ----------
const num=(n,d=0)=>n.toLocaleString('cs-CZ',{maximumFractionDigits:d,minimumFractionDigits:d});
const ma=t=>t<.5?'dnes':'před '+num(Math.round(t))+' mil. let';
const speed=k=>k.d0*KM/(S[st.stage].t1-S[st.stage].t0)/10;
function live(){const t=curT();$('tnum').textContent=ma(t);const e=ERA.find(e=>t<e[1])||ERA[10];$('tper').textContent=e[3];document.documentElement.style.setProperty('--era',eraCol(t));bit.style.setProperty('--a',t/2);
 if(st.mode==='play')tasks.forEach((k,i)=>{const el=$('tk'+i);if(!el)return;el.classList.toggle('ok',k.ok);el.querySelector('span').textContent=k.ok?'hotovo':'zbývá '+num(Math.round(dist(k)*KM/10)*10)+' km';el.querySelector('i').style.width=k.prog*100+'%'});
 else{const r=$('rng');if(r&&document.activeElement!==r||r&&playing)r.value=t;const ev=$('ev');if(ev){let b=EV[0];for(const x of EV)if(Math.abs(x[0]-t)<Math.abs(b[0]-t))b=x;ev.textContent=(b[0]?'Kolem '+b[0]+' mil. let: ':'')+b[1]}}}
function ui(){const el=$('body'),s=S[st.stage];$('mPlay').setAttribute('aria-pressed',st.mode==='play');$('mFree').setAttribute('aria-pressed',st.mode==='free');
 if(st.mode==='free'){el.innerHTML=`<h2>Projdi celých 200 milionů let</h2><p>Posuň čas, klikni do vrtného jádra nebo si pohyb přehraj.</p><label for="rng" style="display:block">Stáří v milionech let<input type="range" id="rng" min="0" max="200" step="0.5" value="${freeT}"></label><div class="row"><button class="main" id="bk">${playing?'Zastavit':'Přehrát do minulosti'}</button><button id="fw">Přehrát k dnešku</button></div><p id="ev" style="font-weight:500"></p>`;
  $('rng').oninput=e=>{playing=0;freeT=+e.target.value;dirty=true};
  $('bk').onclick=()=>{if(playing)playing=0;else{if(freeT>=200)freeT=0;playing=1}dirty=true;ui()};$('fw').onclick=()=>{if(freeT<=0)freeT=200;playing=-1;dirty=true;ui()};dirty=true;return}
 const tk=tasks.map((k,i)=>`<div class="task" id="tk${i}"><b>${B[k.k][0]} ${k.hint}</b><span></span><div class="bar"><i></i></div></div>`).join('');
 const sp=tasks.map(k=>`<div class="task ok"><b>${B[k.k][0]}</b><span>${num(Math.round(k.d0*KM/10)*10)} km, ${num(speed(k),1)} cm za rok</span></div>`).join('');
 el.innerHTML=showEnd?`<h2>${st.stage===4?'Pangea je složená':'Posunuto do doby před '+s.t1+' mil. let'}</h2><div class="tasks">${sp}</div><ul class="facts">${s.facts.map(f=>`<li>${f}</li>`).join('')}</ul><div class="row">${st.stage<4?'<button class="main" id="nx">Pokračovat do minulosti</button>':'<button class="main" id="see">Přehrát celý pohyb</button>'}<button id="rs">${st.stage<4?'Zopakovat':'Začít znovu od dneška'}</button></div>`
 :`<p style="color:var(--soft)">Krok ${st.stage+1} z ${S.length}, cíl: ${ma(s.t1)}</p><h2>${s.h}</h2><p>${s.txt}</p><div class="tasks">${tk}</div><div class="row"><button id="gh" aria-pressed="${ghost}">Obrys cíle</button><button id="so">Ukázat přesun</button><button id="rs">Znovu</button></div>`;
 const on=(id,f)=>{const b=$(id);if(b)b.onclick=f};
 on('gh',()=>{ghost=!ghost;dirty=true;ui();$('gh').focus()});
 on('so',()=>{if(anim)return;tasks.forEach(k=>k.auto=1);const k=tasks.find(k=>!k.ok);if(k){home();finish(k,2200)}});
 on('rs',()=>{anim=null;const i=showEnd&&st.stage===4?0:st.stage;prep(i);home();dirty=true;ui()});
 on('nx',()=>{prep(st.stage+1);home();dirty=true;ui();document.querySelector('.panel').scrollTop=0;if(innerWidth<900)scrollTo({top:0,behavior:'smooth'})});
 on('see',()=>{mode('free');freeT=200;playing=-1;ui()});
 dirty=true}
function mode(m){if(st.mode===m)return;anim=null;drag=null;playing=0;if(m==='free'){freeT=st.t;st.mode=m;fly(20,0,1)}else{st.mode=m;home()}ui()}
$('mPlay').onclick=()=>mode('play');$('mFree').onclick=()=>mode('free');
const legend=()=>{$('leg').innerHTML=(ly.F?DATA.fos.map(f=>`<span><i style="background:${FOSC[f.id]}"></i>${f.n}</span>`).join(''):'')+(ly.B?'<span><i style="background:#ff6f91"></i>hřbet, dno vzniká</span><span><i style="background:#ffe14a"></i>subdukce, dno zaniká</span>':'')};
for(const k of'NMFB')$('ly'+k).onchange=e=>{ly[k]=e.target.checked?1:0;legend();dirty=true};
// ---------- vrtné jádro ----------
const core=$('core');core.innerHTML=ERA.map(e=>`<div class="seg${e[1]-e[0]>13?"":""}${e[4]&&e[1]-e[0]<25?" n":""}" style="--a:${e[0]/2};--w:${(Math.min(200,e[1])-e[0])/2};--c:${e[2]}">${e[4]}</div>`).join('')+[0,...S.map(s=>s.t1)].map(t=>`<div class="tick" style="--a:${t/2}">${t||'dnes'}</div>`).join('')+'<div class="bit" id="bit"></div>';const bit=$('bit');
let cd=false;const coreAt=e=>{const r=core.getBoundingClientRect(),u=innerWidth>=900?(e.clientY-r.top)/r.height:(e.clientX-r.left)/r.width;mode('free');playing=0;freeT=Math.max(0,Math.min(200,u*200));dirty=true;ui()};
core.addEventListener('pointerdown',e=>{cd=true;core.setPointerCapture(e.pointerId);coreAt(e)});core.addEventListener('pointermove',e=>{if(cd)coreAt(e)});core.addEventListener('pointerup',()=>cd=false);core.addEventListener('pointercancel',()=>cd=false);
// ---------- start ----------
let dpr=1;const size=()=>{dpr=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;dirty=true};
const obs=new ResizeObserver(size);
const start=d=>{d=d&&typeof d.stage==='number'?d:{};const i=Math.max(0,Math.min(4,d.stage|0));prep(i,Array.isArray(d.done)?d:null);if(d.mode==='free'){st.mode='free';freeT=+d.freeT||0}Object.assign(cam,{lo:S[i].cam[0],la:S[i].cam[1],z:S[i].cam[2]});legend();size();obs.observe(cv);ui();requestAnimationFrame(frame)};
const snap=()=>({stage:st.stage,mode:st.mode,freeT,done:tasks.map(k=>k.ok)});
window.claude?.hot?.snapshot?.(snap);
window.__sim={st,get tasks(){return tasks},get showEnd(){return showEnd},cam,pt:(v)=>pt(rot(view(),v)),rot,mul,P,B,S,go:i=>{prep(i);home();ui()}};
if(document.fonts)document.fonts.ready.then(()=>dirty=true);
if(window.claude?.hot?.ready)window.claude.hot.ready(start);else start(window.claude?.hot?.data);
}
