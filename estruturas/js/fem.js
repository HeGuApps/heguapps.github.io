/* =====================================================================
   ANÁLISE ESTRUTURAL – viga contínua por rigidez direta (elementos de
   viga de Euler-Bernoulli, 2 GL por nó). Unidades: N, mm.
   spans:    [L1, L2, ...] (mm)
   supports: ['livre'|'apoio'|'engaste'] com spans.length + 1 itens
   EI:       [EI1, EI2, ...] (N·mm²) por vão
   carga:    {w:[...] N/mm por vão (para baixo +), P:[ [{a, P}], ... ] cargas concentradas por vão
              (a = distância ao início do vão em mm, P em N, para baixo +)}
   pos:      [ [a1, a2, ...], ... ] posições extras de nós por vão (mesma malha para todos os casos)
   ===================================================================== */
const NEL = 20; // divisões regulares por vão

function solveLinear(A, b){
  const n=b.length; const M=A.map((r,i)=>[...r,b[i]]);
  let maxd=0; for(let i=0;i<n;i++) maxd=Math.max(maxd,Math.abs(A[i][i]));
  for(let c=0;c<n;c++){
    let p=c; for(let r=c+1;r<n;r++) if(Math.abs(M[r][c])>Math.abs(M[p][c])) p=r;
    if(Math.abs(M[p][c]) < 1e-11*maxd) throw new Error("hipostatica");
    [M[c],M[p]]=[M[p],M[c]];
    for(let r=c+1;r<n;r++){ const f=M[r][c]/M[c][c]; if(f===0) continue; for(let k=c;k<=n;k++) M[r][k]-=f*M[c][k]; }
  }
  const x=new Array(n).fill(0);
  for(let i=n-1;i>=0;i--){ let s=M[i][n]; for(let k=i+1;k<n;k++) s-=M[i][k]*x[k]; x[i]=s/M[i][i]; }
  return x;
}

// malha: nós regulares + nós nas posições das cargas concentradas
function malha(spans, pos){
  const xs=[], sp=[], ranges=[]; let x0=0;
  spans.forEach((L,s)=>{
    let loc=[]; for(let i=0;i<=NEL;i++) loc.push(L*i/NEL);
    ((pos&&pos[s])||[]).forEach(a=>{ const aa=Math.min(L,Math.max(0,a)); loc.push(aa); });
    loc.sort((a,b)=>a-b); loc=loc.filter((v,i)=>i===0||v-loc[i-1]>0.5);
    const i0 = s===0? 0 : xs.length-1;
    loc.forEach((v,i)=>{ if(s>0 && i===0) return; xs.push(x0+v); sp.push(s); });
    ranges.push([i0, xs.length-1]);
    x0+=L;
  });
  return {xs, sp, ranges};
}

function analisarViga(spans, supports, EI, carga, pos){
  const ns=spans.length;
  const allPos = spans.map((L,s)=>[...((pos&&pos[s])||[]), ...((carga.P&&carga.P[s])||[]).map(p=>p.a)]);
  const {xs, ranges} = malha(spans, allPos);
  const N=xs.length, ndof=2*N;
  const K=Array.from({length:ndof},()=>new Float64Array(ndof));
  const F=new Float64Array(ndof);
  const elems=[];
  for(let s=0;s<ns;s++){
    const [i0,i1]=ranges[s]; const ei=EI[s], p=-(carga.w[s]||0);
    for(let n1=i0;n1<i1;n1++){
      const L=xs[n1+1]-xs[n1]; const c=ei/L**3;
      const k=[[12*c,6*L*c,-12*c,6*L*c],[6*L*c,4*L*L*c,-6*L*c,2*L*L*c],[-12*c,-6*L*c,12*c,-6*L*c],[6*L*c,2*L*L*c,-6*L*c,4*L*L*c]];
      const feq=[p*L/2,p*L*L/12,p*L/2,-p*L*L/12];
      const dofs=[2*n1,2*n1+1,2*n1+2,2*n1+3];
      for(let i=0;i<4;i++){ F[dofs[i]]+=feq[i]; for(let j=0;j<4;j++) K[dofs[i]][dofs[j]]+=k[i][j]; }
      elems.push({s,n1,L,k,feq,p,dofs});
    }
    ((carga.P&&carga.P[s])||[]).forEach(pl=>{
      if(!pl.P) return;
      const xg=xs[i0]+Math.min(spans[s],Math.max(0,pl.a));
      let best=i0; for(let n=i0;n<=i1;n++) if(Math.abs(xs[n]-xg)<Math.abs(xs[best]-xg)) best=n;
      F[2*best] += -pl.P;
    });
  }
  const fixed=new Set();
  supports.forEach((t,j)=>{ const n = j===0? 0 : ranges[j-1][1]; if(t==="apoio"||t==="engaste") fixed.add(2*n); if(t==="engaste") fixed.add(2*n+1); });
  const free=[]; for(let i=0;i<ndof;i++) if(!fixed.has(i)) free.push(i);
  const Kr=free.map(i=>free.map(j=>K[i][j])), Fr=free.map(i=>F[i]);
  const dr=solveLinear(Kr,Fr);
  const d=new Float64Array(ndof); free.forEach((i,k)=>d[i]=dr[k]);
  const nodeOf = j => j===0? 0 : ranges[j-1][1];
  const reac=supports.map((t,j)=>{ const n=nodeOf(j); let R=0,Mr=0; for(let k=0;k<ndof;k++){R+=K[2*n][k]*d[k]; Mr+=K[2*n+1][k]*d[k];} return {V:(t==="livre"?0:R-F[2*n]), M:(t==="engaste"?Mr-F[2*n+1]:0)}; });
  const pts=[];
  elems.forEach(el=>{
    const de=el.dofs.map(i=>d[i]);
    const R=[0,1,2,3].map(i=>el.k[i].reduce((a,kij,j)=>a+kij*de[j],0)-el.feq[i]);
    const M0=-R[1], V0=R[0], x0=xs[el.n1];
    [0,0.5,1].forEach(t=>{ const x=t*el.L; pts.push({x:x0+x, M:M0+V0*x+el.p*x*x/2, V:V0+el.p*x, s:el.s}); });
  });
  const v=[]; for(let n=0;n<N;n++) v.push({x:xs[n], v:-d[2*n]});
  return resumoVaos({pts,v,reac,xs,spans,supports,ranges});
}

