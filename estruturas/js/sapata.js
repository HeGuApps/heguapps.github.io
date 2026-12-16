/* =====================================================================
   SAPATA ISOLADA RÍGIDA — NBR 6122:2022 (geotecnia) + NBR 6118:2023 (estrutura)
   Convenção: direção A = paralela ao lado a_p do pilar; direção B = paralela a b_p.
   M_A = momento que provoca variação de tensão ao longo de A (e_A = M_A/N).
   ===================================================================== */
const ceil5 = x => Math.ceil(x/50-1e-9)*50; // arredonda (mm) para múltiplo de 5 cm acima
const kPa = s => fmt(s*1000,1)+" kPa"; // N/mm² → kPa

function tensoesSolo(N, A, B, eA, eB){
  // N em N, A,B em mm, e em mm → tensões em N/mm²
  const sm=N/(A*B); const k=6*eA/A+6*eB/B;
  if(k<=1+1e-9) return {smed:sm, smax:sm*(1+k), smin:sm*(1-k), frac:1, nucleo:true, k};
  if(eA>0 && eB===0){ const x=3*(A/2-eA); if(x<=0) return {smed:sm,smax:Infinity,smin:0,frac:0,nucleo:false,k}; return {smed:sm, smax:2*N/(B*x), smin:0, frac:x/A, nucleo:false, k}; }
  if(eB>0 && eA===0){ const x=3*(B/2-eB); if(x<=0) return {smed:sm,smax:Infinity,smin:0,frac:0,nucleo:false,k}; return {smed:sm, smax:2*N/(A*x), smin:0, frac:x/B, nucleo:false, k}; }
  return {smed:sm, smax:NaN, smin:0, frac:NaN, nucleo:false, biaxFora:true, k};
}
function barrasSapata(As, larg, cob, lista=[8,10,12.5,16,20]){
  let best=null;
  for(const phi of lista){
    const a=areaBar(phi); const util=larg-2*cob-phi;
    let n=Math.max(Math.ceil(As/a), Math.ceil(util/200)+1, 2);
    const s=util/(n-1); if(s<100) continue;
    const area=n*a; if(!best||area<best.area-1e-6) best={phi,n,s,area};
  }
  return best;
}
const KPUNC = r => r<=0.5?0.45 : r<=1? 0.45+(r-0.5)*0.3 : r<=2? 0.6+(r-1)*0.1 : r<=3? 0.7+(r-2)*0.1 : 0.8;

