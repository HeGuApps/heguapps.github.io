/* =====================================================================
   TRELIÇAS PLANAS – análise (método da rigidez, nós articulados) e
   dimensionamento das barras em madeira, aço ou concreto.
   Unidades de entrada: m e kN. Esforço normal: tração +, compressão −.
   ===================================================================== */
const TIPOS_TREL = [
  ["pratt","Pratt (banzos paralelos)"],["howe","Howe (banzos paralelos)"],["warren","Warren (banzos paralelos)"],
  ["pratt2a","Duas águas – Pratt"],["howe2a","Duas águas – Howe"],["manual","Manual (editar nós e barras)"]];

function gerarTrelica(tipo,L,H,n){
  n=Math.max(2,Math.round(n)); if(tipo!=="warren" && n%2) n++;
  const nos=[], barras=[], sup=[]; const dx=L/n; const add=(x,y)=>{ nos.push({x:+x.toFixed(4),y:+y.toFixed(4),ap:"livre"}); return nos.length-1; };
  const bar=(i,j)=>barras.push({i,j});
  const b=[]; for(let i=0;i<=n;i++) b.push(add(i*dx,0));
  if(tipo==="pratt"||tipo==="howe"){
    const t=[]; for(let i=0;i<=n;i++) t.push(add(i*dx,H));
    for(let i=0;i<n;i++){ bar(b[i],b[i+1]); bar(t[i],t[i+1]); }
    for(let i=0;i<=n;i++) bar(b[i],t[i]);
    for(let i=0;i<n;i++){ const esq=i<n/2; const pr=tipo==="pratt";
      if(esq===pr) bar(t[i],b[i+1]); else bar(b[i],t[i+1]); }
    t.forEach((k,i)=>sup.push([k,(i===0||i===n)?0.5:1]));
  } else if(tipo==="warren"){
    const t=[]; for(let i=0;i<n;i++) t.push(add((i+0.5)*dx,H));
    for(let i=0;i<n;i++){ bar(b[i],b[i+1]); bar(b[i],t[i]); bar(t[i],b[i+1]); if(i<n-1) bar(t[i],t[i+1]); }
    t.forEach(k=>sup.push([k,1]));
  } else { // duas águas
    const t=[null]; for(let i=1;i<n;i++){ const x=i*dx; t.push(add(x,H*(1-Math.abs(x-L/2)/(L/2)))); }
    for(let i=0;i<n;i++) bar(b[i],b[i+1]);
    bar(b[0],t[1]); for(let i=1;i<n-1;i++) bar(t[i],t[i+1]); bar(t[n-1],b[n]);
    for(let i=1;i<n;i++) bar(t[i],b[i]);
    const pr=tipo==="pratt2a";
    for(let i=1;i<n/2;i++){ if(pr) bar(t[i],b[i+1]); else bar(b[i],t[i+1]); }
    for(let i=n/2+1;i<n;i++){ if(pr) bar(t[i],b[i-1]); else bar(b[i],t[i-1]); }
    sup.push([b[0],0.5]); for(let i=1;i<n;i++) sup.push([t[i],1]); sup.push([b[n],0.5]);
  }
  nos[b[0]].ap="pino"; nos[b[n]].ap="rolete";
  return {nos,barras,sup};
}

