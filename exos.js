// Illustrations d'exercices : un mannequin articulé, dessiné par le code.
// Chaque scène donne deux positions (a : départ, b : arrivée) ; coudes et genoux sont calculés.
const EXOS=(()=>{
const C={hair:'#40271a',iron:'#7b5a43',pad:'#a07a5b',frame:'#c6ad90',hi:'#c19c7c',pl:'#a98d72'};
const L={t:48,ua:27,fa:25,th:40,sh:40};
const rad=d=>d*Math.PI/180,lerp=(a,b,k)=>a+(b-a)*k,mix=(a,b,k)=>a===undefined?b:b===undefined?a:Array.isArray(a)?a.map((v,i)=>typeof v==='number'?lerp(v,b[i],k):v):typeof a==='number'?lerp(a,b,k):a;
const f1=n=>n.toFixed(1);
/* ---- pinceau : dessine et mesure ---- */
function brush(){const geo=[];let o='',x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const ext=(x,y,r)=>{x0=Math.min(x0,x-r);y0=Math.min(y0,y-r);x1=Math.max(x1,x+r);y1=Math.max(y1,y+r)};
 return{geo,get out(){return o},get box(){return[x0,y0,x1,y1]},ext,
 l(a,b,w,c){ext(...a,w/2);ext(...b,w/2);const d=`M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}`;geo.push({d});o+=`<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`},
 // tube coudé
 pl(P,w,c){P.forEach(p=>ext(...p,w/2));const d='M'+P.map(p=>p.map(f1).join(' ')).join('L');geo.push({d});o+=`<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`},
 c(p,r,c,s){ext(...p,r);geo.push({cx:f1(p[0]),cy:f1(p[1])});o+=`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" fill="${c}"${s?` stroke="${s}" stroke-width="2"`:''}/>`},
 e(p,rx,ry,a,c){geo.push({cx:f1(p[0]),cy:f1(p[1]),transform:`rotate(${f1(a)} ${f1(p[0])} ${f1(p[1])})`});o+=`<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(rx)}" ry="${f1(ry)}" transform="rotate(${f1(a)} ${f1(p[0])} ${f1(p[1])})" fill="${c}"/>`},
 poly(P,c){P.forEach(p=>ext(...p,1));const d=`M${P.map(p=>p.map(f1).join(' ')).join('L')}Z`;geo.push({d});o+=`<path d="${d}" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>`},
 raw(t){const m=t.match(/transform="([^"]+)/);if(m)geo.push({transform:m[1]});o+=t},
 // contour lisse fermé passant par les points
 sm(P,c,st,w=.9){P.forEach(p=>ext(...p,1));const n=P.length;let d='M'+P[0].map(f1).join(' ');for(let i=0;i<n;i++){const a=P[(i+n-1)%n],b=P[i],q=P[(i+1)%n],e=P[(i+2)%n];d+=`C${f1(b[0]+(q[0]-a[0])/6)} ${f1(b[1]+(q[1]-a[1])/6)} ${f1(q[0]-(e[0]-b[0])/6)} ${f1(q[1]-(e[1]-b[1])/6)} ${f1(q[0])} ${f1(q[1])}`}geo.push({d:d+'Z'});o+=`<path d="${d}Z" fill="${c}"${st?` stroke="${st}" stroke-width="${w}" stroke-linejoin="round"`:''}/>`},
 // trait fin de définition
 ln(P,c,w=.9){let d='M'+P[0].map(f1).join(' ');for(let i=0;i<P.length-1;i++){const a=P[i-1]||P[i],b=P[i],q=P[i+1],e=P[i+2]||q;d+=`C${f1(b[0]+(q[0]-a[0])/6)} ${f1(b[1]+(q[1]-a[1])/6)} ${f1(q[0]-(e[0]-b[0])/6)} ${f1(q[1]-(e[1]-b[1])/6)} ${f1(q[0])} ${f1(q[1])}`}geo.push({d});o+=`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`}}}
/* ---- articulations ---- */
function ik(a,t,l1,l2,s){let dx=t[0]-a[0],dy=t[1]-a[1],d=Math.hypot(dx,dy)||.01;const M=l1+l2-.5,m=Math.abs(l1-l2)+1;if(d>M){dx*=M/d;dy*=M/d;d=M}else if(d<m){dx*=m/d;dy*=m/d;d=m}
 // le membre se tend en douceur : sans cela le coude ou le genou claque en fin d'extension
 const c=M*.94,q=d>c?c+M*.06*(1-Math.exp(-(d-c)/(M*.06))):d,z=d/q,g=(l1*l1-l2*l2+q*q)/(2*q),p=g*z,h=Math.sqrt(Math.max(0,l1*l1-g*g)),ux=dx/d,uy=dy/d;return{j:[a[0]+ux*p+uy*h*s,a[1]+uy*p-ux*h*s],e:[a[0]+dx,a[1]+dy]}}
const pol=(p,a,l)=>[p[0]+Math.sin(rad(a))*l,p[1]+Math.cos(rad(a))*l];
const up=(p,a,l)=>[p[0]+Math.sin(rad(a))*l,p[1]-Math.cos(rad(a))*l];
function joints(P){
 const H=P.H,S=up(H,P.t,L.t),R=[S[0]+Math.cos(rad(P.t))*(P.sh||0),S[1]+Math.sin(rad(P.t))*(P.sh||0)],hd=up(S,P.t+(P.hd||0),17),rel=q=>[S[0]-Math.sin(rad(P.t))*q[0]+Math.cos(rad(P.t))*q[1],S[1]+Math.cos(rad(P.t))*q[0]+Math.sin(rad(P.t))*q[1]];
 const arm=(h,el,fa,s)=>{if(Array.isArray(h)&&h[2]==='r')h=rel(h);if(fa!==undefined)return{E:el,A:pol(el,fa,L.fa)};if(el)return{E:el,A:h};const r=ik(R,h,L.ua,L.fa,-(s??1));return{E:r.j,A:r.e}};
 const leg=(f,kn,sa,s)=>{if(sa!==undefined)return{K:kn,F:pol(kn,sa,L.sh)};if(kn)return{K:kn,F:f};const r=ik(H,f,L.th,L.sh,s??1);return{K:r.j,F:r.e}};
 return{H,S,R,w:P.w||0,hd,rel,...arm(P.h,P.el,P.fa,P.es),...leg(P.f,P.kn,P.sa,P.ks),n:P.h2||P.fa2!==undefined?arm(P.h2,P.el2,P.fa2,P.es2):null,g:P.f2||P.kn2?leg(P.f2,P.kn2,P.sa2,P.ks2):null}}
/* ---- mannequin en plaques, assorti à la silhouette du suivi ---- */
/* points : [position le long du segment, écart vers l'avant] */
const Z={
 bras:[[-.2,4],[-.08,8],[.14,9],[.34,7.6],[.5,8.4],[.66,8],[.84,5.4],[1,4.7],[1.08,1],[1,-4.4],[.84,-5],[.62,-7.6],[.42,-8.8],[.2,-8.2],[-.02,-8.6],[-.2,-5]],
 avant:[[-.1,0],[-.02,4.4],[.16,6.8],[.34,6.4],[.6,4.2],[.86,3],[1.02,2.9],[1.02,-2.8],[.8,-3.2],[.5,-4.8],[.22,-6.1],[.02,-4.8]],
 cuisse:[[-.2,2],[-.06,9],[.15,11.8],[.4,12.6],[.62,11.4],[.8,9],[.92,7.6],[1.04,6],[1.08,0],[1.02,-5.6],[.86,-6.2],[.66,-8.6],[.42,-10.8],[.18,-12],[-.06,-12],[-.22,-6]],
 jambe:[[-.1,0],[-.02,6.4],[.1,6.4],[.24,5.6],[.55,4.8],[.85,3.7],[1.03,3.8],[1.04,-3.6],[.84,-3.6],[.66,-5],[.5,-8],[.32,-10],[.17,-9],[.04,-5.8]],
 torse:[[-.16,4],[-.06,9],[.12,8.8],[.34,9],[.54,10],[.64,12.6],[.78,15],[.92,13.2],[1.04,7.6],[1.18,5],[1.24,0],[1.17,-4.6],[1.05,-8],[.92,-12.4],[.76,-13.2],[.56,-10.8],[.36,-8],[.2,-8.2],[.04,-11],[-.1,-11],[-.18,-5]]};
const PL={
 bras:[['tri',[[.2,-7.2],[.42,-7.7],[.62,-6.5],[.86,-4],[.97,-3.4],[.93,-.7],[.62,-.8],[.47,-1],[.4,-4]]],['bi',[[.36,3.8],[.48,7.3],[.62,7.2],[.8,4.7],[.95,3.4],[.92,.7],[.62,.6],[.48,.6]]],['ep',[[-.2,-5],[-.17,4],[.02,7.8],[.2,7],[.36,2.6],[.45,-.8],[.34,-4.6],[.14,-7.2],[-.06,-7.6]]]],
 avant:[['av',[[.03,3.2],[.17,5.7],[.34,5.3],[.6,3.2],[.94,1.9],[.92,.6],[.5,.7],[.12,.5]]],['av',[[.05,-3.6],[.22,-5],[.5,-3.7],[.94,-1.8],[.92,-.5],[.5,-.5],[.12,-.7]]]],
 cuisse:[['isch',[[.31,-9.9],[.46,-9.4],[.68,-7.2],[.93,-4.8],[.92,-2.6],[.62,-2.8],[.36,-3.2],[.27,-6]]],['quad',[[.13,2.4],[.4,3.8],[.7,3.4],[.92,1.7],[.9,-1.3],[.6,-1.5],[.36,-1.8],[.2,-1]]],['quad',[[.16,10.4],[.4,11.4],[.62,10.2],[.8,7.8],[.93,5.8],[.94,3.2],[.72,4.9],[.4,5.2],[.18,4.4]]],[0,[[-.12,2],[-.04,7.8],[.09,9.8],[.11,4.6],[.05,1.2]]],['fess',[[-.22,-4],[-.12,-10.4],[.06,-11],[.23,-10.3],[.24,-6],[.12,-1.6],[-.1,0]]]],
 jambe:[[0,[[.08,5],[.24,4.4],[.55,3.6],[.92,2.6],[.92,.6],[.5,.7],[.1,.8]]],['mol',[[.06,-5],[.18,-7.9],[.33,-8.8],[.5,-6.8],[.62,-4.2],[.58,-.9],[.3,-.6],[.08,-.6]]],['mol',[[.65,-.8],[.68,-3.7],[.92,-2.5],[.92,-.8]]]],
 torse:[['dos',[[.35,-4],[.38,-6.8],[.56,-9.6],[.74,-11.8],[.87,-11.2],[.9,-5],[.8,-1.4],[.6,-1.2],[.46,-2.4]]],['lomb',[[0,-3.8],[.04,-9.4],[.2,-7],[.33,-6.8],[.33,-4],[.18,-3.6]]],['trap',[[.91,-10.6],[1.04,-6.8],[1.2,-3.8],[1.21,-1],[1.08,-1.2],[.94,-4]]],['abs',[[0,2.2],[.02,-2.2],[.2,-2.4],[.4,-1.8],[.56,-.2],[.57,2.4],[.4,2.4],[.2,2.2]]],['abs',[[.02,3.6],[.02,7.6],[.14,7.6],[.14,3.6]]],['abs',[[.165,3.6],[.165,7.7],[.285,7.8],[.285,3.6]]],['abs',[[.31,3.7],[.31,7.9],[.43,8.3],[.43,3.7]]],['abs',[[.455,3.7],[.455,8.4],[.56,9],[.56,3.7]]],['pec',[[.6,3],[.6,10],[.7,13],[.82,13.6],[.95,9.4],[.98,3.4],[.87,.2],[.7,.2]]]]};
