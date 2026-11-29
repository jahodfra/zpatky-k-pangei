const fs=require('fs'),vm=require('vm');
const c=vm.createContext({});vm.runInContext('var self=this,window=this,globalThis=this;'+fs.readFileSync('../d3.js'),c);
const d3=vm.runInContext('d3',c);
const rad=Math.PI/180;
const R=JSON.parse(fs.readFileSync('rot.json'));const T=[];for(let t=0;t<=200;t+=5)T.push(t);
const v=(lo,la)=>[Math.cos(la*rad)*Math.cos(lo*rad),Math.cos(la*rad)*Math.sin(lo*rad),Math.sin(la*rad)];
const ap=(q,p)=>{const[w,x,y,z]=q,[a,b,d]=p;const tx=2*(y*d-z*b),ty=2*(z*a-x*d),tz=2*(x*b-y*a);return[a+w*tx+y*tz-z*ty,b+w*ty+z*tx-x*tz,d+w*tz+x*ty-y*tx]};
const inv=q=>[q[0],-q[1],-q[2],-q[3]];
const dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],ang=(a,b)=>Math.acos(Math.max(-1,Math.min(1,dt(a,b))))/rad;
function load(p){const out=[];for(const f of fs.readFileSync(p,'utf8').split('<gml:featureMember>').slice(1)){
 const pid=+(f.match(/reconstructionPlateId>[\s\S]*?<gpml:value>(\d+)</)||[])[1];
 const tb=(f.match(/<gml:begin>[\s\S]*?<gml:timePosition[^>]*>([^<]+)</)||[])[1],te=(f.match(/<gml:end>[\s\S]*?<gml:timePosition[^>]*>([^<]+)</)||[])[1];
 const b=/Past/.test(tb)?9999:+tb,e=/Future/.test(te)?-1:+te;
 for(const m of f.matchAll(/<gml:exterior>[\s\S]*?<gml:posList[^>]*>([^<]*)/g)){const n=m[1].trim().split(/\s+/).map(Number),r=[];for(let i=0;i<n.length;i+=2)r.push([n[i+1],n[i]]);out.push({pid,b,e,r})}}
 return out}
function dp(r,tol){const P=r.map(p=>v(...p)),keep=new Uint8Array(r.length);let far=0,fd=0;for(let i=1;i<r.length-1;i++){const d=ang(P[0],P[i]);if(d>fd){fd=d;far=i}}
 const rec=(a,b)=>{if(b-a<2)return;const A=P[a],B=P[b],ab=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],L=dt(ab,ab)||1e-12;let m=0,mi=-1;for(let i=a+1;i<b;i++){const ai=[P[i][0]-A[0],P[i][1]-A[1],P[i][2]-A[2]];let s=Math.max(0,Math.min(1,dt(ai,ab)/L));const d=Math.hypot(ai[0]-s*ab[0],ai[1]-s*ab[1],ai[2]-s*ab[2]);if(d>m){m=d;mi=i}}
  if(m/rad>tol){keep[mi]=1;rec(a,mi);rec(mi,b)}};
 keep[0]=keep[far]=keep[r.length-1]=1;rec(0,far);rec(far,r.length-1);return r.filter((_,i)=>keep[i])}
const Q=20;
function prep(p,tol,minA){const o=[];let cnt={};for(const f of load(p)){if(f.e>0||f.b<5){cnt.skip=(cnt.skip||0)+1;continue}
 let r=f.r.slice();const L=r.length-1;if(ang(v(...r[0]),v(...r[L]))>.001)r.push(r[0]);
 r=dp(r,tol).map(p=>[Math.round(p[0]*Q)/Q,Math.round(p[1]*Q)/Q]);
 r=r.filter((p,i)=>!i||p[0]!==r[i-1][0]||p[1]!==r[i-1][1]);if(r.length<4)continue;r[r.length-1]=r[0];
 let a=d3.geoArea({type:'Polygon',coordinates:[r]});if(a>2*Math.PI){r.reverse();a=4*Math.PI-a}
 if(a/rad/rad<minA)continue;
 const ce=d3.geoCentroid({type:'Polygon',coordinates:[r]});if(f.pid>=5901&&f.pid<=5905){console.log(f.pid,ce.map(Math.round),f.b);f.pid=ce[0]>34+(28-ce[1])*.61&&ce[1]>12.4?503:701;f.b=9999}
 o.push({pid:f.pid,b:f.b,r,a,c:d3.geoCentroid({type:'Polygon',coordinates:[r]})})}
 console.log(p,o.length,o.reduce((s,f)=>s+f.r.length,0),cnt);return o}