function analisarTrelica(nos,barras,cargas){
  const n=nos.length, nd=2*n; if(n<2||!barras.length) throw new Error("Defina nós e barras.");
  const K=Array.from({length:nd},()=>new Float64Array(nd)); const F=new Float64Array(nd);
  const geo=barras.map((bb,k)=>{ const a=nos[bb.i], c=nos[bb.j];
    if(!a||!c){ const falta=[!a?bb.i:null,!c?bb.j:null].filter(v=>v!==null).map(v=>isFinite(+v)?"nó "+(+v+1):"um nó vazio").join(" e "); throw new Error(`A barra B${k+1} está ligada a ${falta}, que não existe. Corrija os nós dessa barra ou apague-a.`); }
    const dx=c.x-a.x, dy=c.y-a.y, L=Math.hypot(dx,dy);
    if(!(L>0)) throw new Error(bb.i===bb.j? `A barra B${k+1} começa e termina no mesmo nó (nó ${bb.i+1}). Escolha dois nós diferentes ou apague a barra.` : `A barra B${k+1} (nós ${bb.i+1} e ${bb.j+1}) tem comprimento nulo: os nós ${bb.i+1} e ${bb.j+1} estão no mesmo ponto (x = ${fmt(a.x,2)} m, y = ${fmt(a.y,2)} m). Mova um deles ou apague a barra.`);
    return {L,c:dx/L,s:dy/L}; });
  barras.forEach((bb,k)=>{ const {L,c,s}=geo[k]; const kk=1/L; const m=[[c*c,c*s],[c*s,s*s]]; const d=[2*bb.i,2*bb.i+1,2*bb.j,2*bb.j+1];
    for(let p=0;p<4;p++) for(let q=0;q<4;q++){ const sg=((p<2)===(q<2))?1:-1; K[d[p]][d[q]]+=sg*kk*m[p%2][q%2]; } });
  cargas.forEach(cg=>{ const i=+cg.no; if(!(i>=0&&i<n)) return; F[2*i]+=cg.Fx; F[2*i+1]+=cg.Fy; });
  const fix=new Set(); nos.forEach((p,i)=>{ if(p.ap==="pino"){fix.add(2*i);fix.add(2*i+1);} else if(p.ap==="rolete") fix.add(2*i+1); else if(p.ap==="roleteH") fix.add(2*i); });
  const free=[]; for(let i=0;i<nd;i++) if(!fix.has(i)) free.push(i);
  let dr; try{ dr=solveLinear(free.map(i=>free.map(j=>K[i][j])), free.map(i=>F[i])); }catch(e){ throw new Error("Treliça instável (hipostática): revise barras e apoios."); }
  const u=new Float64Array(nd); free.forEach((i,k)=>u[i]=dr[k]);
  const N=barras.map((bb,k)=>{ const {L,c,s}=geo[k]; return ((u[2*bb.j]-u[2*bb.i])*c+(u[2*bb.j+1]-u[2*bb.i+1])*s)/L; });
  const R=nos.map((p,i)=>{ let rx=0,ry=0; for(let k=0;k<nd;k++){ rx+=K[2*i][k]*u[k]; ry+=K[2*i+1][k]*u[k]; } return {Rx:fix.has(2*i)?rx-F[2*i]:0, Ry:fix.has(2*i+1)?ry-F[2*i+1]:0}; });
  return {N,R,geo};
}
function cargasCaso(tr,tipo){ return (tr.cargas||[]).filter(c=>(c.tipo||"g")===tipo).map(c=>({no:+c.no, Fx:nz(c.Fx)*1000, Fy:-nz(c.Fy)*1000})); } // Fy informado para baixo +
function combosN(G,Q,gg,gq){
  const c=[gg*G+gq*Q, gg*G, 1.0*G+gq*Q];
  return {comp:Math.min(0,...c), trac:Math.max(0,...c), cases:c};
}
function resolverTrelica(tr){
  const nos=tr.nos.map(p=>({x:num(p.x),y:num(p.y),ap:p.ap||"livre"}));
  if(nos.some(p=>!isFinite(p.x)||!isFinite(p.y))) return {err:"Coordenadas de nós inválidas."};
  const barras=tr.barras.map(b=>({i:+b.i,j:+b.j}));
  const n=nos.length, m=barras.length, r=nos.reduce((t,p)=>t+(p.ap==="pino"?2:(p.ap==="rolete"||p.ap==="roleteH")?1:0),0);
  try{
    const rG=analisarTrelica(nos,barras,cargasCaso(tr,"g")), rQ=analisarTrelica(nos,barras,cargasCaso(tr,"q"));
    const gg=num(tr.gg)||1.4, gq=num(tr.gq)||1.4;
    const bars=barras.map((b,k)=>{ const G=rG.N[k], Q=rQ.N[k]; const cb=combosN(G,Q,gg,gq); const Nd=Math.abs(cb.comp)>=cb.trac? cb.comp : cb.trac; return {k,i:b.i,j:b.j,L:rG.geo[k].L,G,Q,Nd,comp:cb.comp,trac:cb.trac}; });
    const RG=rG.R, RQ=rQ.R;
    return {nos,barras,bars,RG,RQ,gg,gq,n,m,r,grau:m+r-2*n};
  }catch(e){ return {err:e.message,nos,barras,n,m,r,grau:m+r-2*n}; }
}