const D={base:'#dcba90',off:'#40271a',far:'#cfb08a',foff:'#6d4d38',on:'#ff8220'};
const at=(a,b,s=1)=>{const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;return([q,o])=>[a[0]+dx*q+dy/d*o*s,a[1]+dy*q-dx/d*o*s]};
const hx=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(lerp(parseInt(a.substr(i,2),16),parseInt(b.substr(i,2),16),k)).toString(16).padStart(2,'0')).join('');
// un segment : la forme claire, puis ses plaques ; far = membre au second plan
function seg(B,f,k,on,far,only){const b=far?D.far:D.base;if(!only)B.sm(Z[k].map(f),b,b,1.6);for(const[m,P]of PL[k])if(!only||m===only)B.sm(P.map(f),!far&&m&&on(m)?D.on:far?D.foff:D.off,b,1)}
function shoe(B,F,T,far){const f=at(F,T),d=Math.hypot(T[0]-F[0],T[1]-F[1])||1,b=far?D.far:D.base;B.sm([[-5,1],[-4.5,5],[1,6],[6,3.8],[12,1.8],[16.5,-1.2],[16,-4.4],[6,-4.4],[-3,-4.8],[-6,-3]].map(([q,o])=>f([q/d,o])),far?D.foff:D.off,b,1.8)}
/* de profil, tourné vers la droite */
function side(B,P,sc){
 const J=joints(P),on=m=>sc.m.includes(m),{S,H,E,A,K,F}=J;
 const leg=(K,F,toe,far)=>{const a=toe?0:P.ft??0,T=toe||[F[0]+Math.cos(rad(a))*13,F[1]+Math.sin(rad(a))*13+3];shoe(B,[F[0],F[1]+1],T,far);seg(B,at(K,F),'jambe',on,far);seg(B,at(H,K),'cuisse',on,far)};
 const arm=(E,A,far)=>{seg(B,at(E,A),'avant',on,far);seg(B,at(J.R,E),'bras',on,far)};
 const fist=(p,E,far)=>{const f=at(E,p),d=Math.hypot(p[0]-E[0],p[1]-E[1])||1;B.sm([[1-3/d,3],[1+2/d,4.4],[1+6/d,3],[1+6.4/d,-2],[1+3/d,-4],[1-3/d,-3]].map(f),far?D.foff:D.off,far?D.far:D.base,1.3)};
 if(J.g)leg(J.g.K,J.g.F,P.toe2,1);
 if(J.n){arm(J.n.E,J.n.A,1);fist(J.n.A,J.n.E,1);sc.far?.(B,J)}
 sc.mid?.(B,J);
 // tête sans visage, de profil
 {const a=P.t+(P.hd||0),u=[Math.sin(rad(a)),-Math.cos(rad(a))],r=[-u[1],u[0]],h=J.hd,g=([x,y])=>[h[0]+r[0]*x+u[0]*y,h[1]+r[1]*x+u[1]*y],nk=at(S,h);
  B.sm([[-.2,6],[.3,5.4],[.8,4.8],[.9,0],[.8,-5],[.3,-5.8],[-.2,-7]].map(([q,o])=>nk([q,-o])),D.base,D.base,1);
  B.sm([[.12,3.4],[.4,3.6],[.66,2.2],[.7,-1.4],[.44,-1.6],[.16,-.6]].map(([q,o])=>nk([q,-o])),on('cou')?D.on:D.off,D.base,1);
  B.sm([[-9,1],[-8.2,7],[-3,11],[3.4,10.6],[7.6,6.8],[8.8,1.4],[8.4,-4],[6.8,-8.8],[3,-9.4],[-2,-6.8],[-6.8,-4.6]].map(g),D.base,D.base,1)}
 const t=at(H,S),f=([q,o])=>t([q,-o]);seg(B,f,'torse',on);
 leg(K,F,P.toe,0);sc.pre?.(B,J);arm(E,A,0);sc.eq?.(B,J);fist(A,E,0)}
/* de face, ou de dos quand le dos travaille */
function face(B,P,sc){
 const on=m=>sc.m.includes(m),X=120,s=P.s,hy=s+(P.hy??46),back=on('dos')||on('trap')&&!on('ep'),r=hy-s-46,kn=P.k??[12,hy+38],an=P.f??[13,hy+76],c=m=>m&&on(m)?D.on:D.off;
 const sd=i=>q=>[X+i*q[0],q[1]],both=(P,k)=>{for(const i of[-1,1])B.sm(P.map(([x,y])=>[X+i*x,s+y]),k,D.base,1)},half=P=>B.sm([...P,...[...P].reverse().map(([x,y])=>[-x,y])].map(([x,y])=>[X+x,s+y]),D.base,D.base,1.4);
 for(const i of[-1,1]){const q=sd(i),K=q(kn),F=q(an),H=q([9,hy]),g=at(K,F,-i),f=at(H,K,-i),pl=(f,L)=>L.forEach(([m,P])=>B.sm(P.map(f),c(m),D.base,1));
  B.sm([[-4.4,2],[-3.8,6],[-3.4,10.5],[0,12.6],[4.6,11.6],[5.6,7],[4.2,2]].map(([x,y])=>[F[0]+i*x,F[1]+y]),D.off,D.base,1.8);
  B.sm([[-.08,0],[0,6.2],[.12,6.8],[.32,8.6],[.55,6.4],[.8,4.2],[1.03,4],[1.03,-3.8],[.8,-4],[.56,-5.8],[.34,-7.8],[.14,-6.4],[0,-6]].map(g),D.base,D.base,1.4);
  pl(g,[[back?'mol':0,[[.1,2],[.2,5.8],[.33,7.2],[.55,5],[.9,2.7],[.9,.8],[.4,.7]]],[back?'mol':0,[[.12,-1],[.22,-5],[.35,-6.5],[.56,-4.5],[.88,-2.6],[.88,-.7],[.4,-.6]]]]);
  B.sm([[-.1,0],[0,9],[.2,11.6],[.45,12],[.7,10],[.88,7.4],[1.02,6.6],[1.06,0],[1,-6.4],[.86,-7.6],[.72,-9.2],[.5,-9.2],[.25,-8.4],[0,-7]].map(f),D.base,D.base,1.4);
  pl(f,back?[['isch',[[.33,9.9],[.55,9.9],[.88,6],[.9,1.2],[.6,.9],[.34,1]]],['isch',[[.33,-7],[.6,-7.8],[.88,-5.8],[.92,-.4],[.6,-.5],[.34,-.4]]]]:[['add',[[.08,-1.8],[.26,-2.4],[.42,-3.4],[.5,-7.8],[.3,-7.6],[.1,-6]]],['quad',[[.1,7],[.2,10.3],[.45,10.8],[.7,8.9],[.9,6],[.87,3.6],[.6,6],[.3,5.8]]],['quad',[[.04,1.6],[.2,4.8],[.5,5],[.78,3.4],[.87,.8],[.66,-1.2],[.3,-1.6],[.08,-.8]]],['quad',[[.48,-3],[.66,-2],[.92,0],[.95,-3],[.85,-6.4],[.67,-7.8],[.52,-7]]]]);
  if(!back&&on('add'))pl(f,[['add',[[.08,-.6],[.35,-1.4],[.78,-2],[.84,-7],[.5,-8.8],[.2,-8]]]]);if(!back&&on('fess'))pl(f,[['fess',[[-.12,3.4],[-.06,9],[.16,11],[.46,11.2],[.4,6.6],[.14,4.6]]]])}
 // haut du corps, qui peut s'incliner
 if(P.tilt!==undefined)B.raw(`<g transform="rotate(${f1(P.tilt)} ${X} ${hy-6})">`);
 half([[0,-14],[6.4,-13],[6.8,-6],[13,-1.6],[20,1.5],[23,8],[21,15],[20,23],[15,34+r*.6],[13.8,40+r],[16,47+r],[0,50+r]]);
 half([[0,-30.500],[5.400,-29.500],[8.800,-24],[8.800,-18],[7.200,-12],[3.800,-8.400],[0,-8]]);
 for(const i of[-1,1])B.sm([[8,-20],[10.2,-20.6],[10,-16.4],[7.8,-15]].map(([x,y])=>[X+i*x,s+y]),D.base,D.base,.8);
 if(back){both([[.8,-7],[5.400,-6.400],[13,-1.400],[17.500,1.800],[9,9],[3.400,20],[.8,25]],c('trap'));both([[9.500,10],[17,5],[20,10],[18.500,14],[9,14.500]],c('dos'));both([[5,18.500],[8.500,16],[19,15.500],[18.800,23],[13.600,33+r*.5],[6,37+r],[3.800,30]],c('dos'));both([[.8,28],[2.600,31],[5.200,39+r],[.8,41+r]],c('lomb'));both([[.8,42+r],[7,40+r],[14,41.500+r],[16.500,48+r],[14,57+r],[6,58+r],[.8,55+r]],c('fess'))}
 else{both([[1,-10],[4.400,-12],[5.400,-7],[1.600,-1]],D.off);both([[6.600,-5],[13,-1.600],[8,1.600],[4,1]],c('trap'));both([[.9,3.600],[6,2.600],[14,3.200],[19.400,7.600],[18.600,13],[12.600,17.600],[5,18],[.9,16.200]],c('pec'));
  for(const[y,h]of[[19.500,4.800],[25.200,5],[31.100,5]])both([[.9,y],[6,y],[7.400,y+h/2],[6.600,y+h],[.9,y+h]],c('abs'));both([[.9,37],[6.600,37],[6,42+r],[2.600,48+r],[.9,48.600+r]],c('abs'));both([[9,24],[12.600,26],[13,33],[12.400,39+r],[14,44+r],[8,46+r],[8.200,36]],c('abs'));for(const y of[18.500,21.800])both([[10,y+2],[18.600,y-1.600],[18,y+1],[10.600,y+4.400]],D.off);
  both([[14.600,42+r],[17,47+r],[17.500,54+r],[13.600,49+r]],on('fess')?D.on:D.off)}
 for(const i of[-1,1]){const q=sd(i),S=q([20,s+4+(P.sy||0)]),E=q(P.e),A=q(P.h),d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  seg(B,at(E,A,-i),'avant',on);seg(B,at(S,E,-i),'bras',on)}
 const q=i=>sd(i)(P.h);sc.eq?.(B,{l:q(-1),r:q(1),P,X,s,hy});for(const i of[-1,1]){const p=q(i);B.sm([[-3.600,-3],[0,-4.400],[3.800,-3],[4.200,1.400],[1.600,4.400],[-2.600,4],[-4.200,1]].map(([x,y])=>[p[0]+x,p[1]+y]),D.off,D.base,1.3)}
 if(P.tilt!==undefined)B.raw('</g>')}
/* ---- matériel ---- */
const disc=(B,p,r=17)=>{B.c(p,r,C.iron);B.c(p,r*.62,'#9a785d');B.c(p,3,'#e0c19a')};
const db=(B,p,a=0)=>{const d=[Math.cos(rad(a))*9,Math.sin(rad(a))*9],x=[p[0]-d[0],p[1]-d[1]],y=[p[0]+d[0],p[1]+d[1]];B.l(x,y,3.4,C.iron);const n=[-d[1]/9*4,d[0]/9*4];for(const z of[x,y])B.l([z[0]-n[0],z[1]-n[1]],[z[0]+n[0],z[1]+n[1]],6.5,C.iron)};
const cable=(B,a,b)=>{B.l(a,b,1.6,C.hair)};
const pad=(B,a,b,w=8)=>B.l(a,b,w,C.pad),fr=(B,a,b,w=5)=>B.l(a,b,w,C.frame);
const tool=(k,o={})=>(B,J)=>{const p=J.A;if(k==='bar')disc(B,p,o.r);else if(k==='db')db(B,p,o.a||0);else if(k==='cable'){cable(B,o.at,p);B.l([p[0]-3,p[1]-4],[p[0]+3,p[1]+4],4,C.iron)}else if(k==='lever'){fr(B,o.at,p,5);B.l([p[0],p[1]-5],[p[0],p[1]+5],5,C.iron)}};
const fbar=(w,plate)=>(B,{l,r})=>{const y=l[1];B.l([l[0]-w,y],[r[0]+w,y],3.4,C.iron);if(plate)for(const x of[l[0]-w+4,r[0]+w-4])B.l([x,y-13],[x,y+13],6,C.iron)};
// banc : dossier le long du dos, assise sous les hanches
const seat=(P,o={})=>B=>{const n=[-Math.cos(rad(P.t))*15,-Math.sin(rad(P.t))*15],a=[P.H[0]+n[0],P.H[1]+n[1]],b=up(a,P.t,o.h??58);if(!o.nb){fr(B,[lerp(a[0],b[0],.45),lerp(a[1],b[1],.45)],[lerp(a[0],b[0],.45)-(o.dx||0),158]);pad(B,a,b)}
 if(!o.flat){fr(B,[P.H[0]+6,P.H[1]+16],[P.H[0]+6,158]);pad(B,[P.H[0]-8,P.H[1]+15],[P.H[0]+(o.w??24),P.H[1]+15])}};
