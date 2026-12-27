// Illustrations d'exercices : un mannequin articulé, dessiné par le code.
// Chaque scène donne deux positions (a : départ, b : arrivée) ; coudes et genoux sont calculés.
const EXOS=(()=>{
const C={skin:'#cf9c76',hi:'#deb18d',sh:'#b57f59',ln:'#9c6643',far:'#ad7a55',farsh:'#96653f',short:'#4b3023',shhi:'#5f4031',hair:'#3a241a',onl:'#c65f16',iron:'#5b4031',pad:'#c4a583',frame:'#bba288',on:'#ef8a3c'};
const L={t:48,ua:27,fa:25,th:40,sh:40};
const rad=d=>d*Math.PI/180,lerp=(a,b,k)=>a+(b-a)*k,mix=(a,b,k)=>a===undefined?b:b===undefined?a:Array.isArray(a)?a.map((v,i)=>typeof v==='number'?lerp(v,b[i],k):v):typeof a==='number'?lerp(a,b,k):a;
const f1=n=>n.toFixed(1);
/* ---- pinceau : dessine et mesure ---- */
function brush(){let o='',x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const ext=(x,y,r)=>{x0=Math.min(x0,x-r);y0=Math.min(y0,y-r);x1=Math.max(x1,x+r);y1=Math.max(y1,y+r)};
 return{get out(){return o},get box(){return[x0,y0,x1,y1]},ext,
 l(a,b,w,c){ext(...a,w/2);ext(...b,w/2);o+=`<path d="M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`},
 c(p,r,c,s){ext(...p,r);o+=`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" fill="${c}"${s?` stroke="${s}" stroke-width="2"`:''}/>`},
 e(p,rx,ry,a,c){o+=`<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(rx)}" ry="${f1(ry)}" transform="rotate(${f1(a)} ${f1(p[0])} ${f1(p[1])})" fill="${c}"/>`},
 poly(P,c){P.forEach(p=>ext(...p,1));o+=`<path d="M${P.map(p=>p.map(f1).join(' ')).join('L')}Z" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>`},
 raw(t){o+=t},
 // contour lisse fermé passant par les points
 sm(P,c,st,w=.9){P.forEach(p=>ext(...p,1));const n=P.length;let d='M'+P[0].map(f1).join(' ');for(let i=0;i<n;i++){const a=P[(i+n-1)%n],b=P[i],q=P[(i+1)%n],e=P[(i+2)%n];d+=`C${f1(b[0]+(q[0]-a[0])/6)} ${f1(b[1]+(q[1]-a[1])/6)} ${f1(q[0]-(e[0]-b[0])/6)} ${f1(q[1]-(e[1]-b[1])/6)} ${f1(q[0])} ${f1(q[1])}`}o+=`<path d="${d}Z" fill="${c}"${st?` stroke="${st}" stroke-width="${w}" stroke-linejoin="round"`:''}/>`},
 // trait fin de définition
 ln(P,c,w=.9){let d='M'+P[0].map(f1).join(' ');for(let i=0;i<P.length-1;i++){const a=P[i-1]||P[i],b=P[i],q=P[i+1],e=P[i+2]||q;d+=`C${f1(b[0]+(q[0]-a[0])/6)} ${f1(b[1]+(q[1]-a[1])/6)} ${f1(q[0]-(e[0]-b[0])/6)} ${f1(q[1]-(e[1]-b[1])/6)} ${f1(q[0])} ${f1(q[1])}`}o+=`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`},
 // membre effilé, rayon r1 vers r2
 m(a,b,r1,r2,c){ext(...a,r1);ext(...b,r2);const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,n=[-dy/d,dx/d];
  o+=`<path d="M${f1(a[0]+n[0]*r1)} ${f1(a[1]+n[1]*r1)}A${r1} ${r1} 0 1 1 ${f1(a[0]-n[0]*r1)} ${f1(a[1]-n[1]*r1)}L${f1(b[0]-n[0]*r2)} ${f1(b[1]-n[1]*r2)}A${r2} ${r2} 0 1 1 ${f1(b[0]+n[0]*r2)} ${f1(b[1]+n[1]*r2)}Z" fill="${c}" stroke="${c}" stroke-width=".6" stroke-linejoin="round"/>`}}}
/* ---- articulations ---- */
function ik(a,t,l1,l2,s){let dx=t[0]-a[0],dy=t[1]-a[1],d=Math.hypot(dx,dy)||.01;const M=l1+l2-.5,m=Math.abs(l1-l2)+1;if(d>M){dx*=M/d;dy*=M/d;d=M}else if(d<m){dx*=m/d;dy*=m/d;d=m}
 const p=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-p*p)),ux=dx/d,uy=dy/d;return{j:[a[0]+ux*p+uy*h*s,a[1]+uy*p-ux*h*s],e:[a[0]+dx,a[1]+dy]}}
const pol=(p,a,l)=>[p[0]+Math.sin(rad(a))*l,p[1]+Math.cos(rad(a))*l];
const up=(p,a,l)=>[p[0]+Math.sin(rad(a))*l,p[1]-Math.cos(rad(a))*l];
function joints(P){
 const H=P.H,S=up(H,P.t,L.t),hd=up(S,P.t+(P.hd||0),17),rel=q=>[S[0]-Math.sin(rad(P.t))*q[0]+Math.cos(rad(P.t))*q[1],S[1]+Math.cos(rad(P.t))*q[0]+Math.sin(rad(P.t))*q[1]];
 const arm=(h,el,fa,s)=>{if(Array.isArray(h)&&h[2]==='r')h=rel(h);if(fa!==undefined)return{E:el,A:pol(el,fa,L.fa)};if(el)return{E:el,A:h};const r=ik(S,h,L.ua,L.fa,-(s??1));return{E:r.j,A:r.e}};
 const leg=(f,kn,sa,s)=>{if(sa!==undefined)return{K:kn,F:pol(kn,sa,L.sh)};if(kn)return{K:kn,F:f};const r=ik(H,f,L.th,L.sh,s??1);return{K:r.j,F:r.e}};
 return{H,S,hd,rel,...arm(P.h,P.el,P.fa,P.es),...leg(P.f,P.kn,P.sa,P.ks),n:P.h2||P.fa2!==undefined?arm(P.h2,P.el2,P.fa2,P.es2):null,g:P.f2||P.kn2?leg(P.f2,P.kn2,P.sa2,P.ks2):null}}
