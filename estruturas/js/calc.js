/* =====================================================================
   CÁLCULOS POR MATERIAL
   Unidades internas: N, mm, MPa (N/mm²).  kN/m = N/mm.
   A memória é devolvida como lista de seções:
     {t: título, resumo: html, passos: [ {d, f, s, r, ref} ]}
     d = descrição · f = fórmula · s = substituição numérica · r = resultado · ref = item da norma
   ===================================================================== */
const num = v => { if(typeof v==="number") return v; let s=String(v??"").replace(/\s/g,""); if(s.indexOf(",")>=0) s=s.replace(/\./g,"").replace(",","."); else if(/^-?\d{1,3}(\.\d{3}){2,}$/.test(s)) s=s.replace(/\./g,""); const x=parseFloat(s); return isFinite(x)?x:NaN; };
const nz = v => { const x=num(v); return isFinite(x)?x:0; };
const usoDe = k => USO.find(u=>u[0]===k)||USO[0];
const SEC = (t,resumo,passos=[]) => ({t,resumo,passos});
const P = (d,f,s,r,ref="") => ({d,f,s,r,ref});
const eqs = (...l) => l.filter(Boolean).map(x=>`<div class="eq">${x}</div>`).join("");
// conversões para exibição
const kNm = M => fmt(M/1e6,2)+" kN·m";
const kNcm = M => fmt(M/1e4,1)+" kN·cm";
const kN = N => fmt(N/1000,2)+" kN";
const cm = x => fmt(x/10,2)+" cm";
const cm2 = A => fmt(A/100,2)+" cm²";
const cm3 = W => fmt(W/1e3,1)+" cm³";
const cm4 = I => fmt(I/1e4,0)+" cm⁴";
const MPa = s => fmt(s,2)+" MPa";
const kNcm2 = s => fmt(s/10,3)+" kN/cm²";

/* ---------------- análise comum das vigas ---------------- */
function geometriaViga(st){
  const spans = st.vaos.map(v=>num(v)*1000);
  if(spans.some(L=>!(L>0))) return {err:"Informe todos os vãos (em metros)."};
  return {spans, supports:[...st.apoios]};
}
// cargas por vão (iguais ou individuais) – kN/m e kN
// lista de cargas concentradas (migra o formato antigo Pg/Pq no meio do vão)
function pontosDe(st){
  if(Array.isArray(st.pts)) return st.pts;
  const n=st.vaos.length; const out=[];
  for(let i=0;i<n;i++){ const c = st.porVao && n>1 && st.cv && st.cv[i] ? st.cv[i] : st; if(nz(c.Pg)||nz(c.Pq)) out.push({v:i+1,Pg:String(c.Pg??"0"),Pq:String(c.Pq??"0"),a:""}); }
  return out;
}
function posPadrao(geo,s){ const L=geo.spans[s]; if(geo.supports[s]==="livre") return 0; if(geo.supports[s+1]==="livre") return L; return L/2; }
function cargasVaos(st, pp, geo){
  const n=st.vaos.length; const out=[];
  const pts=pontosDe(st);
  for(let i=0;i<n;i++){
    const c = st.porVao && n>1 && st.cv && st.cv[i] ? st.cv[i] : st;
    const L=geo.spans[i]; const pad=posPadrao(geo,i);
    const lista = pts.filter(p=>(+p.v||1)===i+1 && (nz(p.Pg)||nz(p.Pq))).map(p=>{ const a=num(p.a); const aa = isFinite(a)&&String(p.a).trim()!=="" ? Math.min(L,Math.max(0,a*1000)) : pad; return {a:aa, Pg:nz(p.Pg), Pq:nz(p.Pq), def:Math.abs(aa-pad)<1}; });
    out.push({g:nz(c.g)+pp, gAd:nz(c.g), q:nz(c.q), pts:lista, Pg:lista.reduce((t,p)=>t+p.Pg,0), Pq:lista.reduce((t,p)=>t+p.Pq,0), ptsDefault:lista.every(p=>p.def)});
  }
  return out;
}
function txtPontos(c){ return c.pts.map(p=>`P<sub>g</sub> = ${fmt(p.Pg,2)} kN · P<sub>q</sub> = ${fmt(p.Pq,2)} kN a ${fmt(p.a/1000,2)} m do início`).join("; "); }
function rodarCasos(geo, EI, cv){
  const ns=geo.spans.length;
  const arr=v=>Array.isArray(v)?v:new Array(ns).fill(v);
  const pos=cv.map(c=>c.pts.map(p=>p.a));
  const rG = analisarViga(geo.spans, geo.supports, arr(EI), {w:cv.map(c=>c.g), P:cv.map(c=>c.pts.map(p=>({a:p.a,P:p.Pg*1000})))}, pos);
  const rQ = analisarViga(geo.spans, geo.supports, arr(EI), {w:cv.map(c=>c.q), P:cv.map(c=>c.pts.map(p=>({a:p.a,P:p.Pq*1000})))}, pos);
  // alternância de sobrecarga: um caso de Q para cada vão carregado isoladamente
  if(ns>1){ rQ.casos = cv.map((c,s)=> analisarViga(geo.spans, geo.supports, arr(EI), {w:cv.map((cc,k)=>k===s?cc.q:0), P:cv.map((cc,k)=>k===s?cc.pts.map(p=>({a:p.a,P:p.Pq*1000})):[])}, pos)).filter((r,s)=>cv[s].q||cv[s].Pq); if(!rQ.casos.length) delete rQ.casos; }
  return {rG,rQ};
}
function envelopeELU(r){
  let Md=0, Mpos=0, Mneg=0, Vd=0, sM=0;
  r.vaos.forEach((v,i)=>{ if(v.Mpos>Mpos)Mpos=v.Mpos; if(v.Mneg<Mneg)Mneg=v.Mneg; if(v.Vmax>Vd)Vd=v.Vmax; const m=Math.max(v.Mpos,-v.Mneg); if(m>Md){Md=m;sM=i;} });
  return {Md,Mpos,Mneg,Vd,sM};
}
function flechaCheck(r, lim){
  let pior=null;
  r.vaos.forEach((v,i)=>{ const Lref = v.bal? 2*v.L : v.L; const ulim=Lref/lim; const u=Math.abs(v.umax); const ut=u/ulim; if(!pior||ut>pior.util) pior={u,ulim,util:ut,s:i,bal:v.bal,L:v.L}; });
  return pior;
}
function hipostatica(geo){
  try{ analisarViga(geo.spans, geo.supports, geo.spans.map(()=>1e12), {w:geo.spans.map(()=>1),P:geo.spans.map(()=>0)}); return false; }catch(e){ return true; }
}
const NOME_AP={apoio:"apoio",engaste:"engaste",livre:"livre"};
function descreverVinculos(geo){
  return geo.supports.map((s,j)=>`nó ${j+1}: ${NOME_AP[s]}`).join(" · ")+" · vãos: "+geo.spans.map(L=>fmt(L/1000,2)+" m").join(" + ");
}
// fórmula clássica de conferência (vão único)
function classico(geo){
  if(geo.spans.length!==1) return null;
  const a=geo.supports.join("-");
  if(a==="apoio-apoio") return {nome:"viga biapoiada", M:"M = p·L²/8 + P·L/4", V:"V = p·L/2 + P/2", u:"u = 5·p·L⁴/(384·E·I) + P·L³/(48·E·I)", fM:(p,P,L)=>p*L*L/8+P*L/4, fV:(p,P,L)=>p*L/2+P/2, fu:(p,P,L,EI)=>5*p*L**4/(384*EI)+P*L**3/(48*EI)};
  if(a==="engaste-livre"||a==="livre-engaste") return {nome:"viga em balanço", M:"M = p·L²/2 + P·L", V:"V = p·L + P", u:"u = p·L⁴/(8·E·I) + P·L³/(3·E·I)", fM:(p,P,L)=>p*L*L/2+P*L, fV:(p,P,L)=>p*L+P, fu:(p,P,L,EI)=>p*L**4/(8*EI)+P*L**3/(3*EI)};
  if(a==="engaste-engaste") return {nome:"viga biengastada", M:"M<sub>engaste</sub> = p·L²/12 + P·L/8", V:"V = p·L/2 + P/2", u:"u = p·L⁴/(384·E·I) + P·L³/(192·E·I)", fM:(p,P,L)=>p*L*L/12+P*L/8, fV:(p,P,L)=>p*L/2+P/2, fu:(p,P,L,EI)=>p*L**4/(384*EI)+P*L**3/(192*EI)};
  if(a==="engaste-apoio"||a==="apoio-engaste") return {nome:"viga engastada e apoiada", M:"M<sub>engaste</sub> = p·L²/8 + 3·P·L/16", V:"V<sub>engaste</sub> = 5·p·L/8 + 11·P/16", u:"u ≈ p·L⁴/(185·E·I) + 0,00932·P·L³/(E·I)", fM:(p,P,L)=>p*L*L/8+3*P*L/16, fV:(p,P,L)=>5*p*L/8+11*P/16, fu:(p,P,L,EI)=>p*L**4/(185*EI)+0.00932*P*L**3/EI};
  return null;
}
// seções comuns da memória de vigas (vínculos, cargas, esforços)
function secoesAnaliseViga(geo,cv,pp,gg,gq,psi2,env,fl,EIinfo,ppTxt,lim,combServTxt){
  const ns=geo.spans.length; const cl=classico(geo);
  const cargasTxt = cv.map((c,i)=>`vão ${i+1}: g = ${fmt(c.g,3)} kN/m · q = ${fmt(c.q,3)} kN/m${c.pts.length?` · ${txtPontos(c)}`:""}`);
  const s1=SEC("Esquema estrutural e cargas",
    eqs(descreverVinculos(geo), ...cargasTxt, pp?`peso próprio incluído em g: ${ppTxt}`:""),
    [ P("Vínculos e vãos","", descreverVinculos(geo), "", "Modelo de viga com elementos de barra"),
      ...(pp? [P("Peso próprio da peça", ppTxt.split("=")[0]+"", ppTxt, fmt(pp,3)+" kN/m")] : []),
      ...cv.map((c,i)=>P(`Cargas características no vão ${i+1}`, "g = g<sub>adic</sub> + peso próprio", `g = ${fmt(c.gAd,3)} + ${fmt(pp,3)}`, `g = ${fmt(c.g,3)} kN/m · q = ${fmt(c.q,3)} kN/m${c.pts.length?` · ${txtPontos(c)}`:""}`)),
      P("Posição das cargas concentradas","a = distância medida a partir do início (nó esquerdo) do vão", "quando não informada: meio do vão; nos balanços, extremidade livre", cv.some(c=>c.pts.length)? cv.map((c,i)=>c.pts.length?`vão ${i+1}: `+c.pts.map(p=>`a = ${fmt(p.a/1000,2)} m`).join(", "):"").filter(Boolean).join(" · ") : "sem cargas concentradas") ]);
  const pd=cv[0].g*gg+cv[0].q*gq, Pd=(cv[0].Pg*gg+cv[0].Pq*gq)*1000, L=geo.spans[0];
  const passosELU=[
    P("Combinação última normal", "F<sub>d</sub> = γ<sub>g</sub>·G + γ<sub>q</sub>·Q", `F<sub>d</sub> = ${fmt(gg,2)}·G + ${fmt(gq,2)}·Q`, "", "NBR 8681 / norma do material"),
    ...cv.map((c,i)=>P(`Carga de cálculo – vão ${i+1}`, "p<sub>d</sub> = γ<sub>g</sub>·g + γ<sub>q</sub>·q", `p<sub>d</sub> = ${fmt(gg,2)}×${fmt(c.g,3)} + ${fmt(gq,2)}×${fmt(c.q,3)}`, `p<sub>d</sub> = ${fmt(gg*c.g+gq*c.q,3)} kN/m${c.pts.length?` · `+c.pts.map(p=>`P<sub>d</sub> = ${fmt(gg*p.Pg+gq*p.Pq,2)} kN (a = ${fmt(p.a/1000,2)} m)`).join("; "):""}`)),
    P("Análise estrutural", "Método da rigidez: K·d = F (20 elementos por vão)", "deslocamentos nodais → esforços em cada elemento", "diagramas de M e V mostrados no resultado"),
    ...(ns>1? [P("Alternância das cargas variáveis", "envoltória: M<sub>máx</sub>(x) = γ<sub>g</sub>·M<sub>G</sub>(x) + γ<sub>q</sub>·Σ máx[0; M<sub>Q,i</sub>(x)] · M<sub>mín</sub>(x) = γ<sub>g</sub>·M<sub>G</sub>(x) + γ<sub>q</sub>·Σ mín[0; M<sub>Q,i</sub>(x)]", "Q de cada vão analisada isoladamente (Q<sub>i</sub>) e somada só onde é desfavorável – equivale a testar todas as combinações de vãos carregados/descarregados", "o mesmo vale para V, reações e flechas", "NBR 6118 item 14.6.7.3 / NBR 8681 (posição mais desfavorável das ações variáveis)")] : []),
  ];
  if(cl && cv[0].ptsDefault && cv[0].pts.length<=1){
    passosELU.push(P(`Conferência pela fórmula clássica (${cl.nome})`, cl.M, `p = ${fmt(pd,3)} kN/m · P = ${fmt(Pd/1000,2)} kN · L = ${fmt(L/1000,2)} m → M = ${fmt(cl.fM(pd,Pd,L)/1e6,3)} kN·m`, `análise matricial: M<sub>d</sub> = ${kNm(env.Md)}`));
    passosELU.push(P("Cortante pela fórmula clássica", cl.V, `V = ${fmt(cl.fV(pd,Pd,L)/1000,2)} kN`, `análise matricial: V<sub>d</sub> = ${kN(env.Vd)}`));
  }
  passosELU.push(P("Esforços máximos de cálculo", ns>1? "envoltória com alternância de sobrecarga":"envoltória ao longo do vão", `M<sub>d,+</sub> = ${kNm(env.Mpos)} · M<sub>d,−</sub> = ${kNm(env.Mneg)}`, `M<sub>d</sub> = ${kNm(env.Md)} (vão ${env.sM+1}) · V<sub>d</sub> = ${kN(env.Vd)}`));
  const s2=SEC("Esforços de cálculo (ELU)", eqs(`F<sub>d</sub> = ${fmt(gg,2)}·G + ${fmt(gq,2)}·Q → M<sub>d</sub> = <b>${kNm(env.Md)}</b> · V<sub>d</sub> = <b>${kN(env.Vd)}</b>`, `M<sub>d,+</sub> = ${kNm(env.Mpos)} · M<sub>d,−</sub> = ${kNm(env.Mneg)}`), passosELU);
  return {s1,s2,cl};
}
function passosFlecha(geo,cv,fl,EI,lim,psi2,combTxt,cl,extra=[]){
  const ps=[ P("Combinação de serviço", combTxt.f, combTxt.s, "", combTxt.ref) ];
  ps.push(...extra);
  if(cl && cv[0].ptsDefault && cv[0].pts.length<=1){ const c=cv[0]; const p=c.g+psi2*c.q, Pp=(c.Pg+psi2*c.Pq)*1000, L=geo.spans[0], E=Array.isArray(EI)?EI[0]:EI;
    if(combTxt.rara){ }
    const pp=combTxt.rara? c.g+c.q : p, PP=combTxt.rara? (c.Pg+c.Pq)*1000 : Pp;
    ps.push(P(`Flecha pela fórmula clássica (${cl.nome})`, cl.u, `p = ${fmt(pp,3)} kN/m · P = ${fmt(PP/1000,2)} kN · L = ${fmt(L/1000,2)} m · E·I = ${fmt(E/1e9,1)} kN·m²`, `u = ${fmt(cl.fu(pp,PP,L,E),2)} mm${combTxt.fat?` × ${combTxt.fat}`:""}`)); }
  ps.push(P("Flecha máxima (análise matricial)", "maior deslocamento vertical de cada vão", geo.spans.map((L,i)=>`vão ${i+1}`).join(", "), `u<sub>máx</sub> = ${fmt(fl.u,2)} mm (vão ${fl.s+1})`));
  ps.push(P("Limite de deslocamento", fl.bal?"u<sub>lim</sub> = 2·L/"+lim+" (balanço)":"u<sub>lim</sub> = L/"+lim, `${fl.bal?"2×":""}${fmt(fl.L,0)} mm / ${lim}`, `u<sub>lim</sub> = ${fmt(fl.ulim,1)} mm → ${fl.u<=fl.ulim?"OK":"NÃO ATENDE"} (${fmt(fl.util*100,0)}%)`, combTxt.limRef));
  return ps;
}

/* =====================================================================
   MADEIRA — NBR 7190-1:2022
   ===================================================================== */