const flat=B=>{fr(B,[62,122],[62,158]);fr(B,[128,122],[128,158]);pad(B,[46,122],[140,122])};
/* ---- machines ----
   Bâti clair, garnitures brunes, pièces mobiles foncées. Tout ce qui bouge tourne autour d'un vrai pivot,
   et la charge monte avec l'effort : colonne de poids (st) ou disques (pl), selon le nom de l'exercice. */
const wheel=(B,p,r=5.5)=>{B.c(p,r,C.iron);B.c(p,r*.38,'#e0c19a')};
const spin=(o,p,d)=>{const c=Math.cos(d),n=Math.sin(d),x=p[0]-o[0],y=p[1]-o[1];return[o[0]+x*c-y*n,o[1]+x*n+y*c]};
const cush=(B,a,b,w=11)=>{B.l(a,b,w,C.pad);const d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[(b[1]-a[1])/d*w*.2,-(b[0]-a[0])/d*w*.2];B.l([a[0]+n[0],a[1]+n[1]],[b[0]+n[0],b[1]+n[1]],1.5,C.hi)};
const roll=(B,p,r=6.5)=>{B.c(p,r,C.pad);B.c(p,r*.4,C.hi)};
const tube=(...P)=>B=>B.pl(P,6,C.frame);
const base=(x0,x1)=>B=>{B.l([x0,158],[x1,158],6,C.frame)};
const plates=(B,x,w,hw,lift)=>{B.l([x,150-7*7],[x,152],1.6,C.hi);for(let i=0;i<8;i++){const y=150-i*7-(i>3?w*lift:0);B.l([x-hw,y],[x+hw,y],5.2,i>3?C.iron:C.pl)}};
const stack=(x,o={})=>(B,P)=>{if(LD==='pl'&&!o.keep)return;const t=o.top??34;B.pl([[x-12,158],[x-12,t],[x+12,t],[x+12,158]],4.5,C.frame);B.l([x,t+4],[x,122-P.w*(o.lift??24)],1.5,C.hair);plates(B,x,P.w,6,o.lift??24);wheel(B,[x,t+2],4.5)};
// tour à poulie : le chariot porte la poulie du côté de l'athlète
const col=(x,y=-14,dir=1)=>(B,P)=>{const X=x+dir*20,t=Math.min(-22,y-8);stack(X,{top:t,keep:1,lift:30})(B,P);B.l([X-dir*12,y],[x,y],5,C.iron);wheel(B,[x,y],5.5)};
const mseat=(P,o={})=>B=>{const n=[-Math.cos(rad(P.t))*17,-Math.sin(rad(P.t))*17],a=[P.H[0]+n[0],P.H[1]+n[1]],b=up(a,P.t,o.h??54),y=P.H[1]+17;B.pl([[P.H[0]+6,y+2],[P.H[0]+(o.sx??0),158]],6,C.frame);if(!o.nb)cush(B,b,up(a,P.t,4));cush(B,[P.H[0]-9,y],[P.H[0]+(o.w??24),y])};
// bras de levier : via et corne sont donnés dans la position de départ, puis tournent avec la main
const lever=(o,h0,via=[],horn,rope)=>(B,J)=>{const d=rad(wrap(ang(o,J.A)-ang(o,h0))),R=p=>spin(o,p,d),h=horn&&R(horn);if(h){if(LD!=='pl'&&rope)B.pl([...rope,h],1.5,C.hair);B.l(o,h,5,C.iron)}B.pl([o,...via.map(R),J.A],6,C.iron);if(h&&LD==='pl')disc(B,h,15);wheel(B,o,6.5)};
const grip=(a=0)=>(B,J)=>{const p=J.A,c=Math.cos(rad(a))*7,n=Math.sin(rad(a))*7;B.l([p[0]-c,p[1]-n],[p[0]+c,p[1]+n],5,C.hair)};
const all=(...F)=>(B,J)=>F.forEach(f=>f(B,J));
/* ---- scènes ---- */
const st={H:[100,73],t:2,f:[100,152]},sit={H:[92,110],t:-6,f:[130,152]};
const sup={H:[128,108],t:-90,f:[166,152]},inc={H:[122,114],t:-50,f:[164,152]};
const fst={s:30},fsit={s:54,k:[17,112],f:[17,148]};
const tower=(B,P,y,X=[22,218])=>{for(const x of X){const i=x<120?-1:1,c=x+i*12;B.pl([[c-10,158],[c-10,-24],[c+10,-24],[c+10,158]],4,C.frame);plates(B,c,P.w,5,26);B.l([c-10*i,y],[x-3*i,y],5,C.iron);wheel(B,[x-3*i,y],5)}B.l([X[0],-24],[X[X.length-1],-24],X.length>1?4:1,C.frame)};
const seatF=B=>{B.l([120,128],[120,158],6,C.frame);cush(B,[101,122],[139,122],10)};
// pec deck : deux bras suspendus sous la traverse, pivot à l'aplomb de l'épaule
const deck=(B,P)=>{B.pl([[88,158],[88,0],[152,0],[152,158]],5.5,C.frame);B.l([80,158],[160,158],6,C.frame);if(LD!=='pl')plates(B,120,P.w,21,22);seatF(B)};
const deckArm=pd=>(B,j)=>{for(const i of[-1,1]){const p=j.P,x=120+i*(p.h[0]+(pd?8:0)),o=[120+i*24,2];B.pl([o,[x,8],[x,p.h[1]+(pd?0:6)]],5.5,C.iron);if(pd)cush(B,[x,p.h[1]-4],[120+i*(p.e[0]+8),p.e[1]],10);wheel(B,o,5.5)}};
// adducteurs, abducteurs : coussins portés par deux bras sous le siège
const thighBg=(B,P)=>{B.pl([[88,158],[88,24],[152,24],[152,158]],5.5,C.frame);if(LD!=='pl')plates(B,120,P.w,21,20);cush(B,[120,42],[120,106],38);seatF(B)};
const thighArm=w=>(B,j)=>{for(const i of[-1,1]){const k=j.P.k,f=j.P.f,x=120+i*(k[0]+w*11);B.pl([[120+i*10,136],[120+i*(k[0]+w*3),k[1]+26],[x,k[1]+12]],5,C.iron);cush(B,[x,k[1]-8],[x,k[1]+12],8);B.l([120+i*(f[0]-5),f[1]+9],[120+i*(f[0]+9),f[1]+9],5,C.iron);wheel(B,[120+i*10,136],5)}};
// bras articulé au genou (boudin à la cheville) ou au coude
const knee=(o)=>(B,J)=>{const a=ang(J.K,J.F),u=[Math.cos(rad(a)),Math.sin(rad(a))],p=[J.F[0]-u[1]*-0+o[0]*u[1]*1+u[0]*o[1],J.F[1]-o[0]*u[0]+u[1]*o[1]];B.pl([J.K,[J.K[0]+u[0]*26+(p[0]-J.F[0])*.3,J.K[1]+u[1]*26+(p[1]-J.F[1])*.3],p],5,C.iron);if(LD==='pl')disc(B,[J.K[0]-u[0]*14,J.K[1]-u[1]*14],12);B.c(J.K,8,C.iron);B.c(J.K,3,'#e0c19a');roll(B,p)};
const elbow=at=>(B,J)=>{B.pl([J.E,J.A],6,C.iron);if(LD==='pl'){const a=rad(ang(J.E,J.A));disc(B,[J.E[0]-Math.cos(a)*-34,J.E[1]+Math.sin(a)*34],14)}wheel(B,J.E,7)};
const bench=(eq,o={})=>({bg:flat,m:o.m||['pec','tri'],eq,a:{...sup,h:[81,57]},b:{...sup,h:[92,92],el:[94,116]}});
const incl=(eq,m=['pec','ep'])=>({bg:seat(inc,{dx:0}),m,eq,a:{...inc,h:[92,33]},b:{...inc,h:[104,74],el:[104,98]}});
const curl=(eq,o={})=>({m:['bi',...(o.m||[])],eq,bg:o.bg,a:{...st,el:[97,53],fa:6},b:{...st,el:[99,53],fa:142}});
const sq=(o={})=>({m:o.m||['quad','fess'],bg:o.bg,mid:o.mid,eq:o.eq,a:{...st,h:o.h||[3,-3,'r'],...o.a},b:{H:[74,112],t:40,f:[100,152],h:o.h||[3,-3,'r'],...o.b}});
const onBack=(B,J)=>disc(B,J.rel([-3,-8]),17);
// tirage vertical : bâti, colonne derrière l'athlète, poulie haute ; en version disques, deux bras indépendants
const pullBar=w=>(B,j)=>{if(LD==='pl'){for(const[i,p]of[[-1,j.l],[1,j.r]]){const x=120+i*(Math.abs(p[0]-120)+13);B.pl([[120+i*30,-32],[x,p[1]-26],[x,p[1]],p],5.5,C.iron);B.l([x+i*10,-22-j.P.w*8],[x+i*10,8-j.P.w*8],7,C.iron);B.l([120+i*30,-32],[x+i*10,-8-j.P.w*8],4.5,C.iron);wheel(B,[120+i*30,-32],5)}return}
 cable(B,[120,-26],[120,j.l[1]-3]);fbar(w)(B,j);B.c([120,j.l[1]-4],3,C.iron)};