/* ---- anatomie : [position le long du segment, écart vers l'avant] ---- */
const Z={
 bras:[[-.2,4],[-.08,8],[.14,9],[.34,7.6],[.5,8.2],[.66,7.8],[.84,5.4],[1,4.7],[1.08,1],[1,-4.4],[.84,-5],[.62,-7.4],[.42,-8.6],[.2,-8.2],[-.02,-8.6],[-.2,-5]],
 avant:[[-.1,0],[-.02,4.4],[.16,6.6],[.34,6.2],[.6,4.2],[.86,3],[1.02,2.9],[1.02,-2.8],[.8,-3.2],[.5,-4.6],[.22,-5.9],[.02,-4.8]],
 cuisse:[[-.2,2],[-.06,9],[.15,11.6],[.4,12.2],[.62,11],[.8,9],[.92,7.6],[1.04,6],[1.08,0],[1.02,-5.6],[.86,-6.2],[.66,-8.4],[.42,-10.4],[.18,-11.4],[-.06,-11],[-.2,-5]],
 jambe:[[-.1,0],[-.02,6.4],[.1,6.4],[.24,5.4],[.55,4.7],[.85,3.7],[1.03,3.8],[1.04,-3.6],[.84,-3.6],[.66,-4.8],[.5,-7.6],[.32,-9.6],[.17,-8.6],[.04,-5.8]],
 torse:[[-.16,4],[-.06,9],[.12,8.8],[.34,8.8],[.54,9.8],[.64,12.4],[.78,14.8],[.92,13],[1.04,7.6],[1.18,5],[1.24,0],[1.17,-4.6],[1.05,-8],[.92,-12],[.76,-12.8],[.56,-10.6],[.36,-8],[.2,-8.2],[.04,-11],[-.1,-11],[-.18,-5]],
 ep:[[-.24,-2],[-.18,5],[.02,8.6],[.24,7.6],[.42,3],[.5,-.6],[.36,-4.6],[.16,-8],[-.06,-8]],
 bi:[[.36,3.4],[.48,7.8],[.62,7.8],[.8,5.2],[.94,2.8],[.8,1],[.56,.4]],
 tri:[[.2,-3],[.3,-7.6],[.46,-8.3],[.64,-6.9],[.86,-4.6],[.94,-2.4],[.74,-1.2],[.48,-.8]],
 av:[[.02,2.6],[.16,6.2],[.34,5.8],[.6,3.8],[.78,1.6],[.5,-.6],[.16,-1.4]],
 quad:[[.3,6],[.4,11.6],[.6,10.5],[.78,8.4],[.9,6.2],[.94,2.6],[.84,.8],[.66,2.4],[.42,2.4]],
 isch:[[.3,-4],[.36,-10.3],[.52,-9.4],[.72,-7.2],[.94,-5.2],[.9,-2.6],[.66,-2],[.42,-1.4]],
 fess:[[-.2,-6],[-.08,-11.4],[.12,-12.4],[.3,-10.6],[.32,-6],[.16,-2.4],[-.06,-1.6]],
 mol:[[.05,-4],[.17,-8],[.32,-9],[.48,-7.2],[.62,-4],[.5,-1.8],[.28,-1.2],[.12,-1.4]],
 pec:[[.62,3],[.62,10.6],[.72,13.8],[.84,13.8],[.95,9.6],[.96,4],[.86,0],[.72,-.4]],
 abs:[[.04,3.4],[.04,8],[.2,8.2],[.42,8.6],[.58,9.6],[.6,6],[.46,3.8],[.24,3.2]],
 dos:[[.3,-3],[.38,-7.4],[.56,-10],[.74,-12.2],[.88,-11.8],[.92,-7],[.8,-2],[.6,1],[.42,.6]],
 lomb:[[-.02,-4],[.02,-10],[.18,-7.8],[.36,-7.4],[.42,-4.6],[.22,-3.2]],
 trap:[[.92,-10.6],[1.04,-7.6],[1.2,-4.4],[1.24,-1],[1.1,-1.6],[.96,-4.6]]};
const at=(a,b,s=1)=>{const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;return([q,o])=>[a[0]+dx*q+dy/d*o*s,a[1]+dy*q-dx/d*o*s]};
// bord arrière ombré d'un contour
const rim=(P,k=3)=>{const b=P.filter(p=>p[1]<-2);return[...b,...[...b].reverse().map(([q,o])=>[q,o+k])]};
function muscle(B,f,k,on,far,col){const P=Z[k].map(f);if(on&&col)B.sm(P,col,C.onl,1);else if(on){B.sm(P,C.on,C.onl,1);const n=Z[k],q=n.map(p=>p[0]),o=n.map(p=>p[1]),q0=Math.min(...q),q1=Math.max(...q),o0=Math.min(...o),o1=Math.max(...o);if(k!=='abs')for(const r of[.4,.62])B.ln([[lerp(q0,q1,.24),lerp(o0,o1,r)],[lerp(q0,q1,.5),lerp(o0,o1,r+.05)],[lerp(q0,q1,.76),lerp(o0,o1,r-.02)]].map(f),'#ffb878',.9)}
 else if(!far)B.sm(P,C.hi,C.sh,.7)}
function limb(B,a,b,k,c,sh,out,s){const f=at(a,b,s);B.sm(Z[k].map(f),c,out,1);B.sm(rim(Z[k],2.6).map(f),sh);return f}
function shoe(B,F,T){const f=at(F,T),d=Math.hypot(T[0]-F[0],T[1]-F[1])||1,u=q=>q/d;B.sm([[u(-5),1],[u(-4.5),5],[u(1),6],[u(6),3.6],[u(12),1.6],[u(16.5),-1.2],[u(16),-4],[u(6),-3.6],[u(-3),-4.6],[u(-6),-3]].map(([q,o])=>f([q,o])),C.hair);B.ln([[u(-5),-4.4],[u(6),-4.4],[u(15.5),-4]].map(f),'#e8d3b8',1.5)}
/* ---- mannequin de profil, tourné vers la droite ---- */
function side(B,P,sc){
 const J=joints(P),on=m=>sc.m.includes(m),{S,H,E,A,K,F}=J;
 const leg=(K,F,toe,far)=>{const c=far?C.far:C.skin,sh=far?C.farsh:C.sh;
  const a=toe?0:P.ft??0,T=toe||[F[0]+Math.cos(rad(a))*13,F[1]+Math.sin(rad(a))*13+3];shoe(B,[F[0],F[1]+1],T);
  const g=limb(B,K,F,'jambe',c,sh,far?0:C.sh);muscle(B,g,'mol',!far&&on('mol'),far);
  const f=limb(B,H,K,'cuisse',c,sh,far?0:C.sh);muscle(B,f,'quad',!far&&on('quad'),far);muscle(B,f,'isch',!far&&on('isch'),far);
  if(!far)B.ln([[.98,-2],[1.02,2],[.98,5]].map(f),C.sh,1);
  B.sm(Z.cuisse.filter(p=>p[0]<.3).concat([]).map(([q,o])=>[q,o*1.05]).sort((x,y)=>Math.atan2(x[1],x[0]-.1)-Math.atan2(y[1],y[0]-.1)).map(f),far?'#38231a':C.short);
  B.sm([[.1,11.8],[.36,12.7],[.38,0],[.34,-11.4],[.1,-11.8],[0,0]].map(f),far?'#38231a':C.short);
  return f};
 const arm=(E,A,far)=>{const c=far?C.far:C.skin,sh=far?C.farsh:C.sh,f=limb(B,S,E,'bras',c,sh,far?0:C.ln);muscle(B,f,'tri',!far&&on('tri'),far);muscle(B,f,'bi',!far&&on('bi'),far);muscle(B,f,'ep',!far&&on('ep'),far);
  const g=limb(B,E,A,'avant',c,sh,far?0:C.ln);muscle(B,g,'av',!far&&on('av'),far)};
 const fist=(p,E,far)=>{const f=at(E,p),d=Math.hypot(p[0]-E[0],p[1]-E[1])||1;B.sm([[1-3/d,3],[1+2/d,4.4],[1+6/d,3],[1+6.4/d,-2],[1+3/d,-4],[1-3/d,-3]].map(f),far?C.far:C.skin,far?0:C.ln,.8)};
 if(J.g)leg(J.g.K,J.g.F,P.toe2,1);
 if(J.n){arm(J.n.E,J.n.A,1);fist(J.n.A,J.n.E,1);sc.far?.(B,J)}
 sc.mid?.(B,J);
 // tête de profil
 {const a=P.t+(P.hd||0),u=[Math.sin(rad(a)),-Math.cos(rad(a))],r=[-u[1],u[0]],h=J.hd,g=([x,y])=>[h[0]+r[0]*x+u[0]*y,h[1]+r[1]*x+u[1]*y],nk=at(S,h);
  B.sm([[-.2,6],[.3,5.2],[.75,4.6],[.9,0],[.75,-5],[.3,-5.6],[-.2,-7]].map(([q,o])=>nk([q,-o])),C.skin,C.sh,.7);if(on('cou'))B.sm([[.05,4],[.4,4.4],[.7,3.4],[.72,-3],[.4,-4.6],[.05,-5]].map(nk),C.on,C.onl,1);else B.ln([[.7,-2],[.4,1.5],[.12,4.5]].map(([q,o])=>nk([q,o])),C.sh,.9);
  B.sm([[-8.6,2],[-7.4,7],[-2,10.2],[4,9.8],[7.4,6.6],[7.7,3.2],[8.2,1.4],[10.2,-1.6],[8.3,-2.8],[8.6,-4.4],[8,-5.6],[8.2,-8],[6,-9.8],[2.6,-9],[-1.6,-6],[-6.2,-4.4]].map(g),C.skin,C.sh,.7);
  B.sm([[-9,1],[-8.4,7],[-3,11.2],[4,11],[7.8,7.8],[5.6,6.6],[1.8,6.4],[.4,3],[-1.4,2.2],[-3,-1],[-5,-4.6],[-7.8,-3.4]].map(g),C.hair);
  B.sm([[-1.8,1],[-.2,1.6],[.6,-.4],[-.6,-2.6],[-1.8,-1.6]].map(g),C.sh);B.ln([[5,2.6],[7.2,2.9]].map(g),C.hair,1.2);B.ln([[1.8,-7.6],[-1,-4.6],[-1.2,-2.6]].map(g),C.sh,.8)}
 // torse
 const f=at(H,S);B.sm(Z.torse.map(([q,o])=>[q,o]).map(([q,o])=>f([q,-o])),C.skin,C.sh,.8);
 const t=k=>([q,o])=>f([q,-o]);B.sm(rim(Z.torse,3).map(t()),C.sh);
 muscle(B,t(),'trap',on('trap'));muscle(B,t(),'dos',on('dos'));muscle(B,t(),'lomb',on('lomb'));muscle(B,t(),'abs',on('abs'));for(const q of[.18,.32,.46])B.ln([[q,3.6],[q+.02,8.3]].map(t()),on('abs')?C.onl:C.sh,.9);muscle(B,t(),'pec',on('pec'));
 for(const q of[.5,.58])B.ln([[q,2.4],[q+.05,5.2]].map(t()),C.sh,.9);
 const lf=leg(K,F,P.toe,0);
 if(on('fess'))muscle(B,lf,'fess',1);else B.ln([[-.08,-9],[.14,-10],[.28,-6]].map(lf),C.shhi,1.2);
 if(on('quad')||on('isch'))for(const k of['quad','isch'])if(on(k))muscle(B,lf,k,1);
 sc.pre?.(B,J);arm(E,A,0);sc.eq?.(B,J);fist(A,E,0)}