function matMadeira(st){
  const c={...MAD.classes[st.cls]};
  if(st.cls==="PERS"){ const p=st.pers||{}; ["fc0k","fvk","Ec0m","rho"].forEach(k=>{ if(isFinite(num(p[k]))) c[k]=num(p[k]); }); }
  const k1o=MAD.kmod1.find(k=>k[0]===st.carg)||MAD.kmod1[1], k2o=MAD.kmod2.find(k=>k[0]===st.umid)||MAD.kmod2[1];
  const k1=k1o[2], k2=k2o[2]; const kmod=k1*k2;
  const fc0d=kmod*c.fc0k/MAD.gwc;
  return {...c,k1,k2,k1n:k1o[1],k2n:k2o[1],kmod,fc0d,ft0d:fc0d,fmd:fc0d,fvd:kmod*c.fvk/MAD.gwv,Eef:kmod*c.Ec0m,E005:0.7*c.Ec0m};
}
function secMadeira(m,pilar=false){
  return SEC("Material (NBR 7190-1:2022)",
   eqs(`k<sub>mod</sub> = k<sub>mod1</sub>·k<sub>mod2</sub> = ${fmt(m.k1,2)} × ${fmt(m.k2,2)} = <b>${fmt(m.kmod,3)}</b>`,
       `f<sub>c0,d</sub> = k<sub>mod</sub>·f<sub>c0,k</sub>/γ<sub>wc</sub> = ${fmt(m.kmod,3)}×${fmt(m.fc0k,1)}/1,4 = <b>${MPa(m.fc0d)}</b>`,
       `f<sub>v0,d</sub> = k<sub>mod</sub>·f<sub>v0,k</sub>/γ<sub>wv</sub> = ${fmt(m.kmod,3)}×${fmt(m.fvk,1)}/1,8 = <b>${MPa(m.fvd)}</b>`,
       `E<sub>c0,ef</sub> = ${fmt(m.Eef,0)} MPa${pilar?` · E<sub>0,05</sub> = 0,7·E<sub>c0,m</sub> = ${fmt(m.E005,0)} MPa`:""}`),
   [ P("Classe de resistência", "valores característicos (umidade de referência 12%)", `${m.nome}`, `f<sub>c0,k</sub> = ${MPa(m.fc0k)} · f<sub>v0,k</sub> = ${MPa(m.fvk)} · E<sub>c0,m</sub> = ${fmt(m.Ec0m,0)} MPa · ρ = ${fmt(m.rho,0)} kg/m³`, "Tabelas de classes de resistência"),
     P("Coeficiente k<sub>mod1</sub> (duração da carga)", "tabela de k<sub>mod1</sub> – madeira serrada", m.k1n, `k<sub>mod1</sub> = ${fmt(m.k1,2)}`, "NBR 7190-1:2022"),
     P("Coeficiente k<sub>mod2</sub> (umidade)", "tabela de k<sub>mod2</sub> – madeira serrada", m.k2n, `k<sub>mod2</sub> = ${fmt(m.k2,2)}`, "NBR 7190-1:2022"),
     P("Coeficiente de modificação", "k<sub>mod</sub> = k<sub>mod1</sub> · k<sub>mod2</sub>", `k<sub>mod</sub> = ${fmt(m.k1,2)} × ${fmt(m.k2,2)}`, `k<sub>mod</sub> = ${fmt(m.kmod,3)}`, "o k<sub>mod3</sub> da versão 1997 foi extinto"),
     P("Resistência de cálculo à compressão", "f<sub>c0,d</sub> = k<sub>mod</sub> · f<sub>c0,k</sub> / γ<sub>wc</sub>", `f<sub>c0,d</sub> = ${fmt(m.kmod,3)} × ${fmt(m.fc0k,2)} / 1,4`, `f<sub>c0,d</sub> = ${MPa(m.fc0d)} = ${kNcm2(m.fc0d)}`, "γ<sub>wc</sub> = 1,4"),
     P("Resistência de cálculo à flexão e à tração", "f<sub>md</sub> = f<sub>t0,d</sub> = f<sub>c0,d</sub>", "relação f<sub>m,d</sub>/f<sub>c,d</sub> = f<sub>t,d</sub>/f<sub>c,d</sub> = 1,0 (γ<sub>wt</sub> = 1,4)", `f<sub>md</sub> = ${MPa(m.fmd)}`),
     P("Resistência de cálculo ao cisalhamento", "f<sub>v0,d</sub> = k<sub>mod</sub> · f<sub>v0,k</sub> / γ<sub>wv</sub>", `f<sub>v0,d</sub> = ${fmt(m.kmod,3)} × ${fmt(m.fvk,2)} / 1,8`, `f<sub>v0,d</sub> = ${MPa(m.fvd)}`, "γ<sub>wv</sub> = 1,8"),
     P("Módulo de elasticidade efetivo", "E<sub>c0,ef</sub> = k<sub>mod</sub> · E<sub>c0,m</sub>", `E<sub>c0,ef</sub> = ${fmt(m.kmod,3)} × ${fmt(m.Ec0m,0)}`, `E<sub>c0,ef</sub> = ${fmt(m.Eef,0)} MPa`),
     ...(pilar?[P("Módulo característico (5%)", "E<sub>0,05</sub> = 0,7 · E<sub>c0,m</sub>", `E<sub>0,05</sub> = 0,7 × ${fmt(m.Ec0m,0)}`, `E<sub>0,05</sub> = ${fmt(m.E005,0)} MPa`)]:[]) ]);
}

const BETAM=[6.0,8.8,12.3,15.9,19.5,23.1,26.7,30.3,34.0,37.6,41.2,44.8,48.5,52.1,55.8,59.4,63.0,66.7,70.3,74.0];
function betaMTab(hb){ if(hb<=1) return 6.0; if(hb>=20) return 74.0+(hb-20)*3.65; const i=Math.floor(hb), t=hb-i; return BETAM[i-1]+(BETAM[i]-BETAM[i-1])*t; }
function calcVigaMadeira(st){
  const geo=geometriaViga(st); if(geo.err) return {err:geo.err};
  if(hipostatica(geo)) return {err:"Estrutura hipostática: os vínculos escolhidos não impedem o movimento. Adicione apoios ou engastes."};
  const m=matMadeira(st); const circ=st.secao==="circ";
  let b,h,dd,A,W,I,Wy,Iy;
  if(circ){ dd=num(st.d)*10; if(!(dd>0)) return {err:"Informe o diâmetro da tora."}; b=h=dd; A=Math.PI*dd*dd/4; W=Wy=Math.PI*dd**3/32; I=Iy=Math.PI*dd**4/64; }
  else { b=num(st.b)*10; h=num(st.h)*10; if(!(b>0&&h>0)) return {err:"Informe b e h da seção."}; A=b*h; W=b*h*h/6; I=b*h**3/12; Wy=h*b*b/6; Iy=h*b**3/12; }
  const pp = st.pp ? m.rho*A/1e6*10/1000 : 0;
  // telhado inclinado: terça (eixo horizontal, seção girada com o telhado) ou caibro (peça ao longo da inclinação)
  const tel = st.telhado==="terca"||st.telhado==="caibro" ? st.telhado : "nao";
  const incl = tel!=="nao"? Math.max(0,nz(st.incl)) : 0; const alfa=Math.atan(incl/100), ca=Math.cos(alfa), sa=Math.sin(alfa);
  const trav = tel==="terca" && st.travFraco!==false;   // eixo fraco travado pelo telhado (caibros/ripas pregados)
  const kx = tel==="nao"?1 : (tel==="terca"&&circ&&!trav)?1 : ca;
  const ky = tel==="terca"&&!circ&&!trav ? sa : 0;
  const kV = tel==="nao"?1 : (tel==="terca"&&circ&&!trav)?1 : ca;
  const fd = tel==="nao"?1 : (tel==="caibro"||trav)? ca : circ? 1 : Math.sqrt(ca*ca+(sa*I/Iy)**2);
  const km = 0.7;
  const cv=cargasVaos(st,pp,geo);
  const gg=num(st.gg)||1.4, gq=num(st.gq)||1.4, psi2=usoDe(st.uso)[4];
  const {rG,rQ}=rodarCasos(geo, m.Ec0m*I/fd, cv);   // fd: flecha resultante da decomposição no telhado inclinado
  const phi=MAD.phi[st.umid]||0.8;
  const elu=resumoVaos(combinar(rG,gg,rQ,gq));
  const inst=resumoVaos(combinar(rG,1,rQ,1));              // combinação rara (G + Q)
  const els=resumoVaos(combinar(rG,1+phi,rQ,psi2*(1+phi))); // flecha final (quase permanente + fluência): (u_G + ψ2·u_Q)·(1+φ)
  const env=envelopeELU(elu);
  const sx=kx*env.Md/W, sy=ky*env.Md/Wy;
  const sig=sx; const uFlex = ky>0? Math.max((sx+km*sy)/m.fmd,(km*sx+sy)/m.fmd) : sx/m.fmd;
  const kt = circ? 4/3 : 1.5; const tau=kt*kV*env.Vd/A, MRd=m.fmd*W, VRd=m.fvd*A/kt;
  const Lmax=Math.max(...geo.spans); const L1=num(st.L1)>0? num(st.L1)*1000 : Lmax;
  let flt={aplica:false}; const hb=h/b;
  if(!circ && hb>0.63){
    const betaM=betaMTab(hb);
    const lim=m.Eef/(betaM*m.fc0d), rel=L1/b, sigLim=m.Eef/(rel*betaM);
    const util = rel<=lim ? rel/lim : sig/sigLim;
    flt={aplica:true,betaM,lim,rel,sigLim,util,ok:util<=1,L1};
  }
  const lim=Math.max(250,num(st.flim)||250); const cf=Math.max(0,nz(st.cf));
  const flF=flechaCheck(els,150), fi=flechaCheck(inst,300);
  const fl=(()=>{ let pior=null; els.vaos.forEach((v,i)=>{ const Lref=v.bal?2*v.L:v.L, ulim=Lref/lim, u=Math.max(0,Math.abs(v.umax)-cf), ut=u/ulim; if(!pior||ut>pior.util) pior={u,ulim,util:ut,s:i,bal:v.bal,L:v.L,ufin:Math.abs(v.umax)}; }); return pior; })();
  const chk=[
    ky>0? {t:"Flexão oblíqua (telhado inclinado)", util:uFlex, det:`σ<sub>Mx,d</sub> = ${MPa(sx)} · σ<sub>My,d</sub> = ${MPa(sy)} · máx(σ<sub>x</sub> + 0,7σ<sub>y</sub>; 0,7σ<sub>x</sub> + σ<sub>y</sub>)/f<sub>md</sub> · f<sub>md</sub> = ${MPa(m.fmd)}`}
         : {t:"Flexão – tensão normal", util:uFlex, det:`σ<sub>Md</sub> = ${MPa(sig)} · f<sub>md</sub> = ${MPa(m.fmd)}`},
    {t:"Cisalhamento", util:tau/m.fvd, det:`τ<sub>d</sub> = ${circ?"4/3":"1,5"}·V<sub>d</sub>/A = ${MPa(tau)} · f<sub>v0,d</sub> = ${MPa(m.fvd)}`},
    {t:`Flecha instantânea – vão ${fi.s+1}`, util:fi.util, det:`u<sub>inst</sub> = ${fmt(fi.u,1)} mm · limite ${fi.bal?"L/150 (balanço)":"L/300"} = ${fmt(fi.ulim,1)} mm`},
    {t:`Flecha final (fluência) – vão ${flF.s+1}`, util:flF.util, det:`u<sub>fin</sub> = ${fmt(flF.u,1)} mm · limite ${flF.bal?"L/75 (balanço)":"L/150"} = ${fmt(flF.ulim,1)} mm`},
    {t:`Flecha final líquida – vão ${fl.s+1}`, util:fl.util, det:`u<sub>net,fin</sub> = u<sub>fin</sub>${cf?` − contraflecha ${fmt(cf,1)}`:""} = ${fmt(fl.u,1)} mm · limite ${fl.bal?"2L":"L"}/${lim} = ${fmt(fl.ulim,1)} mm`},
  ];
  if(flt.aplica) chk.push({t:"Estabilidade lateral", util:flt.util, det:`L₁/b = ${fmt(flt.rel,1)} · limite E<sub>c0,ef</sub>/(β<sub>M</sub>·f<sub>c0,d</sub>) = ${fmt(flt.lim,1)}`});
  const ok=chk.every(c=>c.util<=1);
  const ppTxt= circ? `p.p. = ρ·(π·d²/4)·g = ${fmt(m.rho,0)} × ${fmt(A/1e6,4)} × 10 / 1000 = ${fmt(pp,3)} kN/m` : `p.p. = ρ·b·h·g = ${fmt(m.rho,0)} × ${fmt(b/1000,3)} × ${fmt(h/1000,3)} × 10 / 1000 = ${fmt(pp,3)} kN/m`;
  const an=secoesAnaliseViga(geo,cv,pp,gg,gq,psi2,env,fl,null,ppTxt,lim);
  const mem=[ secMadeira(m),
    circ? SEC("Propriedades da seção roliça", eqs(`d = ${fmt(dd/10,1)} cm · A = ${cm2(A)} · W = ${cm3(W)} · I = ${cm4(I)}`),
      [ P("Área", "A = π·d²/4", `A = π × ${fmt(dd/10,1)}² / 4`, `A = ${cm2(A)}`),
        P("Módulo de resistência à flexão", "W = π·d³/32", `W = π × ${fmt(dd/10,1)}³ / 32`, `W = ${cm3(W)}`),
        P("Momento de inércia", "I = π·d⁴/64", `I = π × ${fmt(dd/10,1)}⁴ / 64`, `I = ${cm4(I)}`),
        P("Diâmetro de cálculo","peça roliça com conicidade: usar o diâmetro da seção crítica (no meio do vão para flexão), descontado o alburno/casca não estruturais","",`d = ${fmt(dd/10,1)} cm`,"NBR 7190-1:2022 – peças roliças") ])
    : SEC("Propriedades da seção", eqs(`A = ${cm2(A)} · W = ${cm3(W)} · I = ${cm4(I)}${ky>0?` · W<sub>y</sub> = ${cm3(Wy)} · I<sub>y</sub> = ${cm4(Iy)}`:""}`),
      [ P("Área", "A = b · h", `A = ${fmt(b/10,1)} × ${fmt(h/10,1)}`, `A = ${cm2(A)}`),
        P("Módulo de resistência à flexão", "W = b · h² / 6", `W = ${fmt(b/10,1)} × ${fmt(h/10,1)}² / 6`, `W = ${cm3(W)}`),
        P("Momento de inércia", "I = b · h³ / 12", `I = ${fmt(b/10,1)} × ${fmt(h/10,1)}³ / 12`, `I = ${cm4(I)}`),
        ...(ky>0?[P("Eixo fraco (terça inclinada)","W<sub>y</sub> = h·b²/6 · I<sub>y</sub> = h·b³/12",`${fmt(h/10,1)} × ${fmt(b/10,1)}`,`W<sub>y</sub> = ${cm3(Wy)} · I<sub>y</sub> = ${cm4(Iy)}`)]:[]) ]),
    ...(tel!=="nao"? [SEC(`Telhado inclinado – ${tel==="terca"?"terça":"caibro"}`, eqs(`i = ${fmt(incl,1)}% → α = ${fmt(alfa*180/Math.PI,1)}° · cos α = ${fmt(ca,3)} · sen α = ${fmt(sa,3)}`, tel==="terca"? (trav?`eixo fraco travado pelo telhado: só a componente normal w·cos α flete a terça → M e flecha × ${fmt(ca,3)}`: circ?"seção circular: a flexão resultante não depende da direção (M = M<sub>vertical</sub>)":`M<sub>x</sub> = M·cos α · M<sub>y</sub> = M·sen α · flecha resultante = u·${fmt(fd,3)}`) : `componente normal ao caibro = w·cos α → M e flecha × ${fmt(ca,3)}`),
      tel==="terca"? [
        P("Decomposição das cargas (terça)","cargas verticais w (kN/m de terça): w<sub>n</sub> = w·cos α (perpendicular ao telhado, eixo forte) · w<sub>t</sub> = w·sen α (paralela ao telhado, eixo fraco)",`α = arctg(${fmt(incl,1)}/100) = ${fmt(alfa*180/Math.PI,2)}°`,trav?`componente tangencial w·sen α = ${fmt(sa,3)}·w absorvida pelo plano do telhado (caibros/ripas pregados e contraventados)`: circ?"seção circular: resultante = vertical":`M<sub>x</sub> = ${fmt(ca,3)}·M · M<sub>y</sub> = ${fmt(sa,3)}·M`),
        ...(circ||trav?[]:[P("Flecha resultante","u = √(u<sub>x</sub>² + u<sub>y</sub>²) = u<sub>vert</sub>·√[cos²α + (sen α·I<sub>x</sub>/I<sub>y</sub>)²]",`I<sub>x</sub>/I<sub>y</sub> = ${fmt(I/Iy,2)}`,`fator = ${fmt(fd,3)}`,"eixo fraco sem travamento intermediário (a favor da segurança)")]) ]
      : [ P("Componente normal (caibro)","vão medido ao longo da inclinação · cargas verticais por metro de caibro: w<sub>n</sub> = w·cos α","",`M, V e flecha × ${fmt(ca,3)}`),
          P("Componente axial","w<sub>a</sub> = w·sen α – compressão pequena, desprezada","",`w<sub>a</sub> = ${fmt(sa,3)}·w`) ])] : []),
    an.s1, an.s2,
    ky>0? SEC("Flexão oblíqua (terça inclinada)", eqs(`σ<sub>Mx,d</sub> = ${fmt(kx,3)}·M<sub>d</sub>/W<sub>x</sub> = ${MPa(sx)} · σ<sub>My,d</sub> = ${fmt(ky,3)}·M<sub>d</sub>/W<sub>y</sub> = ${MPa(sy)}`, `utilização = <b>${fmt(uFlex*100,0)}%</b>`),
      [ P("Tensões nas duas direções","σ<sub>Mx,d</sub> = M<sub>d</sub>·cos α/W<sub>x</sub> · σ<sub>My,d</sub> = M<sub>d</sub>·sen α/W<sub>y</sub>",`M<sub>d</sub> = ${kNm(env.Md)} (carga vertical)`,`σ<sub>Mx,d</sub> = ${MPa(sx)} · σ<sub>My,d</sub> = ${MPa(sy)}`),
        P("Verificação (k<sub>M</sub> = 0,7 – seção retangular)","σ<sub>Mx,d</sub>/f<sub>md</sub> + k<sub>M</sub>·σ<sub>My,d</sub>/f<sub>md</sub> ≤ 1 e k<sub>M</sub>·σ<sub>Mx,d</sub>/f<sub>md</sub> + σ<sub>My,d</sub>/f<sub>md</sub> ≤ 1",`(${MPa(sx)} + 0,7 × ${MPa(sy)}) / ${MPa(m.fmd)} = ${fmt((sx+km*sy)/m.fmd,3)} · (0,7 × ${MPa(sx)} + ${MPa(sy)}) / ${MPa(m.fmd)} = ${fmt((km*sx+sy)/m.fmd,3)}`,`${uFlex<=1?"OK":"NÃO ATENDE"} – utilização ${fmt(uFlex*100,0)}%`,"NBR 7190-1:2022 – flexão oblíqua") ])
    : SEC("Flexão simples reta", eqs(`σ<sub>Md</sub> = ${kx<1?`cos α·`:""}M<sub>d</sub>/W = ${MPa(sig)} ≤ f<sub>md</sub> = ${MPa(m.fmd)}`, `M<sub>Rd</sub> = f<sub>md</sub>·W = <b>${kNm(MRd)}</b>`),
      [ P("Tensão normal máxima de cálculo", kx<1?"σ<sub>Md</sub> = M<sub>d</sub>·cos α / W":"σ<sub>Md</sub> = M<sub>d</sub> / W", `σ<sub>Md</sub> = ${kx<1?fmt(kx,3)+" × ":""}${kNcm(env.Md)} / ${cm3(W)}`, `σ<sub>Md</sub> = ${kNcm2(sig)} = ${MPa(sig)}`, "σ<sub>c1,d</sub> = σ<sub>t2,d</sub> (seção simétrica)"),
        P("Verificação", "σ<sub>Md</sub> ≤ f<sub>md</sub>", `${MPa(sig)} ≤ ${MPa(m.fmd)}`, `${sig<=m.fmd?"OK":"NÃO ATENDE"} – utilização ${fmt(sig/m.fmd*100,0)}%`),
        P("Momento resistente de cálculo", "M<sub>Rd</sub> = f<sub>md</sub> · W", `M<sub>Rd</sub> = ${kNcm2(m.fmd)} × ${cm3(W)}`, `M<sub>Rd</sub> = ${kNcm(MRd)} = ${kNm(MRd)}`) ]),
    SEC("Cisalhamento", eqs(`τ<sub>d</sub> = ${circ?"4/3":"1,5"}·V<sub>d</sub>/A = ${MPa(tau)} ≤ f<sub>v0,d</sub> = ${MPa(m.fvd)} · V<sub>Rd</sub> = ${kN(VRd)}`),
      [ P(`Tensão de cisalhamento máxima (seção ${circ?"circular":"retangular"})`, circ?"τ<sub>d</sub> = 4/3 · V<sub>d</sub> / A":"τ<sub>d</sub> = 1,5 · V<sub>d</sub> / (b · h)", `τ<sub>d</sub> = ${circ?"4/3":"1,5"} × ${kV<1?fmt(kV,3)+" × ":""}${fmt(env.Vd/1000,2)} kN / ${cm2(A)}`, `τ<sub>d</sub> = ${kNcm2(tau)} = ${MPa(tau)}`),
        P("Verificação", "τ<sub>d</sub> ≤ f<sub>v0,d</sub>", `${MPa(tau)} ≤ ${MPa(m.fvd)}`, `${tau<=m.fvd?"OK":"NÃO ATENDE"} – utilização ${fmt(tau/m.fvd*100,0)}%`),
        P("Cortante resistente", circ?"V<sub>Rd</sub> = f<sub>v0,d</sub> · A · 3/4":"V<sub>Rd</sub> = f<sub>v0,d</sub> · b · h / 1,5", `V<sub>Rd</sub> = ${kNcm2(m.fvd)} × ${cm2(A)} / ${circ?"(4/3)":"1,5"}`, `V<sub>Rd</sub> = ${kN(VRd)}`) ]),
  ];
  if(flt.aplica) mem.push(SEC("Estabilidade lateral", eqs(`β<sub>M</sub> = ${fmt(flt.betaM,2)} · L₁ = ${fmt(flt.L1/1000,2)} m · L₁/b = ${fmt(flt.rel,1)} ${flt.rel<=flt.lim?"≤":">"} ${fmt(flt.lim,1)}`),
    [ P("Coeficiente de correção β<sub>M</sub>", "tabela de β<sub>M</sub> em função de h/b (γ<sub>f</sub> = 1,4; β<sub>E</sub> = 4) – interpolação linear", `h/b = ${fmt(h,0)} / ${fmt(b,0)} = ${fmt(hb,3)}`, `β<sub>M</sub> = ${fmt(flt.betaM,3)}`, "NBR 7190-1:2022, Tabela 8"),
      P("Esbeltez lateral", "L₁ / b", `${fmt(flt.L1,0)} mm / ${fmt(b,0)} mm`, `L₁/b = ${fmt(flt.rel,2)}`, "L₁ = distância entre travamentos laterais"),
      P("Limite para dispensar a verificação", "E<sub>c0,ef</sub> / (β<sub>M</sub> · f<sub>c0,d</sub>)", `${fmt(m.Eef,0)} / (${fmt(flt.betaM,3)} × ${fmt(m.fc0d,2)})`, `limite = ${fmt(flt.lim,2)}`),
      flt.rel<=flt.lim ? P("Conclusão", "L₁/b ≤ limite", `${fmt(flt.rel,2)} ≤ ${fmt(flt.lim,2)}`, "estabilidade lateral garantida")
        : P("Tensão limite de compressão na borda", "σ<sub>c1,d</sub> ≤ E<sub>c0,ef</sub> / ((L₁/b) · β<sub>M</sub>)", `${fmt(m.Eef,0)} / (${fmt(flt.rel,2)} × ${fmt(flt.betaM,3)}) = ${MPa(flt.sigLim)}`, `σ<sub>Md</sub> = ${MPa(sig)} → ${sig<=flt.sigLim?"OK":"NÃO ATENDE"}`) ]));
  mem.push(SEC(`Flechas (ELS) – φ = ${fmt(phi,1)} · ψ₂ = ${fmt(psi2,1)}`, eqs(`E = E<sub>0,m</sub> = ${fmt(m.Ec0m,0)} MPa · u<sub>inst</sub> (G + Q) = ${fmt(fi.u,2)} mm ≤ ${fmt(fi.ulim,1)} mm`, `u<sub>fin</sub> = (u<sub>G</sub> + ψ₂·u<sub>Q</sub>)·(1 + φ) = <b>${fmt(flF.u,2)} mm</b> ≤ ${fmt(flF.ulim,1)} mm · u<sub>net,fin</sub> = ${fmt(fl.u,2)} mm ≤ ${fmt(fl.ulim,1)} mm`),
    [ P("Módulo de elasticidade para deslocamentos","E = E<sub>0,m</sub> (valor médio)",`E·I = ${fmt(m.Ec0m,0)} × ${fmt(I,0)}`,`E·I = ${fmt(m.Ec0m*I/1e9,1)} kN·m²`,"NBR 7190-1:2022, item 8.2"),
      P("Flecha instantânea – combinação rara","u<sub>inst</sub> = u<sub>G</sub> + u<sub>Q</sub> (ação variável principal)","análise matricial com G + Q",`u<sub>inst</sub> = ${fmt(fi.u,2)} mm (vão ${fi.s+1})`),
      P("Limite da flecha instantânea", fi.bal?"u<sub>inst</sub> ≤ L/150 (balanço)":"u<sub>inst</sub> ≤ L/300", `${fmt(fi.L,0)} mm / ${fi.bal?150:300}`, `u<sub>lim</sub> = ${fmt(fi.ulim,1)} mm → ${fi.util<=1?"OK":"NÃO ATENDE"} (${fmt(fi.util*100,0)}%)`, "Tabela de valores-limite de deslocamentos"),
      P("Coeficiente de fluência φ",`classe de umidade ${st.umid} – madeira serrada/roliça`,"classe 1: 0,6 · classes 2 e 3: 0,8 · classe 4: 2,0",`φ = ${fmt(phi,1)}`,"NBR 7190-1:2022"),
      P("Flecha final – combinação quase permanente com fluência","u<sub>fin</sub> = u<sub>inst,G</sub>·(1 + φ) + ψ₂·u<sub>inst,Q</sub>·(1 + φ)",`G × ${fmt(1+phi,2)} + Q × ${fmt(psi2,2)} × ${fmt(1+phi,2)} = Q × ${fmt(psi2*(1+phi),2)} (análise matricial)${psi2===0?" – cobertura: ψ₂ = 0, a sobrecarga não entra na flecha final":""}`,`u<sub>fin</sub> = ${fmt(flF.u,2)} mm (vão ${flF.s+1})`,"NBR 7190-1:2022, item 8.1"),
      P("Limite da flecha final", flF.bal?"u<sub>fin</sub> ≤ L/75 (balanço)":"u<sub>fin</sub> ≤ L/150", `${fmt(flF.L,0)} mm / ${flF.bal?75:150}`, `u<sub>lim</sub> = ${fmt(flF.ulim,1)} mm → ${flF.util<=1?"OK":"NÃO ATENDE"} (${fmt(flF.util*100,0)}%)`, "Tabela de valores-limite: L/150 a L/300"),
      P("Flecha final líquida", fl.bal?`u<sub>net,fin</sub> = u<sub>fin</sub> − contraflecha ≤ 2L/${lim}`:`u<sub>net,fin</sub> = u<sub>fin</sub> − contraflecha ≤ L/${lim}`, `${fmt(fl.ufin,2)} − ${fmt(cf,1)} mm · limite ${fl.bal?"2×":""}${fmt(fl.L,0)} / ${lim}`, `u<sub>net,fin</sub> = ${fmt(fl.u,2)} mm ≤ ${fmt(fl.ulim,1)} mm → ${fl.util<=1?"OK":"NÃO ATENDE"} (${fmt(fl.util*100,0)}%)`, "Tabela de valores-limite: L/250 a L/350") ]));
  return {tipo:"viga",mat:"madeira",ok,geo,cv,elu,els,env,MRd,VRd,fl,fi,chk,mem,m,sec:{b,h,d:dd,circ},kpi:{R:MRd,M:kx*env.Md,u:fl.u,ulim:fl.ulim},circ,tel,incl};
}