const land=prep('dl/coast.gpml',.16,.18),shelf=prep('dl/z_ContinentalPolygons/ContinentalPolygons/shapes_continents.gpml',.35,1.2);
const MAIN={EUR:[301,20,52],NAM:[101,-95,45],GRN:[102,-42,72],SAM:[201,-58,-12],AFR:[701,20,5],ARB:[503,45,24],MDG:[702,47,-19],IND:[501,79,21],AUS:[801,134,-25],ANT:[802,60,-78]};
// blok = hlavní deska, vůči níž se úlomek hýbal nejméně (s přihlédnutím ke vzdálenosti)
const pids=[...new Set([...land,...shelf].map(f=>f.pid))];const info={};
for(const pid of pids){const fs_=[...land,...shelf].filter(f=>f.pid===pid);const big=fs_.sort((a,b)=>b.a-a.a)[0],p=v(...big.c);let best;
 for(const k in MAIN){const[m,lo,la]=MAIN[k];let s=0;for(const t of T){const q=ap(inv(R[t][m]),ap(R[t][pid],p));s+=ang(q,p)}s/=T.length;
  s+=ang(p,v(lo,la))*.12;if(m===pid)s=-1;if(!best||s<best[1])best=[k,s]}
 info[pid]={k:best[0],p,a:big.a,c:big.c}}
// ruční opravy podle geografie
const geo=(lo,la)=>{if(la>60&&lo>-74&&lo<-12)return'GRN';if(lo>-170&&lo<-50&&la>8)return'NAM';if(lo>-93&&lo<-30&&la<=12.5&&la>-58)return'SAM';if(la<-60)return'ANT';
 if(lo>105&&lo<116&&la>-11)return'EUR';if(lo>110&&la<-9&&la>-58)return'AUS';if(lo>129&&la<0&&la>-12)return'AUS';if(lo>42.5&&lo<51&&la<-11&&la>-27)return'MDG';if(lo>68&&lo<90&&la<29&&la>5)return'IND';if(lo>48&&lo<75&&la>29.5)return'EUR';if(lo>34+(28-la)*.61&&lo<60&&la>12.4&&la<32)return'ARB';if(lo>105&&lo<125&&la<-5&&la>-11)return'EUR';
 if(lo>-19&&lo<52&&la<36&&la>-36)return'AFR';if(lo>-26&&lo<190&&la>-11)return'EUR';return null};
for(const p in info){const g=geo(...info[p].c);if(g&&g!==info[p].k){if(info[p].a/rad/rad>8)console.log('přepis',p,info[p].k,'->',g,info[p].c.map(Math.round),Math.round(info[p].a/rad/rad));info[p].k=g}}
for(const k in MAIN)info[MAIN[k][0]].k=k;
// Tibetské bloky: model je kvůli zkracování kůry rozestupuje už před 25 mil. let, což by vypadalo jako moře.
// Do 100 mil. let je proto držíme u Eurasie, pak plynule přejdou k modelu (140 mil. let).
for(const p in info){const[lo,la]=info[p].c;if(info[p].k==='EUR'&&+p!==301&&lo>66&&lo<105&&la>27.5&&la<41){console.log('tibet',p);for(const t of T){const E=R[t][301],u=Math.max(0,Math.min(1,(t-100)/40));let q=R[t][p];if(E.reduce((a,x,i)=>a+x*q[i],0)<0)q=q.map(n=>-n);q=E.map((x,i)=>x*(1-u)+q[i]*u);const l=Math.hypot(...q);R[t][p]=q.map(n=>n/l)}}}
// sloučit desky se stejným pohybem
const cl=[];for(const k in MAIN)cl.push({id:MAIN[k][0],k});
const same=(a,b,k)=>{for(const t of T){for(const p of[v(...MAIN[k].slice(1)),info[a].p,info[b].p])if(ang(ap(R[t][a],p),ap(R[t][b],p))>.35)return false}return true};
for(const pid of pids.sort((a,b)=>info[b].a-info[a].a)){if(cl.some(x=>x.id===pid))continue;const k=info[pid].k;const h=cl.find(x=>x.k===k&&same(x.id,pid,k));if(h)info[pid].cl=cl.indexOf(h);else{info[pid].cl=cl.length;cl.push({id:pid,k})}}
cl.forEach((x,i)=>info[x.id].cl=i);
console.log('shluky',cl.length);
const enc=r=>{const o=[];let px=0,py=0;for(const[x,y]of r.slice(0,-1)){const a=Math.round(x*Q),b=Math.round(y*Q);o.push(a-px,b-py);px=a;py=b}return o};
const plates=cl.map((x,i)=>{const g=(L)=>{const m={};for(const f of L)if(info[f.pid].cl===i){const b=f.b>=200?0:f.b;(m[b]??=[]).push(enc(f.r))}return Object.entries(m).map(([b,r])=>[+b,r])};
 let pv=null;const q=T.map(t=>{let q=R[t][x.id];if(pv&&q[0]*pv[0]+q[1]*pv[1]+q[2]*pv[2]+q[3]*pv[3]<0)q=q.map(n=>-n);pv=q;return q.map(n=>Math.round(n*1e4))}).flat();
 return{id:x.id,k:x.k,q,land:g(land),shelf:g(shelf)}});