/* ---- mannequin de face, ou de dos quand le dos travaille ---- */
const hx=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(lerp(parseInt(a.substr(i,2),16),parseInt(b.substr(i,2),16),k)).toString(16).padStart(2,'0')).join('');
const heat=v=>hx('#fbd3a6','#e6640a',Math.min(1,v));
function face(B,P,sc){
 const lv=sc.lv,on=m=>lv?lv[m]>0:sc.m.includes(m),cf=m=>lv?heat(lv[m]):C.on,X=120,s=P.s,hy=s+(P.hy??46),back=lv?sc.back:on('dos')||on('trap')&&!on('ep'),r=hy-s-46,kn=P.k??[12,hy+38],an=P.f??[13,hy+76];
 const sd=i=>q=>[X+i*q[0],q[1]],both=(P,c,st,w)=>{for(const i of[-1,1])B.sm(P.map(([x,y])=>[X+i*x,s+y]),c,st,w)},half=(P,c,st)=>B.sm([...P,...[...P].reverse().map(([x,y])=>[-x,y])].map(([x,y])=>[X+x,s+y]),c,st,.8);
 for(const i of[-1,1]){const q=sd(i),K=q(kn),F=q(an),H=q([9,hy]);
  B.sm([[-4.4,2],[-3.6,6],[-3.4,10.5],[0,12.6],[4.4,11.6],[5.4,7],[4.2,2]].map(([x,y])=>[F[0]+i*x,F[1]+y]),C.hair);
  const g=at(K,F,-i),f=at(H,K,-i);
  B.sm([[-.08,0],[0,6.2],[.12,6.8],[.32,8.2],[.55,6.2],[.8,4.2],[1.03,4],[1.03,-3.8],[.8,-4],[.56,-5.6],[.34,-7.4],[.14,-6.4],[0,-6]].map(g),C.skin,C.sh,.8);const mo=lv&&back&&on('mol')?cf('mol'):C.hi,ml=mo===C.hi?C.sh:C.onl;B.sm([[.1,3],[.3,7.4],[.52,5.4],[.6,2],[.34,1.6]].map(g),mo,ml,.7);B.sm([[.14,-3],[.34,-6.6],[.54,-4.8],[.58,-1.6],[.34,-1]].map(g),mo,ml,.7);
  B.sm([[-.1,0],[0,9],[.2,11.4],[.45,11.6],[.7,9.8],[.88,7.4],[1.02,6.6],[1.06,0],[1,-6.4],[.86,-7.6],[.72,-9],[.5,-9],[.25,-8.4],[0,-7]].map(f),C.skin,C.sh,.8);
  const qk=back&&lv?'isch':'quad',qd=on(qk);B.sm([[.36,3],[.5,10.6],[.7,8.6],[.88,5],[.8,2.4]].map(f),qd?cf(qk):C.hi,qd?C.onl:C.sh,.8);B.sm([[.56,-2],[.7,-7.8],[.84,-7.2],[.94,-3.4],[.8,-1.2]].map(f),qd?cf(qk):C.hi,qd?C.onl:C.sh,.8);
  B.sm([[-.1,-3],[0,10],[.2,12.2],[.4,12.4],[.41,0],[.38,-9.4],[.16,-9]].map(f),C.short);
  if(on('add'))B.sm([[.14,-1],[.2,-7.6],[.45,-8.4],[.72,-7.8],[.7,-4],[.4,-1.6]].map(f),cf('add'),C.onl,1);if(lv&&back)B.sm([[-.12,-2],[-.04,6],[.12,9.6],[.3,7.6],[.34,0],[.24,-6],[.02,-7]].map(f),on('fess')?cf('fess'):C.hi,on('fess')?C.onl:C.sh,.9);else if(on('fess')&&!lv)B.sm([[-.1,6],[.04,11],[.22,12],[.34,9],[.2,5],[.02,4]].map(f),C.on,C.onl,1);
  B.ln([[1,-3],[1.04,0],[1,3]].map(f),C.sh,1)}
 if(P.tilt!==undefined)B.raw(`<g transform="rotate(${f1(P.tilt)} ${X} ${hy-6})">`);
 // cou, tête
 B.sm([[-6,-13],[6,-13],[6.4,-5],[12,1],[-12,1],[-6.4,-5]].map(([x,y])=>[X+x,s+y]),C.skin,C.sh,.7);
 for(const i of[-1,1])B.sm([[8,-19],[9.8,-20],[9.6,-16],[7.8,-14.6]].map(([x,y])=>[X+i*x,s+y]),C.skin,C.sh,.7);
 half([[0,-30],[5,-29],[8.2,-24],[8.2,-18],[7,-12.4],[3.6,-8.8],[0,-8]],C.skin,C.sh);
 if(back)half([[0,-31],[5.6,-29.8],[9,-24.4],[8.6,-18],[6.4,-13],[0,-12]],C.hair);else{half([[0,-31],[5.6,-29.8],[9,-24.6],[8.2,-20.4],[6.8,-23.8],[0,-25]],C.hair);for(const i of[-1,1]){B.ln([[2,-20.8],[4,-21.4],[6,-20.6]].map(([x,y])=>[X+i*x,s+y]),C.hair,1.1);B.ln([[6.8,-14],[4,-10.4]].map(([x,y])=>[X+i*x,s+y]),C.sh,.7)}B.ln([[-.6,-19],[-1.2,-16.4],[.8,-16.2]].map(([x,y])=>[X+x,s+y]),C.sh,.8);B.ln([[-2.2,-13],[2.2,-13]].map(([x,y])=>[X+x,s+y]),C.ln,.9)}
 // tronc en V
 half([[0,-5],[6,-6],[13,-2],[20,1.5],[23,8],[21,15],[19.6,23],[14.6,34+r*.6],[13.4,40+r],[15,47+r],[0,49+r]],C.skin,C.sh);
 half([[0,41+r],[14,40.6+r],[16,46+r],[14,50+r],[0,51+r]],C.short);
 const tr=on('trap'),lt=on('dos'),pc=on('pec'),ab=on('abs');
 if(back){both([[.8,-9],[5.6,-7],[13,-1.6],[17,1.6],[9,9],[2.6,24],[.8,26]],tr?cf('trap'):C.hi,tr?C.onl:C.sh,.8);both([[4.6,20],[9.6,10.6],[19.4,12],[19,22],[14,32],[5,38+r],[2.6,34]],lt?cf('dos'):C.hi,lt?C.onl:C.sh,.8);if(lt&&!lv)for(const k of[0,5])both([[7,24+k],[13,19+k],[17.4,15.6+k],[13,20+k]],'#ffb878');B.ln([[X,s+4],[X,s+40+r]],C.ln,1);both([[1,30+r],[4.6,33+r],[5.4,41+r],[1,42+r]],on('lomb')?cf('lomb'):C.hi,on('lomb')?C.onl:C.sh,.7)}
 else{both([[2,-4],[7,-6.4],[15,-1],[8,1.4]],tr?cf('trap'):C.hi,tr?C.onl:C.sh,.8);both([[.9,5.4],[5,3],[13,3.4],[19,7.4],[18,13],[12.6,17.6],[5,18],[1,15.6]],pc?cf('pec'):C.hi,pc?C.onl:C.sh,.9);if(pc&&!lv)for(const k of[0,4.4])both([[4,8+k*.8],[10,7.4+k],[16.4,7.8+k*.8],[10,8.4+k]],'#ffb878');
  for(const[y,h]of[[20,5],[26,5],[32,5]])both([[.9,y],[5,y-.4],[6.6,y+h/2],[5.4,y+h],[.9,y+h]],ab?cf('abs'):C.hi,ab?C.onl:C.sh,.8);both([[.9,38],[5.6,38],[4.4,43+r],[.9,45+r]],ab?cf('abs'):C.hi,ab?C.onl:C.sh,.8);
  for(const i of[-1,1])for(const y of[19,23,27])B.ln([[9,y+3],[13,y+1],[16.4,y-2]].map(([x,z])=>[X+i*x,s+z]),C.sh,1)}
 for(const i of[-1,1]){const q=sd(i),S=q([20,s+4]),E=q(P.e),A=q(P.h),f=at(S,E,-i),g=at(E,A,-i),len=Math.hypot(E[0]-S[0],E[1]-S[1]);
  B.sm(Z.bras.map(([a,o])=>[a,o*.94]).map(f),C.skin,C.ln,.9);const bt=on('bi')||on('tri')&&!pc;if(len>12)muscle(B,f,'bi',on('bi')&&!(lv&&back),0,lv&&cf('bi')),muscle(B,f,'tri',on('tri'),0,lv&&cf('tri'));
  B.sm(Z.avant.map(g),C.skin,C.ln,.9);if(Math.hypot(E[0]-A[0],E[1]-A[1])>12)muscle(B,g,'av',on('av'),0,lv&&cf('av'));muscle(B,f,'ep',on('ep'),0,lv&&cf('ep'))}
 const q=i=>sd(i)(P.h);sc.eq?.(B,{l:q(-1),r:q(1),P,X,s,hy});for(const i of[-1,1]){const p=q(i);B.sm([[-3.6,-3],[0,-4.4],[3.8,-3],[4.2,1.4],[1.6,4.4],[-2.6,4],[-4.2,1]].map(([x,y])=>[p[0]+x,p[1]+y]),C.skin,C.ln,.8);B.ln([[-2,0],[2.4,0]].map(([x,y])=>[p[0]+x,p[1]+y]),C.sh,.7)}
 if(P.tilt!==undefined)B.raw('</g>')}