function calcPilarMadeira(st){
  const m=matMadeira(st); const L=num(st.L)*1000; if(!(L>0)) return {err:"Informe o comprimento L."};
  const circ=st.secao==="circ"; let A,Ix,Iy,Wx,Wy,dx,dy,b,h,d;
  if(circ){ d=num(st.d)*10; if(!(d>0)) return {err:"Informe o diâmetro."}; A=Math.PI*d*d/4; Ix=Iy=Math.PI*d**4/64; Wx=Wy=Math.PI*d**3/32; dx=dy=d; }
  else { b=num(st.b)*10; h=num(st.h)*10; if(!(b>0&&h>0)) return {err:"Informe b e h."}; A=b*h; Ix=b*h**3/12; Iy=h*b**3/12; Wx=b*h*h/6; Wy=h*b*b/6; dx=h; dy=b; }
  const KE=MAD.KE[st.vinc]; const L0=KE*L;
  const ix=Math.sqrt(Ix/A), iy=Math.sqrt(Iy/A);
  const lx=L0/ix, ly=L0/iy, lam=Math.max(lx,ly);
  const rel = l=> l/Math.PI*Math.sqrt(m.fc0k/m.E005);
  const kOf = lr=>0.5*(1+MAD.betaC*(lr-0.3)+lr*lr);
  const kc = lr=>{ if(lr<=0.3) return 1; const k=kOf(lr); return 1/(k+Math.sqrt(k*k-lr*lr)); };
  const lrx=rel(lx), lry=rel(ly), kcx=kc(lrx), kcy=kc(lry);
  const gg=num(st.gg)||1.4,gq=num(st.gq)||1.4;
  const Ng=nz(st.Ng), Nq=nz(st.Nq);
  const Nd=gg*Ng*1000+gq*Nq*1000;
  const ex=nz(st.ex)*10, ey=nz(st.ey)*10;
  const ea = 0; // NBR 7190-1:2022: imperfeição (desvio L/300) já considerada no coeficiente kc
  const fraca = ly>=lx ? "y":"x";
  const curta = Math.max(lrx,lry)<=0.3; const km = circ?1.0:0.7;
  function verif(N){
    const sN=N/A;
    const Mx = N*(ex + (fraca==="x"?ea:0)), My = N*(ey + (fraca==="y"?ea:0));
    const sx=Mx/Wx, sy=My/Wy;
    let u, ux=0, uy=0;
    if(curta) u = (sN/m.fc0d)**2 + sx/m.fmd + sy/m.fmd;
    else { ux = sN/(kcx*m.fc0d) + sx/m.fmd + (circ?1:km)*sy/m.fmd; uy = sN/(kcy*m.fc0d) + (circ?1:km)*sx/m.fmd + sy/m.fmd; u=Math.max(ux,uy); }
    return {u,ux,uy,Mx,My,sN,sx,sy};
  }
  if(lam>140) return {tipo:"pilar",mat:"madeira",excesso:true,lam,L0,ok:false,m,lx,ly,Nd,mem:[],chk:[]};
  const r=verif(Nd);
  let lo=0,hi=m.fc0d*A; for(let k=0;k<70;k++){const mid=(lo+hi)/2; (verif(mid).u<=1)?lo=mid:hi=mid;}
  const NRd=lo;
  const chk=[
    {t: curta?"Compressão (λ<sub>rel</sub> ≤ 0,3)":"Flexocompressão com estabilidade (k<sub>c</sub>)", util:r.u, det:`N<sub>d</sub> = ${fmt(Nd/1000,1)} kN · σ<sub>Nd</sub> = ${MPa(r.sN)}`},
    {t:"Carga aplicada × resistente", util:Nd/NRd, det:`N<sub>d</sub> = ${fmt(Nd/1000,1)} kN · N<sub>Rd</sub> = ${fmt(NRd/1000,1)} kN`},
    {t:"Esbeltez λ ≤ 140", util:lam/140, det:`λ<sub>x</sub> = ${fmt(lx,1)} · λ<sub>y</sub> = ${fmt(ly,1)}`},
  ];
  const Md=Math.max(r.Mx,r.My);
  const secGeo = circ? SEC("Propriedades da seção (circular)", eqs(`A = ${cm2(A)} · I = ${cm4(Ix)} · W = ${cm3(Wx)} · i = ${cm(ix)}`),
      [ P("Área","A = π·d²/4",`A = π × ${fmt(d/10,1)}² / 4`,`A = ${cm2(A)}`), P("Momento de inércia","I = π·d⁴/64",`I = π × ${fmt(d/10,1)}⁴ / 64`,`I = ${cm4(Ix)}`),
        P("Módulo de resistência","W = π·d³/32",`W = π × ${fmt(d/10,1)}³ / 32`,`W = ${cm3(Wx)}`), P("Raio de giração","i = √(I/A) = d/4",`i = ${fmt(d/10,1)} / 4`,`i = ${cm(ix)}`) ])
    : SEC("Propriedades da seção", eqs(`A = ${cm2(A)} · I<sub>x</sub> = ${cm4(Ix)} · I<sub>y</sub> = ${cm4(Iy)} · i<sub>x</sub> = ${cm(ix)} · i<sub>y</sub> = ${cm(iy)}`),
      [ P("Área","A = b·h",`A = ${fmt(b/10,1)} × ${fmt(h/10,1)}`,`A = ${cm2(A)}`),
        P("Inércia em torno de x (dimensão h)","I<sub>x</sub> = b·h³/12",`I<sub>x</sub> = ${fmt(b/10,1)} × ${fmt(h/10,1)}³ / 12`,`I<sub>x</sub> = ${cm4(Ix)}`),
        P("Inércia em torno de y (dimensão b)","I<sub>y</sub> = h·b³/12",`I<sub>y</sub> = ${fmt(h/10,1)} × ${fmt(b/10,1)}³ / 12`,`I<sub>y</sub> = ${cm4(Iy)}`),
        P("Módulos de resistência","W<sub>x</sub> = b·h²/6 · W<sub>y</sub> = h·b²/6",`W<sub>x</sub> = ${fmt(b/10,1)}×${fmt(h/10,1)}²/6 · W<sub>y</sub> = ${fmt(h/10,1)}×${fmt(b/10,1)}²/6`,`W<sub>x</sub> = ${cm3(Wx)} · W<sub>y</sub> = ${cm3(Wy)}`),
        P("Raios de giração","i = √(I/A)",`i<sub>x</sub> = √(${fmt(Ix/1e4,0)}/${fmt(A/100,1)}) · i<sub>y</sub> = √(${fmt(Iy/1e4,0)}/${fmt(A/100,1)})`,`i<sub>x</sub> = ${cm(ix)} · i<sub>y</sub> = ${cm(iy)}`) ]);
  const pk = (nome,l,lr,k,kcv)=>[
      P(`Índice de esbeltez – ${nome}`,"λ = L₀ / i",`λ = ${fmt(L0,0)} / ${fmt(nome==="x"?ix:iy,1)}`,`λ<sub>${nome}</sub> = ${fmt(l,2)}`),
      P(`Esbeltez relativa – ${nome}`,"λ<sub>rel</sub> = (λ/π) · √(f<sub>c0,k</sub> / E<sub>0,05</sub>)",`λ<sub>rel</sub> = (${fmt(l,2)}/π) × √(${fmt(m.fc0k,2)} / ${fmt(m.E005,0)})`,`λ<sub>rel,${nome}</sub> = ${fmt(lr,3)}`),
      ...(lr>0.3? [P(`Fator k – ${nome}`,"k = 0,5 · [1 + β<sub>c</sub>·(λ<sub>rel</sub> − 0,3) + λ<sub>rel</sub>²]",`k = 0,5 × [1 + 0,2×(${fmt(lr,3)} − 0,3) + ${fmt(lr,3)}²]`,`k<sub>${nome}</sub> = ${fmt(k,4)}`,"β<sub>c</sub> = 0,2 (madeira maciça)"),
                   P(`Coeficiente de instabilidade – ${nome}`,"k<sub>c</sub> = 1 / (k + √(k² − λ<sub>rel</sub>²))",`k<sub>c</sub> = 1 / (${fmt(k,4)} + √(${fmt(k,4)}² − ${fmt(lr,3)}²))`,`k<sub>c,${nome}</sub> = ${fmt(kcv,4)}`)]
                 : [P(`Coeficiente de instabilidade – ${nome}`,"λ<sub>rel</sub> ≤ 0,3 → k<sub>c</sub> = 1","",`k<sub>c,${nome}</sub> = 1,000`)]) ];
  const mem=[ secMadeira(m,true), secGeo,
    SEC("Comprimento de flambagem e esbeltez", eqs(`L₀ = K<sub>E</sub>·L = ${fmt(KE,2)} × ${fmt(L/1000,2)} = ${fmt(L0/1000,2)} m`, `λ<sub>x</sub> = ${fmt(lx,1)} · λ<sub>y</sub> = ${fmt(ly,1)} · λ<sub>rel,x</sub> = ${fmt(lrx,3)} · λ<sub>rel,y</sub> = ${fmt(lry,3)}`, `k<sub>c,x</sub> = ${fmt(kcx,3)} · k<sub>c,y</sub> = ${fmt(kcy,3)}`),
      [ P("Comprimento de flambagem","L₀ = K<sub>E</sub> · L",`L₀ = ${fmt(KE,2)} × ${fmt(L,0)} mm (${VINC_NOME[st.vinc]})`,`L₀ = ${fmt(L0,0)} mm`,"K<sub>E</sub>: valores de projeto para as condições de extremidade"),
        ...pk("x",lx,lrx,kOf(lrx),kcx), ...(circ?[]:pk("y",ly,lry,kOf(lry),kcy)),
        P("Limite de esbeltez","λ ≤ 140",`λ<sub>máx</sub> = ${fmt(lam,1)}`, lam<=140?"OK":"NÃO ATENDE") ]),
    SEC("Esforços de cálculo", eqs(`N<sub>d</sub> = ${fmt(gg,2)}·N<sub>g</sub> + ${fmt(gq,2)}·N<sub>q</sub> = <b>${kN(Nd)}</b>`, `imperfeições incluídas em k<sub>c</sub>`, `M<sub>x,d</sub> = ${kNm(r.Mx)} · M<sub>y,d</sub> = ${kNm(r.My)}`),
      [ P("Força normal de cálculo","N<sub>d</sub> = γ<sub>g</sub>·N<sub>g</sub> + γ<sub>q</sub>·N<sub>q</sub>",`N<sub>d</sub> = ${fmt(gg,2)} × ${fmt(Ng,2)} + ${fmt(gq,2)} × ${fmt(Nq,2)}`,`N<sub>d</sub> = ${kN(Nd)}`),
        P("Imperfeição geométrica","desvio de retilinidade limitado a L/300 (madeira serrada ou roliça)","não se soma excentricidade acidental: o efeito está incorporado em k<sub>c</sub> (β<sub>c</sub> = 0,2)","e<sub>a</sub> = 0","NBR 7190-1:2022, 6.5.2"),
        P("Momento em torno de x","M<sub>x,d</sub> = N<sub>d</sub> · (e<sub>x</sub>"+(fraca==="x"&&ea?" + e<sub>a</sub>":"")+")",`M<sub>x,d</sub> = ${fmt(Nd/1000,2)} kN × ${fmt((ex+(fraca==="x"?ea:0))/10,2)} cm`,`M<sub>x,d</sub> = ${kNcm(r.Mx)}`),
        P("Momento em torno de y","M<sub>y,d</sub> = N<sub>d</sub> · (e<sub>y</sub>"+(fraca==="y"&&ea?" + e<sub>a</sub>":"")+")",`M<sub>y,d</sub> = ${fmt(Nd/1000,2)} kN × ${fmt((ey+(fraca==="y"?ea:0))/10,2)} cm`,`M<sub>y,d</sub> = ${kNcm(r.My)}`),
        P("Tensões de cálculo","σ<sub>Nd</sub> = N<sub>d</sub>/A · σ<sub>M</sub> = M/W",`σ<sub>Nd</sub> = ${fmt(Nd/1000,2)}/${fmt(A/100,1)} · σ<sub>Mx</sub> = ${fmt(r.Mx/1e4,1)}/${fmt(Wx/1e3,1)} · σ<sub>My</sub> = ${fmt(r.My/1e4,1)}/${fmt(Wy/1e3,1)}`,`σ<sub>Nd</sub> = ${MPa(r.sN)} · σ<sub>Mx</sub> = ${MPa(r.sx)} · σ<sub>My</sub> = ${MPa(r.sy)}`) ]),
    SEC("Verificação", eqs(curta?`(σ<sub>Nd</sub>/f<sub>c0,d</sub>)² + σ<sub>Mx</sub>/f<sub>md</sub> + σ<sub>My</sub>/f<sub>md</sub> = <b>${fmt(r.u,3)}</b> ≤ 1`:`σ<sub>Nd</sub>/(k<sub>c</sub>·f<sub>c0,d</sub>) + σ<sub>Mx</sub>/f<sub>md</sub> + k<sub>M</sub>·σ<sub>My</sub>/f<sub>md</sub> = <b>${fmt(r.u,3)}</b> ≤ 1`, `N<sub>Rd</sub> = <b>${kN(NRd)}</b>`),
      curta? [ P("Peça sem instabilidade (λ<sub>rel</sub> ≤ 0,3)","(σ<sub>Nd</sub>/f<sub>c0,d</sub>)² + σ<sub>Mx,d</sub>/f<sub>md</sub> + σ<sub>My,d</sub>/f<sub>md</sub> ≤ 1",`(${fmt(r.sN,2)}/${fmt(m.fc0d,2)})² + ${fmt(r.sx,2)}/${fmt(m.fmd,2)} + ${fmt(r.sy,2)}/${fmt(m.fmd,2)}`,`= ${fmt(r.u,3)} → ${r.u<=1?"OK":"NÃO ATENDE"}`,"verificação de resistência") ]
      : [ P("Condição em relação a x","σ<sub>Nd</sub>/(k<sub>c,x</sub>·f<sub>c0,d</sub>) + σ<sub>Mx,d</sub>/f<sub>md</sub> + k<sub>M</sub>·σ<sub>My,d</sub>/f<sub>md</sub> ≤ 1",`${fmt(r.sN,2)}/(${fmt(kcx,3)}×${fmt(m.fc0d,2)}) + ${fmt(r.sx,2)}/${fmt(m.fmd,2)} + ${fmt(circ?1:km,1)}×${fmt(r.sy,2)}/${fmt(m.fmd,2)}`,`= ${fmt(r.ux,3)}`,"k<sub>M</sub> = 0,7 (seção retangular)"),
          P("Condição em relação a y","σ<sub>Nd</sub>/(k<sub>c,y</sub>·f<sub>c0,d</sub>) + k<sub>M</sub>·σ<sub>Mx,d</sub>/f<sub>md</sub> + σ<sub>My,d</sub>/f<sub>md</sub> ≤ 1",`${fmt(r.sN,2)}/(${fmt(kcy,3)}×${fmt(m.fc0d,2)}) + ${fmt(circ?1:km,1)}×${fmt(r.sx,2)}/${fmt(m.fmd,2)} + ${fmt(r.sy,2)}/${fmt(m.fmd,2)}`,`= ${fmt(r.uy,3)}`),
          P("Resultado","máx. das duas condições ≤ 1",`${fmt(r.u,3)} ≤ 1`, r.u<=1?"OK":"NÃO ATENDE") ]
      .concat([P("Carga resistente","maior N<sub>d</sub> que satisfaz as condições (mesmas excentricidades)","busca numérica (bissecção)",`N<sub>Rd</sub> = ${kN(NRd)}`)]) ) ];
  return {tipo:"pilar",mat:"madeira",ok:chk.every(c=>c.util<=1),chk,mem,m,lam,lx,ly,L0,L,KE,Nd,NRd,Md,ea,kpi:{R:NRd,M:Md,u:ea+Math.max(ex,ey)},lrx,lry,kcx,kcy};
}