/* ---------------- desenho ---------------- */
// escala de cor divergente: −1 (compressão máx.) … 0 … +1 (tração máx.)
function corEsforco(r){
  const lerp=(a,b,t)=>Math.round(a+(b-a)*t); const mix=(c1,c2,t)=>`rgb(${lerp(c1[0],c2[0],t)},${lerp(c1[1],c2[1],t)},${lerp(c1[2],c2[2],t)})`;
  const z=[205,205,205], red=[160,23,15], blue=[11,79,138];
  const t=Math.min(1,Math.abs(r)); const e=Math.pow(t,0.8);
  return r<0? mix(z,red,e) : mix(z,blue,e);
}
function svgTrelica(tr, res, sel){
  const nos=tr.nos.map(p=>({x:num(p.x)||0,y:num(p.y)||0,ap:p.ap}));
  if(!nos.length) return "";
  const xs=nos.map(p=>p.x), ys=nos.map(p=>p.y); const xmin=Math.min(...xs), xmax=Math.max(...xs), ymin=Math.min(...ys), ymax=Math.max(...ys);
  const W=360, padX=26; const sc=Math.min((W-2*padX)/Math.max(xmax-xmin,0.1), 170/Math.max(ymax-ymin,0.1));
  const Hh=(ymax-ymin)*sc; const top=58, LEG=(res&&res.bars)?30:0, H=top+Hh+78+LEG;
  const X=x=>padX+(x-xmin)*sc+((W-2*padX)-(xmax-xmin)*sc)/2, Y=y=>top+(ymax-y)*sc;
  let s=`<svg class="figure" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${DEFS}`;
  const maxN = res&&res.bars? Math.max(...res.bars.map(b=>Math.abs(b.Nd)),1e-9):1;
  const labels=[];
  tr.barras.forEach((b,k)=>{ const a=nos[b.i], c=nos[b.j]; if(!a||!c) return;
    const x1=X(a.x),y1=Y(a.y),x2=X(c.x),y2=Y(c.y);
    let cor="#6f5a45", w=3.2;
    if(res&&res.bars){ const Nd=res.bars[k].Nd; cor=corEsforco(Nd/maxN); w=3+3.5*Math.abs(Nd)/maxN; }
    if(sel===k) s+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#f2b705" stroke-width="${w+8}" stroke-linecap="round" opacity=".75"/>`;
    s+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${cor}" stroke-width="${w}" stroke-linecap="round"/>`;
    s+=`<line class="hit" data-bar="${k}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="transparent" stroke-width="16" stroke-linecap="round"/>`;
    const mx=(x1+x2)/2, my=(y1+y2)/2;
    if(res&&res.bars){ if(sel===k) labels.push({mx,my,txt:`B${k+1}: ${fmt(res.bars[k].Nd/1000,1)} kN`,cor}); }
    else s+=`<g data-bar="${k}"><circle cx="${mx}" cy="${my}" r="7" fill="#fff" stroke="${cor}" stroke-width=".8"/><text x="${mx}" y="${my+3}" font-size="8" fill="${cor}" text-anchor="middle">${k+1}</text></g>`;
  });
  // cargas (G+Q) nos nós
  const tot={}; (tr.cargas||[]).forEach(c=>{ const i=+c.no; tot[i]=tot[i]||{fx:0,fy:0}; tot[i].fx+=nz(c.Fx); tot[i].fy+=nz(c.Fy); });
  Object.entries(tot).forEach(([i,f])=>{ const p=nos[i]; if(!p) return; if(f.fy) s+=`<line x1="${X(p.x)}" y1="${Y(p.y)-(f.fy>0?34:-34)}" x2="${X(p.x)}" y2="${Y(p.y)-(f.fy>0?6:-6)}" stroke="#7a1d16" stroke-width="2" marker-end="url(#arr)"/><text x="${X(p.x)+3}" y="${Y(p.y)-26}" font-size="8.5" fill="#7a1d16">${fmt(f.fy,1)}</text>`;
    if(f.fx) s+=`<line x1="${X(p.x)-(f.fx>0?30:-30)}" y1="${Y(p.y)}" x2="${X(p.x)-(f.fx>0?6:-6)}" y2="${Y(p.y)}" stroke="#7a1d16" stroke-width="2" marker-end="url(#arr)"/>`; });
  nos.forEach((p,i)=>{
    if(p.ap==="pino") s+=pino(X(p.x),Y(p.y)+4); else if(p.ap==="rolete") s+=rolete(X(p.x),Y(p.y)+4); else if(p.ap==="roleteH") s+=`<g transform="rotate(-90 ${X(p.x)} ${Y(p.y)})">${rolete(X(p.x),Y(p.y)+4)}</g>`;
    s+=`<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="4.2" fill="#fff" stroke="#2b1d12" stroke-width="1.5"/><text x="${X(p.x)-6}" y="${Y(p.y)+(p.y>ymin+1e-6?-7:16)}" font-size="9" fill="#2b1d12" font-weight="700" text-anchor="end">${i+1}</text>`;
  });
  if(res&&res.RG){ nos.forEach((p,i)=>{ const ry=(res.gg*res.RG[i].Ry+res.gq*res.RQ[i].Ry)/1000; if(p.ap==="pino"||p.ap==="rolete") s+=`<text x="${X(p.x)}" y="${Y(p.y)+44}" font-size="9.5" fill="#2a5d8f" font-weight="700" text-anchor="middle">R = ${fmt(ry,1)} kN</text>`; }); }
  s+=cota(X(xmin),H-14-LEG,X(xmax),H-14-LEG,`${fmt(xmax-xmin,2)} m`);
  labels.forEach(l=>{ const w=l.txt.length*6.2+12; const lx=Math.min(W-w/2-2,Math.max(w/2+2,l.mx)); const ly= l.my<top+25? l.my+20 : l.my-16;
    s+=`<g pointer-events="none"><rect x="${lx-w/2}" y="${ly-11}" width="${w}" height="18" rx="5" fill="#fff" stroke="${l.cor}" stroke-width="1.5"/><text x="${lx}" y="${ly+2}" font-size="11" font-weight="800" fill="${l.cor}" text-anchor="middle">${l.txt}</text></g>`; });

  if(res&&res.bars){ const gid="lg"+Math.round(maxN); s+=`<defs><linearGradient id="${gid}" x1="0" x2="1"><stop offset="0" stop-color="${corEsforco(-1)}"/><stop offset=".5" stop-color="${corEsforco(0)}"/><stop offset="1" stop-color="${corEsforco(1)}"/></linearGradient></defs>
    <rect x="${W/2-110}" y="${H-24}" width="220" height="9" rx="4.5" fill="url(#${gid})"/><text x="${W/2-116}" y="${H-16}" font-size="9" fill="#a0170f" text-anchor="end" font-weight="700">compressão</text><text x="${W/2+116}" y="${H-16}" font-size="9" fill="#0b4f8a" font-weight="700">tração</text><text x="${W/2-110}" y="${H-4}" font-size="8.5" fill="#a0170f">−${fmt(maxN/1000,0)} kN</text><text x="${W/2}" y="${H-4}" font-size="8.5" fill="#7b6a5a" text-anchor="middle">0</text><text x="${W/2+110}" y="${H-4}" font-size="8.5" fill="#0b4f8a" text-anchor="end">+${fmt(maxN/1000,0)} kN</text>`; }
  return s+`</svg>`;
}

/* ---------------- estado padrão ---------------- */
function trelicaPadrao(){
  const g=gerarTrelica("pratt",12,1.5,6);
  const tr={tipo:"pratt",L:"12",H:"1,5",n:"6",nos:g.nos.map(p=>({x:String(p.x).replace(".",","),y:String(p.y).replace(".",","),ap:p.ap})),barras:g.barras,cargas:[],Pg:"10",Pq:"5",gg:"1,4",gq:"1,4"};
  aplicarCargasSup(tr,g.sup); return tr;
}
function aplicarCargasSup(tr,sup){
  tr.cargas=[]; sup.forEach(([k,f])=>{ if(nz(tr.Pg)) tr.cargas.push({no:k,Fx:"0",Fy:fmtIn(nz(tr.Pg)*f),tipo:"g"}); if(nz(tr.Pq)) tr.cargas.push({no:k,Fx:"0",Fy:fmtIn(nz(tr.Pq)*f),tipo:"q"}); });
}
const fmtIn = v => String(+v.toFixed(4)).replace(".",",");
function nosSuperiores(tr){ // identifica nós do banzo superior gerado (reconstrói pelo tipo)
  const g=gerarTrelica(tr.tipo==="manual"?"pratt":tr.tipo,num(tr.L)||1,num(tr.H)||1,num(tr.n)||2); return g.sup;
}