/* ---- matériel ---- */
const disc=(B,p,r=17)=>{B.c(p,r,C.iron);B.c(p,r*.62,'#75564380');B.c(p,3,C.pad)};
const db=(B,p,a=0)=>{const d=[Math.cos(rad(a))*9,Math.sin(rad(a))*9],x=[p[0]-d[0],p[1]-d[1]],y=[p[0]+d[0],p[1]+d[1]];B.l(x,y,3.4,C.iron);const n=[-d[1]/9*4,d[0]/9*4];for(const z of[x,y])B.l([z[0]-n[0],z[1]-n[1]],[z[0]+n[0],z[1]+n[1]],6.5,C.iron)};
const cable=(B,a,b)=>{B.l(a,b,1.6,C.hair)};
const pad=(B,a,b,w=8)=>B.l(a,b,w,C.pad),fr=(B,a,b,w=5)=>B.l(a,b,w,C.frame);
const tool=(k,o={})=>(B,J)=>{const p=J.A;if(k==='bar')disc(B,p,o.r);else if(k==='db')db(B,p,o.a||0);else if(k==='cable'){cable(B,o.at,p);B.l([p[0]-3,p[1]-4],[p[0]+3,p[1]+4],4,C.iron)}else if(k==='lever'){fr(B,o.at,p,5);B.l([p[0],p[1]-5],[p[0],p[1]+5],5,C.iron)}};
const fbar=(w,plate)=>(B,{l,r})=>{const y=l[1];B.l([l[0]-w,y],[r[0]+w,y],3.4,C.iron);if(plate)for(const x of[l[0]-w+4,r[0]+w-4])B.l([x,y-13],[x,y+13],6,C.iron)};
// banc : dossier le long du dos, assise sous les hanches
const seat=(P,o={})=>B=>{const n=[-Math.cos(rad(P.t))*15,-Math.sin(rad(P.t))*15],a=[P.H[0]+n[0],P.H[1]+n[1]],b=up(a,P.t,o.h??58);if(!o.nb){fr(B,[lerp(a[0],b[0],.45),lerp(a[1],b[1],.45)],[lerp(a[0],b[0],.45)-(o.dx||0),158]);pad(B,a,b)}
 if(!o.flat){fr(B,[P.H[0]+6,P.H[1]+16],[P.H[0]+6,158]);pad(B,[P.H[0]-8,P.H[1]+15],[P.H[0]+(o.w??24),P.H[1]+15])}};