// Combinação G + Q. Se rB traz .casos (um caso de Q por vão), faz a envoltória com
// alternância de sobrecarga: em cada ponto soma só as parcelas de Q desfavoráveis.
function combinar(rA,fA,rB,fB){
  const cs = rB.casos && rB.casos.length && fB>0 ? rB.casos : null;
  if(!cs) return {
    pts:rA.pts.map((p,i)=>({x:p.x,s:p.s,M:fA*p.M+fB*rB.pts[i].M,V:fA*p.V+fB*rB.pts[i].V})),
    v:rA.v.map((q,i)=>({x:q.x,v:fA*q.v+fB*rB.v[i].v})),
    reac:rA.reac.map((r,i)=>({V:fA*r.V+fB*rB.reac[i].V,M:fA*r.M+fB*rB.reac[i].M})),
    vaos:null, xs:rA.xs, spans:rA.spans, supports:rA.supports, ranges:rA.ranges,
  };
  const env=(base,vals)=>{ let mx=base,mn=base; vals.forEach(v=>{ if(v>0) mx+=v; else mn+=v; }); return [mx,mn]; };
  return {
    pts:rA.pts.map((p,i)=>{ const [Mx,Mn]=env(fA*p.M, cs.map(c=>fB*c.pts[i].M)); const [Vx,Vn]=env(fA*p.V, cs.map(c=>fB*c.pts[i].V));
      return {x:p.x,s:p.s,Mmax:Mx,Mmin:Mn,Vmax:Vx,Vmin:Vn,M:Math.abs(Mx)>=Math.abs(Mn)?Mx:Mn,V:Math.abs(Vx)>=Math.abs(Vn)?Vx:Vn}; }),
    v:rA.v.map((q,i)=>{ const [vx,vn]=env(fA*q.v, cs.map(c=>fB*c.v[i].v)); return {x:q.x,v:Math.abs(vx)>=Math.abs(vn)?vx:vn,vmax:vx,vmin:vn}; }),
    reac:rA.reac.map((r,i)=>{ const [Vx]=env(fA*r.V, cs.map(c=>fB*c.reac[i].V)); const [Mx,Mn]=env(fA*r.M, cs.map(c=>fB*c.reac[i].M)); return {V:Vx,M:Math.abs(Mx)>=Math.abs(Mn)?Mx:Mn}; }),
    vaos:null, xs:rA.xs, spans:rA.spans, supports:rA.supports, ranges:rA.ranges, alternancia:true,
  };
}
function resumoVaos(r){
  r.vaos=r.spans.map((L,s)=>{
    const P=r.pts.filter(p=>p.s===s); const [i0,i1]=r.ranges[s]; const Vv=r.v.slice(i0,i1+1);
    let Mpos=0,Mneg=0,Vmax=0; P.forEach(p=>{Mpos=Math.max(Mpos,p.Mmax??p.M);Mneg=Math.min(Mneg,p.Mmin??p.M);Vmax=Math.max(Vmax,Math.abs(p.Vmax??p.V),Math.abs(p.Vmin??p.V));});
    const bal = r.supports[s]==="livre"||r.supports[s+1]==="livre";
    let umax=0,xu=0; const v0=Vv[0].v,v1=Vv[Vv.length-1].v, xa=Vv[0].x, xb=Vv[Vv.length-1].x;
    Vv.forEach(q=>{const corda=bal?0:v0+(v1-v0)*(q.x-xa)/(xb-xa); const u=q.v-corda; if(Math.abs(u)>Math.abs(umax)){umax=u;xu=q.x;}});
    return {L,Mpos,Mneg,Vmax,umax,xu,bal,s};
  });
  return r;
}
function calcCb(r,s){
  const P=r.pts.filter(p=>p.s===s); if(!P.length) return 1;
  const x0=P[0].x, L=r.spans[s];
  const Mat=t=>{ const x=x0+t*L; let best=P[0]; P.forEach(p=>{ if(Math.abs(p.x-x)<Math.abs(best.x-x)) best=p; }); return Math.abs(best.M); };
  const Mmax=Math.max(...P.map(p=>Math.abs(p.M)));
  if(Mmax<=0) return 1;
  return 12.5*Mmax/(2.5*Mmax+3*Mat(0.25)+4*Mat(0.5)+3*Mat(0.75)); // NBR 8800:2024 – sem o limite de 3,0
}