// pohoří
const mtn=[
 ['Himálaj',[[74,34.5],[77,32.3],[79.5,30.6],[82,29.3],[84.5,28.4],[87,27.9],[90,27.9],[93,28.1],[95.5,29.2]],[[0,1],[25,.85],[40,.4],[52,0]],1.0],
 ['Tibet',[[80,34.5],[84,34.5],[88,34],[92,34]],[[0,.6],[25,.5],[40,.2],[52,0]],.9],
 ['Zagros',[[46,34.4],[48,32.8],[50.2,31.2],[52.2,29.7],[54.5,28.2]],[[0,.7],[10,.4],[25,0]],.9],
 ['Alpy',[[7,45.6],[9.3,46.5],[11.5,46.9],[14,47.2]],[[0,.75],[20,.6],[40,.25],[65,0]],.85],
 ['Pyreneje',[[-.6,42.7],[1.2,42.6]],[[0,.5],[30,.55],[65,.1],[80,0]],.7],
 ['Kavkaz',[[41,43.4],[43.5,42.8],[46,42.1]],[[0,.7],[15,.3],[35,0]],.8],
 ['Atlas',[[-7,31.5],[-4.5,32.6],[-1,33.8],[3,35]],[[0,.5],[30,.2],[60,0],[180,0],[200,.35]],.75],
 ['Andy',[[-78.5,-1.5],[-77.5,-7],[-75.5,-11.5],[-72,-15],[-68.5,-18],[-67.5,-22],[-68.5,-26.5],[-70,-31],[-70.5,-35.5],[-71.5,-40.5],[-72.8,-46],[-75.5,5]],[[0,.95],[15,.65],[30,.42],[60,.3],[100,.22],[200,.15]],.95],
 ['Skalnaté hory',[[-121,55],[-117.5,51.5],[-114,48],[-110.5,44.5],[-107,40.5],[-106,37]],[[0,.75],[30,.75],[60,.8],[80,.4],[110,.15],[150,0]],.95],
 ['Kordillery',[[-150,62.5],[-143,61.2],[-135,59.5],[-128,55.5],[-120.5,46.5],[-119,38]],[[0,.75],[30,.45],[80,.4],[150,.25],[200,.1]],.85],
 ['Appalačské pohoří',[[-84,35.2],[-81.5,37],[-79,39.2],[-76,41.3],[-72,44],[-68,46.5],[-57.5,49.5]],[[0,.28],[60,.35],[120,.5],[200,.85]],.85],
 ['Skandinávské hory',[[7.5,60.6],[9,62.2],[14,65.5],[18,68]],[[0,.4],[50,.4],[120,.5],[200,.75]],.8],
 ['Ural',[[58.5,54],[59,57.5],[59.8,61.5],[64,66]],[[0,.3],[80,.38],[200,.7]],.8],
 ['Velké předělové pohoří',[[148.3,-36.3],[150.3,-33],[151.5,-29.5],[148.5,-24],[145.5,-18.5]],[[0,.32],[60,.38],[90,.3],[130,.1]],.8],
 ['Transantarktické hory',[[162,-77.5],[168,-83],[-160,-85.5],[-80,-84]],[[0,.6],[30,.6],[55,.25],[80,0]],.9],
 ['Kapské vrásy',[[19.3,-33.2],[21.8,-33.4],[24.5,-33.7]],[[0,.3],[100,.4],[200,.65]],.7],
 ['Ještěrčí hory',[[-62,-38]],[[0,.22],[100,.35],[200,.6]],.7],
 ['Jižní Alpy',[[169,-44.2],[171.5,-43]],[[0,.6],[10,.4],[25,0]],.7],
 ['Ethiopská vysočina',[[38.5,9.5],[39,12.5]],[[0,.5],[20,.4],[32,0]],.75],
].filter(m=>m[0]!=='Ještěrčí hory');
const pin=(pt)=>{let h=land.find(f=>d3.geoContains({type:'Polygon',coordinates:[f.r]},pt));if(!h){h=land.slice().sort((a,b)=>d3.geoDistance(a.c,pt)-d3.geoDistance(b.c,pt))[0];console.log('mimo',pt,h.pid)}return info[h.pid].cl};
const fixed={'Himálaj':'EUR','Tibet':'EUR'};
const mout=mtn.map(([n,pts,h,s])=>({n,h,s,p:pts.map(p=>[p[0],p[1],pin(p)])}));
const fos=[
 ['mes','Mesosaurus',[[-51,-24],[-53,-29],[-55,-26],[18,-25],[17,-29],[21,-27]]],
 ['cyn','Cynognathus',[[-64,-29],[-60,-30],[-68,-31],[20,-19],[25,-17],[28,-22]]],
 ['lys','Lystrosaurus',[[28,-29],[31,-26],[33,-18],[80,21],[83,23],[165,-84],[-175,-85],[150,-82]]],
 ['glo','Glossopteris',[[-60,-35],[-66,-41],[24,-32],[36,-14],[46,-21],[78,17],[77,24],[60,-72],[20,-78],[-120,-84],[100,-72],[125,-30],[145,-27],[149,-31],[118,-25]]]
].map(([id,n,p])=>({id,n,p:p.map(p=>[p[0],p[1],pin(p)])}));
// hranice desek
const PB=JSON.parse(fs.readFileSync('pb.json'));const pb={};
for(const t in PB){const o={r:[],s:[]};for(const f of PB[t].features){const ty=f.properties.type;const k=ty==='MidOceanRidge'?'r':ty==='SubductionZone'?'s':null;if(!k)continue;
 const G=f.geometry,ls=G.type==='MultiLineString'?G.coordinates:[G.coordinates];for(const l of ls){if(l.length<2)continue;const P=l.map(p=>v(...p));
  const s=dpl(l,.5);const e=[];let px=0,py=0;for(const[x,y]of s){const a=Math.round(x*5),b=Math.round(y*5);e.push(a-px,b-py);px=a;py=b}o[k].push(e)}}pb[t]=o}