const flat=B=>{fr(B,[62,122],[62,158]);fr(B,[128,122],[128,158]);pad(B,[46,122],[140,122])};
const col=(x,y=-14)=>B=>{fr(B,[x,y],[x,158],7);B.c([x,y],5,C.iron)};
const all=(...F)=>(B,J)=>F.forEach(f=>f(B,J));
/* ---- scènes ---- */
const st={H:[100,73],t:2,f:[100,152]},sit={H:[92,110],t:-6,f:[130,152]};
const sup={H:[128,108],t:-90,f:[166,152]},inc={H:[122,114],t:-50,f:[164,152]};
const fst={s:30},fsit={s:54,k:[17,112],f:[17,148]};
const bench=(eq,o={})=>({bg:flat,m:o.m||['pec','tri'],eq,a:{...sup,h:[81,57]},b:{...sup,h:[92,92],el:[94,116]}});
const incl=(eq,m=['pec','ep'])=>({bg:seat(inc,{dx:0}),m,eq,a:{...inc,h:[92,33]},b:{...inc,h:[104,74],el:[104,98]}});
const curl=(eq,o={})=>({m:['bi',...(o.m||[])],eq,bg:o.bg,a:{...st,el:[97,53],fa:6},b:{...st,el:[99,53],fa:142}});
const sq=(o={})=>({m:o.m||['quad','fess'],bg:o.bg,mid:o.mid,eq:o.eq,a:{...st,h:o.h||[3,-3,'r'],...o.a},b:{H:[74,112],t:40,f:[100,152],h:o.h||[3,-3,'r'],...o.b}});
const onBack=(B,J)=>disc(B,J.rel([-3,-8]),17);
const fpull=(g,eq)=>({v:'f',m:['dos','bi'],bg:B=>{fr(B,[120,-22],[120,-10]);pad(B,[104,122],[136,122],9);fr(B,[120,126],[120,158])},eq,a:{...fsit,h:[g,2],e:[(g+22)/2+4,28]},b:{...fsit,h:[g-2,48],e:[g>25?39:31,78]}});
const chin=g=>({v:'f',m:['dos','bi'],bg:B=>{B.l([52,-22],[188,-22],4.5,C.iron)},nofloor:1,a:{s:24,h:[g,-22],e:[(g+22)/2+5,2]},b:{s:-6,h:[g,-22],e:[g>20?42:30,16]}});
const S={
bench:bench(tool('bar')),benchdb:bench(tool('db',{a:90})),close:bench(tool('bar'),{m:['tri','pec']}),
incline:incl(tool('bar')),inclinedb:incl(tool('db',{a:90})),
press:{m:['pec','tri'],bg:all(seat(sit),B=>fr(B,[160,158],[160,30],7)),eq:tool('lever',{at:[160,40]}),a:{...sit,h:[106,76],el:[80,90]},b:{...sit,h:[137,72]}},
pushup:{m:['pec','tri'],a:{H:[104,117],t:68,f:[30,146],toe:[36,156],h:[150,152]},b:{H:[101,138],t:85,f:[30,146],toe:[36,156],h:[150,152],el:[124,128]}},
dips:{m:['tri','pec'],nofloor:1,bg:B=>{fr(B,[92,94],[92,170]);fr(B,[140,94],[140,170])},pre:B=>B.l([84,92],[148,92],5,C.iron),a:{H:[104,84],t:12,f:[78,142],h:[114,88]},b:{H:[96,112],t:28,f:[70,170],h:[114,88]}},
cablefly:{v:'f',m:['pec'],bg:B=>{for(const x of[22,218]){fr(B,[x,-14],[x,158],7);B.c([x,-10],5,C.iron)}},eq:(B,j)=>{cable(B,[22,-10],j.l);cable(B,[218,-10],j.r)},a:{...fst,e:[45,40],h:[68,30]},b:{...fst,e:[33,52],h:[7,66]}},
pecdeck:{v:'f',m:['pec'],bg:B=>{pad(B,[120,44],[120,106],40);fr(B,[120,124],[120,158]);pad(B,[100,122],[140,122],9)},eq:(B,j)=>{for(const i of[-1,1]){const p=j.P,x=120+i*(p.h[0]+7);B.l([x,p.h[1]],[x,p.e[1]],7,C.iron)}},a:{...fsit,e:[46,62],h:[48,38]},b:{...fsit,e:[17,66],h:[11,42]}},
dbfly:{v:'f',m:['pec'],nofloor:1,bg:B=>pad(B,[120,20],[120,100],46),eq:(B,j)=>{db(B,j.l,90);db(B,j.r,90)},a:{...fst,e:[45,38],h:[67,34]},b:{...fst,e:[27,48],h:[11,40]}},
ohp:{m:['ep','tri'],eq:tool('bar'),a:{...st,h:[113,21],el:[112,47]},b:{...st,h:[101,-25]}},
ohpsit:{m:['ep','tri'],bg:seat(sit),eq:tool('db',{a:90}),a:{...sit,h:[104,57],el:[104,83]},b:{...sit,h:[90,11]}},
ohpmac:{m:['ep','tri'],bg:all(seat(sit),B=>fr(B,[150,158],[150,20],7)),eq:tool('lever',{at:[150,40]}),a:{...sit,h:[106,57],el:[104,83]},b:{...sit,h:[96,12]}},
lateral:{v:'f',m:['ep'],eq:(B,j)=>{db(B,j.l,90);db(B,j.r,90)},a:{...fst,e:[27,60],h:[28,84]},b:{...fst,e:[46,35],h:[70,31]}},
latcable:{v:'f',m:['ep'],bg:B=>{for(const x of[22,218]){fr(B,[x,-14],[x,158],7);B.c([x,146],5,C.iron)}},eq:(B,j)=>{cable(B,[218,146],j.l);cable(B,[22,146],j.r)},a:{...fst,e:[26,60],h:[20,84]},b:{...fst,e:[46,35],h:[70,31]}},
frontraise:{m:['ep'],eq:tool('db',{a:90}),a:{...st,h:[106,77]},b:{...st,h:[152,24]}},
upright:{v:'f',m:['ep','trap'],eq:fbar(26,1),a:{...fst,e:[25,60],h:[11,80]},b:{...fst,e:[45,28],h:[12,44]}},
shrug:{v:'f',m:['trap'],eq:(B,j)=>{db(B,j.l,90);db(B,j.r,90)},a:{s:32,hy:44,e:[27,62],h:[28,87]},b:{s:24,hy:52,e:[27,54],h:[28,79]}},
reardelt:{m:['ep','dos'],eq:tool('db',{a:90}),a:{H:[80,80],t:76,f:[100,152],h:[128,118]},b:{H:[80,80],t:76,f:[100,152],h:[112,48],el:[120,58]}},
revdeck:{v:'f',m:['ep','dos'],bg:B=>{fr(B,[120,124],[120,158]);pad(B,[100,122],[140,122],9)},eq:(B,j)=>{for(const p of[j.l,j.r])B.l([p[0],p[1]-6],[p[0],p[1]+6],5,C.iron)},a:{...fsit,e:[24,66],h:[8,60]},b:{...fsit,e:[46,58],h:[69,56]}},
facepull:{m:['ep','dos'],bg:col(200,-4),eq:tool('cable',{at:[200,-4]}),a:{...st,h:[151,18]},b:{...st,h:[117,8],el:[92,22]}},
pullup:chin(38),chinup:chin(14),
pulldown:fpull(42,all(fbar(12),(B,j)=>cable(B,[120,-20],[120,j.l[1]]))),pullclose:fpull(9,all(fbar(4),(B,j)=>cable(B,[120,-20],[120,j.l[1]]))),
pullover:{m:['dos'],bg:col(200,-24),eq:tool('cable',{at:[200,-24]}),a:{H:[90,75],t:24,f:[98,152],h:[156,8]},b:{H:[94,74],t:12,f:[98,152],h:[112,78]}},
pulloverdb:{m:['dos','pec'],bg:flat,eq:tool('db',{a:90}),a:{...sup,h:[34,88]},b:{...sup,h:[84,57]}},
row:{m:['dos','bi'],eq:tool('bar'),a:{H:[80,80],t:62,f:[100,152],h:[122,108]},b:{H:[80,80],t:62,f:[100,152],h:[106,82]}},
rowcable:{m:['dos','bi'],bg:all(col(214,70),B=>{pad(B,[70,130],[120,130]);fr(B,[92,134],[92,158]);fr(B,[180,102],[180,158])}),eq:tool('cable',{at:[214,86]}),a:{H:[94,115],t:14,f:[168,124],ft:-70,h:[152,82]},b:{H:[94,115],t:-4,f:[168,124],ft:-70,h:[110,90]}},
rowmac:{m:['dos','bi'],bg:all(seat(sit,{nb:1}),B=>{fr(B,[118,100],[118,158]);pad(B,[115,62],[115,98]);fr(B,[170,158],[170,24],7)}),eq:tool('lever',{at:[170,40]}),a:{...sit,t:4,h:[144,70]},b:{...sit,t:4,h:[112,82]}},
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
hack:{m:['quad'],bg:B=>{fr(B,[44,14],[134,146],6);fr(B,[134,146],[134,158]);fr(B,[150,158],[182,140],7)},mid:(B,J)=>pad(B,[J.H[0]-14,J.H[1]+8],[J.S[0]-14,J.S[1]+4]),a:{H:[107,76],t:-35,f:[160,138],ft:-28,h:[10,14,'r']},b:{H:[127,104],t:-35,f:[160,138],ft:-28,h:[10,14,'r']}},
legpress:{m:['quad','fess'],bg:B=>{fr(B,[90,150],[196,38],6);fr(B,[80,158],[80,146]);fr(B,[190,44],[190,158])},mid:(B,J)=>{pad(B,[J.H[0]-8,J.H[1]+13],[J.H[0]+14,J.H[1]+17]);pad(B,[J.H[0]-10,J.H[1]+10],[J.S[0]-10,J.S[1]+9])},pre:(B,J)=>{const p=J.F;B.l([p[0]-12,p[1]-22],[p[0]+18,p[1]+12],7,C.iron);disc(B,[p[0]+18,p[1]-18],15)},a:{H:[78,126],t:-48,f:[132,68],toe:[122,58],h:[92,138]},b:{H:[78,126],t:-48,f:[112,90],toe:[102,80],h:[92,138]}},
lunge:{m:['quad','fess'],eq:tool('db'),a:{H:[92,82],t:4,f:[120,152],h:[94,86],f2:[62,146],toe2:[68,156]},b:{H:[90,108],t:4,f:[120,152],h:[92,112],f2:[52,146],toe2:[58,156]}},
bulgarian:{m:['quad','fess'],bg:B=>{pad(B,[28,128],[60,128],10);fr(B,[44,132],[44,158])},eq:tool('db'),a:{H:[92,80],t:8,f:[108,152],h:[98,84],f2:[48,116],toe2:[42,121]},b:{H:[84,108],t:14,f:[108,152],h:[98,112],f2:[48,116],toe2:[42,121]}},
stepup:{m:['quad','fess'],bg:B=>B.poly([[104,121],[152,121],[152,160],[104,160]],C.pad),eq:tool('db'),a:{H:[92,80],t:14,f:[122,110],h:[104,84],f2:[88,152]},b:{H:[120,34],t:2,f:[122,110],h:[122,38],f2:[114,110]}},
legext:{m:['quad'],bg:seat({H:[84,102],t:-10},{w:34}),eq:(B,J)=>{fr(B,J.K,J.F,3);B.c([J.F[0]+3,J.F[1]-7],6,C.iron)},a:{H:[84,102],t:-10,kn:[124,102],sa:-4,h:[90,112]},b:{H:[84,102],t:-10,kn:[124,102],sa:84,ft:-60,h:[90,112]}},
curlseat:{m:['isch'],bg:seat({H:[84,102],t:-10},{w:34}),eq:(B,J)=>{fr(B,J.K,J.F,3);B.c([J.F[0]-5,J.F[1]-2],6,C.iron);pad(B,[108,90],[122,90],7)},a:{H:[84,102],t:-10,kn:[124,102],sa:76,ft:-60,h:[90,112]},b:{H:[84,102],t:-10,kn:[124,102],sa:-24,ft:20,h:[90,112]}},
curllie:{m:['isch'],bg:B=>{pad(B,[72,116],[176,116]);fr(B,[90,120],[90,158]);fr(B,[160,120],[160,158])},eq:(B,J)=>{fr(B,J.K,J.F,3);B.c([J.F[0]+2,J.F[1]-6],6,C.iron)},a:{H:[112,102],t:90,kn:[72,106],sa:-88,toe:[24,112],h:[176,134],es:-1},b:{H:[112,102],t:90,kn:[72,106],sa:-170,toe:[60,58],h:[176,134],es:-1}},
hipthrust:{m:['fess','isch'],bg:B=>{pad(B,[42,122],[68,122],14);fr(B,[46,130],[46,158]);fr(B,[64,130],[64,158])},eq:(B,J)=>disc(B,[J.H[0]+4,J.H[1]-14],16),a:{H:[108,134],t:-52,f:[158,152],h:[106,120]},b:{H:[117,104],t:-90,f:[158,152],h:[116,91]}},
kick:{m:['fess'],bg:col(156,40),eq:(B,J)=>cable(B,[156,150],J.F),a:{H:[100,74],t:22,f:[112,146],h:[152,60],f2:[98,152]},b:{H:[100,74],t:28,f:[42,120],ft:50,h:[152,60],f2:[98,152]}},
calf:{m:['mol'],bg:B=>pad(B,[106,160],[126,160],10),eq:(B,J)=>pad(B,[J.S[0]-12,J.S[1]-9],[J.S[0]+10,J.S[1]-9],8),a:{H:[100,76],t:0,f:[100,154],toe:[114,151],h:[8,14,'r']},b:{H:[100,58],t:0,f:[102,137],toe:[114,151],h:[8,14,'r']}},
calfseat:{m:['mol'],bg:all(seat({H:[80,110],t:0},{nb:1}),B=>pad(B,[122,160],[140,160],8)),eq:(B,J)=>pad(B,[J.K[0]-10,J.K[1]-11],[J.K[0]+6,J.K[1]-11]),a:{H:[80,110],t:4,f:[118,150],toe:[131,150],h:[108,100]},b:{H:[80,110],t:4,f:[120,137],toe:[131,150],h:[108,92]}},
adduct:{v:'f',m:['add'],bg:B=>{pad(B,[120,44],[120,106],40);pad(B,[98,122],[142,122],9);fr(B,[120,126],[120,158])},eq:(B,j)=>{for(const i of[-1,1]){const k=j.P.k;pad(B,[120+i*(k[0]-9),k[1]-6],[120+i*(k[0]-9),k[1]+12],6)}},a:{s:54,k:[44,112],f:[48,148],e:[27,82],h:[24,104]},b:{s:54,k:[17,114],f:[21,150],e:[27,82],h:[24,104]}},
abduct:{v:'f',m:['fess'],bg:B=>{pad(B,[120,44],[120,106],40);pad(B,[98,122],[142,122],9);fr(B,[120,126],[120,158])},eq:(B,j)=>{for(const i of[-1,1]){const k=j.P.k;pad(B,[120+i*(k[0]+9),k[1]-6],[120+i*(k[0]+9),k[1]+12],6)}},a:{s:54,k:[14,114],f:[17,150],e:[27,82],h:[24,104]},b:{s:54,k:[42,112],f:[46,148],e:[27,82],h:[24,104]}},
curl:curl(tool('bar',{r:14})),curldb:curl(tool('db',{a:0})),hammer:curl(tool('db',{a:90}),{m:['av']}),curlcable:curl(tool('cable',{at:[166,150]}),{bg:col(166,40)}),
curlinc:{m:['bi'],bg:seat({H:[116,112],t:-38},{}),eq:tool('db'),a:{H:[116,112],t:-38,f:[156,152],el:[84,100],fa:2},b:{H:[116,112],t:-38,f:[156,152],el:[87,100],fa:138}},
preacher:{m:['bi'],bg:all(seat({H:[78,110],t:0},{nb:1}),B=>{fr(B,[116,94],[116,158]);pad(B,[100,76],[128,100],9)}),eq:tool('bar',{r:13}),a:{H:[78,110],t:12,f:[112,152],el:[111,78],fa:56},b:{H:[78,110],t:12,f:[112,152],el:[111,78],fa:158}},
pushdown:{m:['tri'],bg:col(158,-22),eq:tool('cable',{at:[152,-22]}),a:{...st,t:8,el:[103,53],fa:118},b:{...st,t:8,el:[103,53],fa:6}},
overhead:{m:['tri'],eq:tool('db'),a:{...st,el:[106,0],fa:-38},b:{...st,el:[104,-1],fa:-176}},
overcable:{m:['tri'],bg:col(40,60),eq:tool('cable',{at:[40,60]}),a:{...st,t:16,f:[104,152],el:[126,6],fa:-60},b:{...st,t:16,f:[104,152],el:[126,6],fa:-205}},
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
pallof:{v:'f',m:['abs'],bg:B=>{fr(B,[14,-4],[14,158],7);B.c([14,56],5,C.iron)},eq:(B,j)=>cable(B,[14,56],[120,j.l[1]]),a:{...fst,e:[29,54],h:[4,48]},b:{...fst,e:[20,58],h:[4,62]}},
wheel:{m:['abs'],eq:(B,J)=>disc(B,[J.A[0],J.A[1]],12),a:{H:[80,113],t:70,kn:[72,152],f:[34,152],h:[128,146]},b:{H:[104,127],t:84,kn:[72,152],f:[34,152],h:[198,146]}},
carry:{m:['av','trap','abs'],eq:tool('db'),a:{H:[100,75],t:3,f:[122,150],h:[104,78],f2:[76,148]},b:{H:[100,75],t:3,f:[78,148],h:[104,78],f2:[122,150]}},
sidebend:{v:'f',m:['abs'],eq:(B,j)=>db(B,j.r,90),a:{...fst,tilt:18,e:[27,60],h:[28,84]},b:{...fst,tilt:-6,e:[27,60],h:[28,84]}},
inclinemac:{m:['pec','ep'],bg:all(seat(inc),B=>fr(B,[178,158],[178,14],7)),eq:tool('lever',{at:[178,24]}),a:{...inc,h:[104,74],el:[104,98]},b:{...inc,h:[96,36]}},
neck:{m:['cou'],bg:seat(sit,{h:40}),a:{...sit,h:[84,42],hd:0,el:[108,54]},b:{...sit,h:[88,42],hd:8,el:[110,54]}}
};
/* ---- reconnaissance du nom, du plus précis au plus général ---- */
const R=[
[/planche lat|gainage lat|side plank/,'sideplank'],[/planche|gainage|plank|hollow/,'plank'],[/curl up|mcgill/,'curlup'],[/dead ?bug/,'deadbug'],[/bird ?dog/,'birddog'],[/pallof/,'pallof'],[/roulette|ab wheel|roue/,'wheel'],[/marche|farmer|fermier|valise|carry/,'carry'],[/\bcou\b|nuque|neck/,'neck'],
[/releves? de (jambes?|genoux)|leg raise|knee raise/,'legraise'],[/crunch.*(poulie|cable|corde)|(poulie|cable).*crunch/,'cablecrunch'],[/side bend|flexions? laterales?/,'sidebend'],[/crunch|abdo|sit up|russian/,'crunch'],
[/mollet.*assis|assis.*mollet|seated calf/,'calfseat'],[/mollet|calf/,'calf'],[/adduct/,'adduct'],[/abduct/,'abduct'],[/hip thrust|pont fessier|poussee de hanche|glute bridge/,'hipthrust'],[/kick ?back.*(fess|jambe|glute)|(fess|glute).*kick/,'kick'],
[/leg extension|extensions? (de |des )?jambes?|quadriceps/,'legext'],[/leg curl.*(assis|seated)|(seated|assis).*leg curl|ischio.*assis/,'curlseat'],[/leg curl|ischio/,'curllie'],
[/leg press|presse.*(cuisse|jambe|incline|45|horizontale)|^presse( a)?$/,'legpress'],[/hack/,'hack'],[/bulgar/,'bulgarian'],[/fente|lunge|split squat/,'lunge'],[/step up|montee/,'stepup'],[/box squat/,'boxsquat'],[/goblet/,'goblet'],[/front squat|squat avant/,'frontsquat'],[/smith.*squat|squat.*(smith|guide)|belt squat|pendulum/,'smith'],[/squat/,'squat'],
[/good ?morning/,'goodmorning'],[/(roumain|jambes tendues|rdl).*halt|halt.*(roumain|rdl)/,'rdldb'],[/roumain|jambes tendues|rdl|romanian/,'rdl'],[/souleve|deadlift/,'deadlift'],[/lombaire|hyperextension|back extension|banc a 45/,'backext'],
[/ecarte.*(inverse|arriere)|reverse (pec|fly)|(pec deck|butterfly).*(inverse|arriere)|arriere.*machine|rear delt/,'revdeck'],[/oiseau|deltoides? (post|arr)|elevations? (post|arr)/,'reardelt'],[/face ?pull|tirage visage/,'facepull'],
[/pec deck|butterfly|ecarte.*machine|pec fly/,'pecdeck'],[/ecarte.*(poulie|cable)|(poulie|cable).*(ecarte|crossover|vis a vis)|cross ?over|cable fly/,'cablefly'],[/ecarte|fly/,'dbfly'],
[/\blaterales?\b.*(poulie|cable)|(poulie|cable).*\blaterales?\b/,'latcable'],[/\blaterales?\b/,'lateral'],[/elevations? (frontale|avant)|front raise/,'frontraise'],[/shrug|haussement|trapeze/,'shrug'],[/tirage menton|rowing (vertical|debout)|upright/,'upright'],
[/pull ?over.*halt|halt.*pull ?over/,'pulloverdb'],[/pull ?over|bras tendus/,'pullover'],
[/dips/,'dips'],[/pompe|push ?up/,'pushup'],[/prise serree.*(couche|barre)|couche.*serre|close grip bench/,'close'],
[/kick ?back/,'trikick'],[/barre au front|skull|front.*(ez|triceps)|lying triceps/,'skull'],[/(au dessus|nuque|overhead|katana).*(poulie|cable|corde)|(poulie|cable|corde).*(au dessus|nuque|overhead)/,'overcable'],[/au dessus|overhead (ext|tri)|extension.*(nuque|tete)|triceps.*halt/,'overhead'],[/pushdown|push down|triceps|extension.*(poulie|corde)|poulie haute.*tri/,'pushdown'],
[/poignet|wrist|avant bras/,'wrist'],[/pupitre|larry|preacher|spider|concentr/,'preacher'],[/curl.*incline|incline.*curl/,'curlinc'],[/marteau|hammer curl/,'hammer'],[/curl.*(poulie|cable|corde)|(poulie|cable).*(curl|biceps)/,'curlcable'],[/curl.*halt|halt.*curl/,'curldb'],[/curl|biceps/,'curl'],
[/chin ?up|traction.*(supin|neutre|serre)/,'chinup'],[/traction|pull ?up/,'pullup'],
[/rowing.*(halt|unilat|bucheron)|bucheron|one arm row/,'rowdb'],[/(rowing|tirage|row).*(horizontal|assis|poulie|cable|low|bas)/,'rowcable'],[/rowing.*(machine|iso|hammer|technogym|gym80|convergent|appui|t bar|incline)|t bar|iso.*row|tirage.*(machine|iso)|high row/,'rowmac'],[/rowing|\brow\b|tirage buste/,'row'],
[/(tirage|pull ?down).*(neutre|serre|triangle|supin)/,'pullclose'],[/tirage|pull ?down|lat machine|poulie haute/,'pulldown'],
[/(militaire|epaule|shoulder|overhead).*(machine|press machine|hammer|smith|iso|converg)/,'ohpmac'],[/(militaire|epaule|shoulder).*(halt|assis)|arnold|halt.*(militaire|epaule)/,'ohpsit'],[/militaire|overhead press|shoulder press|developpe (epaule|debout)|\bohp\b/,'ohp'],
[/(developpe|presse|press)?.*incline.*(machine|convergent|hammer|iso)|(machine|hammer).*incline/,'inclinemac'],[/incline.*halt|halt.*incline/,'inclinedb'],[/incline/,'incline'],[/chest press|(developpe|presse).*(machine|convergent|hammer|iso|assis|pector)|presse pec/,'press'],[/couche.*halt|developpe.*halt|halt.*couche|decline.*halt/,'benchdb'],[/couche|decline|bench/,'bench'],[/developpe/,'bench']];
const M={pec:'pectoraux',tri:'triceps',ep:'épaules',dos:'dos',bi:'biceps',abs:'abdos',lomb:'lombaires',trap:'trapèzes',quad:'quadriceps',isch:'ischios',fess:'fessiers',mol:'mollets',add:'adducteurs',av:'avant-bras',cou:'cou'};
const N={bench:'Développé couché',benchdb:'Développé couché haltères',close:'Couché prise serrée',incline:'Développé incliné',inclinedb:'Incliné haltères',press:'Développé machine',pushup:'Pompes',dips:'Dips',cablefly:'Écarté poulie',pecdeck:'Pec deck',dbfly:'Écarté haltères',ohp:'Militaire debout',ohpsit:'Militaire haltères',ohpmac:'Épaules machine',lateral:'Élévations latérales',latcable:'Latérales poulie',frontraise:'Élévations frontales',upright:'Tirage menton',shrug:'Shrugs',reardelt:'Oiseau',revdeck:'Pec deck inversé',facepull:'Face pull',pullup:'Tractions',chinup:'Tractions serrées',pulldown:'Tirage vertical',pullclose:'Tirage prise serrée',pullover:'Pull-over poulie',pulloverdb:'Pull-over haltère',row:'Rowing barre',rowcable:'Rowing poulie',rowmac:'Rowing machine',rowdb:'Rowing haltère',deadlift:'Soulevé de terre',rdl:'Soulevé roumain',rdldb:'Roumain haltères',goodmorning:'Good morning',backext:'Extension lombaire',squat:'Squat',smith:'Squat guidé',boxsquat:'Box squat',goblet:'Goblet squat',frontsquat:'Front squat',hack:'Hack squat',legpress:'Presse à cuisses',lunge:'Fentes',bulgarian:'Fentes bulgares',stepup:'Step-up',legext:'Leg extension',curlseat:'Leg curl assis',curllie:'Leg curl allongé',hipthrust:'Hip thrust',kick:'Kickback fessier',calf:'Mollets debout',calfseat:'Mollets assis',adduct:'Adducteurs',abduct:'Abducteurs',curl:'Curl barre',curldb:'Curl haltères',hammer:'Curl marteau',curlcable:'Curl poulie',curlinc:'Curl incliné',preacher:'Curl pupitre',pushdown:'Triceps poulie',overhead:'Extension nuque',overcable:'Extension nuque poulie',skull:'Barre au front',trikick:'Kickback triceps',wrist:'Poignets',plank:'Planche',sideplank:'Planche latérale',crunch:'Crunch',curlup:'Curl-up McGill',cablecrunch:'Crunch poulie',legraise:'Relevé de jambes',deadbug:'Dead bug',birddog:'Bird dog',pallof:'Pallof press',wheel:'Roulette abdos',carry:'Marche du fermier',neck:'Cou isométrique',sidebend:'Side bend',inclinemac:'Incliné machine'};
const pose=(sc,k)=>{const o={};for(const q of new Set([...Object.keys(sc.a),...Object.keys(sc.b)]))o[q]=mix(sc.a[q],sc.b[q],k);
 if(sc.v!=='f'){const need=(e,h,s,n)=>{if(sc.a[e]||sc.b[e]){if(!sc.a[e]||!sc.b[e]){const A=sc.a[e]||joints(sc.a)[n],Z=sc.b[e]||joints(sc.b)[n];o[e]=mix(A,Z,k)}}};need('el','h','es','E');need('kn','f','ks','K')}return o};