/* =====================================================================
   CONCRETO ARMADO — NBR 6118:2023
   ===================================================================== */
function matConc(st){
  const fck=num(st.fck)||25; const fcd=fck/CON.gc;
  const eta = fck<=40?1:Math.pow(40/fck,1/3);
  const ag=(CON.agreg.find(a=>a[0]===st.agreg)||CON.agreg[0]); const aE=ag[2];
  const Eci=aE*5600*Math.sqrt(fck), ai=Math.min(1,0.8+0.2*fck/80), Ecs=ai*Eci;
  const fctm=0.3*Math.pow(fck,2/3);
  const caa=CON.caa.find(c=>c[0]===st.caa)||CON.caa[1];
  return {fck,fcd,eta,scd:0.85*eta*fcd,lam:0.8,fyd:CON.fyk/CON.gs,fctm,fctk:0.7*fctm,fctd:0.7*fctm/CON.gc,Eci,Ecs,ai,aE,agn:ag[1],cob:caa[2],caa};
}
function secConcreto(mc){
  return SEC("Materiais (NBR 6118:2023 + Emenda 1:2026)",
    eqs(`f<sub>cd</sub> = ${MPa(mc.fcd)} · η<sub>c</sub> = ${fmt(mc.eta,3)} · σ<sub>cd</sub> = 0,85·η<sub>c</sub>·f<sub>cd</sub> = ${MPa(mc.scd)}`, `f<sub>yd</sub> = 500/1,15 = ${MPa(mc.fyd)} · f<sub>ct,m</sub> = ${MPa(mc.fctm)} · E<sub>cs</sub> = ${fmt(mc.Ecs,0)} MPa`, `CAA ${mc.caa[0]} → cobrimento c = ${mc.cob} mm`),
    [ P("Resistência de cálculo do concreto","f<sub>cd</sub> = f<sub>ck</sub> / γ<sub>c</sub>",`f<sub>cd</sub> = ${mc.fck} / 1,4`,`f<sub>cd</sub> = ${MPa(mc.fcd)}`,"γ<sub>c</sub> = 1,4 (item 12.4)"),
      P("Fator de fragilidade do concreto","η<sub>c</sub> = (40/f<sub>ck</sub>)<sup>1/3</sup> ≤ 1",mc.fck<=40?`f<sub>ck</sub> ≤ 40 MPa → η<sub>c</sub> = 1`:`η<sub>c</sub> = (40/${mc.fck})<sup>1/3</sup>`,`η<sub>c</sub> = ${fmt(mc.eta,3)}`,"novidade da revisão 2023"),
      P("Tensão no diagrama retangular","σ<sub>cd</sub> = α<sub>c</sub> · f<sub>cd</sub>, α<sub>c</sub> = 0,85·η<sub>c</sub>",`σ<sub>cd</sub> = 0,85 × ${fmt(mc.eta,3)} × ${fmt(mc.fcd,2)}`,`σ<sub>cd</sub> = ${MPa(mc.scd)} (profundidade λ·x, λ = 0,8)`,"item 17.2.2"),
      P("Resistência de cálculo do aço CA-50","f<sub>yd</sub> = f<sub>yk</sub> / γ<sub>s</sub>","f<sub>yd</sub> = 500 / 1,15",`f<sub>yd</sub> = ${MPa(mc.fyd)}`,"γ<sub>s</sub> = 1,15"),
      P("Resistência média à tração","f<sub>ct,m</sub> = 0,3 · f<sub>ck</sub><sup>2/3</sup>",`f<sub>ct,m</sub> = 0,3 × ${mc.fck}<sup>2/3</sup>`,`f<sub>ct,m</sub> = ${MPa(mc.fctm)}`,"item 8.2.5"),
      P("Resistência de cálculo à tração","f<sub>ctd</sub> = 0,7 · f<sub>ct,m</sub> / γ<sub>c</sub>",`f<sub>ctd</sub> = 0,7 × ${fmt(mc.fctm,3)} / 1,4`,`f<sub>ctd</sub> = ${MPa(mc.fctd)}`),
      P("Módulo de elasticidade inicial","E<sub>ci</sub> = α<sub>E</sub> · 5600 · √f<sub>ck</sub>",`E<sub>ci</sub> = ${fmt(mc.aE,1)} × 5600 × √${mc.fck} (${mc.agn})`,`E<sub>ci</sub> = ${fmt(mc.Eci,0)} MPa`,"item 8.2.8"),
      P("Módulo secante","E<sub>cs</sub> = α<sub>i</sub> · E<sub>ci</sub>, α<sub>i</sub> = 0,8 + 0,2·f<sub>ck</sub>/80 ≤ 1",`α<sub>i</sub> = 0,8 + 0,2 × ${mc.fck}/80 = ${fmt(mc.ai,3)} → E<sub>cs</sub> = ${fmt(mc.ai,3)} × ${fmt(mc.Eci,0)}`,`E<sub>cs</sub> = ${fmt(mc.Ecs,0)} MPa`),
      P("Cobrimento nominal",`classe de agressividade ${mc.caa[0]}`,mc.caa[1],`c<sub>nom</sub> = ${mc.cob} mm`,"Tabela 7.2") ]);
}
const areaBar = phi => Math.PI*phi*phi/4;

function dimFlexao(M,b,d,dl,mc){
  const xlim=0.45*d; const lam=mc.lam;
  const Mlim=mc.scd*b*lam*xlim*(d-lam*xlim/2);
  if(M<=Mlim){
    const y=d-Math.sqrt(Math.max(0,d*d-2*M/(mc.scd*b)));
    return {As:y*mc.scd*b/mc.fyd, Asl:0, x:y/lam, y, xd:y/lam/d, dupla:false, Mlim, xlim};
  }
  const As1=Mlim/(mc.fyd*(d-lam*xlim/2)); const dM=M-Mlim;
  const esl=0.0035*(xlim-dl)/xlim; const ssl=Math.min(mc.fyd, CON.Es*esl);
  const Asl=dM/(ssl*(d-dl)); const As2=dM/(mc.fyd*(d-dl));
  return {As:As1+As2, As1, As2, Asl, x:xlim, y:lam*xlim, xd:0.45, dupla:true, Mlim, xlim, dM, esl, ssl, dl};
}
function escolherBarras(As, bw, cob, phit, lista, maxCam=2){
  let best=null;
  for(const phi of lista){
    const a=areaBar(phi); const n=Math.max(2,Math.ceil(As/a));
    const ah=Math.max(20,phi,1.2*19);
    const porCam=Math.max(2,Math.floor((bw-2*cob-2*phit+ah)/(phi+ah)));
    const cam=Math.ceil(n/porCam);
    if(cam>maxCam) continue;
    const area=n*a; const sc=area*(cam>1?1.15:1);
    if(!best || sc<best.sc-1e-6 || (Math.abs(sc-best.sc)<1e-6 && n<best.n)) best={phi,n,area,cam,porCam,sc,ah};
  }
  return best;
}
function txtBar(bb){ return bb? `${bb.n} φ ${fmt(bb.phi, bb.phi%1?1:0)} mm` : "não cabe na seção"; }