function dpl(l,tol){const P=l.map(p=>v(...p)),keep=l.map(()=>0);keep[0]=keep[l.length-1]=1;const rec=(a,b)=>{if(b-a<2)return;const A=P[a],B=P[b],ab=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],L=dt(ab,ab)||1e-12;let m=0,mi;for(let i=a+1;i<b;i++){const ai=[P[i][0]-A[0],P[i][1]-A[1],P[i][2]-A[2]];const s=Math.max(0,Math.min(1,dt(ai,ab)/L));const d=Math.hypot(ai[0]-s*ab[0],ai[1]-s*ab[1],ai[2]-s*ab[2]);if(d>m){m=d;mi=i}}if(m/rad>tol){keep[mi]=1;rec(a,mi);rec(mi,b)}};rec(0,l.length-1);return l.filter((_,i)=>keep[i])}
const js='// Vygenerováno ze zveřejněného modelu Merdith et al. 2021 (GPlates, CC BY 4.0)\nconst DATA={step:5,q:20,\nplates:[\n'+plates.map(p=>JSON.stringify(p)).join(',\n')+'],\nmtn:[\n'+mout.map(p=>JSON.stringify(p)).join(',\n')+'],\nfos:'+JSON.stringify(fos)+',\npb:{\n'+Object.entries(pb).map(([t,o])=>t+':'+JSON.stringify(o)).join(',\n')+'}};\n';
fs.writeFileSync('../data.js',js);console.log(js.length,JSON.stringify(pb).length);