function paint(id,k){const sc=S[id],B=brush();if(!sc.nofloor)B.l([sc.fx?.[0]??20,163],[220,163],1.4,'#cdb79c');sc.bg?.(B);(sc.v==='f'?face:side)(B,pose(sc,k),sc);return B}
const boxes={};
function view(id,r){const K=id+r;if(boxes[K])return boxes[K];const b=[1e9,1e9,-1e9,-1e9];for(const k of[0,.5,1]){const x=paint(id,k).box;b[0]=Math.min(b[0],x[0]);b[1]=Math.min(b[1],x[1]);b[2]=Math.max(b[2],x[2]);b[3]=Math.max(b[3],x[3])}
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
const PLUS={incline:['tri'],inclinedb:['tri'],inclinemac:['tri'],bench:['ep'],benchdb:['ep'],press:['ep'],pushup:['ep'],dips:['ep'],close:['ep'],row:['ep'],rowmac:['ep'],rowcable:['ep'],rowdb:['ep'],pulloverdb:[],bulgarian:['isch'],hack:['fess'],legext:[]};
return{ids:Object.keys(S),map:atlas,label:m=>M[m],
 // séries comptées par muscle : 1 pour le muscle principal, 0,5 pour les autres
 load:id=>{const o={};S[id].m.forEach((m,i)=>o[m]=i?.5:1);(PLUS[id]||[]).forEach(m=>o[m]??=.5);if(id==='deadlift'||id==='rdl'||id==='rdldb')o.isch=o.fess=1;return o},name:id=>N[id],muscles:id=>S[id].m.map(m=>M[m]).join(', '),
 match:n=>R.find(([r])=>r.test(n))?.[1]||null,
 svg:(id,r=1,k=1,c='')=>`<svg class="${c}" viewBox="${view(id,r)}" role="img" aria-label="${N[id]}">${paint(id,k).out}</svg>`,
 frame:(id,k)=>paint(id,k).out}
})();