const fpull=(g,eq)=>({mach:1,v:'f',m:['dos','bi'],bg:(B,P)=>{B.pl([[90,158],[90,-32],[150,-32],[150,158]],5.5,C.frame);B.l([82,158],[158,158],6,C.frame);if(LD!=='pl')plates(B,120,P.w,21,30);wheel(B,[120,-28],6.5);for(const i of[-1,1])cush(B,[120+i*12,101],[120+i*30,101],11);seatF(B)},eq,a:{...fsit,h:[g,2],e:[(g+22)/2+4,26],sy:-5},b:{...fsit,h:[g-2,48],e:[g>25?39:31,78],sy:1}});
const chin=g=>({v:'f',m:['dos','bi'],bg:B=>{B.l([52,-22],[188,-22],4.5,C.iron)},nofloor:1,a:{s:24,h:[g,-22],e:[(g+22)/2+5,2]},b:{s:-6,h:[g,-22],e:[g>20?42:30,16]}});
const S={
bench:bench(tool('bar')),benchdb:bench(tool('db',{a:90})),close:bench(tool('bar'),{m:['tri','pec']}),
incline:incl(tool('bar')),inclinedb:incl(tool('db',{a:90})),
press:{mach:1,m:['pec','tri'],arc:[107,-4],bg:all(base(24,136),tube([66,158],[66,-10],[107,-4]),mseat(sit),stack(38)),mid:lever([107,-4],[107,77],[[130,22],[128,66]],[60,-12],[[38,36]]),eq:grip(90),a:{...sit,h:[106,77],sh:-3},b:{...sit,h:[136,71.500],sh:4}},
pushup:{m:['pec','tri'],a:{H:[104,117],t:68,f:[30,146],toe:[36,156],h:[150,152]},b:{H:[101,138],t:85,f:[30,146],toe:[36,156],h:[150,152],el:[124,128]}},
dips:{m:['tri','pec'],nofloor:1,bg:B=>{fr(B,[92,94],[92,170]);fr(B,[140,94],[140,170])},pre:B=>B.l([84,92],[148,92],5,C.iron),a:{H:[104,84],t:12,f:[78,142],h:[114,88]},b:{H:[96,112],t:28,f:[70,170],h:[114,88]}},
cablefly:{v:'f',m:['pec'],bg:(B,P)=>{tower(B,P,-10)},eq:(B,j)=>{cable(B,[22,-10],j.l);cable(B,[218,-10],j.r)},a:{...fst,e:[45,40],h:[68,30]},b:{...fst,e:[33,52],h:[7,66]}},
pecdeck:{mach:1,v:'f',m:['pec'],bg:(B,P)=>{deck(B,P);cush(B,[120,44],[120,106],38)},eq:deckArm(1),a:{...fsit,e:[46,62],h:[48,38]},b:{...fsit,e:[17,66],h:[11,42]}},
dbfly:{v:'f',m:['pec'],nofloor:1,bg:B=>pad(B,[120,20],[120,100],46),eq:(B,j)=>{db(B,j.l,90);db(B,j.r,90)},a:{...fst,e:[45,38],h:[67,34]},b:{...fst,e:[27,48],h:[11,40]}},
ohp:{m:['ep','tri'],eq:tool('bar'),a:{...st,h:[113,21],el:[112,47]},b:{...st,h:[101,-25]}},
ohpsit:{m:['ep','tri'],bg:seat(sit),eq:tool('db',{a:90}),a:{...sit,h:[104,57],el:[104,83]},b:{...sit,h:[90,11]}},
ohpmac:{mach:1,m:['ep','tri'],arc:[44,42],bg:all(base(14,136),tube([56,158],[56,60],[44,42]),mseat(sit,{h:50}),stack(22,{top:26})),mid:lever([44,42],[107,58],[[56,24],[98,32]],[20,36],[[22,28]]),eq:grip(0),a:{...sit,h:[107,56],el:[103,82]},b:{...sit,h:[97,8.500],sh:1}},
lateral:{v:'f',m:['ep'],eq:(B,j)=>{db(B,j.l,90);db(B,j.r,90)},a:{...fst,e:[27,60],h:[28,84]},b:{...fst,e:[46,35],h:[70,31]}},
latcable:{v:'f',m:['ep'],bg:(B,P)=>{tower(B,P,146)},eq:(B,j)=>{cable(B,[218,146],j.l);cable(B,[22,146],j.r)},a:{...fst,e:[26,60],h:[20,84]},b:{...fst,e:[46,35],h:[70,31]}},
frontraise:{m:['ep'],eq:tool('db',{a:90}),a:{...st,h:[106,77]},b:{...st,h:[152,24]}},
upright:{v:'f',m:['ep','trap'],eq:fbar(26,1),a:{...fst,e:[25,60],h:[11,80]},b:{...fst,e:[45,28],h:[12,44]}},
shrug:{v:'f',m:['trap'],eq:(B,j)=>{db(B,j.l,90);db(B,j.r,90)},a:{s:32,hy:44,e:[27,62],h:[28,87]},b:{s:24,hy:52,e:[27,54],h:[28,79]}},
reardelt:{m:['ep','dos'],eq:tool('db',{a:90}),a:{H:[80,80],t:76,f:[100,152],h:[128,118]},b:{H:[80,80],t:76,f:[100,152],h:[112,48],el:[120,58]}},
revdeck:{mach:1,v:'f',m:['ep','dos'],bg:deck,eq:deckArm(0),a:{...fsit,e:[24,66],h:[8,60]},b:{...fsit,e:[46,58],h:[69,56]}},
facepull:{m:['ep','dos'],bg:col(200,-4),eq:tool('cable',{at:[200,-4]}),a:{...st,h:[151,18]},b:{...st,h:[117,8],el:[92,22]}},
pullup:chin(38),chinup:chin(14),
pullover:{m:['dos'],bg:col(200,-24),eq:tool('cable',{at:[200,-24]}),a:{H:[90,75],t:24,f:[98,152],h:[156,8]},b:{H:[94,74],t:12,f:[98,152],h:[112,78]}},
pulloverdb:{m:['dos','pec'],bg:flat,eq:tool('db',{a:90}),a:{...sup,h:[34,88]},b:{...sup,h:[84,57]}},
row:{m:['dos','bi'],eq:tool('bar'),a:{H:[80,80],t:62,f:[100,152],h:[122,108]},b:{H:[80,80],t:62,f:[100,152],h:[106,82]}},
rowcable:{m:['dos','bi'],bg:all(base(70,236),B=>{B.l([92,134],[92,158],6,C.frame);B.l([92,142],[190,142],6,C.frame);cush(B,[70,131],[122,131]);B.l([174,104],[186,134],7,C.iron)},col(206,92)),eq:tool('cable',{at:[206,92]}),a:{H:[94,115],t:13,f:[168,124],ft:-70,h:[152,84],sh:5},b:{H:[94,115],t:-4,f:[168,124],ft:-70,h:[110,92],sh:-4}},
rowmac:{mach:1,m:['dos','bi'],arc:[130,-8],bg:all(base(78,206),tube([166,158],[166,-10],[130,-8]),tube([166,112],[120,92]),mseat(sit,{nb:1}),B=>cush(B,[117,60],[117,94]),stack(194)),mid:lever([130,-8],[146,76],[[152,34]],[172,24],[[194,36]]),eq:grip(90),a:{...sit,t:5,h:[146,76],sh:5},b:{...sit,t:3,h:[113,76],sh:-5}},
rowdb:{m:['dos','bi'],bg:B=>{fr(B,[60,126],[60,158]);fr(B,[158,126],[158,158]);pad(B,[42,124],[172,124])},eq:tool('db'),a:{H:[86,82],t:80,f:[84,152],h:[132,126],h2:[146,118],kn2:[96,113],f2:[56,114]},b:{H:[86,82],t:80,f:[84,152],h:[114,92],h2:[146,118],kn2:[96,113],f2:[56,114]}},
deadlift:{m:['fess','isch','lomb'],eq:tool('bar',{r:21}),a:{H:[76,104],t:54,f:[100,152],h:[116,134]},b:{...st,h:[108,77]}},
rdl:{m:['isch','fess'],eq:tool('bar'),a:{...st,h:[108,77]},b:{H:[74,82],t:76,f:[98,152],h:[112,118]}},
rdldb:{m:['isch','fess'],eq:tool('db'),a:{...st,h:[108,77]},b:{H:[74,82],t:76,f:[98,152],h:[112,118]}},
goodmorning:{m:['isch','lomb'],eq:onBack,a:{...st,h:[3,-3,'r']},b:{H:[74,82],t:72,f:[98,152],h:[3,-3,'r']}},
backext:{m:['lomb','fess'],bg:B=>{fr(B,[106,116],[84,158]);fr(B,[84,158],[40,158]);pad(B,[98,116],[120,108],10);pad(B,[42,142],[54,156],6)},a:{H:[112,94],t:140,f:[58,146],ft:40,h:[14,14,'r']},b:{H:[112,94],t:48,f:[58,146],ft:40,h:[14,14,'r']}},
squat:sq({eq:onBack}),
smith:sq({eq:onBack,bg:B=>{fr(B,[96,-20],[96,158],4)},a:{f:[112,152],t:0},b:{f:[116,152],H:[88,112],t:14}}),
boxsquat:sq({eq:onBack,bg:B=>{pad(B,[54,130],[82,130],12);fr(B,[58,136],[58,158]);fr(B,[78,136],[78,158])},b:{H:[70,113]}}),
goblet:sq({h:[14,16,'r'],eq:tool('db',{a:90}),b:{t:26}}),frontsquat:sq({h:[0,14,'r'],a:{es:-1},b:{t:26,es:-1},eq:tool('bar')}),
hack:{m:['quad'],bg:B=>{base(30,186)(B);B.pl([[38,158],[38,8],[134,148]],6,C.frame);B.pl([[46,6],[142,146]],3,C.pl);B.l([152,156],[184,138],8,C.iron)},mid:(B,J)=>{const q=(p,x,y)=>[p[0]+x,p[1]+y];cush(B,q(J.H,-14,10),q(J.S,-14,2));const c=q(J.S,-24,8);B.l(c,q(c,18,-12),5,C.iron);disc(B,q(c,2,22),15)},eq:(B,J)=>cush(B,[J.S[0]-6,J.S[1]-10],[J.S[0]+9,J.S[1]-3],8),a:{H:[107,76],t:-35,f:[160,138],ft:-28,h:[10,14,'r']},b:{H:[127,104],t:-35,f:[160,138],ft:-28,h:[10,14,'r']}},
legpress:{m:['quad','fess'],bg:B=>{base(40,206)(B);B.pl([[56,158],[70,146],[96,152],[198,44],[198,158]],6,C.frame);B.l([104,128],[188,39],3,C.pl)},mid:(B,J)=>{const H=J.H,S=J.S;cush(B,[H[0]-8,H[1]+14],[H[0]+16,H[1]+19]);cush(B,[H[0]-12,H[1]+10],[S[0]-12,S[1]+9]);const p=J.F,q=[p[0]+20,p[1]-16];B.pl([[p[0]+4,p[1]-4],q,[q[0]-3,q[1]+22]],6,C.iron);disc(B,[q[0]+3,q[1]-5],17)},pre:(B,J)=>{const p=J.F;B.l([p[0]-13,p[1]-23],[p[0]+17,p[1]+10],7,C.iron)},a:{H:[78,126],t:-48,f:[132,68],toe:[122,58],h:[92,138]},b:{H:[78,126],t:-48,f:[111,91],toe:[101,81],h:[92,138]}},
lunge:{m:['quad','fess'],eq:tool('db'),a:{H:[92,82],t:4,f:[120,152],h:[94,86],f2:[56,146],toe2:[62,156]},b:{H:[90,108],t:4,f:[120,152],h:[92,112],f2:[56,144],toe2:[62,156]}},
bulgarian:{m:['quad','fess'],bg:B=>{pad(B,[28,128],[60,128],10);fr(B,[44,132],[44,158])},eq:tool('db'),a:{H:[92,80],t:8,f:[108,152],h:[98,84],f2:[48,116],toe2:[42,121]},b:{H:[84,108],t:14,f:[108,152],h:[98,112],f2:[48,116],toe2:[42,121]}},
stepup:{m:['quad','fess'],bg:B=>B.poly([[104,121],[152,121],[152,160],[104,160]],C.pad),eq:tool('db'),a:{H:[92,80],t:14,f:[122,110],h:[104,84],f2:[88,152]},b:{H:[120,34],t:2,f:[122,110],h:[122,38],f2:[114,110]}},
legext:{mach:1,m:['quad'],bg:all(base(24,132),tube([66,158],[58,116]),mseat({H:[84,102],t:-10},{w:30,sx:20}),stack(34),B=>B.pl([[96,121],[124,104]],6,C.frame)),eq:knee([7,-8],[2,-7]),a:{H:[84,102],t:-10,kn:[124,102],sa:-12,h:[90,114]},b:{H:[84,102],t:-10,kn:[124,102],sa:84,ft:-60,h:[90,114]}},
curlseat:{mach:1,m:['isch'],bg:all(base(24,132),tube([66,158],[58,116]),mseat({H:[84,102],t:-10},{w:26,sx:20}),stack(34),B=>B.pl([[96,121],[124,104]],6,C.frame)),eq:all(knee([-7,-3]),B=>{B.pl([[134,104],[136,82],[118,86]],4.5,C.iron);cush(B,[106,88],[120,88],9)}),a:{H:[84,102],t:-10,kn:[124,102],sa:78,ft:-60,h:[92,92]},b:{H:[84,102],t:-10,kn:[124,102],sa:-26,ft:20,h:[92,92]}},
curllie:{mach:1,m:['isch'],bg:all(base(56,204),B=>{B.l([88,126],[84,158],6,C.frame);B.l([158,122],[160,158],6,C.frame);cush(B,[78,117],[114,112]);cush(B,[114,112],[176,118])},stack(198,{top:52})),eq:knee([2,-8]),a:{H:[112,100],t:90,kn:[72,105],sa:-86,toe:[24,112],h:[170,140],es:-1},b:{H:[112,100],t:90,kn:[72,105],sa:-176,toe:[62,60],h:[170,140],es:-1}},
hipthrust:{m:['fess','isch'],bg:B=>{pad(B,[42,122],[68,122],14);fr(B,[46,130],[46,158]);fr(B,[64,130],[64,158])},eq:(B,J)=>disc(B,[J.H[0]+4,J.H[1]-14],16),a:{H:[108,134],t:-52,f:[158,152],h:[106,120]},b:{H:[117,104],t:-90,f:[158,152],h:[116,91]}},
kick:{m:['fess'],bg:col(156,150),eq:(B,J)=>cable(B,[156,150],J.F),a:{H:[100,74],t:22,f:[112,146],h:[152,60],f2:[98,152]},b:{H:[100,74],t:28,f:[42,120],ft:50,h:[152,60],f2:[98,152]}},
calf:{mach:1,m:['mol'],bg:all(base(84,186),tube([152,158],[152,18]),B=>{B.pl([[106,158],[130,158]],12,C.iron);cush(B,[136,62],[136,74],7);B.l([136,68],[152,68],5,C.frame)},stack(182)),mid:(B,J)=>{const p=[J.S[0]+6,J.S[1]-9];B.pl([[152,20],[J.S[0]+22,J.S[1]-13],p],6,C.iron);B.pl([[152,20],[176,20-J.w*-10]],5,C.iron);if(LD==='pl')disc(B,[176,20+J.w*10],15);wheel(B,[152,20],6.5)},eq:(B,J)=>cush(B,[J.S[0]-11,J.S[1]-5],[J.S[0]+9,J.S[1]-5],9),a:{H:[100,76],t:0,f:[100,154],toe:[114,151],h:[126,34],ks:1},b:{H:[100,58],t:0,f:[102,137],toe:[114,151],h:[126,16]}},
calfseat:{m:['mol'],bg:all(base(56,182),mseat({H:[80,110],t:0},{nb:1}),B=>{B.l([172,158],[172,126],6,C.frame);B.l([124,159],[142,159],10,C.iron)}),mid:(B,J)=>{const p=[J.K[0]-1,J.K[1]-12],q=[152,lerp(p[1],126,.64)-5];B.pl([[172,126],q,p],6,C.iron);disc(B,[q[0]+2,q[1]-3],15);wheel(B,[172,126],6.5)},eq:(B,J)=>cush(B,[J.K[0]-11,J.K[1]-12],[J.K[0]+7,J.K[1]-12]),a:{H:[80,110],t:4,f:[118,152],toe:[131,151],h:[106,94]},b:{H:[80,110],t:4,f:[120,138],toe:[131,151],h:[106,82]}},
adduct:{mach:1,v:'f',m:['add'],bg:thighBg,eq:thighArm(-1),a:{s:54,k:[44,112],f:[48,148],e:[27,82],h:[24,104]},b:{s:54,k:[17,114],f:[21,150],e:[27,82],h:[24,104]}},
abduct:{mach:1,v:'f',m:['fess'],bg:thighBg,eq:thighArm(1),a:{s:54,k:[14,114],f:[17,150],e:[27,82],h:[24,104]},b:{s:54,k:[42,112],f:[46,148],e:[27,82],h:[24,104]}},
curl:curl(tool('bar',{r:14})),curldb:curl(tool('db',{a:0})),hammer:curl(tool('db',{a:90}),{m:['av']}),curlcable:curl(tool('cable',{at:[166,150]}),{bg:col(166,150)}),
curlinc:{m:['bi'],bg:seat({H:[116,112],t:-38},{}),eq:tool('db'),a:{H:[116,112],t:-38,f:[156,152],el:[84,100],fa:2},b:{H:[116,112],t:-38,f:[156,152],el:[87,100],fa:138}},
preacher:{m:['bi'],bg:all(seat({H:[78,110],t:0},{nb:1}),B=>{fr(B,[116,94],[116,158]);pad(B,[100,76],[128,100],9)}),eq:tool('bar',{r:13}),a:{H:[78,110],t:12,f:[112,152],el:[111,78],fa:56},b:{H:[78,110],t:12,f:[112,152],el:[111,78],fa:158}},
pushdown:{m:['tri'],bg:col(158,-22),eq:tool('cable',{at:[152,-22]}),a:{...st,t:8,el:[103,53],fa:118},b:{...st,t:8,el:[103,53],fa:6}},
overhead:{m:['tri'],eq:tool('db'),a:{...st,el:[106,0],fa:-38},b:{...st,el:[104,-1],fa:-176}},
overcable:{m:['tri'],bg:col(40,60,-1),eq:tool('cable',{at:[40,60]}),a:{...st,t:16,f:[104,152],el:[126,6],fa:-60},b:{...st,t:16,f:[104,152],el:[126,6],fa:-205}},
skull:{m:['tri'],bg:flat,eq:tool('bar',{r:13}),a:{...sup,el:[74,82],fa:-84},b:{...sup,el:[78,81],fa:-178}},
trikick:{m:['tri'],eq:tool('db'),a:{H:[80,80],t:72,f:[100,152],el:[100,58],fa:0},b:{H:[80,80],t:72,f:[100,152],el:[100,58],fa:-84}},
wrist:{m:['av'],bg:seat(sit,{nb:1}),eq:tool('db'),a:{...sit,t:22,el:[112,96],fa:72},b:{...sit,t:22,el:[112,96],fa:104}},
plank:{m:['abs'],a:{H:[104,126],t:72,f:[30,146],toe:[36,156],h:[170,152],el:[147,151]},b:{H:[104,124],t:73,f:[30,146],toe:[36,156],h:[170,152],el:[147,151]}},
sideplank:{m:['abs','fess'],a:{H:[104,134],t:64,f:[30,150],h:[104,128],h2:[168,152],el2:[148,152]},b:{H:[104,124],t:73,f:[30,150],h:[104,116],h2:[168,152],el2:[148,152]}},
crunch:{m:['abs'],a:{H:[122,144],t:-88,f:[162,152],h:[-12,-4,'r']},b:{H:[122,144],t:-58,f:[162,152],h:[-12,-4,'r']}},
curlup:{m:['abs'],a:{H:[122,144],t:-90,f:[162,152],h:[112,148],es:-1,f2:[198,152]},b:{H:[122,144],t:-78,f:[162,152],h:[112,148],es:-1,f2:[198,152]}},
cablecrunch:{m:['abs'],bg:col(186,-10),eq:(B,J)=>cable(B,[186,-10],J.A),a:{H:[88,112],t:16,kn:[92,152],f:[52,152],h:[-8,10,'r'],es:-1},b:{H:[84,114],t:82,kn:[92,152],f:[52,152],h:[-8,10,'r'],es:-1}},
legraise:{m:['abs'],nofloor:1,bg:B=>B.l([70,-22],[130,-22],4.5,C.iron),a:{H:[100,78],t:0,f:[104,156],h:[100,-22]},b:{H:[104,77],t:-6,f:[168,60],ft:-50,h:[100,-22]}},
deadbug:{m:['abs'],a:{H:[122,146],t:-90,f:[162,106],h:[76,96],h2:[76,96],f2:[162,106]},b:{H:[122,146],t:-90,f:[162,106],h:[24,132],h2:[76,96],f2:[200,138]}},
birddog:{m:['lomb','fess'],a:{H:[92,110],t:88,kn:[92,149],f:[54,152],h:[156,152],h2:[156,152],f2:[56,150],kn2:[92,147]},b:{H:[92,110],t:88,kn:[92,149],f:[54,152],h:[190,98],h2:[156,152],f2:[14,104],kn2:[53,107]}},
pallof:{v:'f',m:['abs'],bg:(B,P)=>tower(B,P,56,[14]),eq:(B,j)=>cable(B,[14,56],[120,j.l[1]]),a:{...fst,e:[29,54],h:[4,48]},b:{...fst,e:[20,58],h:[4,62]}},
wheel:{m:['abs'],eq:(B,J)=>disc(B,[J.A[0],J.A[1]],12),a:{H:[80,113],t:70,kn:[72,152],f:[34,152],h:[128,146]},b:{H:[104,127],t:84,kn:[72,152],f:[34,152],h:[198,146]}},
carry:{m:['av','trap','abs'],eq:tool('db'),a:{H:[100,75],t:3,f:[122,150],h:[104,78],f2:[76,148]},b:{H:[100,75],t:3,f:[78,148],h:[104,78],f2:[122,150]}},
sidebend:{v:'f',m:['abs'],eq:(B,j)=>db(B,j.r,90),a:{...fst,tilt:18,e:[27,60],h:[28,84]},b:{...fst,tilt:-6,e:[27,60],h:[28,84]}},
inclinemac:{mach:1,m:['pec','ep'],arc:[40,62],bg:all(base(14,150),tube([40,158],[40,62]),tube([40,112],[92,128]),mseat(inc,{sx:-8}),stack(6,{top:30})),mid:lever([40,62],[104,76],[[50,40],[92,48]],[18,54],[[6,32]]),eq:grip(-30),a:{...inc,h:[104,74],sh:-3},b:{...inc,h:[96.500,29.500],sh:4}},
highrow:{mach:1,m:['dos','bi'],arc:[176,74],bg:all(base(78,206),tube([176,158],[176,74]),tube([176,118],[120,92]),mseat(sit,{nb:1}),B=>cush(B,[117,60],[117,94]),stack(204,{top:40})),mid:lever([176,74],[134,28],[[168,34]],[200,62],[[204,42]]),eq:grip(40),a:{...sit,t:5,h:[132,28],sh:4},b:{...sit,t:2,h:[113.500,72],sh:-5}},
smith:sq({bg:all(base(62,140),tube([86,158],[86,-26],[124,-26],[124,158])),mid:(B,J)=>{const p=J.rel([-3,-8]);B.l([105,-22],[105,156],3.5,C.pl);B.l([p[0],p[1]],[105,p[1]],7,C.iron)},eq:onBack,a:{f:[116,152],H:[104,73],t:0,h:[3,-3,'r']},b:{f:[116,152],H:[86,112],t:22}}),
hipmac:{m:['fess','isch'],bg:all(base(28,182),B=>{B.pl([[44,158],[44,132]],6,C.frame);cush(B,[42,122],[66,122],14);B.l([146,158],[176,158],9,C.iron)}),mid:(B,J)=>{const p=[J.H[0]+6,J.H[1]-15];B.pl([[40,140],[78,150],[J.H[0]+30,J.H[1]+14],p],6,C.iron);disc(B,[J.H[0]+34,J.H[1]+16],15);wheel(B,[40,140],6.5)},eq:(B,J)=>cush(B,[J.H[0]-4,J.H[1]-15],[J.H[0]+13,J.H[1]-15],10),a:{H:[108,134],t:-52,f:[158,152],h:[98,118]},b:{H:[117,104],t:-90,f:[158,152],h:[106,88]}},
preachmac:{mach:1,m:['bi'],bg:all(base(58,170),mseat({H:[78,110],t:0},{nb:1}),B=>{B.pl([[116,158],[116,96],[128,104]],6,C.frame);cush(B,[98,76],[126,102],10)},stack(160)),mid:elbow([160,36]),eq:grip(0),a:{H:[78,110],t:12,f:[112,152],el:[112,78],fa:50},b:{H:[78,110],t:12,f:[112,152],el:[112,78],fa:160}},
trimac:{mach:1,m:['tri'],bg:all(base(58,170),mseat({H:[82,110],t:-2},{w:20}),B=>{B.pl([[122,158],[122,92],[114,88]],6,C.frame);cush(B,[98,84],[122,90],10)},stack(160)),mid:elbow([160,36]),eq:grip(0),a:{H:[82,110],t:4,f:[120,152],el:[107,75],fa:150},b:{H:[82,110],t:4,f:[120,152],el:[107,75],fa:62}},
pullovermac:{mach:1,orb:1,m:['dos'],bg:all(base(24,136),tube([62,158],[62,60],[80,60]),mseat(sit,{h:46}),stack(34)),mid:(B,J)=>{const E=J.E,R=J.R,d=[(E[0]-R[0])*.35,(E[1]-R[1])*.35];B.pl([R,[E[0]+d[0]*.3,E[1]+d[1]*.3],J.A],6,C.iron);if(LD==='pl')disc(B,[R[0]-d[0]*2.6,R[1]-d[1]*2.6],14)},eq:(B,J)=>{const E=J.E,A=J.A;cush(B,[E[0]-4,E[1]+5],[E[0]+5,E[1]+5],8);grip(0)(B,J);wheel(B,J.R,5)},a:{...sit,el:[97,37],fa:195,h:[90,13]},b:{...sit,el:[98,87],fa:88,h:[123,88]}},
dipsmac:{mach:1,m:['tri','pec'],arc:[34,92],bg:all(base(14,136),tube([46,158],[46,104],[34,92]),mseat(sit),stack(14,{top:50})),mid:lever([34,92],[108,78],[[60,74]],[14,98],[[14,52]]),eq:grip(0),a:{...sit,h:[107,76]},b:{...sit,t:-3,h:[108.500,104]}},
crunchmac:{mach:1,m:['abs'],bg:all(base(20,142),mseat({H:[92,112],t:-24},{h:22,w:20}),tube([64,158],[74,112],[92,106]),stack(36),B=>{B.pl([[104,131],[142,140]],5,C.frame)}),mid:(B,J)=>{const q=J.rel([-16,-17]),p=J.rel([10,-17]);B.pl([[J.H[0],J.H[1]-6],p,q,J.rel([-16,4])],6,C.iron);if(LD==='pl')disc(B,J.rel([14,-26]),14);wheel(B,[J.H[0],J.H[1]-6],6.5)},eq:(B,J)=>{cush(B,J.rel([-9,-9]),J.rel([-9,5]),8)},pre:B=>roll(B,[143,142]),a:{H:[92,112],t:-24,f:[134,150],h:[-15,12,'r']},b:{H:[92,112],t:26,f:[134,150],h:[-15,12,'r']}},
latmac:{mach:1,v:'f',m:['ep'],bg:(B,P)=>{B.pl([[92,158],[92,-4],[148,-4],[148,158]],5,C.frame);plates(B,120,P.w,20,14);cush(B,[120,46],[120,106],38);seatF(B)},eq:(B,j)=>{for(const i of[-1,1]){const e=[120+i*j.P.e[0],j.P.e[1]],s=[120+i*22,j.s+2],d=Math.hypot(e[0]-s[0],e[1]-s[1])||1,n=[i*(s[1]-e[1])/d*-9,i*(e[0]-s[0])/d*-9],q=[(e[0]-s[0])/d,(e[1]-s[1])/d];B.pl([[120+i*28,-4],[120+i*34,j.s-8],[e[0]+n[0]+q[0]*2,e[1]+n[1]+q[1]*2]],5,C.iron);cush(B,[e[0]+n[0]-q[0]*10,e[1]+n[1]-q[1]*10],[e[0]+n[0]+q[0]*6,e[1]+n[1]+q[1]*6],9)}},a:{...fsit,e:[28,84],h:[26,98]},b:{...fsit,e:[46,57],h:[53,69]}},
pulldown:fpull(42,pullBar(12)),
pullclose:fpull(9,pullBar(4)),
neck:{m:['cou'],bg:seat(sit,{h:40}),a:{...sit,h:[84,42],hd:0,el:[108,54]},b:{...sit,h:[88,42],hd:8,el:[110,54]}}
};
/* ---- reconnaissance du nom, du plus précis au plus général ---- */
const R=[
[/planche lat|gainage lat|side plank/,'sideplank'],[/planche|gainage|plank|hollow/,'plank'],[/curl up|mcgill/,'curlup'],[/dead ?bug/,'deadbug'],[/bird ?dog/,'birddog'],[/pallof/,'pallof'],[/roulette|ab wheel|roue/,'wheel'],[/marche|farmer|fermier|valise|carry/,'carry'],[/\bcou\b|nuque|neck/,'neck'],
[/releves? de (jambes?|genoux)|leg raise|knee raise/,'legraise'],[/crunch.*(poulie|cable|corde)|(poulie|cable).*crunch/,'cablecrunch'],[/(crunch|abdo|sit up).*(machine|technogym|gym ?80|hammer strength)|(machine|technogym|gym ?80|hammer strength).*(crunch|abdo)/,'crunchmac'],[/side bend|flexions? laterales?/,'sidebend'],[/crunch|abdo|sit up|russian/,'crunch'],
[/mollet.*assis|assis.*mollet|seated calf/,'calfseat'],[/mollet|calf/,'calf'],[/adduct/,'adduct'],[/abduct/,'abduct'],[/(hip thrust|pont fessier|glute).*(machine|technogym|gym ?80|hammer strength)|(machine|technogym|gym ?80|hammer strength).*hip thrust|booty/,'hipmac'],[/hip thrust|pont fessier|poussee de hanche|glute bridge/,'hipthrust'],[/kick ?back.*(fess|jambe|glute)|(fess|glute).*kick/,'kick'],
[/leg extension|extensions? (de |des )?jambes?|quadriceps/,'legext'],[/leg curl.*(assis|seated)|(seated|assis).*leg curl|ischio.*assis/,'curlseat'],[/leg curl|ischio/,'curllie'],
[/leg press|presse.*(cuisse|jambe|incline|45|horizontale)|^presse( a)?$/,'legpress'],[/hack/,'hack'],[/bulgar/,'bulgarian'],[/fente|lunge|split squat/,'lunge'],[/step up|montee/,'stepup'],[/box squat/,'boxsquat'],[/goblet/,'goblet'],[/front squat|squat avant/,'frontsquat'],[/smith.*squat|squat.*(smith|guide)|belt squat|pendulum/,'smith'],[/squat/,'squat'],
[/good ?morning/,'goodmorning'],[/(roumain|jambes tendues|rdl).*halt|halt.*(roumain|rdl)/,'rdldb'],[/roumain|jambes tendues|rdl|romanian/,'rdl'],[/souleve|deadlift/,'deadlift'],[/lombaire|hyperextension|back extension|banc a 45/,'backext'],
[/ecarte.*(inverse|arriere)|reverse (pec|fly)|(pec deck|butterfly).*(inverse|arriere)|arriere.*machine|rear delt/,'revdeck'],[/(oiseau|deltoides? (post|arr)).*(machine|technogym|gym ?80)/,'revdeck'],[/oiseau|deltoides? (post|arr)|elevations? (post|arr)/,'reardelt'],[/face ?pull|tirage visage/,'facepull'],
[/pec deck|butterfly|ecarte.*machine|pec fly/,'pecdeck'],[/ecarte.*(poulie|cable)|(poulie|cable).*(ecarte|crossover|vis a vis)|cross ?over|cable fly/,'cablefly'],[/ecarte|fly/,'dbfly'],
[/\blaterales?\b.*(machine|technogym|gym ?80|hammer strength)|(machine|technogym|gym ?80|hammer strength).*\blaterales?\b/,'latmac'],[/\blaterales?\b.*(poulie|cable)|(poulie|cable).*\blaterales?\b/,'latcable'],[/\blaterales?\b/,'lateral'],[/elevations? (frontale|avant)|front raise/,'frontraise'],[/shrug|haussement|trapeze/,'shrug'],[/tirage menton|rowing (vertical|debout)|upright/,'upright'],
[/pull ?over.*(machine|technogym|gym ?80|hammer strength)|(machine|technogym|gym ?80|hammer strength).*pull ?over/,'pullovermac'],[/pull ?over.*halt|halt.*pull ?over/,'pulloverdb'],[/pull ?over|bras tendus/,'pullover'],
[/dips.*(machine|technogym|gym ?80|hammer strength|\bassis\b)|machine.*dips/,'dipsmac'],[/dips/,'dips'],[/pompe|push ?up/,'pushup'],[/prise serree.*(couche|barre)|couche.*serre|close grip bench/,'close'],
[/triceps.*(machine|technogym|gym ?80|hammer strength)|(machine|technogym|gym ?80|hammer strength).*triceps/,'trimac'],[/kick ?back/,'trikick'],[/barre au front|skull|front.*(ez|triceps)|lying triceps/,'skull'],[/(au dessus|nuque|overhead|katana).*(poulie|cable|corde)|(poulie|cable|corde).*(au dessus|nuque|overhead)/,'overcable'],[/au dessus|overhead (ext|tri)|extension.*(nuque|tete)|triceps.*halt/,'overhead'],[/pushdown|push down|triceps|extension.*(poulie|corde)|poulie haute.*tri/,'pushdown'],
[/poignet|wrist|avant bras/,'wrist'],[/(pupitre|larry|preacher|biceps|curl).*(machine|technogym|gym ?80|hammer strength)|(machine|technogym|gym ?80|hammer strength).*(pupitre|biceps|curl)/,'preachmac'],[/pupitre|larry|preacher|spider|concentr/,'preacher'],[/curl.*incline|incline.*curl/,'curlinc'],[/marteau|hammer curl/,'hammer'],[/curl.*(poulie|cable|corde)|(poulie|cable).*(curl|biceps)/,'curlcable'],[/curl.*halt|halt.*curl/,'curldb'],[/curl|biceps/,'curl'],
[/chin ?up|traction.*(supin|neutre|serre)/,'chinup'],[/traction|pull ?up/,'pullup'],
[/rowing.*(halt|unilat|bucheron)|bucheron|one arm row/,'rowdb'],[/high ?row|tirage haut\b/,'highrow'],[/tirage vertical.*(iso|converg|hammer|disque)|(front|lat) pull ?down.*(iso|hammer)|iso.*(pull ?down|tirage vertical)/,'pulldown'],[/(rowing|tirage|row).*(horizontal|assis|poulie|cable|low|bas)/,'rowcable'],[/rowing.*(machine|iso|hammer|technogym|gym ?80|convergent|appui|t bar|incline)|t bar|iso.*row|tirage.*(machine|iso)/,'rowmac'],[/rowing|\brow\b|tirage buste/,'row'],
[/(tirage|pull ?down).*(neutre|serre|triangle|supin)/,'pullclose'],[/tirage|pull ?down|lat machine|poulie haute/,'pulldown'],
[/(militaire|epaule|shoulder|overhead).*(machine|hammer|technogym|gym ?80|smith|iso|converg)/,'ohpmac'],[/(militaire|epaule|shoulder).*(halt|assis)|arnold|halt.*(militaire|epaule)/,'ohpsit'],[/militaire|overhead press|shoulder press|developpe (epaule|debout)|\bohp\b/,'ohp'],
[/(developpe|presse|press)?.*incline.*(machine|convergent|hammer|technogym|gym ?80|iso)|(machine|hammer|technogym|gym ?80).*incline/,'inclinemac'],[/incline.*halt|halt.*incline/,'inclinedb'],[/incline/,'incline'],[/chest press|(developpe|presse).*(machine|convergent|hammer|technogym|gym ?80|iso|assis|pector)|presse pec/,'press'],[/couche.*halt|developpe.*halt|halt.*couche|decline.*halt/,'benchdb'],[/couche|decline|bench/,'bench'],[/developpe/,'bench']];
const M={pec:'pectoraux',tri:'triceps',ep:'épaules',dos:'dos',bi:'biceps',abs:'abdos',lomb:'lombaires',trap:'trapèzes',quad:'quadriceps',isch:'ischios',fess:'fessiers',mol:'mollets',add:'adducteurs',av:'avant-bras',cou:'cou'};
const N={bench:'Développé couché',benchdb:'Développé couché haltères',close:'Couché prise serrée',incline:'Développé incliné',inclinedb:'Incliné haltères',press:'Développé machine',pushup:'Pompes',dips:'Dips',cablefly:'Écarté poulie',pecdeck:'Pec deck',dbfly:'Écarté haltères',ohp:'Militaire debout',ohpsit:'Militaire haltères',ohpmac:'Épaules machine',lateral:'Élévations latérales',latcable:'Latérales poulie',frontraise:'Élévations frontales',upright:'Tirage menton',shrug:'Shrugs',reardelt:'Oiseau',revdeck:'Pec deck inversé',facepull:'Face pull',pullup:'Tractions',chinup:'Tractions serrées',pulldown:'Tirage vertical',pullclose:'Tirage prise serrée',pullover:'Pull-over poulie',pulloverdb:'Pull-over haltère',row:'Rowing barre',rowcable:'Rowing poulie',rowmac:'Rowing machine',rowdb:'Rowing haltère',deadlift:'Soulevé de terre',rdl:'Soulevé roumain',rdldb:'Roumain haltères',goodmorning:'Good morning',backext:'Extension lombaire',squat:'Squat',smith:'Squat guidé',boxsquat:'Box squat',goblet:'Goblet squat',frontsquat:'Front squat',hack:'Hack squat',legpress:'Presse à cuisses',lunge:'Fentes',bulgarian:'Fentes bulgares',stepup:'Step-up',legext:'Leg extension',curlseat:'Leg curl assis',curllie:'Leg curl allongé',hipthrust:'Hip thrust',kick:'Kickback fessier',calf:'Mollets debout',calfseat:'Mollets assis',adduct:'Adducteurs',abduct:'Abducteurs',curl:'Curl barre',curldb:'Curl haltères',hammer:'Curl marteau',curlcable:'Curl poulie',curlinc:'Curl incliné',preacher:'Curl pupitre',pushdown:'Triceps poulie',overhead:'Extension nuque',overcable:'Extension nuque poulie',skull:'Barre au front',trikick:'Kickback triceps',wrist:'Poignets',plank:'Planche',sideplank:'Planche latérale',crunch:'Crunch',curlup:'Curl-up McGill',cablecrunch:'Crunch poulie',legraise:'Relevé de jambes',deadbug:'Dead bug',birddog:'Bird dog',pallof:'Pallof press',wheel:'Roulette abdos',carry:'Marche du fermier',hipmac:'Hip thrust machine',highrow:'High row machine',preachmac:'Curl machine',trimac:'Triceps machine',pullovermac:'Pull-over machine',dipsmac:'Dips machine',crunchmac:'Crunch machine',latmac:'Latérales machine',neck:'Cou isométrique',sidebend:'Side bend',inclinemac:'Incliné machine'};
/* ---- mouvement ----
   Coudes et mains décrivent des arcs autour des articulations, le buste accompagne l'effort,
   et chaque répétition suit un vrai tempo : effort 1 s, tenue brève, retour freiné 2 s, pause. */