const SPAD=[70,80,90,100,110,120,125,140,150,170,200,250,300];
function zonasEstribos(elu, phi, b, d, mc, Vc, VRd2, aswMin, fywd){
  const P=[...elu.pts].sort((a,c)=>a.x-c.x);
  const sOf=V=>{ const a=Math.abs(V); const asw=Math.max(aswMin,(a-Vc)/(0.9*d*fywd)); const sc=2*areaBar(phi)/asw; const smx= a<=0.67*VRd2? Math.min(0.6*d,300):Math.min(0.3*d,200); const lim=Math.min(sc,smx); let s=SPAD[0]; SPAD.forEach(v=>{ if(v<=lim) s=v; }); return {s,asw,sc,smx}; };
  let seg=[]; for(let i=0;i<P.length-1;i++){ if(P[i+1].x-P[i].x<0.5) continue; const A=sOf(P[i].V), B=sOf(P[i+1].V); const w=A.s<=B.s?A:B; seg.push({x0:P[i].x,x1:P[i+1].x,s:w.s,asw:Math.max(A.asw,B.asw),sCalc:Math.min(A.sc,B.sc),smax:Math.min(A.smx,B.smx),V:Math.max(Math.abs(P[i].V),Math.abs(P[i+1].V))}); }
  let z=[]; seg.forEach(g=>{ const l=z[z.length-1]; if(l&&l.s===g.s){ l.x1=g.x1; l.V=Math.max(l.V,g.V); l.asw=Math.max(l.asw,g.asw); l.sCalc=Math.min(l.sCalc,g.sCalc); l.smax=Math.min(l.smax,g.smax);} else z.push({...g}); });
  for(let it=0;it<200 && z.length>1;it++){
    let k=-1; z.forEach((q,i)=>{ if(q.x1-q.x0<400 && (k<0 || (q.x1-q.x0)<(z[k].x1-z[k].x0))) k=i; }); if(k<0) break;
    const nb = k===0?1 : k===z.length-1? k-1 : (z[k-1].s<=z[k+1].s? k-1 : k+1);
    if(z[k].s<=z[nb].s && (k===0||z[k].s<=z[k-1].s) && (k===z.length-1||z[k].s<=z[k+1].s)){
      // trecho curto mais armado: estende-o até 40 cm avançando sobre o vizinho mais longo
      const need=400-(z[k].x1-z[k].x0); const nb2 = k===0?1 : k===z.length-1? k-1 : ((z[k-1].x1-z[k-1].x0)>=(z[k+1].x1-z[k+1].x0)? k-1 : k+1);
      if(nb2>k){ z[k].x1+=need; z[nb2].x0+=need; } else { z[k].x0-=need; z[nb2].x1-=need; }
      z[k].V=Math.max(z[k].V,z[nb2].V);
      if(z[nb2].x1-z[nb2].x0<=1) z.splice(nb2,1);
    } else {
      const a=z[Math.min(k,nb)], c=z[Math.max(k,nb)];
      z.splice(Math.min(k,nb),2,{x0:a.x0,x1:c.x1,s:Math.min(a.s,c.s),V:Math.max(a.V,c.V),asw:Math.max(a.asw,c.asw),sCalc:Math.min(a.sCalc,c.sCalc),smax:Math.min(a.smax,c.smax)});
    }
    // reagrupa iguais
    const z2=[]; z.forEach(g=>{ const l=z2[z2.length-1]; if(l&&l.s===g.s){ l.x1=g.x1; l.V=Math.max(l.V,g.V); l.asw=Math.max(l.asw,g.asw); l.sCalc=Math.min(l.sCalc,g.sCalc); l.smax=Math.min(l.smax,g.smax);} else z2.push({...g}); }); z=z2;
  }
  z.forEach(q=>q.n=Math.floor((q.x1-q.x0)/q.s)+1);
  return z;
}
function calcVigaConcreto(st){
  const geo=geometriaViga(st); if(geo.err) return {err:geo.err};
  if(hipostatica(geo)) return {err:"Estrutura hipostática: os vínculos escolhidos não impedem o movimento. Adicione apoios ou engastes."};
  const mc=matConc(st); const b=num(st.b)*10, h=num(st.h)*10;
  if(!(b>0&&h>0)) return {err:"Informe b<sub>w</sub> e h."};
  const Ac=b*h, Ic=b*h**3/12;
  const pp = st.pp? CON.peso*(b/1000)*(h/1000) : 0;
  const cv=cargasVaos(st,pp,geo);
  const gg=num(st.gg)||1.4,gq=num(st.gq)||1.4,psi2=usoDe(st.uso)[4];
  const {rG,rQ}=rodarCasos(geo, mc.Ecs*Ic, cv);
  const elu=resumoVaos(combinar(rG,gg,rQ,gq));
  const env=envelopeELU(elu);
  const phit=6.3, cob=mc.cob;
  const Mref=Math.max(env.Mpos,-env.Mneg);
  const DAGR=19; // dimensão máxima do agregado (brita 1)
  // posição real das barras: camada 1 junto ao estribo, camada 2 afastada de a_v
  function dDe(bb){
    if(!bb) return h-cob-phit-6.25;
    const y1=cob+phit+bb.phi/2, av=Math.max(20,bb.phi,0.5*DAGR), y2=y1+bb.phi+av;
    const n1=Math.min(bb.n,bb.porCam), n2=bb.n-n1, yg=(n1*y1+n2*y2)/bb.n;
    Object.assign(bb,{n1,n2,y1,y2,yg,av,ext:Math.max(yg-y1,n2?y2-yg:0)});
    return h-yg;
  }
  function arm(M){
    if(!(M>1e-3*Mref) || M<1e5) return null;
    const Asmin=CON.rhoMin[mc.fck]/100*Ac, dl=cob+phit+10;
    let d=h-cob-phit-6.25, r=null, bb=null, it=0, hist=[];
    // iteração: d estimado → A_s → barras → d real → recalcula até as barras adotadas cobrirem A_s com o d real
    for(;it<12;it++){
      r=dimFlexao(M,b,d,dl,mc); r.Asmin=Asmin; r.Asc=Math.max(r.As,Asmin);
      bb=escolherBarras(r.Asc,b,cob,phit,CON.bitolas); if(!bb) break;
      const dn=dDe(bb); hist.push({d,As:r.Asc,bb:txtBar(bb),dn});
      const r2=dimFlexao(M,b,dn,dl,mc); const need=Math.max(r2.As,Asmin);
      if(bb.area>=need-1e-6){ r=r2; r.Asmin=Asmin; r.Asc=need; d=dn; break; }
      d=dn;
    }
    r.d=d; r.bb=bb; r.M=M; r.hist=hist; r.dl=r.dl||dl;
    r.Asmax=0.04*Ac; r.ok = r.Asc+(r.Asl||0) <= r.Asmax && !!bb;
    const As=bb?bb.area:r.Asc; const x=As*mc.fyd/(mc.scd*b*mc.lam); r.xR=x; r.xdR=x/d;
    r.MRd = r.dupla? M*(bb?bb.area/r.As:1) : As*mc.fyd*(d-mc.lam*x/2);
    if(r.Asl>0) r.bbl=escolherBarras(r.Asl,b,cob,phit,CON.bitolas,1);
    return r;
  }
  const Apos=arm(env.Mpos), Aneg=arm(-env.Mneg);
  const dV=Math.min(...[Apos,Aneg].filter(Boolean).map(a=>a.d)); const Vsd=env.Vd;
  const av2=1-mc.fck/250, VRd2=0.27*av2*mc.fcd*b*dV, Vc=0.6*mc.fctd*b*dV;
  const fywd=Math.min(435,CON.fyk/CON.gs);
  const aswS = Math.max(0,(Vsd-Vc))/(0.9*dV*fywd);
  const aswMin = 0.2*mc.fctm/CON.fyk*b;
  const aswAd=Math.max(aswS,aswMin);
  const smax = Vsd<=0.67*VRd2? Math.min(0.6*dV,300) : Math.min(0.3*dV,200);
  let est=null; for(const f of CON.estribos){ let s=2*areaBar(f)/aswAd; s=Math.min(s,smax); s=Math.floor(s/10)*10; if(s>=70){est={phi:f,s};break;} }
  const zonas = est? zonasEstribos(elu, est.phi, b, dV, mc, Vc, VRd2, aswMin, fywd) : [];
  // flecha
  const rq=resumoVaos(combinar(rG,1,rQ,psi2));
  const ae=CON.Es/mc.Ecs, Mr=1.5*mc.fctm*Ic/(h/2);
  const EIsp = geo.spans.map((L,s)=>{
    const v=rq.vaos[s]; const Ma=Math.max(v.Mpos,-v.Mneg);
    const useNeg = (-v.Mneg>v.Mpos) && Aneg; const R=useNeg?Aneg:(Apos||Aneg);
    const As = R? (R.bb?R.bb.area:R.Asc) : 0.0015*Ac; const d=R?R.d:h-cob-phit-6;
    const x2=(-ae*As+Math.sqrt((ae*As)**2+2*b*ae*As*d))/b;
    const I2=b*x2**3/3+ae*As*(d-x2)**2;
    const rr=Ma>0?Mr/Ma:1;
    const Ieq = Ma<=Mr? Ic : Math.min(Ic,rr**3*Ic+(1-rr**3)*I2);
    return {EI:mc.Ecs*Ieq, Ieq, I2, Ma, As, d, x2, face:useNeg?"superior":"inferior"};
  });
  const r2=rodarCasos(geo, EIsp.map(e=>e.EI), cv);
  const elsI=resumoVaos(combinar(r2.rG,1,r2.rQ,psi2));
  const t0=num(st.t0)||1; const xi=t=> t>=70?2:0.68*Math.pow(0.996,t)*Math.pow(t,0.32);
  const xit0=xi(t0), af=(2-xit0);
  const lim=num(st.flim)||250;
  const flI=flechaCheck(elsI,lim);
  const els = {...elsI, vaos: elsI.vaos.map(v=>({...v, umax:v.umax*(1+af)})), v: elsI.v.map(p=>({...p,v:p.v*(1+af)}))};
  const fl=flechaCheck(els,lim);
  // ---------- ELU: cisalhamento com o estribo adotado (V_Rd3) ----------
  const zMin = zonas.length? zonas.reduce((a,z)=>z.s<a.s?z:a,zonas[0]) : (est?{s:est.s}:null);
  const VRd3 = est&&zMin? Vc + 2*areaBar(est.phi)/zMin.s*0.9*dV*fywd : 0;
  // ---------- ELS-W: abertura de fissuras (combinação frequente) ----------
  const psi1=usoDe(st.uso)[3];
  const efreq=envelopeELU(resumoVaos(combinar(rG,1,rQ,psi1)));
  const caaK=mc.caa[0]; const wlim = caaK==="I"?0.4: caaK==="IV"?0.2:0.3;
  function fiss(A,Mk){
    if(!A||!A.bb||!(Mk>0)) return null;
    const bb=A.bb, d=A.d, As=bb.area, ae15=15;
    const x2=(-ae15*As+Math.sqrt((ae15*As)**2+2*b*ae15*As*d))/b; const I2=b*x2**3/3+ae15*As*(d-x2)**2;
    const ss=ae15*Mk*(d-x2)/I2;
    const n1=bb.n1||Math.min(bb.n,bb.porCam); const ah=n1>1?(b-2*cob-2*phit-bb.phi)/(n1-1):b;
    const larg=Math.min(b, n1*Math.min(ah,15*bb.phi)+ (n1>1?0:0)); const alt=Math.min(bb.y1+7.5*bb.phi, h-x2);
    const Acr=Math.max(larg,1)*alt, rr=n1*areaBar(bb.phi)/Acr;
    const k=bb.phi/(12.5*2.25)*ss/CON.Es;
    const w1=k*3*ss/mc.fctm, w2=k*(4/rr+45); const wk=Math.min(w1,w2);
    return {Mk,x2,I2,ss,Acr,rr,w1,w2,wk,fiss:Mk>Mr,n1,phi:bb.phi,d};
  }
  const Wpos=fiss(Apos,efreq.Mpos), Wneg=fiss(Aneg,-efreq.Mneg);
  // ---------- detalhamento: ancoragem, decalagem e comprimento das barras ----------
  const fbd=(eta2)=>2.25*eta2*1.0*mc.fctd;
  const lbDe=(phi,eta2)=>Math.max(phi/4*mc.fyd/fbd(eta2),25*phi);
  const al = Vsd<=Vc? dV : Math.min(dV,Math.max(0.5*dV, dV*Vsd/(2*(Vsd-Vc))));
  const det={al};
  if(Aneg&&Aneg.bb){ const phi=Aneg.bb.phi, eta2=h>=600?0.7:1.0; const lb=lbDe(phi,eta2); const lbmin=Math.max(0.3*lb,10*phi,100);
    const lbnec=Math.max(lb*Aneg.Asc/Aneg.bb.area,lbmin);
    const nos=[0]; geo.spans.forEach(L=>nos.push(nos[nos.length-1]+L)); const tot=nos[nos.length-1];
    const P=[...elu.pts].sort((a,b)=>a.x-b.x); const Mm=p=>(p.Mmin??p.M);
    const reg=[]; let cur=null; P.forEach(p=>{ if(Mm(p)<-0.01*(-env.Mneg)){ if(!cur){cur={a:p.x,b:p.x,M:0}; reg.push(cur);} cur.b=p.x; cur.M=Math.min(cur.M,Mm(p)); } else cur=null; });
    const barras=reg.map(rg=>{ const x0=Math.max(0,rg.a-al-lbnec), x1=Math.min(tot,rg.b+al+lbnec); const ap=nos.reduce((k,xn,j)=>Math.abs(xn-(rg.a+rg.b)/2)<Math.abs(nos[k]-(rg.a+rg.b)/2)?j:k,0);
      return {a:rg.a,b:rg.b,x0,x1,L:x1-x0,M:rg.M,no:ap+1,pontaE:x0<=1,pontaD:x1>=tot-1}; });
    det.neg={phi,eta2,lb,lbmin,lbnec,barras,fbd:fbd(eta2)}; }
  if(Apos&&Apos.bb){ const phi=Apos.bb.phi; const lb=lbDe(phi,1.0); const lbnecG=Math.max(0.7*lb*Apos.Asc/Apos.bb.area, Math.max(0.3*lb,10*phi,100));
    const extremos=geo.supports.map((t,j)=>({t,j})).filter(o=>o.t==="apoio"&&(o.j===0||o.j===geo.supports.length-1));
    const Vap=Math.max(0,...extremos.map(o=>Math.abs(elu.reac[o.j].V)));
    const Asanc=Math.max(al/dV*Vap/mc.fyd, Apos.Asc/3); const nanc=Math.max(2,Math.ceil(Asanc/areaBar(phi)));
    det.pos={phi,lb,lbnecG,ganchoMin:8*phi,lbApoio:Math.max(lbnecG,8*phi,60),Vap,Asanc,nanc,lbInt:10*phi,temExtremo:extremos.length>0}; }
  const chk=[];
  if(Apos) chk.push({t:"Flexão – momento positivo", util:env.Mpos/Math.max(1,Apos.MRd)*(Apos.ok?1:9), det:`M<sub>d</sub> = ${kNm(env.Mpos)} · M<sub>Rd</sub> = ${kNm(Apos.MRd)} · d = ${fmt(Apos.d,0)} mm · A<sub>s,nec</sub> = ${cm2(Apos.Asc)} → ${txtBar(Apos.bb)} (${cm2(Apos.bb?Apos.bb.area:0)}) · x/d = ${fmt(Apos.xd,2)}${Apos.dupla?" (armadura dupla)":""}`});
  if(Aneg) chk.push({t:"Flexão – momento negativo", util:-env.Mneg/Math.max(1,Aneg.MRd)*(Aneg.ok?1:9), det:`M<sub>d</sub> = ${kNm(-env.Mneg)} · M<sub>Rd</sub> = ${kNm(Aneg.MRd)} · d = ${fmt(Aneg.d,0)} mm · A<sub>s,nec</sub> = ${cm2(Aneg.Asc)} → ${txtBar(Aneg.bb)} (${cm2(Aneg.bb?Aneg.bb.area:0)}${Aneg.bb&&Aneg.bb.n2?`; ${Aneg.bb.n1} + ${Aneg.bb.n2} em 2 camadas`:""}) · face superior`});
  if(b<120) chk.push({t:"Largura mínima da viga (b<sub>w</sub> ≥ 12 cm)", util:120/b, det:`b<sub>w</sub> = ${fmt(b/10,1)} cm · NBR 6118, item 13.2.2`});
  chk.push({t:"Cisalhamento – biela comprimida", util:Vsd/VRd2, det:`V<sub>Sd</sub> = ${fmt(Vsd/1000,1)} kN · V<sub>Rd2</sub> = ${fmt(VRd2/1000,1)} kN`});
  if(est) chk.push({t:"Cisalhamento – estribos (V<sub>Rd3</sub>)", util:Vsd/VRd3, det:`V<sub>Sd</sub> = ${fmt(Vsd/1000,1)} kN · V<sub>Rd3</sub> = V<sub>c</sub> + V<sub>sw</sub> = ${fmt(VRd3/1000,1)} kN (φ ${fmt(est.phi,1)} c/ ${fmt(zMin.s/10,0)} cm)`});
  [["positivo",Wpos],["negativo",Wneg]].forEach(([n,W])=>{ if(W) chk.push({t:`Fissuração (ELS-W) – momento ${n}`, util:W.wk/wlim, det:`M<sub>freq</sub> = ${kNm(W.Mk)} · σ<sub>s</sub> = ${MPa(W.ss)} · w<sub>k</sub> = ${fmt(W.wk,3)} mm ≤ ${fmt(wlim,1)} mm (CAA ${caaK})`}); });
  chk.push({t:`Flecha total (ELS) – vão ${fl.s+1}`, util:fl.util, det:`u<sub>total</sub> = ${fmt(fl.u,1)} mm · limite ${fl.bal?"2L":"L"}/${lim} = ${fmt(fl.ulim,1)} mm`});
  const ok=chk.every(c=>c.util<=1) && !!est;
  // par M_d / M_Rd da seção que governa (não misturar momento negativo com resistência positiva)
  const flex=[Apos&&{Md:env.Mpos,MRd:Apos.MRd,f:"+"},Aneg&&{Md:-env.Mneg,MRd:Aneg.MRd,f:"−"}].filter(Boolean);
  const gov=flex.reduce((a,x)=>x.Md/x.MRd>a.Md/a.MRd?x:a,flex[0]);
  const MRd = gov.MRd;
  const ppTxt=`p.p. = γ<sub>c</sub>·b<sub>w</sub>·h = 25 × ${fmt(b/1000,3)} × ${fmt(h/1000,3)} = ${fmt(pp,3)} kN/m`;
  const an=secoesAnaliseViga(geo,cv,pp,gg,gq,psi2,env,fl,null,ppTxt,lim);
  const passosArm=(nome,a)=>{
    const ps=[
      ...(a.hist&&a.hist.length>1? [P(`Iteração da altura útil (${nome})`,"d estimado → A<sub>s</sub> → barras → d real (posição das camadas) → recalcula A<sub>s</sub>",a.hist.map((q,k)=>`${k+1}ª: d = ${fmt(q.d,1)} mm → A<sub>s</sub> = ${cm2(q.As)} → ${q.bb} → d real = ${fmt(q.dn,1)} mm`).join(" · "),`d final = ${fmt(a.d,1)} mm (consistente com as barras adotadas)`)] : []),
      P(`Altura útil (${nome})`, a.bb&&a.bb.n2? "d = h − y<sub>cg</sub> · y<sub>cg</sub> = (n₁·y₁ + n₂·y₂)/n · y₁ = c + φ<sub>t</sub> + φ/2 · y₂ = y₁ + φ + a<sub>v</sub>" : "d = h − c − φ<sub>t</sub> − φ<sub>l</sub>/2",
        a.bb&&a.bb.n2? `y₁ = ${cob} + ${fmt(phit,1)} + ${fmt(a.bb.phi/2,2)} = ${fmt(a.bb.y1,1)} mm · a<sub>v</sub> = ${fmt(a.bb.av,0)} mm · y₂ = ${fmt(a.bb.y2,1)} mm · camadas ${a.bb.n1} + ${a.bb.n2} → y<sub>cg</sub> = ${fmt(a.bb.yg,1)} mm` : `d = ${fmt(h,0)} − ${cob} − ${fmt(phit,1)} − ${fmt(a.bb?a.bb.phi/2:6.25,2)}`,
        `d = ${fmt(a.d,1)} mm`, "φ<sub>t</sub> = 6,3 mm adotado em d (a favor da segurança) · item 17.2.4.1"),
      P("Momento limite (x/d = 0,45)","M<sub>lim</sub> = σ<sub>cd</sub>·b<sub>w</sub>·λ·x<sub>lim</sub>·(d − λ·x<sub>lim</sub>/2)",`x<sub>lim</sub> = 0,45 × ${fmt(a.d,1)} = ${fmt(a.xlim,1)} mm → M<sub>lim</sub> = ${fmt(mc.scd,2)} × ${fmt(b,0)} × 0,8 × ${fmt(a.xlim,1)} × (${fmt(a.d,1)} − 0,4 × ${fmt(a.xlim,1)})`,`M<sub>lim</sub> = ${kNm(a.Mlim)} ${a.M<=a.Mlim?"≥":"<"} M<sub>d</sub> = ${kNm(a.M)} → armadura ${a.dupla?"dupla":"simples"}`,"item 14.6.4.3 (ductilidade)") ];
    if(!a.dupla){
      ps.push(P("Profundidade do bloco comprimido","y = λ·x = d − √(d² − 2·M<sub>d</sub>/(σ<sub>cd</sub>·b<sub>w</sub>))",`y = ${fmt(a.d,1)} − √(${fmt(a.d,1)}² − 2 × ${fmt(a.M,0)} / (${fmt(mc.scd,3)} × ${fmt(b,0)}))`,`y = ${fmt(a.y,2)} mm → x = y/0,8 = ${fmt(a.x,2)} mm · x/d = ${fmt(a.xd,3)} ≤ 0,45`));
      ps.push(P("Armadura de tração","A<sub>s</sub> = σ<sub>cd</sub>·b<sub>w</sub>·y / f<sub>yd</sub>",`A<sub>s</sub> = ${fmt(mc.scd,3)} × ${fmt(b,0)} × ${fmt(a.y,2)} / ${fmt(mc.fyd,1)}`,`A<sub>s</sub> = ${fmt(a.As,1)} mm² = ${cm2(a.As)}`));
    } else {
      ps.push(P("Parcela resistida com x = x<sub>lim</sub>","A<sub>s1</sub> = M<sub>lim</sub> / (f<sub>yd</sub>·(d − 0,4·x<sub>lim</sub>))",`A<sub>s1</sub> = ${fmt(a.Mlim,0)} / (${fmt(mc.fyd,1)} × (${fmt(a.d,1)} − 0,4×${fmt(a.xlim,1)}))`,`A<sub>s1</sub> = ${cm2(a.As1)}`));
      ps.push(P("Momento excedente","ΔM = M<sub>d</sub> − M<sub>lim</sub>",`ΔM = ${kNm(a.M)} − ${kNm(a.Mlim)}`,`ΔM = ${kNm(a.dM)}`));
      ps.push(P("Tensão na armadura comprimida","ε'<sub>s</sub> = 0,0035·(x<sub>lim</sub> − d')/x<sub>lim</sub> · σ'<sub>s</sub> = E<sub>s</sub>·ε'<sub>s</sub> ≤ f<sub>yd</sub>",`ε'<sub>s</sub> = 0,0035 × (${fmt(a.xlim,1)} − ${fmt(a.dl,1)}) / ${fmt(a.xlim,1)} = ${fmt(a.esl*1000,3)}‰`,`σ'<sub>s</sub> = ${MPa(a.ssl)}`));
      ps.push(P("Armaduras para ΔM","A<sub>s2</sub> = ΔM/(f<sub>yd</sub>·(d − d')) · A'<sub>s</sub> = ΔM/(σ'<sub>s</sub>·(d − d'))",`d − d' = ${fmt(a.d-a.dl,1)} mm`,`A<sub>s2</sub> = ${cm2(a.As2)} · A'<sub>s</sub> = ${cm2(a.Asl)} (${txtBar(a.bbl)})`));
      ps.push(P("Armadura de tração total","A<sub>s</sub> = A<sub>s1</sub> + A<sub>s2</sub>",`A<sub>s</sub> = ${fmt(a.As1/100,2)} + ${fmt(a.As2/100,2)}`,`A<sub>s</sub> = ${cm2(a.As)}`));
    }
    ps.push(P("Armadura mínima","A<sub>s,mín</sub> = ρ<sub>mín</sub> · A<sub>c</sub>",`A<sub>s,mín</sub> = ${fmt(CON.rhoMin[mc.fck],3)}% × ${fmt(Ac/100,0)} cm²`,`A<sub>s,mín</sub> = ${cm2(a.Asmin)} → adotar A<sub>s</sub> = ${cm2(a.Asc)}`,"Tabela 17.3"));
    if(a.bb) ps.push(P("Escolha das barras e disposição em camadas","n = A<sub>s</sub>/(π·φ²/4) · a<sub>h</sub> ≥ máx(2 cm; φ; 1,2·d<sub>máx</sub>) · a<sub>v</sub> ≥ máx(2 cm; φ; 0,5·d<sub>máx</sub>) · d<sub>máx</sub> = 19 mm (brita 1)",`φ ${fmt(a.bb.phi,1)}: n = ${fmt(a.Asc/areaBar(a.bb.phi),2)} → ${a.bb.n} barras · largura útil b<sub>w</sub> − 2c − 2φ<sub>t</sub> = ${fmt(b-2*cob-2*phit,0)} mm → cabem ${a.bb.porCam} por camada (a<sub>h</sub> = ${fmt(a.bb.ah,1)} mm)`,`${txtBar(a.bb)} = ${cm2(a.bb.area)} ≥ ${cm2(a.Asc)}${a.bb.n2?` · 1ª camada: ${a.bb.n1} φ ${fmt(a.bb.phi,1)} · 2ª camada: ${a.bb.n2} φ ${fmt(a.bb.phi,1)} (a<sub>v</sub> = ${fmt(a.bb.av,0)} mm)`:" · 1 camada"}`,"item 18.3.2.2"));
    if(a.bb&&a.bb.n2) ps.push(P("Armadura concentrada no centroide","distância do CG da armadura à barra mais afastada ≤ 10% h",`${fmt(a.bb.ext,1)} mm ≤ ${fmt(0.1*h,1)} mm`, a.bb.ext<=0.1*h?"OK – esforços referidos ao CG":"NÃO – rever disposição","item 17.2.4.1"));
    ps.push(P("Armadura máxima","A<sub>s</sub> + A'<sub>s</sub> ≤ 4% A<sub>c</sub>",`${fmt((a.Asc+(a.Asl||0))/100,2)} ≤ ${fmt(0.04*Ac/100,2)} cm²`, a.ok?"OK":"NÃO ATENDE","item 17.3.5.2.4"));
    if(!a.dupla && a.bb) ps.push(P("Momento resistente com as barras adotadas","x = A<sub>s</sub>·f<sub>yd</sub>/(0,8·σ<sub>cd</sub>·b<sub>w</sub>) · M<sub>Rd</sub> = A<sub>s</sub>·f<sub>yd</sub>·(d − 0,4·x)",`x = ${fmt(a.bb.area,1)} × ${fmt(mc.fyd,1)} / (0,8 × ${fmt(mc.scd,3)} × ${fmt(b,0)}) = ${fmt(a.xR,1)} mm (x/d = ${fmt(a.xdR,3)}) · d = ${fmt(a.d,1)} mm`,`M<sub>Rd</sub> = ${kNm(a.MRd)} ${a.MRd>=a.M?"≥":"<"} M<sub>d</sub> = ${kNm(a.M)} → ${fmt(a.M/a.MRd*100,0)}%`));
    return ps;
  };
  const mem=[ secConcreto(mc),
    SEC("Seção", eqs(`b<sub>w</sub> = ${fmt(b/10,1)} cm · h = ${fmt(h/10,1)} cm · A<sub>c</sub> = ${cm2(Ac)} · I<sub>c</sub> = ${cm4(Ic)}`),
      [ P("Área de concreto","A<sub>c</sub> = b<sub>w</sub>·h",`A<sub>c</sub> = ${fmt(b/10,1)} × ${fmt(h/10,1)}`,`A<sub>c</sub> = ${cm2(Ac)}`),
        P("Inércia bruta","I<sub>c</sub> = b<sub>w</sub>·h³/12",`I<sub>c</sub> = ${fmt(b/10,1)} × ${fmt(h/10,1)}³ / 12`,`I<sub>c</sub> = ${cm4(Ic)}`,"usada na análise estrutural (E<sub>cs</sub>·I<sub>c</sub>)") ]),
    an.s1, an.s2 ];
  if(Apos) mem.push(SEC("Flexão – armadura inferior (M+)", eqs(`M<sub>d</sub> = ${kNm(Apos.M)} · d = ${fmt(Apos.d,0)} mm · x/d = ${fmt(Apos.xd,3)} · A<sub>s,calc</sub> = ${cm2(Apos.As)} · A<sub>s,mín</sub> = ${cm2(Apos.Asmin)}${Apos.Asl?` · A'<sub>s</sub> = ${cm2(Apos.Asl)}`:""} → <b>${txtBar(Apos.bb)}</b>`, `M<sub>Rd</sub> = <b>${kNm(Apos.MRd)}</b> ≥ M<sub>d</sub> = ${kNm(Apos.M)}`), passosArm("momento positivo",Apos)));
  if(Aneg) mem.push(SEC("Flexão – armadura superior (M−)", eqs(`M<sub>d</sub> = ${kNm(Aneg.M)} · d = ${fmt(Aneg.d,0)} mm · x/d = ${fmt(Aneg.xd,3)} · A<sub>s,calc</sub> = ${cm2(Aneg.Asc)} → <b>${txtBar(Aneg.bb)}</b>${Aneg.bb&&Aneg.bb.n2?` (${Aneg.bb.n1} + ${Aneg.bb.n2} em 2 camadas)`:""}`, `M<sub>Rd</sub> = <b>${kNm(Aneg.MRd)}</b> ≥ M<sub>d</sub> = ${kNm(Aneg.M)}`), passosArm("momento negativo",Aneg)));
  mem.push(SEC("Cisalhamento – Modelo I (θ = 45°)", eqs(`V<sub>Rd2</sub> = ${kN(VRd2)} · V<sub>c</sub> = ${kN(Vc)}`, `A<sub>sw</sub>/s = ${fmt(aswS*10,2)} cm²/m · mínimo = ${fmt(aswMin*10,2)} cm²/m → <b>${est?`φ ${fmt(est.phi,1)} c/ ${fmt(est.s/10,0)} cm`:"não atende"}</b>`),
    [ P("Coeficiente α<sub>v2</sub>","α<sub>v2</sub> = 1 − f<sub>ck</sub>/250",`α<sub>v2</sub> = 1 − ${mc.fck}/250`,`α<sub>v2</sub> = ${fmt(av2,3)}`,"item 17.4.2.2"),
      P("Resistência das bielas comprimidas","V<sub>Rd2</sub> = 0,27 · α<sub>v2</sub> · f<sub>cd</sub> · b<sub>w</sub> · d",`V<sub>Rd2</sub> = 0,27 × ${fmt(av2,3)} × ${fmt(mc.fcd,2)} × ${fmt(b,0)} × ${fmt(dV,1)}`,`V<sub>Rd2</sub> = ${kN(VRd2)} ${Vsd<=VRd2?"≥":"<"} V<sub>Sd</sub> = ${kN(Vsd)}`),
      P("Parcela do concreto (flexão simples)","V<sub>c</sub> = V<sub>c0</sub> = 0,6 · f<sub>ctd</sub> · b<sub>w</sub> · d",`V<sub>c</sub> = 0,6 × ${fmt(mc.fctd,3)} × ${fmt(b,0)} × ${fmt(dV,1)}`,`V<sub>c</sub> = ${kN(Vc)}`),
      P("Parcela da armadura","V<sub>sw</sub> = V<sub>Sd</sub> − V<sub>c</sub>",`V<sub>sw</sub> = ${fmt(Vsd/1000,2)} − ${fmt(Vc/1000,2)}`,`V<sub>sw</sub> = ${fmt(Math.max(0,Vsd-Vc)/1000,2)} kN`),
      P("Armadura transversal calculada","A<sub>sw</sub>/s = V<sub>sw</sub> / (0,9 · d · f<sub>ywd</sub>)",`A<sub>sw</sub>/s = ${fmt(Math.max(0,Vsd-Vc),0)} / (0,9 × ${fmt(dV,1)} × ${fmt(fywd,1)})`,`A<sub>sw</sub>/s = ${fmt(aswS*10,2)} cm²/m`),
      P("Armadura transversal mínima","ρ<sub>sw,mín</sub> = 0,2 · f<sub>ct,m</sub> / f<sub>ywk</sub> → (A<sub>sw</sub>/s)<sub>mín</sub> = ρ<sub>sw,mín</sub> · b<sub>w</sub>",`ρ<sub>sw,mín</sub> = 0,2 × ${fmt(mc.fctm,3)} / 500 = ${fmt(0.2*mc.fctm/500*100,4)}%`,`(A<sub>sw</sub>/s)<sub>mín</sub> = ${fmt(aswMin*10,2)} cm²/m`,"item 17.4.1.1.1"),
      P("Espaçamento máximo", Vsd<=0.67*VRd2?"V<sub>Sd</sub> ≤ 0,67·V<sub>Rd2</sub> → s<sub>máx</sub> = 0,6·d ≤ 30 cm":"V<sub>Sd</sub> > 0,67·V<sub>Rd2</sub> → s<sub>máx</sub> = 0,3·d ≤ 20 cm",`d = ${fmt(dV,1)} mm`,`s<sub>máx</sub> = ${fmt(smax/10,1)} cm`,"item 18.3.3.2"),
      P("Estribo adotado (2 ramos)","s = 2·A<sub>φ</sub> / (A<sub>sw</sub>/s)", est?`φ ${fmt(est.phi,1)}: s = 2 × ${fmt(areaBar(est.phi),1)} / ${fmt(aswAd,4)} → limitado e arredondado`:"",est?`φ ${fmt(est.phi,1)} c/ ${fmt(est.s/10,0)} cm`:"não atende") ]));
  mem.push(SEC("Flecha – Branson + fluência", eqs(`M<sub>r</sub> = ${kNm(Mr)} · α<sub>e</sub> = ${fmt(ae,2)}`, ...EIsp.map((e,i)=>`vão ${i+1}: M<sub>a</sub> = ${kNm(e.Ma)} · I<sub>II</sub> = ${cm4(e.I2)} · I<sub>eq</sub> = ${cm4(e.Ieq)}`), `α<sub>f</sub> = ${fmt(af,2)} · u<sub>total</sub> = u<sub>imed</sub>·(1+α<sub>f</sub>) = <b>${fmt(fl.u,2)} mm</b>`),
    passosFlecha(geo,cv,fl,EIsp.map(e=>e.EI),lim,psi2,{f:"F<sub>d,ser</sub> = ΣG<sub>k</sub> + ψ₂·ΣQ<sub>k</sub>",s:`G + ${fmt(psi2,1)}·Q (combinação quase permanente)`,ref:"item 11.8.3.1",limRef:"Tabela 13.3",fat:`(1+α<sub>f</sub>) = ${fmt(1+af,3)}`},null,[
      P("Momento de fissuração","M<sub>r</sub> = α · f<sub>ct,m</sub> · I<sub>c</sub> / y<sub>t</sub> (α = 1,5 – seção retangular)",`M<sub>r</sub> = 1,5 × ${fmt(mc.fctm,3)} × ${fmt(Ic,0)} / ${fmt(h/2,1)}`,`M<sub>r</sub> = ${kNm(Mr)}`,"item 17.3.1"),
      P("Relação modular","α<sub>e</sub> = E<sub>s</sub> / E<sub>cs</sub>",`α<sub>e</sub> = 210000 / ${fmt(mc.Ecs,0)}`,`α<sub>e</sub> = ${fmt(ae,3)}`),
      ...EIsp.flatMap((e,i)=>[
        P(`Vão ${i+1} – linha neutra no estádio II (armadura ${e.face})`,"b·x²/2 = α<sub>e</sub>·A<sub>s</sub>·(d − x)",`${fmt(b,0)}·x²/2 = ${fmt(ae,3)} × ${fmt(e.As,1)} × (${fmt(e.d,1)} − x)`,`x<sub>II</sub> = ${fmt(e.x2,1)} mm`),
        P(`Vão ${i+1} – inércia fissurada`,"I<sub>II</sub> = b·x³/3 + α<sub>e</sub>·A<sub>s</sub>·(d − x)²",`I<sub>II</sub> = ${fmt(b,0)} × ${fmt(e.x2,1)}³/3 + ${fmt(ae,3)} × ${fmt(e.As,1)} × (${fmt(e.d,1)} − ${fmt(e.x2,1)})²`,`I<sub>II</sub> = ${cm4(e.I2)}`),
        P(`Vão ${i+1} – inércia equivalente (Branson)`,"I<sub>eq</sub> = (M<sub>r</sub>/M<sub>a</sub>)³·I<sub>c</sub> + [1 − (M<sub>r</sub>/M<sub>a</sub>)³]·I<sub>II</sub> ≤ I<sub>c</sub>", e.Ma<=Mr?`M<sub>a</sub> = ${kNm(e.Ma)} ≤ M<sub>r</sub> → seção não fissurada`:`M<sub>a</sub> = ${kNm(e.Ma)} · (M<sub>r</sub>/M<sub>a</sub>)³ = ${fmt((Mr/e.Ma)**3,4)}`,`I<sub>eq</sub> = ${cm4(e.Ieq)}`,"item 17.3.2.1.1") ]),
      P("Flecha imediata (rigidez E<sub>cs</sub>·I<sub>eq</sub> em cada vão)","análise matricial com G + ψ₂·Q","",`u<sub>imed</sub> = ${fmt(flI.u,2)} mm (vão ${flI.s+1})`),
      P("Coeficiente de fluência ξ(t)","ξ(t) = 0,68 · 0,996<sup>t</sup> · t<sup>0,32</sup> (t ≤ 70 meses) · ξ(∞) = 2",`ξ(${fmt(t0,0)}) = 0,68 × 0,996<sup>${fmt(t0,0)}</sup> × ${fmt(t0,0)}<sup>0,32</sup>`,`ξ(t₀) = ${fmt(xit0,3)}`,"item 17.3.2.1.2"),
      P("Fator de flecha diferida","α<sub>f</sub> = Δξ / (1 + 50·ρ') (ρ' = 0)",`α<sub>f</sub> = 2 − ${fmt(xit0,3)}`,`α<sub>f</sub> = ${fmt(af,3)}`),
      P("Flecha total","u<sub>total</sub> = u<sub>imed</sub> · (1 + α<sub>f</sub>)",`u<sub>total</sub> = ${fmt(flI.u,2)} × (1 + ${fmt(af,3)})`,`u<sub>total</sub> = ${fmt(fl.u,2)} mm`) ])));
  if(zonas.length){
    const nTot=zonas.reduce((t,z)=>t+z.n,0);
    mem.splice(mem.findIndex(x=>x.t.startsWith("Cisalhamento"))+1,0,SEC("Estribos por trecho (diagrama de cortante)",
      eqs(...zonas.map((z,i)=>`Trecho ${i+1}: x = ${fmt(z.x0/1000,2)} a ${fmt(z.x1/1000,2)} m · V<sub>Sd,máx</sub> = ${kN(z.V)} → <b>φ ${fmt(est.phi,1)} c/ ${fmt(z.s/10,0)} cm</b> (${z.n} estribos)`), `total ≈ ${nTot} estribos`),
      [ P("Critério","em cada ponto: (A<sub>sw</sub>/s)<sub>nec</sub> = máx[(|V<sub>Sd</sub>(x)| − V<sub>c</sub>)/(0,9·d·f<sub>ywd</sub>); (A<sub>sw</sub>/s)<sub>mín</sub>] e s ≤ s<sub>máx</sub>(V<sub>Sd</sub>(x))","espaçamentos padronizados 7, 8, 9, 10, 12, 15, 17, 20, 25, 30 cm; trechos menores que 40 cm são unidos ao vizinho mais armado","","NBR 6118:2023, 17.4.2 e 18.3.3.2"),
        ...zonas.map((z,i)=>P(`Trecho ${i+1}: ${fmt(z.x0/1000,2)} m a ${fmt(z.x1/1000,2)} m`,"s = 2·A<sub>φ</sub>/(A<sub>sw</sub>/s)<sub>nec</sub> ≤ s<sub>máx</sub>",`V<sub>Sd,máx</sub> = ${kN(z.V)} · (A<sub>sw</sub>/s)<sub>nec</sub> = ${fmt(z.asw*10,2)} cm²/m · s<sub>calc</sub> = ${fmt(z.sCalc/10,1)} cm · s<sub>máx</sub> = ${fmt(z.smax/10,1)} cm`,`φ ${fmt(est.phi,1)} c/ ${fmt(z.s/10,0)} cm – ${z.n} estribos em ${fmt((z.x1-z.x0)/1000,2)} m`)),
        ...cv.flatMap((c,i)=>c.pts.map(pp=>{ const Pd=(gg*pp.Pg+gq*pp.Pq)*1000; const As=Pd/mc.fyd; const ne=Math.ceil(As/(2*areaBar(est.phi))); return P(`Carga concentrada no vão ${i+1} (a = ${fmt(pp.a/1000,2)} m) – armadura de suspensão`,"se a carga chega por apoio indireto (viga apoiada nesta) ou é pendurada na face inferior: A<sub>s,susp</sub> = P<sub>d</sub>/f<sub>yd</sub>",`P<sub>d</sub> = ${kN(Pd)} → A<sub>s,susp</sub> = ${fmt(Pd/1000,2)} kN / ${fmt(mc.fyd/10,2)} kN/cm²`,`A<sub>s,susp</sub> = ${cm2(As)} ≈ ${ne} estribos φ ${fmt(est.phi,1)} adicionais junto à carga`,"NBR 6118:2023, 18.3.6"); })) ]));
  }
  { const secV=mem.find(s=>s.t.startsWith("Cisalhamento")); if(secV&&est){ secV.resumo+=eqs(`V<sub>Rd3</sub> (estribo adotado) = <b>${kN(VRd3)}</b> ≥ V<sub>Sd</sub> = ${kN(Vsd)}`);
    secV.passos.push(P("Verificação com o estribo adotado (trecho mais armado)","V<sub>Rd3</sub> = V<sub>c</sub> + (A<sub>sw</sub>/s)·0,9·d·f<sub>ywd</sub>",`V<sub>Rd3</sub> = ${fmt(Vc/1000,2)} kN + (2 × ${fmt(areaBar(est.phi),1)} / ${fmt(zMin.s,0)}) × 0,9 × ${fmt(dV,1)} × ${fmt(fywd,1)}`,`V<sub>Rd3</sub> = ${kN(VRd3)} ${VRd3>=Vsd?"≥":"<"} V<sub>Sd</sub> = ${kN(Vsd)}`,"item 17.4.2.2")); } }
  const pF=(nome,W)=>[
    P(`${nome} – momento na combinação frequente`,"M<sub>freq</sub> = M<sub>G</sub> + ψ₁·M<sub>Q</sub> (com alternância)",`ψ₁ = ${fmt(psi1,1)}`,`M<sub>freq</sub> = ${kNm(W.Mk)} ${W.fiss?"> M<sub>r</sub> → seção fissurada":"≤ M<sub>r</sub> (não fissura; verificação mantida)"}`,"item 11.8.3.2"),
    P(`${nome} – tensão na armadura (estádio II, α<sub>e</sub> = 15)`,"b·x²/2 = α<sub>e</sub>·A<sub>s</sub>·(d − x) · σ<sub>s</sub> = α<sub>e</sub>·M·(d − x)/I<sub>II</sub>",`x<sub>II</sub> = ${fmt(W.x2,1)} mm · I<sub>II</sub> = ${cm4(W.I2)} · d = ${fmt(W.d,1)} mm`,`σ<sub>s</sub> = ${MPa(W.ss)}`,"item 17.3.3.2"),
    P(`${nome} – taxa na região de envolvimento`,"A<sub>cr</sub> = faixa de 7,5φ em torno das barras da camada externa · ρ<sub>r</sub> = A<sub>s,camada</sub>/A<sub>cr</sub>",`A<sub>cr</sub> = ${cm2(W.Acr)} · ${W.n1} φ ${fmt(W.phi,1)}`,`ρ<sub>r</sub> = ${fmt(W.rr*100,2)}%`),
    P(`${nome} – abertura característica`,"w<sub>k</sub> = mín[ φ/(12,5·η₁)·σ<sub>s</sub>/E<sub>s</sub>·3σ<sub>s</sub>/f<sub>ct,m</sub> ; φ/(12,5·η₁)·σ<sub>s</sub>/E<sub>s</sub>·(4/ρ<sub>r</sub> + 45) ], η₁ = 2,25",`w₁ = ${fmt(W.w1,3)} mm · w₂ = ${fmt(W.w2,3)} mm`,`w<sub>k</sub> = ${fmt(W.wk,3)} mm ${W.wk<=wlim?"≤":">"} ${fmt(wlim,1)} mm (CAA ${caaK})`,"Tabela 13.4") ];
  if(Wpos||Wneg) mem.push(SEC("Fissuração (ELS-W)", eqs(...[["M+",Wpos],["M−",Wneg]].filter(x=>x[1]).map(([n,W])=>`${n}: M<sub>freq</sub> = ${kNm(W.Mk)} · σ<sub>s</sub> = ${MPa(W.ss)} · w<sub>k</sub> = <b>${fmt(W.wk,2)} mm</b> ≤ ${fmt(wlim,1)} mm`)), [...(Wpos?pF("M+",Wpos):[]),...(Wneg?pF("M−",Wneg):[])]));
  { const ps=[ P("Resistência de aderência","f<sub>bd</sub> = η₁·η₂·η₃·f<sub>ctd</sub> · η₁ = 2,25 (CA-50) · η₂ = 1,0 (boa aderência) ou 0,7 (má) · η₃ = 1,0 (φ < 32)",`f<sub>ctd</sub> = ${MPa(mc.fctd)}`,`f<sub>bd</sub> = ${MPa(2.25*mc.fctd)} (boa) · ${MPa(2.25*0.7*mc.fctd)} (má)`,"item 9.3.2.1"),
      P("Decalagem do diagrama de momentos (Modelo I)","a<sub>l</sub> = d·V<sub>Sd,máx</sub>/[2·(V<sub>Sd,máx</sub> − V<sub>c</sub>)] · 0,5d ≤ a<sub>l</sub> ≤ d",`d = ${fmt(dV,1)} mm · V<sub>Sd</sub> = ${kN(Vsd)} · V<sub>c</sub> = ${kN(Vc)}`,`a<sub>l</sub> = ${fmt(al,0)} mm`,"item 17.4.2.2-c") ];
    let res=[`a<sub>l</sub> = ${fmt(al/10,1)} cm`];
    if(det.neg){ const n=det.neg;
      ps.push(P("Armadura negativa – comprimento de ancoragem básico",`l<sub>b</sub> = (φ/4)·(f<sub>yd</sub>/f<sub>bd</sub>) ≥ 25φ · zona de ${n.eta2<1?"má (h ≥ 60 cm)":"boa"} aderência`,`l<sub>b</sub> = (${fmt(n.phi,1)}/4) × (${fmt(mc.fyd,1)} / ${fmt(n.fbd,3)})`,`l<sub>b</sub> = ${fmt(n.lb,0)} mm`,"item 9.4.2.4"));
      ps.push(P("Armadura negativa – ancoragem necessária (reta)","l<sub>b,nec</sub> = l<sub>b</sub>·A<sub>s,calc</sub>/A<sub>s,ef</sub> ≥ l<sub>b,mín</sub> = máx(0,3·l<sub>b</sub>; 10φ; 100 mm)",`${fmt(n.lb,0)} × ${cm2(Aneg.Asc)} / ${cm2(Aneg.bb.area)}`,`l<sub>b,nec</sub> = ${fmt(n.lbnec,0)} mm`));
      n.barras.forEach(br=>ps.push(P(`Barras negativas – região do apoio ${br.no}`,"as barras vão até o ponto de M = 0 (envoltória), deslocado de a<sub>l</sub>, mais l<sub>b,nec</sub> (todas as barras com o mesmo comprimento, a favor da segurança)",`M = 0 em x = ${fmt(br.a/1000,2)} m e ${fmt(br.b/1000,2)} m → ${fmt(br.a/1000,2)} − ${fmt((al+n.lbnec)/1000,2)} … ${fmt(br.b/1000,2)} + ${fmt((al+n.lbnec)/1000,2)}`,`${txtBar(Aneg.bb)} de x = ${fmt(br.x0/1000,2)} m a ${fmt(br.x1/1000,2)} m → <b>L = ${fmt(br.L/10,0)} cm</b>${br.pontaE||br.pontaD?" (na extremidade: dobrar 90° para dentro do apoio/engaste)":""}`,"item 18.3.2.3.1")));
      res.push(...n.barras.map(br=>`negativa apoio ${br.no}: ${txtBar(Aneg.bb)}, L = ${fmt(br.L/10,0)} cm (x = ${fmt(br.x0/1000,2)} a ${fmt(br.x1/1000,2)} m)`));
      if(Aneg.bb.n2) ps.push(P("Armadura negativa – disposição",`${Aneg.bb.n1} barras na 1ª camada (junto ao estribo) + ${Aneg.bb.n2} na 2ª camada`,`a<sub>h</sub> ≥ ${fmt(Aneg.bb.ah,1)} mm · a<sub>v</sub> = ${fmt(Aneg.bb.av,0)} mm`,"deixar espaço para o vibrador entre as barras da 1ª camada","item 18.3.2.2"));
    }
    if(det.pos){ const q=det.pos;
      ps.push(P("Armadura positiva – ancoragem nos apoios extremos","A<sub>s,anc</sub> = (a<sub>l</sub>/d)·V<sub>Sd,apoio</sub>/f<sub>yd</sub> ≥ A<sub>s,vão</sub>/3 (mín. 2 barras) · l<sub>b,nec</sub> = 0,7·l<sub>b</sub>·A<sub>s,calc</sub>/A<sub>s,ef</sub> (com gancho) ≥ r + 5,5φ ≥ 60 mm",`l<sub>b</sub> = ${fmt(q.lb,0)} mm · V<sub>Sd,apoio</sub> = ${kN(q.Vap)} → A<sub>s,anc</sub> = ${cm2(q.Asanc)}`,`levar ao apoio ≥ ${q.nanc} φ ${fmt(q.phi,1)} com gancho · l<sub>b,nec</sub> = <b>${fmt(q.lbApoio,0)} mm</b> a partir da face interna do apoio (largura do apoio ≥ ${fmt((q.lbApoio+cob)/10,0)} cm)`,"item 18.3.2.4"));
      ps.push(P("Armadura positiva – apoios intermediários","prolongar ao menos 10φ além da face do apoio (ou emendar por traspasse)",`φ ${fmt(q.phi,1)}`,`≥ ${fmt(q.lbInt/10,1)} cm`,"item 18.3.2.4.1"));
      res.push(`positiva: ${txtBar(Apos.bb)} corridas · ancoragem nos apoios extremos ${fmt(q.lbApoio/10,0)} cm com gancho`);
    }
    ps.push(P("Porta-estribos","onde não há armadura negativa calculada: 2 barras construtivas na face superior","","2 φ 6,3 mm (mínimo)"));
    mem.push(SEC("Detalhamento e ancoragem", eqs(...res), ps)); }
  return {tipo:"viga",mat:"concreto",ok,geo,cv,elu,els,env,fl,chk,mem,mc,zonas,det,sec:{b,h,cob,phit,Apos,Aneg,est,zonas,det},MRd,gov,kpi:{R:MRd,M:gov.Md,face:gov.f,u:fl.u,ulim:fl.ulim}};
}

/* ---------- pilar de concreto ---------- */
function secaoNM(w,a,dl,As,x,mc){
  const lam=mc.lam; let ec;
  if(x<=a){ const d=a-dl; if(0.0035*(d-x)/x>0.010) ec=y=>0.010*(x-y)/(d-x); else ec=y=>0.0035*(x-y)/x; }
  else { const c=3*a/7; ec=y=>0.002*(x-y)/(x-c); }
  const yc=Math.min(lam*x,a);
  const Nc=mc.scd*w*yc, Mc=Nc*(a/2-yc/2);
  const sig=e=>Math.max(-mc.fyd,Math.min(mc.fyd,CON.Es*e));
  const s1=sig(ec(dl)), s2=sig(ec(a-dl));
  return {N:Nc+As/2*(s1+s2), M:Mc+As/2*s1*(a/2-dl)-As/2*s2*(a/2-dl), s1, s2, yc};
}
function MRdPara(Nd,w,a,dl,As,mc,info){
  if(Nd>=secaoNM(w,a,dl,As,50*a,mc).N) return -1;
  let lo=1e-3*a, hi=50*a;
  for(let k=0;k<80;k++){ const mid=(lo+hi)/2; secaoNM(w,a,dl,As,mid,mc).N<Nd? lo=mid: hi=mid; }
  const r=secaoNM(w,a,dl,As,(lo+hi)/2,mc); if(info){info.x=(lo+hi)/2; info.s1=r.s1; info.s2=r.s2; info.yc=r.yc;}
  return r.M;
}
function AsParaMd(Nd,Md,w,a,dl,mc){
  const Ac=w*a; let lo=0, hi=0.08*Ac;
  if(MRdPara(Nd,w,a,dl,hi,mc)<Md) return Infinity;
  for(let k=0;k<60;k++){ const mid=(lo+hi)/2; MRdPara(Nd,w,a,dl,mid,mc)>=Md? hi=mid: lo=mid; }
  return hi;
}

// disposição das barras no pilar (mesma lógica do desenho): x ao longo de h, y ao longo de b
function layoutPilar(b,h,n,phi,cob,phit){
  const c=cob+phit+phi/2, xi=c, xf=h-c, yi=c, yf=b-c, extra=n-4;
  let porLonga=Math.floor(extra/2), porCurta=0;
  if(h<=b*1.6 && extra>=4){ porLonga=Math.ceil(extra/4); porCurta=(extra-2*porLonga)/2; }
  const P=[[xi,yi],[xf,yi],[xi,yf],[xf,yf]];
  for(let i=1;i<=porLonga;i++){ const xx=xi+(xf-xi)*i/(porLonga+1); P.push([xx,yi],[xx,yf]); }
  for(let i=1;i<=porCurta;i++){ const yy=yi+(yf-yi)*i/(porCurta+1); P.push([xi,yy],[xf,yy]); }
  return P.map(([x,y])=>({x,y}));
}
// N e M resistentes para profundidade x da LN, com barras discretas (y = distância à face comprimida)
function secaoNMbarras(w,a,bars,x,mc){
  const lam=mc.lam, dmax=Math.max(...bars.map(q=>q.y)); let ec;
  if(x<=a){ if(0.0035*(dmax-x)/x>0.010) ec=y=>0.010*(x-y)/(dmax-x); else ec=y=>0.0035*(x-y)/x; }
  else { const cc=3*a/7; ec=y=>0.002*(x-y)/(x-cc); }
  const yc=Math.min(lam*x,a); const Nc=mc.scd*w*yc; let N=Nc, M=Nc*(a/2-yc/2);
  const sig=e=>Math.max(-mc.fyd,Math.min(mc.fyd,CON.Es*e));
  const ss=bars.map(q=>sig(ec(q.y))); bars.forEach((q,k)=>{ N+=q.A*ss[k]; M+=q.A*ss[k]*(a/2-q.y); });
  return {N,M,yc,smax:Math.max(...ss),smin:Math.min(...ss)};
}
function MRdBarras(Nd,w,a,bars,mc,info){
  if(Nd>=secaoNMbarras(w,a,bars,50*a,mc).N) return -1;
  let lo=1e-3*a, hi=50*a;
  for(let k=0;k<80;k++){ const mid=(lo+hi)/2; secaoNMbarras(w,a,bars,mid,mc).N<Nd? lo=mid: hi=mid; }
  const r=secaoNMbarras(w,a,bars,(lo+hi)/2,mc); if(info){ info.x=(lo+hi)/2; info.s1=r.smax; info.s2=r.smin; info.yc=r.yc; info.nb=bars.length; }
  return r.M;
}
function calcPilarConcreto(st){
  const mc=matConc(st); const L=num(st.L)*1000; if(!(L>0)) return {err:"Informe o comprimento L."};
  let b=num(st.b)*10, h=num(st.h)*10; if(!(b>0&&h>0)) return {err:"Informe b e h."};
  if(b>h){ const t=b; b=h; h=t; }
  if(b<140) return {err:"A NBR 6118 não admite pilares com menor dimensão inferior a 14 cm."};
  if(b*h<36000) return {err:"A NBR 6118 (item 13.2.3) não admite pilares com área inferior a 360 cm²."};
  const gn = b<190? 1.95-0.05*(b/10) : 1.0;
  const K = st.vinc==="eng"?2:1; const le=K*L;
  const gg=num(st.gg)||1.4,gq=num(st.gq)||1.4;
  const Ng=nz(st.Ng), Nq=nz(st.Nq);
  const Nd=gn*(gg*Ng*1000+gq*Nq*1000);
  const Ac=b*h; const nu=Nd/(Ac*mc.fcd);
  const cob=mc.cob, phit=5;
  const dirs=[ {nome:"x",desc:"flexão no plano da dimensão h",a:h,w:b,e:nz(st.ex)*10}, {nome:"y",desc:"flexão no plano da dimensão b",a:b,w:h,e:nz(st.ey)*10} ];
  let fora=false;
  dirs.forEach(D=>{
    D.i=D.a/Math.sqrt(12); D.lam=le/D.i;
    D.M1min=Nd*(15+0.03*D.a);
    D.M1=Math.max(Nd*D.e, D.M1min);
    D.ab=1.0;
    D.e1=D.M1/Nd; D.lam1raw=(25+12.5*D.e1/D.a)/D.ab; D.lam1=Math.max(35,Math.min(90,D.lam1raw));
    D.curvRaw=0.005/(D.a*(nu+0.5)); D.curv = Math.min(D.curvRaw, 0.005/D.a);
    D.e2 = D.lam>D.lam1 ? le*le/10*D.curv : 0;
    D.Mtot = D.lam>D.lam1 ? Math.max(D.ab*D.M1 + Nd*D.e2, D.M1) : D.M1;
    if(D.lam>90) fora=true;
    D.dl=cob+phit+8;
    D.As=AsParaMd(Nd,D.Mtot,D.w,D.a,D.dl,mc);
  });
  const fyd=mc.fyd;
  const Asmin=Math.max(0.15*Nd/fyd,0.004*Ac), Asmax=0.04*Ac;
  const AsNec=Math.max(dirs[0].As,dirs[1].As);
  const Asadot=Math.max(AsNec,Asmin);
  // candidatos (bitola × nº de barras) em ordem de área; adota o primeiro que atende com a disposição real
  const cands=[];
  if(isFinite(Asadot)) for(const phi of CON.bitolasPilar){
    const perim=2*(b+h-4*cob); const ah=Math.max(20,phi,1.2*19);
    let n0=Math.max(4,Math.ceil(Asadot/areaBar(phi)),Math.ceil(perim/400)); if(n0%2) n0++;
    for(let n=n0; perim/n>=phi+ah && n*areaBar(phi)<=Asmax; n+=2) cands.push({phi,n,area:n*areaBar(phi)});
  }
  cands.sort((p,q)=>p.area-q.area||q.phi-p.phi);
  const biax = nz(st.ex)!==0 && nz(st.ey)!==0;
  let bars=null, tent=0;
  for(const cd of cands){ tent++;
    const lay=layoutPilar(b,h,cd.n,cd.phi,cob,phit), Ab=areaBar(cd.phi);
    const R=dirs.map(D=>{ const bl=lay.map(q=>({y:D.nome==="x"?q.x:q.y,A:Ab})); const info={}; return {MRd:MRdBarras(Nd,D.w,D.a,bl,mc,info),info}; });
    const okd=R.every((q,k)=>q.MRd>0 && dirs[k].Mtot<=q.MRd);
    const ob = biax&&okd? Math.pow(dirs[0].Mtot/R[0].MRd,1.2)+Math.pow(dirs[1].Mtot/R[1].MRd,1.2) : 0;
    if(okd && ob<=1){ bars={...cd,lay,ob,tent}; dirs.forEach((D,k)=>{ D.MRd=R[k].MRd; D.info=R[k].info; D.dl=cob+phit+cd.phi/2; }); break; }
  }
  if(!bars && cands.length){ const cd=cands[cands.length-1]; const lay=layoutPilar(b,h,cd.n,cd.phi,cob,phit), Ab=areaBar(cd.phi);
    bars={...cd,lay,falha:true}; dirs.forEach(D=>{ const info={}; D.MRd=MRdBarras(Nd,D.w,D.a,lay.map(q=>({y:D.nome==="x"?q.x:q.y,A:Ab})),mc,info); D.info=info; });
    bars.ob = biax? Math.pow(dirs[0].Mtot/Math.max(1,dirs[0].MRd),1.2)+Math.pow(dirs[1].Mtot/Math.max(1,dirs[1].MRd),1.2) : 0; }
  const phiT0 = bars? Math.max(5, bars.phi/4) : 5; const phiT = phiT0>6.3?8:phiT0>5?6.3:5;
  const sT = bars? Math.min(200, b, 12*bars.phi) : 200;
  const chk=[
    {t:"Esbeltez (método do pilar-padrão, λ ≤ 90)", util:Math.max(dirs[0].lam,dirs[1].lam)/90, det:`λ<sub>x</sub> = ${fmt(dirs[0].lam,1)} (λ₁ = ${fmt(dirs[0].lam1,1)}) · λ<sub>y</sub> = ${fmt(dirs[1].lam,1)} (λ₁ = ${fmt(dirs[1].lam1,1)})`},
    {t:"Armadura longitudinal ≤ 4% A<sub>c</sub>", util:isFinite(Asadot)?Asadot/Asmax:9, det:`A<sub>s,nec</sub> = ${isFinite(AsNec)?fmt(AsNec/100,2):"∞"} cm² · A<sub>s,mín</sub> = ${cm2(Asmin)} · A<sub>s,máx</sub> = ${cm2(Asmax)}`},
  ];
  if(bars&&biax) chk.push({t:"Flexão composta oblíqua", util:bars.ob, det:`(M<sub>x</sub>/M<sub>Rd,x</sub>)<sup>1,2</sup> + (M<sub>y</sub>/M<sub>Rd,y</sub>)<sup>1,2</sup> = ${fmt(bars.ob,3)} ≤ 1 (item 17.2.5.2)`});
  if(bars) dirs.forEach(D=>chk.push({t:`Flexocompressão – direção ${D.nome}`, util: D.MRd>0? D.Mtot/D.MRd : 9, det:`M<sub>d,tot</sub> = ${kNm(D.Mtot)} · M<sub>Rd</sub> (N<sub>d</sub> = ${fmt(Nd/1000,0)} kN) = ${kNm(Math.max(0,D.MRd))}`}));
  const Md=Math.max(dirs[0].Mtot,dirs[1].Mtot);
  const ok=!fora && chk.every(c=>c.util<=1) && !!bars;
  const mem=[ secConcreto(mc),
    SEC("Força normal e comprimento equivalente", eqs(`γ<sub>n</sub> = ${fmt(gn,2)} · N<sub>d</sub> = <b>${kN(Nd)}</b> · ν = ${fmt(nu,3)} · ℓ<sub>e</sub> = ${fmt(le/1000,2)} m`),
      [ P("Coeficiente adicional γ<sub>n</sub>","γ<sub>n</sub> = 1,95 − 0,05·b (b em cm, 14 ≤ b < 19)", b<190?`γ<sub>n</sub> = 1,95 − 0,05 × ${fmt(b/10,1)}`:`b = ${fmt(b/10,1)} cm ≥ 19 cm`,`γ<sub>n</sub> = ${fmt(gn,2)}`,"Tabela 13.1"),
        P("Força normal de cálculo","N<sub>d</sub> = γ<sub>n</sub> · (γ<sub>g</sub>·N<sub>g</sub> + γ<sub>q</sub>·N<sub>q</sub>)",`N<sub>d</sub> = ${fmt(gn,2)} × (${fmt(gg,2)} × ${fmt(Ng,2)} + ${fmt(gq,2)} × ${fmt(Nq,2)})`,`N<sub>d</sub> = ${kN(Nd)}`),
        P("Força normal adimensional","ν = N<sub>d</sub> / (A<sub>c</sub> · f<sub>cd</sub>)",`ν = ${fmt(Nd,0)} / (${fmt(Ac,0)} × ${fmt(mc.fcd,2)})`,`ν = ${fmt(nu,4)}`),
        P("Comprimento equivalente", K===2?"ℓ<sub>e</sub> = 2·L (engastado na base e livre no topo)":"ℓ<sub>e</sub> = L (biarticulado; a norma permite ℓ₀ + h ≤ L)",`ℓ<sub>e</sub> = ${K} × ${fmt(L,0)} mm`,`ℓ<sub>e</sub> = ${fmt(le,0)} mm`,"item 15.6") ]),
    ...dirs.map(D=>SEC(`Direção ${D.nome} – ${D.desc}`,
      eqs(`λ = ${fmt(D.lam,1)} · λ₁ = ${fmt(D.lam1,1)} · M<sub>1d,mín</sub> = ${kNm(D.M1min)} · M<sub>1d</sub> = ${kNm(D.M1)}`, D.lam>D.lam1?`1/r = ${fmt(D.curv*1000,4)} m⁻¹ · e₂ = ${fmt(D.e2,1)} mm · M<sub>d,tot</sub> = <b>${kNm(D.Mtot)}</b>`:`λ ≤ λ₁ → M<sub>d,tot</sub> = <b>${kNm(D.Mtot)}</b>`, `A<sub>s,nec</sub> = ${isFinite(D.As)?cm2(D.As):"∞"}`),
      [ P("Raio de giração","i = h/√12",`i = ${fmt(D.a,0)} / 3,464`,`i = ${fmt(D.i,1)} mm`),
        P("Índice de esbeltez","λ = ℓ<sub>e</sub> / i",`λ = ${fmt(le,0)} / ${fmt(D.i,1)}`,`λ = ${fmt(D.lam,2)}`),
        P("Momento mínimo de 1ª ordem","M<sub>1d,mín</sub> = N<sub>d</sub> · (0,015 + 0,03·h) (h em m)",`M<sub>1d,mín</sub> = ${fmt(Nd/1000,2)} × (0,015 + 0,03 × ${fmt(D.a/1000,3)})`,`M<sub>1d,mín</sub> = ${kNm(D.M1min)}`,"item 11.3.3.4.3"),
        P("Momento de 1ª ordem adotado","M<sub>1d</sub> = máx(N<sub>d</sub>·e; M<sub>1d,mín</sub>)",`N<sub>d</sub>·e = ${fmt(Nd/1000,2)} × ${fmt(D.e/1000,3)} = ${fmt(Nd*D.e/1e6,2)} kN·m`,`M<sub>1d</sub> = ${kNm(D.M1)} · e₁ = ${fmt(D.e1,1)} mm`),
        P("Esbeltez limite","λ₁ = (25 + 12,5·e₁/h) / α<sub>b</sub>, 35 ≤ λ₁ ≤ 90 (α<sub>b</sub> = 1,0)",`λ₁ = (25 + 12,5 × ${fmt(D.e1,1)}/${fmt(D.a,0)}) / 1,0 = ${fmt(D.lam1raw,2)}`,`λ₁ = ${fmt(D.lam1,2)} → ${D.lam>D.lam1?"λ > λ₁: considerar 2ª ordem":"λ ≤ λ₁: dispensa 2ª ordem"}`,"item 15.8.2"),
        ...(D.lam>D.lam1?[
          P("Curvatura na seção crítica","1/r = 0,005 / [h·(ν + 0,5)] ≤ 0,005/h",`1/r = 0,005 / [${fmt(D.a,0)} × (${fmt(nu,4)} + 0,5)]`,`1/r = ${fmt(D.curv*1e6,3)}×10⁻⁶ mm⁻¹`,"item 15.8.3.3.2 – curvatura aproximada"),
          P("Excentricidade de 2ª ordem","e₂ = ℓ<sub>e</sub>² / 10 · (1/r)",`e₂ = ${fmt(le,0)}² / 10 × ${fmt(D.curv*1e6,3)}×10⁻⁶`,`e₂ = ${fmt(D.e2,2)} mm`),
          P("Momento total","M<sub>d,tot</sub> = α<sub>b</sub>·M<sub>1d</sub> + N<sub>d</sub>·e₂ ≥ M<sub>1d</sub>",`M<sub>d,tot</sub> = 1,0 × ${fmt(D.M1/1e6,2)} + ${fmt(Nd/1000,2)} × ${fmt(D.e2/1000,4)}`,`M<sub>d,tot</sub> = ${kNm(D.Mtot)}`) ]:[]),
        P("Armadura necessária (flexocompressão reta)","equilíbrio N<sub>Rd</sub> = N<sub>d</sub> e M<sub>Rd</sub> ≥ M<sub>d,tot</sub> com compatibilidade de deformações (ε<sub>cu</sub> = 3,5‰, ε<sub>su</sub> = 10‰)",`armadura simétrica nas duas faces · d' = ${fmt(D.dl,1)} mm · busca numérica de A<sub>s</sub>`,`A<sub>s,nec</sub> = ${isFinite(D.As)?cm2(D.As):"seção insuficiente"}`,"item 17.2"),
        ...(bars&&D.info?[P("Momento resistente com as barras na posição real","N<sub>Rd</sub>(x) = 0,8x·σ<sub>cd</sub>·b + Σ A<sub>si</sub>·σ<sub>si</sub> = N<sub>d</sub> · M<sub>Rd</sub> = M<sub>c</sub> + Σ A<sub>si</sub>·σ<sub>si</sub>·(h/2 − y<sub>i</sub>)",`${D.info.nb} barras (inclusive as intermediárias das faces laterais) · x = ${fmt(D.info.x,1)} mm · σ<sub>s,máx</sub> = ${MPa(D.info.s1)} · σ<sub>s,mín</sub> = ${MPa(D.info.s2)} (compressão +)`,`M<sub>Rd</sub> = ${kNm(D.MRd)} ${D.MRd>=D.Mtot?"≥":"<"} M<sub>d,tot</sub> = ${kNm(D.Mtot)}`)]:[]) ])),
    SEC("Detalhamento", eqs(`A<sub>s,mín</sub> = ${cm2(Asmin)} · A<sub>s,máx</sub> = ${cm2(Asmax)} · longitudinal: <b>${bars?`${bars.n} φ ${fmt(bars.phi,bars.phi%1?1:0)} (${cm2(bars.area)})`:"seção insuficiente"}</b> · estribos φ ${fmt(phiT,1)} c/ ${fmt(Math.floor(sT/10),0)} cm`),
      [ P("Armadura mínima","A<sub>s,mín</sub> = 0,15·N<sub>d</sub>/f<sub>yd</sub> ≥ 0,004·A<sub>c</sub>",`0,15 × ${fmt(Nd,0)} / ${fmt(fyd,1)} = ${cm2(0.15*Nd/fyd)} · 0,004 × ${fmt(Ac,0)} = ${cm2(0.004*Ac)}`,`A<sub>s,mín</sub> = ${cm2(Asmin)}`,"item 17.3.5.3.1"),
        P("Armadura máxima","A<sub>s,máx</sub> = 4%·A<sub>c</sub> (fora das emendas)",`0,04 × ${fmt(Ac,0)}`,`A<sub>s,máx</sub> = ${cm2(Asmax)}`,"item 17.3.5.3.2"),
        P("Armadura adotada","A<sub>s</sub> = máx(A<sub>s,nec,x</sub>; A<sub>s,nec,y</sub>; A<sub>s,mín</sub>)",`máx(${isFinite(dirs[0].As)?fmt(dirs[0].As/100,2):"∞"}; ${isFinite(dirs[1].As)?fmt(dirs[1].As/100,2):"∞"}; ${fmt(Asmin/100,2)})`,`A<sub>s</sub> = ${isFinite(Asadot)?cm2(Asadot):"∞"} → ${bars?`${bars.n} φ ${fmt(bars.phi,bars.phi%1?1:0)} = ${cm2(bars.area)}`:"seção insuficiente"}`,"número par de barras, φ ≥ 10 mm, espaçamento ≤ 40 cm"),
        P("Estribos","φ<sub>t</sub> ≥ máx(5 mm; φ<sub>l</sub>/4) · s ≤ mín(20 cm; menor dimensão; 12·φ<sub>l</sub>)",bars?`φ<sub>l</sub>/4 = ${fmt(bars.phi/4,2)} mm · 12·φ<sub>l</sub> = ${fmt(12*bars.phi/10,1)} cm · b = ${fmt(b/10,1)} cm`:"",`φ ${fmt(phiT,1)} c/ ${fmt(Math.floor(sT/10),0)} cm`,"item 18.4.3"),
        ...(bars?[P("Escolha final das barras","candidatos (φ × n) em ordem crescente de área, verificados com a posição real de cada barra nas duas direções"+(biax?" e na flexão oblíqua":""),`${bars.tent||"—"} combinação(ões) testada(s) · espaçamento ≥ máx(2 cm; φ; 1,2·d<sub>máx</sub>) e ≤ 40 cm`, bars.falha?"nenhuma combinação atende – aumentar a seção":`${bars.n} φ ${fmt(bars.phi,bars.phi%1?1:0)} = ${cm2(bars.area)}`,"item 18.4.2.2")]:[]) ]) ];
  return {tipo:"pilar",mat:"concreto",ok,fora,chk,mem,mc,dirs,Nd,Md,bars,Asadot,AsNec,Asmin,Asmax,b,h,le,K,L,lam:Math.max(dirs[0].lam,dirs[1].lam),phiT,sT,
    kpi:(()=>{ const g=dirs.reduce((a,D)=>(D.Mtot/Math.max(1,D.MRd||1))>(a.Mtot/Math.max(1,a.MRd||1))?D:a,dirs[0]); return {R:bars?g.MRd:0,M:g.Mtot,dir:g.nome,u:Math.max(dirs[0].e2,dirs[1].e2)}; })()};
}

/* =====================================================================
   AÇO — NBR 8800 (perfis laminados I/H duplamente simétricos)
   ===================================================================== */
function matAco(st){ const a=ACO.aços.find(x=>x[0]===st.aco)||ACO.aços[0]; return {nome:a[1],fy:a[2],fu:a[3],E:ACO.E,G:ACO.G}; }
function calcVigaAco(st){
  const geo=geometriaViga(st); if(geo.err) return {err:geo.err};
  if(hipostatica(geo)) return {err:"Estrutura hipostática: os vínculos escolhidos não impedem o movimento. Adicione apoios ou engastes."};
  const p=perfilDe(st), ma=matAco(st);
  const pp = st.pp? p.m*9.81/1000 : 0;
  const cv=cargasVaos(st,pp,geo);
  const gg=num(st.gg)||1.4,gq=num(st.gq)||1.5;
  const {rG,rQ}=rodarCasos(geo, ma.E*p.Ix, cv);
  const elu=resumoVaos(combinar(rG,gg,rQ,gq));
  const env=envelopeELU(elu);
  let piorM={util:-1};
  geo.spans.forEach((L,i)=>{ const v=elu.vaos[i]; const lb=num(st.Lb)>0?Math.min(num(st.Lb)*1000,L):L; const cb=(v.bal||lb<L)?1:calcCb(elu,i); [[v.Mpos,1],[-v.Mneg,-1]].forEach(([M,sg])=>{ if(!(M>0)) return; const rr=MRdSinal(p,ma,lb,cb,sg); const u=M/rr.MRd; if(u>piorM.util) piorM={util:u,i,M,R:rr,sg}; }); });
  const V=VRdAco(p,ma);
  const lim=num(st.flim)||350;
  const els=resumoVaos(combinar(rG,1,rQ,1));
  const fl=flechaCheck(els,lim);
  const chk=[
    {t:`Momento fletor ${piorM.sg<0?"negativo":"positivo"} (FLA, FLM, FLT) – vão ${piorM.i+1}`, util:piorM.util, det:`M<sub>Sd</sub> = ${kNm(piorM.M)} · M<sub>Rd</sub> = ${kNm(piorM.R.MRd)} (C<sub>b</sub> = ${fmt(piorM.R.Cb,2)}, L<sub>b</sub> = ${fmt(piorM.R.Lb/1000,2)} m)`},
    {t:"Força cortante", util:env.Vd/V.VRd, det:`V<sub>Sd</sub> = ${fmt(env.Vd/1000,1)} kN · V<sub>Rd</sub> = ${fmt(V.VRd/1000,1)} kN`},
    {t:`Flecha (ELS) – vão ${fl.s+1}`, util:fl.util, det:`u = ${fmt(fl.u,1)} mm · limite ${fl.bal?"2L":"L"}/${lim} = ${fmt(fl.ulim,1)} mm`},
  ];
  const Rp=piorM.R;
  const ppTxt=`p.p. = massa × g = ${fmt(p.m,1)} kg/m × 9,81 / 1000 = ${fmt(pp,3)} kN/m`;
  const an=secoesAnaliseViga(geo,cv,pp,gg,gq,1,env,fl,null,ppTxt,lim);
  const cbP = (Rp.Cb!==1)? [P("Fator de modificação C<sub>b</sub>","C<sub>b</sub> = 12,5·M<sub>máx</sub> / (2,5·M<sub>máx</sub> + 3·M<sub>A</sub> + 4·M<sub>B</sub> + 3·M<sub>C</sub>)","M<sub>A</sub>, M<sub>B</sub>, M<sub>C</sub> a 1/4, 1/2 e 3/4 do trecho destravado (do diagrama de momentos)",`C<sub>b</sub> = ${fmt(Rp.Cb,3)}`,"NBR 8800:2024 – sem o limite superior de 3,0")] : [P("Fator de modificação C<sub>b</sub>","balanço ou travamento intermediário","adotado a favor da segurança","C<sub>b</sub> = 1,0")];
  const mem=[ secPerfil(p,ma), an.s1, an.s2,
    SEC(`Momento resistente – vão ${piorM.i+1}`, eqs(`M<sub>pl</sub> = ${kNm(Rp.Mpl)} · FLA → ${kNm(Rp.Mfla)} · FLM → ${kNm(Rp.Mflm)} · FLT → ${kNm(Rp.Mflt)}`, `C<sub>b</sub> = ${fmt(Rp.Cb,2)} · L<sub>b</sub> = ${fmt(Rp.Lb/1000,2)} m · M<sub>Rd</sub> = <b>${kNm(Rp.MRd)}</b> ${piorM.M<=Rp.MRd?"≥":"<"} M<sub>Sd</sub> = ${kNm(piorM.M)}`),
      [ P("Comprimento destravado","L<sub>b</sub> = distância entre contenções laterais da mesa comprimida",num(st.Lb)>0?`informado: ${fmt(num(st.Lb),2)} m`:"sem travamento intermediário: L<sub>b</sub> = vão",`L<sub>b</sub> = ${fmt(Rp.Lb,0)} mm`), ...cbP, ...passosMRdG(Rp,p,ma),
        P("Verificação","M<sub>Sd</sub> ≤ M<sub>Rd</sub>",`${kNm(piorM.M)} ≤ ${kNm(Rp.MRd)}`,`${piorM.util<=1?"OK":"NÃO ATENDE"} (${fmt(piorM.util*100,0)}%)`) ]),
    SEC("Força cortante", eqs(`λ = h/t<sub>w</sub> = ${fmt(V.l,1)} · λ<sub>p</sub> = ${fmt(V.lp,1)} · V<sub>pl</sub> = ${kN(V.Vpl)} · V<sub>Rd</sub> = <b>${kN(V.VRd)}</b>`),
      [ P("Esbeltez da alma","λ = h/t<sub>w</sub> · λ<sub>p</sub> = 1,10·√(k<sub>v</sub>·E/f<sub>y</sub>) (k<sub>v</sub> = 5, sem enrijecedores)",`λ = ${p.lvV} = ${fmt(V.l,2)} · λ<sub>p</sub> = 1,10 × √(5 × 200000/${ma.fy})`,`λ<sub>p</sub> = ${fmt(V.lp,2)} · λ<sub>r</sub> = ${fmt(V.lr,2)}`,"item 5.4.3"),
        P("Força cortante de plastificação",`V<sub>pl</sub> = 0,60 · A<sub>w</sub> · f<sub>y</sub>, ${p.AwF}`,`V<sub>pl</sub> = 0,60 × ${p.AwV} × ${ma.fy}`,`V<sub>pl</sub> = ${kN(V.Vpl)}`),
        P("Força cortante resistente", V.l<=V.lp?"λ ≤ λ<sub>p</sub> → V<sub>Rd</sub> = V<sub>pl</sub>/γ<sub>a1</sub>":"V<sub>Rd</sub> = (λ<sub>p</sub>/λ)·V<sub>pl</sub>/γ<sub>a1</sub>",`V<sub>Rd</sub> = ${fmt(V.Vpl/1000,1)} / 1,10`,`V<sub>Rd</sub> = ${kN(V.VRd)} ${env.Vd<=V.VRd?"≥":"<"} V<sub>Sd</sub> = ${kN(env.Vd)}`) ]),
    SEC("Flecha (combinação rara)", eqs(`u<sub>máx</sub> = <b>${fmt(fl.u,2)} mm</b> ≤ ${fl.bal?"2L":"L"}/${lim} = ${fmt(fl.ulim,1)} mm`),
      passosFlecha(geo,cv,fl,ma.E*p.Ix,lim,1,{f:"F<sub>ser</sub> = ΣG<sub>k</sub> + ΣQ<sub>k</sub>",s:`G + Q · E·I<sub>x</sub> = ${fmt(ma.E*p.Ix/1e9,1)} kN·m²`,ref:"Anexo C",limRef:"Anexo C – Tabela C.1",rara:true},an.cl)) ];
  return {tipo:"viga",mat:"aco",ok:chk.every(c=>c.util<=1),geo,cv,elu,els,env,fl,chk,mem,p,ma,MRd:Rp.MRd,kpi:{R:Rp.MRd,M:piorM.M,face:piorM.sg<0?"−":"+",u:fl.u,ulim:fl.ulim}};
}