/* ---------------- telas ---------------- */
function telaTrelica(){
  if(!S.trelica||!S.trelica.nos) S.trelica=trelicaPadrao();
  const tr=S.trelica; setHeader("Treliça plana","Geometria, apoios e cargas",true,"trel");
  app().innerHTML=`
   <div class="card"><h2><span class="n">1</span>Gerar geometria</h2>
    <label class="f"><span>Tipo</span><select data-t="tipo">${TIPOS_TREL.map(t=>`<option value="${t[0]}" ${t[0]===tr.tipo?"selected":""}>${t[1]}</option>`).join("")}</select></label>
    ${tr.tipo!=="manual"?`<div class="row"><label class="f sm"><span>Vão L <i>(m)</i></span><input data-t="L" inputmode="decimal" value="${esc(tr.L)}"></label><label class="f sm"><span>Altura H <i>(m)</i></span><input data-t="H" inputmode="decimal" value="${esc(tr.H)}"></label><label class="f sm"><span>Painéis</span><input data-t="n" inputmode="numeric" value="${esc(tr.n)}"></label></div>
    <button class="btn sec sm" data-ta="gerar">↻ Gerar treliça (substitui nós e barras)</button>`:`<div class="hint">Modo manual: edite as tabelas de nós e barras abaixo.</div>`}
    <div id="trdraw">${svgTrelica(tr)}</div>
    <div class="hint">Nós numerados em preto e barras em círculos. Apoio fixo (△) restringe x e y; apoio móvel (rolete) restringe só y.</div></div>
   <div class="card"><h2><span class="n">2</span>Nós</h2>
    ${tr.nos.map((p,i)=>`<div class="ptrow"><div class="pti">${i+1}</div>
      <label class="f sm"><span>x <i>(m)</i></span><input data-no="${i}:x" inputmode="decimal" value="${esc(p.x)}"></label>
      <label class="f sm"><span>y <i>(m)</i></span><input data-no="${i}:y" inputmode="decimal" value="${esc(p.y)}"></label>
      <label class="f sm"><span>Apoio</span><select data-no="${i}:ap">${[["livre","—"],["pino","Fixo"],["rolete","Móvel (y)"],["roleteH","Móvel (x)"]].map(o=>`<option value="${o[0]}" ${o[0]===(p.ap||"livre")?"selected":""}>${o[1]}</option>`).join("")}</select></label>
      <button class="rm" data-ta="rmno" data-i="${i}">✕</button></div>`).join("")}
    <button class="btn sec sm" data-ta="addno">+ nó</button></div>
   <div class="card"><h2><span class="n">3</span>Barras</h2>
    <div class="bars2">${tr.barras.map((b,k)=>`<div class="ptrow"><div class="pti">B${k+1}</div>
      <label class="f sm"><span>Nó inicial</span><select data-ba="${k}:i">${tr.nos.map((p,i)=>`<option value="${i}" ${i===+b.i?"selected":""}>${i+1}</option>`).join("")}</select></label>
      <label class="f sm"><span>Nó final</span><select data-ba="${k}:j">${tr.nos.map((p,i)=>`<option value="${i}" ${i===+b.j?"selected":""}>${i+1}</option>`).join("")}</select></label>
      <button class="rm" data-ta="rmbar" data-i="${k}">✕</button></div>`).join("")}</div>
    <button class="btn sec sm" data-ta="addbar">+ barra</button></div>
   <div class="card"><h2><span class="n">4</span>Cargas nos nós (características)</h2>
    <div class="row"><label class="f sm"><span>P<sub>g</sub> por nó <i>(kN)</i></span><input data-t="Pg" inputmode="decimal" value="${esc(tr.Pg)}"></label><label class="f sm"><span>P<sub>q</sub> por nó <i>(kN)</i></span><input data-t="Pq" inputmode="decimal" value="${esc(tr.Pq)}"></label></div>
    <button class="btn sec sm" data-ta="sup" ${tr.tipo==="manual"?"disabled":""}>Aplicar nos nós do banzo superior (extremidades com metade)</button>
    ${(tr.cargas||[]).map((c,k)=>`<div class="ptrow"><div class="pti">${(c.tipo||"g").toUpperCase()}</div>
      <label class="f sm"><span>Nó</span><select data-cg="${k}:no">${tr.nos.map((p,i)=>`<option value="${i}" ${i===+c.no?"selected":""}>${i+1}</option>`).join("")}</select></label>
      <label class="f sm"><span>F<sub>x</sub> <i>(kN, →+)</i></span><input data-cg="${k}:Fx" inputmode="decimal" value="${esc(c.Fx)}"></label>
      <label class="f sm"><span>F<sub>y</sub> <i>(kN, ↓+)</i></span><input data-cg="${k}:Fy" inputmode="decimal" value="${esc(c.Fy)}"></label>
      <label class="f sm"><span>Tipo</span><select data-cg="${k}:tipo"><option value="g" ${c.tipo!=="q"?"selected":""}>G</option><option value="q" ${c.tipo==="q"?"selected":""}>Q</option></select></label>
      <button class="rm" data-ta="rmcg" data-i="${k}">✕</button></div>`).join("")}
    <button class="btn sec sm" data-ta="addcg">+ carga nodal</button>
    <div class="hint">G = permanente · Q = variável. Para vento de sucção use F<sub>y</sub> negativo (para cima) e tipo Q.</div>
    <div class="row">${["gg","gq"].map(k=>`<label class="f sm"><span>γ<sub>${k[1]}</sub></span><input data-t="${k}" inputmode="decimal" value="${esc(tr[k])}"></label>`).join("")}</div></div>
   <div class="err" id="err"></div>
   <button class="btn" data-ta="calc">Calcular esforços →</button>`;
  bindTrelica();
}
function bindTrelica(){
  const tr=S.trelica; const q=s=>app().querySelectorAll(s);
  const redraw=()=>{ $("#trdraw").innerHTML=svgTrelica(tr); salvar(); };
  q("[data-t]").forEach(inp=>inp.addEventListener(inp.tagName==="SELECT"?"change":"input",()=>{ tr[inp.dataset.t]=inp.value; salvar(); if(inp.dataset.t==="tipo") rerender(); }));
  q("[data-no]").forEach(inp=>inp.addEventListener(inp.tagName==="SELECT"?"change":"input",()=>{ const [i,k]=inp.dataset.no.split(":"); tr.nos[+i][k]=inp.value; redraw(); }));
  q("[data-ba]").forEach(inp=>inp.addEventListener("change",()=>{ const [i,k]=inp.dataset.ba.split(":"); tr.barras[+i][k]=+inp.value; redraw(); }));
  q("[data-cg]").forEach(inp=>inp.addEventListener(inp.tagName==="SELECT"?"change":"input",()=>{ const [i,k]=inp.dataset.cg.split(":"); tr.cargas[+i][k]=inp.value; redraw(); }));
  q("[data-ta]").forEach(b=>b.addEventListener("click",()=>{
    const a=b.dataset.ta, i=+b.dataset.i;
    if(a==="gerar"){ const g=gerarTrelica(tr.tipo,num(tr.L)||6,num(tr.H)||1,num(tr.n)||4); tr.nos=g.nos.map(p=>({x:fmtIn(p.x),y:fmtIn(p.y),ap:p.ap})); tr.barras=g.barras; aplicarCargasSup(tr,g.sup); }
    if(a==="sup"){ aplicarCargasSup(tr,nosSuperiores(tr).filter(([k])=>k<tr.nos.length)); }
    if(a==="addno"){ const l=tr.nos[tr.nos.length-1]||{x:"0",y:"0"}; tr.nos.push({x:fmtIn((num(l.x)||0)+1),y:l.y,ap:"livre"}); tr.tipo="manual"; }
    if(a==="rmno"){ tr.nos.splice(i,1); tr.barras=tr.barras.filter(bb=>+bb.i!==i&&+bb.j!==i).map(bb=>({i:+bb.i>i?+bb.i-1:+bb.i,j:+bb.j>i?+bb.j-1:+bb.j})); tr.cargas=(tr.cargas||[]).filter(c=>+c.no!==i).map(c=>({...c,no:+c.no>i?+c.no-1:+c.no})); tr.tipo="manual"; }
    if(a==="addbar"){ tr.barras.push({i:0,j:Math.min(1,tr.nos.length-1)}); tr.tipo="manual"; }
    if(a==="rmbar"){ tr.barras.splice(i,1); tr.tipo="manual"; }
    if(a==="addcg"){ tr.cargas=tr.cargas||[]; tr.cargas.push({no:0,Fx:"0",Fy:"10",tipo:"g"}); }
    if(a==="rmcg"){ tr.cargas.splice(i,1); }
    if(a==="calc"){ const r=resolverTrelica(tr); if(r.err){ const e=$("#err"); e.style.display="block"; e.innerHTML=r.err+(r.grau<0?` (barras + reações = ${r.m+r.r} < 2 × nós = ${2*r.n})`:""); e.scrollIntoView({behavior:"smooth",block:"center"}); return; } salvar(); go("#trel-res"); return; }
    salvar(); rerender();
  }));
}
function telaTrelicaRes(){
  if(!S.trelica||!S.trelica.nos) S.trelica=trelicaPadrao();
  const tr=S.trelica; const r=resolverTrelica(tr); if(r.err){ go("#trel"); return; }
  setHeader("Treliça – esforços","Toque em uma barra para ver o valor",true,"trel");
  const sel=S.trelSel;
  const grauTxt = r.grau===0?"isostática":r.grau>0?`hiperestática (grau ${r.grau}) – esforços pela rigidez com EA constante`:"";
  app().innerHTML=`
   <div class="card"><h2>Esforços normais de cálculo</h2><div id="trdraw">${svgTrelica(tr,r,sel)}</div>
    <div id="trinfo">${painelBarra(r,sel)}</div>
    <p class="note">ELU: ${fmt(r.gg,2)}·G + ${fmt(r.gq,2)}·Q (verificada também a inversão de sinal com G favorável). Treliça ${grauTxt}. Nós articulados, cargas apenas nos nós.</p></div>
   <div class="card"><h2>Barras <small style="font-weight:400;color:var(--muted)">– toque para dimensionar</small></h2>
    <div class="tbl"><table class="perfis trt"><thead><tr><th>Barra</th><th>Nós</th><th>L (m)</th><th>N<sub>G</sub></th><th>N<sub>Q</sub></th><th>N<sub>d</sub> (kN)</th><th></th></tr></thead><tbody>
    ${r.bars.map(b=>`<tr data-go="${b.k}" class="${sel===b.k?"selb":""}"><td>B${b.k+1}</td><td>${b.i+1}–${b.j+1}</td><td>${fmt(b.L,2)}</td><td>${fmt(b.G/1000,2)}</td><td>${fmt(b.Q/1000,2)}</td><td style="color:${b.Nd>0?"#1f5f8b":b.Nd<0?"#b3261e":"inherit"}"><b>${fmt(b.Nd/1000,2)}</b></td><td>${Math.abs(b.Nd)<1?"—":b.Nd>0?"tração":"compr."}</td></tr>`).join("")}</tbody></table></div>
    <p class="note">Sinal: tração + (azul) · compressão − (vermelho). Valores característicos N<sub>G</sub> e N<sub>Q</sub> em kN.</p></div>
   <div class="card"><h2>Reações de apoio (ELU)</h2><table class="props wide"><tr><th>Nó</th><th>R<sub>x</sub> (kN)</th><th>R<sub>y</sub> (kN)</th></tr>
    ${r.nos.map((p,i)=>p.ap==="livre"?"":`<tr><td>${i+1}</td><td>${fmt((r.gg*r.RG[i].Rx+r.gq*r.RQ[i].Rx)/1000,2)}</td><td>${fmt((r.gg*r.RG[i].Ry+r.gq*r.RQ[i].Ry)/1000,2)}</td></tr>`).join("")}</table></div>
   <button class="btn sec" onclick="history.back()">‹ Alterar treliça</button>`;
  const selecionar=(k,rolar)=>{ S.trelSel=k; salvar(); $("#trdraw").innerHTML=svgTrelica(tr,r,k); $("#trinfo").innerHTML=painelBarra(r,k); ligar();
    app().querySelectorAll("tr[data-go]").forEach(x=>x.classList.toggle("selb",+x.dataset.go===k)); if(rolar) $("#trdraw").scrollIntoView({behavior:"smooth",block:"center"}); };
  const ligar=()=>{ app().querySelectorAll("#trdraw [data-bar]").forEach(el=>el.addEventListener("click",()=>selecionar(+el.dataset.bar,false)));
    const bd=$("#btdim"); if(bd) bd.addEventListener("click",()=>go("#trel-barra/"+S.trelSel)); };
  app().querySelectorAll("tr[data-go]").forEach(x=>x.addEventListener("click",()=>selecionar(+x.dataset.go,true)));
  ligar();
}

function painelBarra(r,k){
  if(!(k>=0) || !r.bars[k]) return `<div class="trpainel vazio">Toque em uma barra do desenho (ou na tabela) para ver o esforço e dimensioná-la. A cor indica a intensidade: vermelho = compressão, azul = tração.</div>`;
  const b=r.bars[k]; const cor=corEsforco(b.Nd/Math.max(...r.bars.map(x=>Math.abs(x.Nd)),1e-9));
  return `<div class="trpainel" style="border-color:${cor}"><div class="tph"><b>Barra B${k+1}</b> <span>nós ${b.i+1}–${b.j+1} · L = ${fmt(b.L,2)} m</span></div>
    <div class="tpv" style="color:${cor}">${fmt(b.Nd/1000,2)} kN <small>${Math.abs(b.Nd)<1?"sem esforço":b.Nd>0?"tração":"compressão"}</small></div>
    <div class="tpd">N<sub>G</sub> = ${fmt(b.G/1000,2)} kN · N<sub>Q</sub> = ${fmt(b.Q/1000,2)} kN · comp. máx. ${fmt(b.comp/1000,2)} · tração máx. ${fmt(b.trac/1000,2)}</div>
    <button class="btn sm" id="btdim">Dimensionar B${k+1} →</button></div>`;
}

/* ---------------- dimensionamento de uma barra ---------------- */
const CANT = [[25.4,3.17],[31.75,3.17],[38.1,3.17],[38.1,4.76],[44.45,4.76],[50.8,4.76],[50.8,6.35],[63.5,6.35],[76.2,6.35],[76.2,7.94],[101.6,7.94],[101.6,9.53]];
const POL = {25.4:'1"',31.75:'1 1/4"',38.1:'1 1/2"',44.45:'1 3/4"',50.8:'2"',63.5:'2 1/2"',76.2:'3"',101.6:'4"'};
const TPOL = {3.17:'1/8"',4.76:'3/16"',6.35:'1/4"',7.94:'5/16"',9.53:'3/8"'};
function cantoneira(b,t){
  const A=t*(2*b-t); const R=[{w:t,h:b,x:t/2,y:b/2},{w:b-t,h:t,x:t+(b-t)/2,y:t/2}];
  const cx=R.reduce((s,r)=>s+r.w*r.h*r.x,0)/A, cy=R.reduce((s,r)=>s+r.w*r.h*r.y,0)/A;
  const Ix=R.reduce((s,r)=>s+r.w*r.h**3/12+r.w*r.h*(r.y-cy)**2,0);
  const Ixy=R.reduce((s,r)=>s+r.w*r.h*(r.x-cx)*(r.y-cy),0);
  const Iv=Ix-Math.abs(Ixy), Iu=Ix+Math.abs(Ixy);
  return {nome:`L ${POL[b]} × ${TPOL[t]} (${fmt(b,1)} × ${fmt(t,2)} mm)`,b,t,A,Ix,Iu,Iv,rx:Math.sqrt(Ix/A),rv:Math.sqrt(Iv/A),cx,m:A*7.85e-3};
}
const CANTONEIRAS = CANT.map(([b,t])=>cantoneira(b,t));

function esforcosBarra(st){
  const G=nz(st.NG)*1000, Q=nz(st.NQ)*1000, gg=num(st.gg)||1.4, gq=num(st.gq)||1.4;
  const cb=combosN(G,Q,gg,gq);
  // componentes para os cálculos de compressão (Ng, Nq em kN)
  const idx=cb.cases.indexOf(cb.comp); let Ng=0,Nq=0;
  if(cb.comp<0){ if(idx===0){ Ng=Math.max(0,-G)/1000; Nq=Math.max(0,-Q)/1000; if(G>0||Q>0){ Ng=-cb.comp/gg/1000; Nq=0; } } else if(idx===1){ Ng=-G/1000; } else { Nq=-cb.comp/gq/1000; } }
  return {G,Q,gg,gq,comp:cb.comp,trac:cb.trac,cases:cb.cases,Ng,Nq};
}
function secCombBarra(e,L){
  return SEC("Esforços da treliça", eqs(`N<sub>G</sub> = ${kN(e.G)} · N<sub>Q</sub> = ${kN(e.Q)} · L = ${fmt(L/1000,3)} m`, `N<sub>d,compressão</sub> = ${kN(e.comp)} · N<sub>d,tração</sub> = ${kN(e.trac)}`),
    [ P("Esforços característicos na barra","análise da treliça (nós articulados) – tração +, compressão −",`N<sub>G</sub> = ${kN(e.G)} · N<sub>Q</sub> = ${kN(e.Q)}`,`comprimento L = ${fmt(L,0)} mm (K = 1,0 – barra biarticulada)`),
      P("Combinações últimas","N<sub>d</sub> = γ<sub>g</sub>·N<sub>G</sub> + γ<sub>q</sub>·N<sub>Q</sub> · γ<sub>g</sub>·N<sub>G</sub> · 1,0·N<sub>G</sub> + γ<sub>q</sub>·N<sub>Q</sub> (G favorável)",e.cases.map(c=>fmt(c/1000,2)).join(" · ")+" kN",`compressão máx. = ${kN(e.comp)} · tração máx. = ${kN(e.trac)}`,"NBR 8681") ]);
}
function fecharBarra(rc, rt, e, extra){
  const chk=[...(rc?rc.chk:[]),...(rt?rt.chk:[])];
  const mem=[secCombBarra(e,extra.L), ...(rc?rc.mem:[]), ...(rt?rt.mem:[])];
  const R = rc? (rc.NRd||rc.NcRd||0) : rt? rt.NtRd : 0;
  return {tipo:"barra",ok:chk.every(c=>c.util<=1),chk,mem,e,rc,rt,kpi:{R,N:rc?-e.comp:e.trac,u:Math.max(...chk.map(c=>c.util),0)},...extra};
}
function tracaoMadeira(st,m,A,Nd,L,imin){
  const an=Math.min(1,num(st.an)||1); const An=an*A; const s=Nd/An; const lam=L/imin;
  return {NtRd:m.ft0d*An, chk:[{t:"Tração paralela às fibras",util:s/m.ft0d,det:`σ<sub>t0,d</sub> = ${MPa(s)} · f<sub>t0,d</sub> = ${MPa(m.ft0d)}`},{t:"Esbeltez de barra tracionada λ ≤ 173",util:lam/173,det:`λ = ${fmt(lam,1)}`}],
    mem:[SEC("Tração (NBR 7190-1:2022)",eqs(`σ<sub>t0,d</sub> = N<sub>d</sub>/A<sub>n</sub> = ${MPa(s)} ≤ f<sub>t0,d</sub> = ${MPa(m.ft0d)} · N<sub>t,Rd</sub> = ${kN(m.ft0d*An)}`),
      [ P("Área líquida","A<sub>n</sub> = fração × A (descontar furos/entalhes das ligações)",`A<sub>n</sub> = ${fmt(an,2)} × ${cm2(A)}`,`A<sub>n</sub> = ${cm2(An)}`),
        P("Resistência de cálculo à tração","f<sub>t0,d</sub> = k<sub>mod</sub>·f<sub>t0,k</sub>/γ<sub>wt</sub> = f<sub>c0,d</sub> (f<sub>t,d</sub>/f<sub>c,d</sub> = 1,0)","γ<sub>wt</sub> = 1,4",`f<sub>t0,d</sub> = ${MPa(m.ft0d)}`),
        P("Tensão de tração","σ<sub>t0,d</sub> = N<sub>d</sub>/A<sub>n</sub>",`σ<sub>t0,d</sub> = ${fmt(Nd/1000,2)} kN / ${cm2(An)}`,`σ<sub>t0,d</sub> = ${MPa(s)} → ${s<=m.ft0d?"OK":"NÃO ATENDE"}`),
        P("Esbeltez","λ = L/i<sub>mín</sub> ≤ 173 (recomendação para peças tracionadas)",`λ = ${fmt(L,0)} / ${fmt(imin,1)}`,`λ = ${fmt(lam,1)}`) ])]};
}
function calcBarraMadeira(st){
  const L=num(st.L)*1000; const e=esforcosBarra(st); const m=matMadeira(st);
  const circ=st.secao==="circ"; let A,imin;
  if(circ){ const d=num(st.d)*10; if(!(d>0)) return {err:"Informe o diâmetro."}; A=Math.PI*d*d/4; imin=d/4; }
  else { const b=num(st.b)*10,h=num(st.h)*10; if(!(b>0&&h>0)) return {err:"Informe b e h."}; A=b*h; imin=Math.min(b,h)/Math.sqrt(12); }
  let rc=null, rt=null;
  if(e.comp<0){ rc=calcPilarMadeira({...st,vinc:"art",L:String(L/1000),Ng:String(e.Ng),Nq:String(e.Nq),ex:"0",ey:"0"}); if(rc.excesso) rc={...rc,chk:[{t:"Esbeltez λ ≤ 140",util:rc.lam/140,det:`λ = ${fmt(rc.lam,1)}`}],mem:[]}; }
  if(e.trac>0) rt=tracaoMadeira(st,m,A,e.trac,L,imin);
  return fecharBarra(rc,rt,e,{mat:"madeira",L,m});
}
function calcBarraConcreto(st){
  const L=num(st.L)*1000; const e=esforcosBarra(st); const mc=matConc(st);
  let rc=null, rt=null;
  if(e.comp<0){ rc=calcPilarConcreto({...st,vinc:"art",L:String(L/1000),Ng:String(e.Ng),Nq:String(e.Nq),ex:"0",ey:"0"}); if(rc.err) return rc; }
  if(e.trac>0){
    const Nd=e.trac; const As=Nd/mc.fyd; let bb=null; for(const phi of CON.bitolasPilar){ let n=Math.max(4,Math.ceil(As/areaBar(phi))); if(n%2) n++; const area=n*areaBar(phi); if(!bb||area<bb.area) bb={phi,n,area}; }
    rt={NtRd:bb.area*mc.fyd,chk:[{t:"Tirante – armadura de tração",util:Nd/(bb.area*mc.fyd),det:`A<sub>s,nec</sub> = ${cm2(As)} → ${bb.n} φ ${fmt(bb.phi,bb.phi%1?1:0)} (${cm2(bb.area)})`}],
      mem:[SEC("Tirante de concreto armado",eqs(`A<sub>s</sub> = N<sub>d</sub>/f<sub>yd</sub> = ${cm2(As)} → <b>${bb.n} φ ${fmt(bb.phi,bb.phi%1?1:0)}</b>`),
        [ P("Armadura do tirante (concreto tracionado desprezado)","A<sub>s</sub> = N<sub>d</sub>/f<sub>yd</sub>",`${fmt(Nd/1000,2)} kN / ${fmt(mc.fyd/10,2)} kN/cm²`,`A<sub>s</sub> = ${cm2(As)}`),
          P("Barras adotadas","número par ≥ 4",`${bb.n} φ ${fmt(bb.phi,1)}`,`A<sub>s,ef</sub> = ${cm2(bb.area)}`),
          P("Observação","tirantes de concreto exigem verificação de fissuração (ELS-W) e ancoragem nas ligações","","não verificado aqui") ])]};
  }
  return fecharBarra(rc,rt,e,{mat:"concreto",L,mc});
}

function telaTrelicaBarra(k){
  if(!S.trelica||!S.trelica.nos) S.trelica=trelicaPadrao();
  const tr=S.trelica; const r=resolverTrelica(tr); if(r.err||!r.bars[k]){ go("#trel"); return; }
  const b=r.bars[k]; S.trelSel=k;
  S.barra=S.barra||{mat:"aco"}; const mat=S.barra.mat||"aco";
  setHeader(`Barra B${k+1}`,"Escolha o material e a seção",true,"trel");
  // dados da barra em cada material
  ["madeira","concreto","aco"].forEach(m=>{ const st=S[m].barra; st.L=fmtIn(b.L); st.NG=fmtIn(b.G/1000); st.NQ=fmtIn(b.Q/1000); st.gg=tr.gg; st.gq=tr.gq; st.trelBar=k; });
  const st=S[mat].barra;
  let secHTML="";
  if(mat==="madeira") secHTML = `${seg("secao",st,[["ret","Retangular"],["circ","Roliça"]])}<div class="row">${st.secao==="circ"?fld("d","Diâmetro d",st,{unit:"cm"}):fld("b","b",st,{unit:"cm"})+fld("h","h",st,{unit:"cm"})}</div>${b.trac>0||b.Nd>0?fld("an","Área líquida / bruta (furos)",st,{hint:"1,0 sem furos; ~0,85 com parafusos"}):""}`;
  if(mat==="concreto") secHTML = `<div class="row">${fld("b","b",st,{unit:"cm"})}${fld("h","h",st,{unit:"cm"})}</div>`;
  if(mat==="aco"){
    secHTML = `${seletorAco(st,["L","LL","UU","U","RHS","W","IS"])}
     ${fld("ae","A<sub>e</sub>/A<sub>g</sub> (área líquida efetiva na tração)",st,{hint:"1,0 ligação soldada em todos os elementos; ~0,85 W parafusado; ~0,75 cantoneira por uma aba"})}`;
  }
  app().innerHTML=`
   <div class="card"><div id="trdraw">${svgTrelica(tr,r,k)}</div>
    <table class="props"><tr><td>Barra</td><td>B${k+1} (nós ${b.i+1}–${b.j+1})</td></tr><tr><td>Comprimento</td><td>${fmt(b.L,3)} m</td></tr>
     <tr><td>N<sub>G</sub> / N<sub>Q</sub></td><td>${fmt(b.G/1000,2)} / ${fmt(b.Q/1000,2)} kN</td></tr>
     <tr><td>N<sub>d</sub> compressão</td><td style="color:#b3261e">${fmt(b.comp/1000,2)} kN</td></tr><tr><td>N<sub>d</sub> tração</td><td style="color:#1f5f8b">${fmt(b.trac/1000,2)} kN</td></tr></table></div>
   <div class="card"><h2><span class="n">1</span>Material</h2><div class="chips">${[["madeira","🪵 Madeira"],["aco","🔩 Aço"],["concreto","🧱 Concreto"]].map(o=>`<button class="chip2 ${mat===o[0]?"on":""}" data-mat="${o[0]}">${o[1]}</button>`).join("")}</div></div>
   <div class="card"><h2><span class="n">2</span>Seção</h2>${secHTML}</div>
   ${blocoMaterial(mat,"barra",st,3)}
   <div class="err" id="err"></div>
   <button class="btn" id="dimb">Dimensionar barra B${k+1} →</button>
   <div class="row"><button class="btn sec" data-prev>‹ Barra anterior</button><button class="btn sec" data-next>Próxima barra ›</button></div>`;
  document.body.dataset.mat=mat;
  app().querySelectorAll("[data-mat]").forEach(bt=>bt.addEventListener("click",()=>{ S.barra.mat=bt.dataset.mat; salvar(); rerender(); }));
  bind(mat,"barra");
  $("#dimb").addEventListener("click",()=>calcular(mat,"barra"));
  app().querySelector("[data-prev]").addEventListener("click",()=>{ if(k>0) location.replace("#trel-barra/"+(k-1)); });
  app().querySelector("[data-next]").addEventListener("click",()=>{ if(k<r.bars.length-1) location.replace("#trel-barra/"+(k+1)); });
}