const wrap=a=>((a+540)%360)-180,ang=(p,q)=>Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI,dist=(p,q)=>Math.hypot(q[0]-p[0],q[1]-p[1]);
// segment qui tourne autour de son articulation au lieu de glisser en ligne droite
const turn=(o,a0,a1,b0,b1,k)=>{const x=ang(a0,a1),d=wrap(ang(b0,b1)-x),l=lerp(dist(a0,a1),dist(b0,b1),k),t=rad(x+d*k);return[o[0]+Math.cos(t)*l,o[1]+Math.sin(t)*l]};
const DOWN=new Set(['bench','benchdb','close','incline','inclinedb','pushup','dips','squat','smith','boxsquat','goblet','frontsquat','hack','lunge','bulgarian','legpress','rdl','rdldb','goodmorning','wheel']);
const HOLD=new Set(['plank','sideplank','neck']),SLOW=new Set(['deadbug','birddog','pallof','curlup','wheel','cablecrunch','legraise']);
const FREE=new Set(['lateral','latcable']),FLY=new Set(['cablefly','dbfly','pecdeck','revdeck']);
const FIRST=new Set(['squat','smith','boxsquat','goblet','frontsquat','rdl','rdldb','goodmorning']);
const STAND=new Set(['curl','curldb','hammer','curlcable','pushdown','frontraise','facepull','overhead','overcable','ohp']);
// barre et haltères montent droit, l'avant-bras reste dessous
const PRESS=new Set(['bench','benchdb','close','incline','inclinedb','ohp','ohpsit']);
const BIG=new Set(['squat','smith','boxsquat','frontsquat','goblet','hack','legpress','deadlift','rdl','rdldb','goodmorning','hipthrust','hipmac','lunge','bulgarian','stepup']);
const same=(p,q)=>p&&q&&Math.abs(p[0]-q[0])<.6&&Math.abs(p[1]-q[1])<.6;
function pose(sc,k,id,fx){
 const o={},a=sc.a,b=sc.b;for(const q of new Set([...Object.keys(a),...Object.keys(b)]))o[q]=mix(a[q],b[q],k);
 if(sc.v==='f'){const Sa=[20,a.s+4+(a.sy||0)],Sb=[20,b.s+4+(b.sy||0)],So=[20,o.s+4+(o.sy||0)];if(FLY.has(id)){const z=Math.sin(k*Math.PI/2),w=1-Math.cos(k*Math.PI/2),q=id==='revdeck'?z:w,m=(q+k)/2;o.e=mix(a.e,b.e,m);o.h=mix(a.h,b.h,m)}else if(!same(a.e,b.e))o.e=turn(So,Sa,a.e,Sb,b.e,k);if(FREE.has(id)&&!same(a.h,b.h))o.h=turn(o.e,a.e,a.h,b.e,b.h,k)}
 else{
  // le buste part un peu avant les hanches en descente, et se redresse après les jambes au soulevé
  if(FIRST.has(id))o.t=lerp(a.t,b.t,Math.pow(k,.82));if(id==='deadlift')o.t=lerp(a.t,b.t,Math.pow(k,1.45));
  if(o.t>25&&!('hd'in a)&&a.t!==b.t)o.hd=-Math.min(12,(o.t-25)*.22);
  const Ja=joints(a),Jb=joints(b);
  if(sc.arc){o.h=turn(sc.arc,sc.arc,a.h,sc.arc,b.h,k);if(a.el)o.el=turn(joints({...o,el:undefined}).R,Ja.R,Ja.E,Jb.R,Jb.E,k)}
  else if(a.el||b.el){const So=joints({...o,el:undefined,h:[0,0],fa:undefined}).R;o.el=a.fa!==undefined&&!sc.orb?mix(a.el,b.el,k):turn(So,Ja.R,Ja.E,Jb.R,Jb.E,k);if(PRESS.has(id))o.h=mix(Ja.A,Jb.A,k);else if(a.fa===undefined){if(!same(a.h,b.h)&&!(a.h?.[2]==='r'))o.h=turn(o.el,Ja.E,Ja.A,Jb.E,Jb.A,k);else o.h=mix(Ja.A,Jb.A,k)}}
  if((a.kn||b.kn)&&!(a.kn&&b.kn))o.kn=mix(Ja.K,Jb.K,k)}
 if(fx){// respiration et léger accompagnement du corps
  if(sc.v==='f'){if(!same([0,a.s],[0,b.s])||!FREE.has(id)&&!['upright','sidebend'].includes(id)){}else o.s+=fx.b*.35}
  else{if(STAND.has(id))o.t-=fx.e*1.8;o.t+=fx.b*.35;o.hd=(o.hd||0)+fx.b*.7}}
 return o}