function calcSapata(st){
  const mc=matConc(st); const cob=CON.cobSolo[st.caa]||30; mc.cob=cob;
  const ap=num(st.ap)*10, bp=num(st.bp)*10;
  if(!(ap>0&&bp>0)) return {err:"Informe as dimensões do pilar (a<sub>p</sub> e b<sub>p</sub>)."};
  const Ng=nz(st.Ng), Nq=nz(st.Nq), Nk=(Ng+Nq)*1000; if(!(Nk>0)) return {err:"Informe a carga do pilar."};
  const MA=nz(st.MA)*1e6, MB=nz(st.MB)*1e6; // N·mm
  const sadm=num(st.sadm)/1000; if(!(sadm>0)) return {err:"Informe a tensão admissível do solo (kPa)."};
  const kmaj=num(st.kmaj)||1.05; const Ntot=Nk*kmaj;
  const eA=Math.abs(MA)/Nk, eB=Math.abs(MB)/Nk;
  const gg=num(st.gg)||1.4, gq=num(st.gq)||1.4;
  const Nd=gg*Ng*1000+gq*Nq*1000;
  // ---- dimensões em planta
  const S0=Ntot/sadm;
  const Bcalc=0.5*((bp-ap)+Math.sqrt((ap-bp)**2+4*S0)), Acalc=Bcalc+(ap-bp);
  let A,B, auto=!(num(st.A)>0&&num(st.B)>0);
  const ok2 = (A,B)=>{ const t=tensoesSolo(Ntot,A,B,eA,eB); return !t.biaxFora && t.smax<=sadm*1.0000001 && t.frac>=2/3; };
  if(auto){
    A=Math.max(600,ceil5(Acalc)); B=Math.max(600,ceil5(Bcalc));
    for(let i=0;i<400 && !ok2(A,B);i++){ A+=50; B+=50; }
  } else { A=num(st.A)*10; B=num(st.B)*10; }
  const ts=tensoesSolo(Ntot,A,B,eA,eB);
  const cA=(A-ap)/2, cB=(B-bp)/2;
  if(cA<0||cB<0) return {err:"A sapata precisa ser maior que o pilar nas duas direções."};
  // ---- altura
  const phil=num(st.phil)||12.5;
  const fbd=2.25*1*1*mc.fctd; const lb=Math.max(phil/4*mc.fyd/fbd, 25*phil);
  const phiEst=12.5;
  const hRig=Math.max(cA,cB)*2/3; // h ≥ (A − ap)/3  ⇔  h ≥ 2·c/3
  const hAnc=lb+cob+2*phiEst;
  let h, hAuto=!(num(st.h)>0);
  h = hAuto? Math.max(ceil5(Math.max(hRig,hAnc)),250) : num(st.h)*10;
  let h0 = num(st.h0)>0? num(st.h0)*10 : Math.min(h, Math.max(ceil5(h/3),200));
  const d=h-cob-phiEst; // altura útil média (duas camadas)
  const rigida = h>=(A-ap)/3-1e-6 && h>=(B-bp)/3-1e-6;
  // ---- reação do solo de cálculo (sem peso próprio – não gera flexão)
  const tsd=tensoesSolo(Nd,A,B,eA,eB);
  const pmed=Nd/(A*B);
  const pA = tsd.nucleo? pmed*(1+6*eA/A) : (eB===0? tsd.smax : pmed*(1+6*eA/A));
  const pB = tsd.nucleo? pmed*(1+6*eB/B) : (eA===0? tsd.smax : pmed*(1+6*eB/B));
  // ---- CEB-70
  const xA=cA+0.15*ap, xB=cB+0.15*bp;
  const M1A=pA*B*xA*xA/2, M1B=pB*A*xB*xB/2;
  // altura útil real de cada camada: a direção de maior momento por metro fica embaixo; itera com as bitolas escolhidas
  const baixoA = M1A/B >= M1B/A;
  const rhoS=0.67*CON.rhoMin[mc.fck]/100; const AsminA=rhoS*B*h, AsminB=rhoS*A*h;
  let phA=12.5, phB=12.5, dA0, dB0, dA, dB, AsA, AsB, AsA0, AsB0, Amax, barA, barB;
  for(let it=0;it<5;it++){
    const pb=baixoA?phA:phB, pt=baixoA?phB:phA;
    const dBaixo=h-cob-pb/2, dCima=h-cob-pb-pt/2;
    dA0=baixoA?dBaixo:dCima; dB0=baixoA?dCima:dBaixo;
    dA=Math.min(dA0,1.5*cA>0?1.5*cA:dA0); dB=Math.min(dB0,1.5*cB>0?1.5*cB:dB0);
    AsA0=M1A/(0.85*dA*mc.fyd); AsB0=M1B/(0.85*dB*mc.fyd);
    Amax=Math.max(AsA0,AsB0); AsA=Math.max(AsA0,Amax/5,AsminA); AsB=Math.max(AsB0,Amax/5,AsminB);
    barA=barrasSapata(AsA,B,cob); barB=barrasSapata(AsB,A,cob);
    const nA=barA?barA.phi:phA, nB=barB?barB.phi:phB; if(nA===phA&&nB===phB) break; phA=nA; phB=nB;
  }
  // ---- punção no contorno C (face do pilar)
  const u0=2*(ap+bp); const av=1-mc.fck/250; const tRd2=0.27*av*mc.fcd;
  const MdA=MA*Nd/Nk, MdB=MB*Nd/Nk;
  const KA=KPUNC(ap/bp), KB=KPUNC(bp/ap);
  const WpA=ap*ap/2+ap*bp, WpB=bp*bp/2+bp*ap;
  const dm=(dA0+dB0)/2; const tSd=Nd/(u0*dm)+KA*Math.abs(MdA)/(WpA*dm)+KB*Math.abs(MdB)/(WpB*dm);
  // ---- volume e peso próprio
  const a0=ap+100, b0=bp+100;
  const V = A*B*h0 + (h-h0)/3*(A*B + a0*b0 + Math.sqrt(A*B*a0*b0)); // mm³
  const pp = V/1e9*CON.peso*1000; // N
  const tgb=(h-h0)/Math.max(cA,cB);
  // ---- verificações
  const chk=[
    {t:"Tensão máxima no solo (borda)", util: ts.biaxFora? 9 : ts.smax/sadm, det: ts.biaxFora? "resultante fora do núcleo central nas duas direções – aumente a sapata" : `σ<sub>máx</sub> = ${kPa(ts.smax)} · σ<sub>adm</sub> = ${kPa(sadm)}${ts.nucleo?"":" (contato parcial)"}`},
    {t:"Área comprimida ≥ 2/3 da base", util: ts.biaxFora? 9 : (2/3)/Math.max(ts.frac,1e-6), det: ts.biaxFora? "—" : `área comprimida = ${fmt(ts.frac*100,0)}% da base`},
    {t:"Dimensão mínima em planta ≥ 60 cm", util: 600/Math.min(A,B), det:`A = ${fmt(A/10,0)} cm · B = ${fmt(B/10,0)} cm`},
    {t:"Sapata rígida: h ≥ (A − a<sub>p</sub>)/3 e (B − b<sub>p</sub>)/3", util: Math.max((A-ap)/3,(B-bp)/3)/h, det:`h = ${fmt(h/10,0)} cm · mínimo ${fmt(Math.max((A-ap)/3,(B-bp)/3)/10,1)} cm`},
    {t:"Ancoragem das barras do pilar (d ≥ ℓ<sub>b</sub>)", util: lb/(h-cob-2*phiEst), det:`ℓ<sub>b</sub> = ${fmt(lb/10,1)} cm (φ ${fmt(phil,1)}) · disponível ${fmt((h-cob-2*phiEst)/10,1)} cm`},
    {t:"Compressão diagonal no contorno C (punção)", util:tSd/tRd2, det:`τ<sub>Sd</sub> = ${MPa(tSd)} · τ<sub>Rd2</sub> = ${MPa(tRd2)}`},
    {t:"Armaduras: espaçamento entre 10 e 20 cm", util: (barA&&barB)?0.5:9, det: barA&&barB? `dir. A: φ ${fmt(barA.phi,1)} c/ ${fmt(barA.s/10,1)} cm · dir. B: φ ${fmt(barB.phi,1)} c/ ${fmt(barB.s/10,1)} cm` : "não foi possível detalhar – reveja a altura"},
  ];
  const ok=chk.every(c=>c.util<=1) && rigida;
  const txtB=bb=>bb?`${bb.n} φ ${fmt(bb.phi,bb.phi%1?1:0)} c/ ${fmt(Math.floor(bb.s/10*2)/2,1)} cm`:"—";
  const mem=[
    secConcreto(mc),
    SEC("Cargas e tensão admissível", eqs(`N<sub>k</sub> = ${kN(Nk)} · N<sub>k</sub>·k<sub>maj</sub> = ${kN(Ntot)} · e<sub>A</sub> = ${fmt(eA/10,2)} cm · e<sub>B</sub> = ${fmt(eB/10,2)} cm · σ<sub>adm</sub> = ${kPa(sadm)}`),
      [ P("Carga característica do pilar","N<sub>k</sub> = N<sub>g</sub> + N<sub>q</sub>",`N<sub>k</sub> = ${fmt(Ng,2)} + ${fmt(Nq,2)}`,`N<sub>k</sub> = ${kN(Nk)}`),
        P("Acréscimo de peso próprio da sapata e do solo","N<sub>k,tot</sub> = k<sub>maj</sub> · N<sub>k</sub>",`N<sub>k,tot</sub> = ${fmt(kmaj,2)} × ${fmt(Nk/1000,2)}`,`N<sub>k,tot</sub> = ${kN(Ntot)}`,"k<sub>maj</sub> usual de 1,05 a 1,10"),
        P("Excentricidades (cargas características)","e<sub>A</sub> = M<sub>A</sub>/N<sub>k</sub> · e<sub>B</sub> = M<sub>B</sub>/N<sub>k</sub>",`e<sub>A</sub> = ${fmt(MA/1e6,2)} / ${fmt(Nk/1000,2)} · e<sub>B</sub> = ${fmt(MB/1e6,2)} / ${fmt(Nk/1000,2)}`,`e<sub>A</sub> = ${fmt(eA,1)} mm · e<sub>B</sub> = ${fmt(eB,1)} mm`),
        P("Tensão admissível do solo","σ<sub>adm</sub> obtida de investigação geotécnica (FS ≥ 2 sobre a ruptura)",`σ<sub>adm</sub> = ${fmt(sadm*1000,0)} kPa = ${fmt(sadm*1000/98.0665,2)} kgf/cm²`,`σ<sub>adm</sub> = ${MPa(sadm)}`,"NBR 6122:2022") ]),
    SEC("Dimensões em planta", eqs(`S = ${fmt(S0/1e6,3)} m² → A = ${fmt(A/10,0)} cm · B = ${fmt(B/10,0)} cm${auto?" (balanços iguais, múltiplos de 5 cm)":" (informadas)"}`, `c<sub>A</sub> = ${fmt(cA/10,1)} cm · c<sub>B</sub> = ${fmt(cB/10,1)} cm`),
      [ P("Área necessária da base","S = N<sub>k,tot</sub> / σ<sub>adm</sub>",`S = ${fmt(Ntot/1000,2)} kN / ${fmt(sadm*1000,0)} kPa`,`S = ${fmt(S0/1e6,3)} m²`,"NBR 6122:2022"),
        P("Lado B com balanços iguais (A − a<sub>p</sub> = B − b<sub>p</sub>)","B = ½·[(b<sub>p</sub> − a<sub>p</sub>) + √((a<sub>p</sub> − b<sub>p</sub>)² + 4·S)]",`B = ½ × [(${fmt(bp,0)} − ${fmt(ap,0)}) + √((${fmt(ap,0)} − ${fmt(bp,0)})² + 4 × ${fmt(S0,0)})]`,`B = ${fmt(Bcalc,0)} mm · A = B + (a<sub>p</sub> − b<sub>p</sub>) = ${fmt(Acalc,0)} mm`),
        P("Dimensões adotadas", auto?"arredondar para múltiplo de 5 cm, mínimo 60 cm e aumentar até atender às tensões":"valores informados pelo usuário", auto?`${fmt(Acalc/10,1)} × ${fmt(Bcalc/10,1)} cm → ajuste`:"", `A = ${fmt(A/10,0)} cm · B = ${fmt(B/10,0)} cm`, "NBR 6122:2022 – dimensão mínima 60 cm"),
        P("Balanços","c<sub>A</sub> = (A − a<sub>p</sub>)/2 · c<sub>B</sub> = (B − b<sub>p</sub>)/2",`c<sub>A</sub> = (${fmt(A,0)} − ${fmt(ap,0)})/2 · c<sub>B</sub> = (${fmt(B,0)} − ${fmt(bp,0)})/2`,`c<sub>A</sub> = ${fmt(cA,0)} mm · c<sub>B</sub> = ${fmt(cB,0)} mm`) ]),
    SEC("Tensões no solo (cargas características)", eqs(ts.biaxFora? "resultante fora do núcleo central nas duas direções" : `σ<sub>méd</sub> = ${kPa(ts.smed)} · σ<sub>máx</sub> = <b>${kPa(ts.smax)}</b> · σ<sub>mín</sub> = ${kPa(ts.smin)} · área comprimida ${fmt(ts.frac*100,0)}%`),
      [ P("Tensão média","σ<sub>méd</sub> = N<sub>k,tot</sub> / (A·B)",`σ<sub>méd</sub> = ${fmt(Ntot,0)} / (${fmt(A,0)} × ${fmt(B,0)})`,`σ<sub>méd</sub> = ${kPa(ts.smed)}`),
        ts.nucleo? P("Tensões nas bordas (resultante no núcleo central)","σ = σ<sub>méd</sub>·(1 ± 6·e<sub>A</sub>/A ± 6·e<sub>B</sub>/B)",`6·e<sub>A</sub>/A + 6·e<sub>B</sub>/B = ${fmt(ts.k,4)} ≤ 1`,`σ<sub>máx</sub> = ${kPa(ts.smax)} · σ<sub>mín</sub> = ${kPa(ts.smin)}`)
          : ts.biaxFora? P("Resultante fora do núcleo","—","excentricidade nas duas direções além do núcleo central","aumentar as dimensões")
          : P("Contato parcial (resultante fora do núcleo)","σ<sub>máx</sub> = 2·N / [3·B·(A/2 − e)] (diagrama triangular)",`e = ${fmt(Math.max(eA,eB),1)} mm`,`σ<sub>máx</sub> = ${kPa(ts.smax)} · área comprimida ${fmt(ts.frac*100,0)}%`),
        P("Verificação da tensão de borda","σ<sub>máx</sub> ≤ σ<sub>adm</sub>",`${kPa(ts.smax)} ≤ ${kPa(sadm)}`, ts.smax<=sadm*1.0000001?"OK":"NÃO ATENDE","NBR 6122:2022, 7.6.2"),
        P("Área comprimida mínima","A<sub>comp</sub> ≥ 2/3 da área da base (cargas características)",`${fmt(ts.frac*100,0)}% ≥ 66,7%`, ts.frac>=2/3?"OK":"NÃO ATENDE","NBR 6122:2022, 7.6.2") ]),
    SEC("Altura da sapata", eqs(`h = <b>${fmt(h/10,0)} cm</b> · h₀ = ${fmt(h0/10,0)} cm · d = ${fmt(d/10,1)} cm · ${rigida?"sapata rígida":"<b>sapata flexível</b>"} · ℓ<sub>b</sub> = ${fmt(lb/10,1)} cm`),
      [ P("Critério de rigidez","h ≥ (A − a<sub>p</sub>)/3 e h ≥ (B − b<sub>p</sub>)/3",`(${fmt(A,0)} − ${fmt(ap,0)})/3 = ${fmt((A-ap)/3,0)} mm · (${fmt(B,0)} − ${fmt(bp,0)})/3 = ${fmt((B-bp)/3,0)} mm`,`h<sub>mín</sub> = ${fmt(hRig,0)} mm`,"NBR 6118:2023, 22.6.1"),
        P("Resistência de aderência","f<sub>bd</sub> = η₁·η₂·η₃·f<sub>ctd</sub> (η₁ = 2,25 nervurada; η₂ = 1,0 boa aderência; η₃ = 1,0 φ ≤ 32)",`f<sub>bd</sub> = 2,25 × 1,0 × 1,0 × ${fmt(mc.fctd,3)}`,`f<sub>bd</sub> = ${MPa(fbd)}`,"NBR 6118:2023, 9.3.2.1"),
        P("Comprimento de ancoragem básico das barras do pilar","ℓ<sub>b</sub> = (φ/4)·(f<sub>yd</sub>/f<sub>bd</sub>) ≥ 25·φ",`ℓ<sub>b</sub> = (${fmt(phil,1)}/4) × (${fmt(mc.fyd,1)} / ${fmt(fbd,3)})`,`ℓ<sub>b</sub> = ${fmt(lb,0)} mm`,"9.4.2.4 – barras comprimidas sem gancho"),
        P("Altura para ancoragem","h ≥ ℓ<sub>b</sub> + c + 2·φ<sub>malha</sub>",`h ≥ ${fmt(lb,0)} + ${cob} + 2 × ${fmt(phiEst,1)}`,`h ≥ ${fmt(hAnc,0)} mm`),
        P("Altura adotada", hAuto?"máx(rigidez; ancoragem; 25 cm), múltiplo de 5 cm":"informada pelo usuário","",`h = ${fmt(h,0)} mm · d médio (estimado) = h − c − φ = ${fmt(d,0)} mm (as camadas são detalhadas na flexão)`),
        P("Altura da borda","h₀ ≥ h/3 e ≥ 20 cm","",`h₀ = ${fmt(h0,0)} mm · inclinação tg β = ${fmt(tgb,3)} (β = ${fmt(Math.atan(tgb)*180/Math.PI,1)}°)`, tgb>0.577?"β > 30°: prever fôrma na face inclinada":"β ≤ 30°: concretagem sem fôrma superior") ]),
    SEC("Armaduras de flexão – método CEB-70", eqs(`N<sub>d</sub> = ${kN(Nd)} · p<sub>A</sub> = ${kPa(pA)} · p<sub>B</sub> = ${kPa(pB)}`, `M<sub>1A,d</sub> = ${kNm(M1A)} → A<sub>s,A</sub> = ${cm2(AsA)} → <b>${txtB(barA)}</b>`, `M<sub>1B,d</sub> = ${kNm(M1B)} → A<sub>s,B</sub> = ${cm2(AsB)} → <b>${txtB(barB)}</b>`),
      [ P("Carga de cálculo","N<sub>d</sub> = γ<sub>g</sub>·N<sub>g</sub> + γ<sub>q</sub>·N<sub>q</sub> (o peso próprio da sapata não provoca flexão)",`N<sub>d</sub> = ${fmt(gg,2)} × ${fmt(Ng,2)} + ${fmt(gq,2)} × ${fmt(Nq,2)}`,`N<sub>d</sub> = ${kN(Nd)}`),
        P("Reação do solo de cálculo","p = N<sub>d</sub>/(A·B) · (1 + 6·e/lado) – valor máximo, a favor da segurança",`p<sub>méd</sub> = ${fmt(Nd,0)} / (${fmt(A,0)} × ${fmt(B,0)}) = ${kPa(pmed)}`,`p<sub>A</sub> = ${kPa(pA)} · p<sub>B</sub> = ${kPa(pB)}`),
        P("Seção de referência S₁ (0,15·a<sub>p</sub> para dentro do pilar)","x<sub>A</sub> = c<sub>A</sub> + 0,15·a<sub>p</sub> · x<sub>B</sub> = c<sub>B</sub> + 0,15·b<sub>p</sub>",`x<sub>A</sub> = ${fmt(cA,0)} + 0,15 × ${fmt(ap,0)} · x<sub>B</sub> = ${fmt(cB,0)} + 0,15 × ${fmt(bp,0)}`,`x<sub>A</sub> = ${fmt(xA,0)} mm · x<sub>B</sub> = ${fmt(xB,0)} mm`,"CEB-70 (NBR 6118:2023, 22.6.4.1.1)"),
        P("Momento na seção S₁ – direção A","M<sub>1A,d</sub> = p<sub>A</sub>·B·x<sub>A</sub>²/2",`M<sub>1A,d</sub> = ${fmt(pA,5)} × ${fmt(B,0)} × ${fmt(xA,0)}² / 2`,`M<sub>1A,d</sub> = ${kNm(M1A)}`),
        P("Momento na seção S₁ – direção B","M<sub>1B,d</sub> = p<sub>B</sub>·A·x<sub>B</sub>²/2",`M<sub>1B,d</sub> = ${fmt(pB,5)} × ${fmt(A,0)} × ${fmt(xB,0)}² / 2`,`M<sub>1B,d</sub> = ${kNm(M1B)}`),
        P("Altura útil de cada camada","camada inferior (direção de maior momento): d = h − c − φ/2 · camada superior: d = h − c − φ<sub>inf</sub> − φ<sub>sup</sub>/2 · CEB-70: d ≤ 1,5·c",`camada inferior: direção ${baixoA?"A":"B"} · φ<sub>A</sub> = ${fmt(phA,1)} · φ<sub>B</sub> = ${fmt(phB,1)} mm → d<sub>A</sub> = ${fmt(dA0,0)} · d<sub>B</sub> = ${fmt(dB0,0)} mm · 1,5·c<sub>A</sub> = ${fmt(1.5*cA,0)} · 1,5·c<sub>B</sub> = ${fmt(1.5*cB,0)}`,`d<sub>A</sub> = ${fmt(dA,0)} mm · d<sub>B</sub> = ${fmt(dB,0)} mm`),
        P("Armadura – direção A (barras paralelas a A)","A<sub>s,A</sub> = M<sub>1A,d</sub> / (0,85·d·f<sub>yd</sub>)",`A<sub>s,A</sub> = ${fmt(M1A,0)} / (0,85 × ${fmt(dA,0)} × ${fmt(mc.fyd,1)})`,`A<sub>s,A</sub> = ${cm2(AsA0)}`),
        P("Armadura – direção B (barras paralelas a B)","A<sub>s,B</sub> = M<sub>1B,d</sub> / (0,85·d·f<sub>yd</sub>)",`A<sub>s,B</sub> = ${fmt(M1B,0)} / (0,85 × ${fmt(dB,0)} × ${fmt(mc.fyd,1)})`,`A<sub>s,B</sub> = ${cm2(AsB0)}`),
        P("Armaduras mínimas","menor armadura ≥ 1/5 da maior · A<sub>s,mín</sub> = 0,67·ρ<sub>mín</sub>·(largura)·h (critério de lajes armadas em duas direções)",`1/5 da maior = ${cm2(Amax/5)} · ρ = ${fmt(rhoS*100,3)}% → A<sub>s,mín,A</sub> = ${cm2(AsminA)} · A<sub>s,mín,B</sub> = ${cm2(AsminB)}`,`A<sub>s,A</sub> = ${cm2(AsA)} · A<sub>s,B</sub> = ${cm2(AsB)}`,"Tabelas 17.3 e 19.1"),
        P("Detalhamento","barras de face a face com ganchos; espaçamento 10 cm ≤ s ≤ 20 cm",`largura útil A: ${fmt(B-2*cob,0)} mm · B: ${fmt(A-2*cob,0)} mm`,`dir. A: ${txtB(barA)} (${barA?cm2(barA.area):"—"}) · dir. B: ${txtB(barB)} (${barB?cm2(barB.area):"—"})`) ]),
    SEC("Punção – contorno C (face do pilar)", eqs(`τ<sub>Sd</sub> = ${MPa(tSd)} ≤ τ<sub>Rd2</sub> = 0,27·α<sub>v</sub>·f<sub>cd</sub> = ${MPa(tRd2)}`),
      [ P("Perímetro do contorno C","u₀ = 2·(a<sub>p</sub> + b<sub>p</sub>)",`u₀ = 2 × (${fmt(ap,0)} + ${fmt(bp,0)})`,`u₀ = ${fmt(u0,0)} mm`),
        P("Coeficientes de momento","K (Tabela 19.2, c₁/c₂) · W<sub>p</sub> = c₁²/2 + c₁·c₂ no contorno C",`K<sub>A</sub> = ${fmt(KA,2)} · K<sub>B</sub> = ${fmt(KB,2)}`,`W<sub>pA</sub> = ${fmt(WpA,0)} mm² · W<sub>pB</sub> = ${fmt(WpB,0)} mm²`,"NBR 6118:2023, 19.5.2"),
        P("Tensão de cisalhamento solicitante","τ<sub>Sd</sub> = F<sub>Sd</sub>/(u₀·d) + K<sub>A</sub>·M<sub>A,d</sub>/(W<sub>pA</sub>·d) + K<sub>B</sub>·M<sub>B,d</sub>/(W<sub>pB</sub>·d)",`F<sub>Sd</sub> = N<sub>d</sub> = ${kN(Nd)} (sem descontar a reação do solo, a favor da segurança) · d = média das camadas = ${fmt(dm,0)} mm`,`τ<sub>Sd</sub> = ${MPa(tSd)}`),
        P("Tensão resistente da biela","τ<sub>Rd2</sub> = 0,27·α<sub>v</sub>·f<sub>cd</sub>, α<sub>v</sub> = 1 − f<sub>ck</sub>/250",`τ<sub>Rd2</sub> = 0,27 × ${fmt(av,3)} × ${fmt(mc.fcd,2)}`,`τ<sub>Rd2</sub> = ${MPa(tRd2)} → ${tSd<=tRd2?"OK":"NÃO ATENDE"}`,"em sapatas rígidas basta esta verificação (22.6.3)") ]),
    SEC("Volume e peso próprio", eqs(`V = ${fmt(V/1e9,3)} m³ · peso próprio = ${fmt(pp/1000,1)} kN (acréscimo adotado ${fmt((kmaj-1)*Nk/1000,1)} kN)`),
      [ P("Volume de concreto (tronco de pirâmide + base)","V = A·B·h₀ + (h − h₀)/3·[A·B + a₀·b₀ + √(A·B·a₀·b₀)], a₀ = a<sub>p</sub> + 10 cm",`a₀ = ${fmt(a0,0)} · b₀ = ${fmt(b0,0)} mm`,`V = ${fmt(V/1e9,3)} m³`),
        P("Peso próprio","G<sub>sap</sub> = 25 kN/m³ · V",`25 × ${fmt(V/1e9,3)}`,`G<sub>sap</sub> = ${fmt(pp/1000,1)} kN ${pp<=(kmaj-1)*Nk?"≤":">"} (k<sub>maj</sub> − 1)·N<sub>k</sub> = ${fmt((kmaj-1)*Nk/1000,1)} kN`, pp>(kmaj-1)*Nk?"aumente k<sub>maj</sub> se houver solo sobre a sapata":"") ]),
  ];
  if(!rigida) chk.push({t:"Sapata flexível (fora do escopo – exige verificação de punção em C')", util:9, det:"aumente h"});
  return {tipo:"sapata",mat:"concreto",ok,chk,mem,mc,A,B,h,h0,d,ap,bp,cA,cB,ts,sadm,Nd,Nk,Ntot,eA,eB,M1A,M1B,AsA,AsB,barA,barB,lb,V,pp,tSd,tRd2,rigida,
    kpi:{R:sadm,M:Math.max(M1A,M1B),u:ts.smax}};
}