// marche : un pied pousse au sol pendant que l'autre se lève et passe devant
function gait(sc,p){const f=q=>{q=((q%1)+1)%1;const st=q<.6,u=st?q/.6:(q-.6)/.4,s=u*u*(3-2*u);return st?{f:[lerp(121,79,u),152],l:0}:{f:[lerp(79,121,s),152-Math.sin(u*Math.PI)*13],l:Math.sin(u*Math.PI)}},n=f(p),g=f(p+.5),bob=Math.cos(p*4*Math.PI)*1.3,sw=Math.sin(p*2*Math.PI);
 return{H:[100,75.5+bob],t:3,f:n.f,ft:n.l*22,h:[103+sw*2,78.5+bob],f2:g.f,toe2:[g.f[0]+13,g.f[1]+3+g.l*5],hd:0}}
let LD='st';
const jerk=x=>x<=0?0:x>=1?1:x*x*x*(x*(x*6-15)+10);
// position (0 à 1) et effort à l'instant t, avec une petite variation d'une répétition à l'autre
function tempo(id,t){id=id.split(':')[0];
 if(HOLD.has(id))return{k:.5-.5*Math.cos(t/4200*2*Math.PI),e:0};
 const z=SLOW.has(id)?1.35:BIG.has(id)?1.2:1,[c,h,x,w]=[950*z,260*z,1900*z,340*z],T=c+h+x+w,n=Math.floor(t/T),u=t-n*T,v=Math.abs(Math.sin(n*12.99)*43758.5)%1,top=1-v*.025;let k,e=0;
 if(u<c){const q=u/c;k=jerk(Math.pow(q,.92))*top;e=Math.sin(Math.PI*q)}else if(u<c+h)k=top;else if(u<c+h+x){const q=(u-c-h)/x;k=(1-jerk(q))*top}else k=0;
 return{k:DOWN.has(id)?1-k:k,e}}
function paint(full,k,fx){const[id,ld]=full.split(':'),sc=S[id],B=brush(),P=fx&&fx.p!==undefined?gait(sc,fx.p):pose(sc,k,id,fx);LD=ld||'st';P.w=DOWN.has(id)?1-k:k;if(!sc.nofloor)B.l([sc.fx?.[0]??20,163],[220,163],1.4,'#cdb79c');sc.bg?.(B,P);(sc.v==='f'?face:side)(B,P,sc);return B}
// une image à l'instant t : on ne change que les coordonnées des formes déjà à l'écran
function play(svg,id,t){const m=tempo(id,t),fx={b:Math.sin(t/3600*2*Math.PI),e:m.e};if(id==='carry')fx.p=t/1250;const B=paint(id,m.k,fx);
 if(svg._id!==id||svg._n?.length!==B.geo.length){svg.innerHTML=B.out;svg._n=[...svg.querySelectorAll('path,circle,ellipse,g')];svg._g=[];svg._id=id}
 B.geo.forEach((g,i)=>{const p=svg._g[i];for(const a in g)if(!p||p[a]!==g[a])svg._n[i].setAttribute(a,g[a])});svg._g=B.geo}
const boxes={};
function view(id,r){const K=id+r;if(boxes[K])return boxes[K];const b=[1e9,1e9,-1e9,-1e9];for(const k of[0,.25,.5,.75,1]){const x=paint(id,k).box;b[0]=Math.min(b[0],x[0]);b[1]=Math.min(b[1],x[1]);b[2]=Math.max(b[2],x[2]);b[3]=Math.max(b[3],x[3])}
 let w=b[2]-b[0]+16,h=b[3]-b[1]+14;const cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2;if(w/h<r)w=h*r;else h=w/r;return boxes[K]=[cx-w/2,cy-h/2,w,h].map(f1).join(' ')}
/* ---- silhouette du suivi : plaques musculaires, demi-corps [écart au centre, hauteur] dessiné en miroir ---- */
const AT={
 body:[[11,44],[13.5,52],[15,60],[25,67],[39,71.5],[51,73],[61,80.5],[66.5,93],[65.5,103],[72.5,112],[76,126],[73,140],[77,149],[85,162],[91,179],[95.5,196],[98,206],[92,212],[85.5,206],[78,190],[67,174],[59.5,160],[56.5,149],[50.5,139],[45,124],[41.5,138],[36.5,156],[33.5,170],[36,183],[42,200],[47,223],[47,247],[41,274],[33,293],[32,303],[37,318],[37.5,334],[31.5,358],[22.5,380],[21,391],[30,406],[31,413],[9,413],[7,400],[8.5,384],[5,361],[3,337],[5.5,315],[8,301],[6,285],[4,262],[2.2,240],[0,226]],
 front:[
  [null,[[2.5,60],[8,50],[12.5,53],[12,66],[4,77],[2.5,72]]],
  ['trap',[[16,62],[25,68.5],[38,73],[28,76],[14,75]]],
  ['pec',[[1.6,80.5],[13,78],[30,78.5],[42,83.5],[47.5,95],[46,107],[36,116],[21,119.5],[7,116],[1.6,109]]],
  ['ep',[[31,77],[42,73],[51.5,75],[54,87],[50,101],[46.5,91],[41.5,82.5]]],
  ['ep',[[53,74.5],[61,81.5],[66,94],[65,103.5],[57.5,108],[51.5,102.5],[55.5,88]]],
  ['tri',[[45.5,109],[48.5,122],[53,137],[56.5,147],[51,139],[45.5,126]]],
  ['bi',[[50.5,105],[57.5,110],[65.5,105.5],[72,113],[75,126.500],[70,141],[61.5,146],[54.5,137.5],[49.5,122]]],
  ['av',[[70,143.500],[76,150],[84,163],[90,180],[93.5,195],[87,189],[77.5,172],[70,157]]],
  ['av',[[63.5,148.500],[68,147],[69.500,159],[77.500,175.500],[88,194],[86.500,201],[74.500,183],[65.500,166]]],
  ['av',[[59.5,153],[62.500,156],[65,169],[74,185.500],[83.500,201],[78,190],[66,173.500],[59.500,161]]],
  [null,[[31.5,121.500],[43,116],[42.500,123],[32.500,128]]],[null,[[31.5,129.500],[42,125],[40.500,131],[31.500,135.500]]],[null,[[31,137.500],[40,133],[38.500,139.500],[31,143.500]]],
  ['abs',[[1.6,121],[12,121.500],[20,126],[19.500,132],[1.600,131]]],['abs',[[1.600,133.500],[19.500,134.500],[19.500,146],[1.600,145]]],['abs',[[1.600,147.500],[19.500,148.500],[18.500,160.500],[1.600,160]]],['abs',[[1.600,162.500],[18.500,163],[19.500,178],[15.500,195],[8.500,211],[1.600,217]]],
  ['abs',[[22,127],[29.500,130],[29.500,145.500],[36,151],[33.500,168],[34.500,183],[28,193],[22,181],[21,162],[22,145]],.6],
  [null,[[36,185],[41.500,199],[45,216],[38.500,206],[30,194.500]]],
  ['quad',[[38,209],[45.500,219],[47,240],[45,259],[38,280],[31.500,289],[31.500,272],[35.500,250],[37,228]]],
  ['quad',[[26,197],[34.500,206],[35.500,228],[33.500,250],[29.500,274],[25,287],[20.500,270],[20,248],[22.500,222]]],
  ['quad',[[17.500,247],[18.500,270],[23,288],[17.500,293],[10.500,288],[8.500,273],[12,258]]],
  ['quad',[[22.500,194],[24,201],[20,223],[15,244],[9,264],[7.500,254],[12,230],[17,209]]],
  ['add',[[3,224],[9,215.500],[15,208],[11.500,228],[7,250],[4.500,252]]],
  ['mol',[[8.500,307],[14.500,314],[14.500,338],[13,364],[8.500,362],[4.500,340],[6,321]]],
  [null,[[16,303],[24,311],[26,332],[23.500,356],[18,378],[15.500,366],[17,340],[17,320]]],
  [null,[[27.500,305],[33.500,316],[36.500,333],[31,355],[22,378],[26,354],[28.500,332]]],
  [null,[[10.500,385],[19,385],[21,394],[16,411],[10,411],[9,399]]],[null,[[22,395],[29,406],[29,411],[18.500,411]]]],
 back:[
  ['trap',[[1.400,47],[9.500,49],[13.500,60],[24,68.500],[42,73.500],[34,82],[22,92],[12,112],[1.400,137]]],
  ['ep',[[44,74],[55,75.500],[63,84],[66,95.500],[63,105],[54,99],[46,89],[37.500,82]]],
  ['dos',[[24,93],[35.500,84.500],[45,91.500],[52.500,102],[46,108],[34,107],[21.500,101.500]]],
  ['dos',[[20,104.500],[34,109.500],[47,110.500],[44.500,120],[30,118.500],[16.500,112.500]]],
  ['dos',[[14.500,115.500],[30,121],[43.500,122.500],[40.500,138],[35,155],[27,168],[16.500,177],[8.500,160],[6,139]]],
  ['lomb',[[1.400,141],[4.500,145],[7.500,165],[13,180],[10.500,190],[1.400,195]]],
  [null,[[18.500,179],[29,169],[33.500,171],[35.500,183],[29,189.500],[15,189]]],
  ['tri',[[57,107],[65,105],[72,113],[75,126.500],[72,139.500],[65.500,137],[60.500,122]]],['tri',[[46,112.500],[54.500,106.500],[58,122],[63.500,138],[60.500,145],[53,138],[47,126]]],
  ['av',[[72,143],[76.500,150],[84.500,163],[90.500,180],[93.500,195],[87,189],[77.500,171.500],[70,156]]],['av',[[61.500,148.500],[68.500,146],[69.500,158.500],[78,176],[88,195],[86,202],[69.500,177],[60,160]]],
  ['fess',[[1.600,198],[12,192],[27,192],[38,199],[45.500,215],[43,231],[29,238],[11,236.500],[1.600,230]]],
  ['isch',[[26.500,241],[42,235.500],[46.500,247],[41.500,270],[34,289],[28.500,288],[27.500,265]]],['isch',[[4.500,239],[15,240.500],[24,241.500],[25,265],[22.500,288],[15,293],[8.500,283],[5,262]]],
  ['mol',[[20.500,306],[29.500,302.500],[36.500,318],[36,336],[29.500,349],[22.500,343]]],['mol',[[8.500,307],[18,306],[19,325],[20,345],[13.500,353.500],[6,342],[4.500,325]]],
  ['mol',[[8.500,356],[14.500,357.500],[21.500,349.500],[30.500,353],[24.500,369],[19,384],[11,384]]],
  [null,[[10.500,388],[19,388],[24.500,404],[22,411],[11,411]]]]};
function atlas(lv,back){
 const id='a'+Math.random().toString(36).slice(2,7),X=120,LINE='#dcbc95',OFF='#40271a';
 const sm=(P,m,t=8.5)=>{const n=P.length,Q=P.map(([x,y])=>[X+(m?-x:x),y]);let d='M'+Q[0].map(f1).join(' ');for(let i=0;i<n;i++){const a=Q[(i+n-1)%n],b=Q[i],q=Q[(i+1)%n],e=Q[(i+2)%n];d+=`C${f1(b[0]+(q[0]-a[0])/t)} ${f1(b[1]+(q[1]-a[1])/t)} ${f1(q[0]-(e[0]-b[0])/t)} ${f1(q[1]-(e[1]-b[1])/t)} ${f1(q[0])} ${f1(q[1])}`}return d+'Z'};
 const R=AT.body,sil=sm([...R,...R.slice(0,-1).reverse().map(([x,y])=>[-x,y])],0,6);
 const heat2=v=>v>0?hx('#94491c','#ff8220',Math.min(1,v)):OFF;
 const plates=(back?AT.back:AT.front).map(([m,P,k])=>{const v=m?(lv[m]||0)*(k||1):0;return`<path d="${sm(P)}${sm(P,1)}" fill="${heat2(v)}"/>`}).join('');
 // mains : paume et doigts
 const F=[[96,206,101.5,224],[93.2,208,97,227.5],[90.4,208,92.2,227],[87.8,206.500,87.800,222.500]],T=[95.500,200,107,211.500];
 const fing=(w,c)=>[0,1].map(m=>[...F,T].map(l=>`<path d="M${f1(X+(m?-l[0]:l[0]))} ${l[1]}L${f1(X+(m?-l[2]:l[2]))} ${l[3]}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`).join('')).join('');
 const palm=[[88,199],[94.500,197],[99,205],[97,212.500],[88,212],[86,205]];
 const h=[[0,0],[10,1.800],[16.800,10],[17.800,22],[15.600,36],[11.500,46],[0,49]],head=sm([...h,...h.slice(1,-1).reverse().map(([x,y])=>[-x,y])],0,6),ear=[[17,20],[20,19],[20,26],[17,31],[15.500,30]];
 return`<svg viewBox="4 -5 232 424" role="img" aria-label="${back?'De dos':'De face'}"><defs><clipPath id="${id}"><path d="${sil}"/></clipPath></defs><g fill="${LINE}">${fing(5.4,LINE)}<path d="${sm(palm)}${sm(palm,1)}" stroke="${LINE}" stroke-width="2"/><path d="${sil}" stroke="${LINE}" stroke-width="1.6" stroke-linejoin="round"/><path d="${head}"/><path d="${sm(ear)}${sm(ear,1)}"/></g>${fing(3,OFF)}<path d="${sm(palm)}${sm(palm,1)}" fill="${OFF}"/><g clip-path="url(#${id})" stroke="${LINE}" stroke-width="1.5" stroke-linejoin="round">${plates}</g><path d="${sil}" fill="none" stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round"/></svg>`}
const PLUS={incline:['tri'],inclinedb:['tri'],inclinemac:['tri'],bench:['ep'],benchdb:['ep'],press:['ep'],pushup:['ep'],dips:['ep'],close:['ep'],row:['ep'],rowmac:['ep'],rowcable:['ep'],rowdb:['ep'],highrow:['ep'],dipsmac:['ep'],pulloverdb:[],bulgarian:['isch'],hack:['fess'],legext:[]};
return{ids:Object.keys(S),map:atlas,label:m=>M[m],
 // séries comptées par muscle : 1 pour le muscle principal, 0,5 pour les autres
 load:id=>{id=id.split(':')[0];const o={};S[id].m.forEach((m,i)=>o[m]=i?.5:1);(PLUS[id]||[]).forEach(m=>o[m]??=.5);if(id==='deadlift'||id==='rdl'||id==='rdldb')o.isch=o.fess=1;return o},name:id=>N[id.split(':')[0]],muscles:id=>S[id.split(':')[0]].m.map(m=>M[m]).join(', '),
 // machine à disques (Hammer Strength, convergente, iso-latérale, Pure) ou à colonne de poids
 full:(n,id)=>S[id]?.mach&&!/colonne|selectori|guidee/.test(n)&&/hammer|disques?|plate ?load|iso ?lat|convergent|\bpure\b/.test(n.replace(/-/g,' '))?id+':pl':id,
 match:n=>R.find(([r])=>r.test(n))?.[1]||null,
 svg:(id,r=1,k=1,c='')=>`<svg class="${c}" viewBox="${view(id,r)}" role="img" aria-label="${N[id.split(':')[0]]}">${paint(id,k).out}</svg>`,
 frame:(id,k)=>paint(id,k).out,play,tempo}
})();
