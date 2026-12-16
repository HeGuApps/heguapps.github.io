/* =====================================================================
   HeGu Estruturas 10.6 – LAJES (maciça e treliçada), ESCADA e MURO DE ARRIMO
   Unidades internas: N, mm, MPa (como em calc.js). Cargas por área: kN/m² = 1e-3 N/mm².
   ===================================================================== */
const KNM2 = v => v/1000;                 // kN/m² → N/mm²
const kNm2 = s => fmt(s*1000,2)+" kN/m²"; // N/mm² → texto
const kNm_m = M => fmt(M/1e6,2)+" kN·m/m";
const cm2m = A => fmt(A/100,2)+" cm²/m";
const BITOLAS_LAJE = [5,6.3,8,10,12.5,16];
const txtPhi = phi => `φ ${fmt(phi, phi%1?1:0)}`;
const txtBL = b => b? `${txtPhi(b.phi)} c/ ${fmt(b.s/10,0)} cm` : "não cabe";
const ceilCm = x => Math.ceil(x/10-1e-9)*10;      // mm → múltiplo de 1 cm acima
const ceil5mm = x => Math.ceil(x/50-1e-9)*50;     // mm → múltiplo de 5 cm acima
const kgPhi = phi => 0.006165*phi*phi;            // kg/m de uma barra de diâmetro φ (mm)

/* barras por metro de largura */
function barrasLaje(As, h, smax, lista=BITOLAS_LAJE){
  const ok = lista.filter(p=>p<=h/8+1e-9); if(!ok.length) ok.push(lista[0]);
  let best=null;
  for(const phi of ok){
    const a=areaBar(phi); const sc=1000*a/Math.max(As,1e-9);
    const s=Math.min(Math.floor(sc/10)*10, smax);
    if(s>=100) return {phi,s,area:1000*a/s,sc};
    if(s>=70 && !best) best={phi,s,area:1000*a/s,sc};
  }
  return best;
}
/* cortante resistente sem estribos (item 19.4.1), por largura b */
function VRd1Laje(mc,b,d,As){
  const tRd=0.25*mc.fctd, k=Math.max(1,1.6-d/1000), rho=Math.min(0.02,As/(b*d));
  return {VRd1:tRd*k*(1.2+40*rho)*b*d, tRd, k, rho};
}
/* faixa de laje: coeficientes por vínculos das extremidades */
function faixa(a,b){
  const e=[a,b].filter(x=>x==="engaste").length;
  if(e===0) return {nome:"apoiada-apoiada", c:5/384, cT:"5/384", mp:1/8, mpT:"1/8", mn:0, mnT:"—", v:[0.5,0.5]};
  if(e===1) return {nome:"engastada-apoiada", c:1/185, cT:"1/185", mp:9/128, mpT:"9/128", mn:1/8, mnT:"1/8", v: a==="engaste"?[5/8,3/8]:[3/8,5/8]};
  return {nome:"biengastada", c:1/384, cT:"1/384", mp:1/24, mpT:"1/24", mn:1/12, mnT:"1/12", v:[0.5,0.5]};
}
const xiT = t=> t>=70?2:0.68*Math.pow(0.996,t)*Math.pow(t,0.32);
/* flecha de uma faixa retangular de 1 m (Branson + fluência) */
function flechaFaixa(mc, h, d, As, Ma, c, p, L, t0){
  const b=1000, Ic=b*h**3/12, ae=CON.Es/mc.Ecs, Mr=1.5*mc.fctm*Ic/(h/2);
  const x2=(-ae*As+Math.sqrt((ae*As)**2+2*b*ae*As*d))/b, I2=b*x2**3/3+ae*As*(d-x2)**2;
  const rr=Ma>0?Mr/Ma:1; const Ieq= Ma<=Mr? Ic : Math.min(Ic, rr**3*Ic+(1-rr**3)*I2);
  const ui=c*p*L**4/(mc.Ecs*Ieq); const af=2-xiT(t0); return {Ic,Mr,x2,I2,Ieq,ui,af,u:ui*(1+af),ae};
}
function armSecao(mc, Md, d, h, Asmin, smax, lista){
  const r=dimFlexao(Math.max(0,Md),1000,d,0,mc); r.Asmin=Asmin; r.Asc=Math.max(r.As,Asmin); r.bar=barrasLaje(r.Asc,h,smax,lista); r.d=d; r.M=Md; return r;
}
function chkFlexao(t,a){ return {t, util: a.dupla? 9 : (a.bar? a.Asc/a.bar.area : 9), det:`M<sub>d</sub> = ${kNm_m(a.M)} · d = ${fmt(a.d,0)} mm · x/d = ${fmt(a.xd,2)} · A<sub>s,nec</sub> = ${cm2m(a.As)} · A<sub>s,mín</sub> = ${cm2m(a.Asmin)} → ${txtBL(a.bar)} (${cm2m(a.bar?a.bar.area:0)})${a.dupla?" · <b>x/d > 0,45: aumente a espessura</b>":""}`}; }
function passosFlex(titulo,a,ref){ return [
  P(`${titulo}: momento de cálculo`, "M<sub>d</sub> = γ<sub>f</sub> · M<sub>k</sub>", "", `M<sub>d</sub> = ${kNm_m(a.M)}`),
  P("Posição da linha neutra (diagrama retangular)","y = d − √(d² − 2·M<sub>d</sub>/(σ<sub>cd</sub>·b)), x = y/0,8",`d = ${fmt(a.d,0)} mm · b = 1000 mm`,`x/d = ${fmt(a.xd,3)} ${a.dupla?"> 0,45 – não atende":"≤ 0,45"}`,"item 14.6.4.3"),
  P("Armadura necessária","A<sub>s</sub> = σ<sub>cd</sub>·b·y / f<sub>yd</sub> ≥ A<sub>s,mín</sub>",`A<sub>s</sub> = ${cm2m(a.As)} · A<sub>s,mín</sub> = ${cm2m(a.Asmin)}`,`A<sub>s</sub> = ${cm2m(a.Asc)} → ${txtBL(a.bar)} (${cm2m(a.bar?a.bar.area:0)})`,ref||"itens 17.3.5.2 e 19.3.3") ]; }

/* ---------------------------------------------------------------------
   LAJE MACIÇA – Marcus (grelha com correção de torção) ou armada em 1 direção
   --------------------------------------------------------------------- */
function calcLajeMacica(st){
  const mc=matConc(st); mc.cob=(mc.caa[3]||25);
  const lx=num(st.lx)*1000, ly=num(st.ly)*1000;
  if(!(lx>0&&ly>0)) return {err:"Informe os vãos l<sub>x</sub> e l<sub>y</sub> da laje (em metros)."};
  const gr=nz(st.grev), ga=nz(st.galv), q=nz(st.q); if(q<0||gr<0||ga<0) return {err:"As cargas não podem ser negativas."};
  const gg=num(st.gg)||1.4, gq=num(st.gq)||1.4, psi2=usoDe(st.uso)[4], lim=num(st.flim)||250, t0=num(st.t0)||1;
  const fx=faixa(st.be,st.bd), fy=faixa(st.bi,st.bs);
  const auto=!(num(st.h)>0);
  const tenta = h=>{
    const pp=CON.peso*h/1000; const g=pp+gr+ga; const p=gg*g+gq*q, pqp=g+psi2*q; // kN/m²
    const lmin=Math.min(lx,ly), lmax=Math.max(lx,ly), lam=lmax/lmin;
    const umaDir = lam>2;
    const c=mc.cob; const d1=h-c-5, d2=h-c-15, dn=h-c-5;
    const Asm=CON.rhoMin[mc.fck]/100*1000*h; // por metro
    const out={h,pp,g,p,pqp,lam,umaDir,lmin,lmax,d1,d2,dn,Asm};
    // direção principal = menor vão
    const xMenor = lx<=ly;
    if(umaDir){
      const F = xMenor? fx : fy, L=lmin;
      out.kx = xMenor?1:0; out.ky=1-out.kx;
      const Mp=F.mp*KNM2(p)*1000*L*L, Mn=F.mn*KNM2(p)*1000*L*L;
      out.pos = armSecao(mc,Mp,d1,h,Asm,Math.min(2*h,200));
      out.sec = (()=>{ const As=Math.max(0.2*out.pos.Asc, 90, 0.5*Asm); const r={As, Asc:As, Asmin:As, bar:barrasLaje(As,h,330), d:d2, M:0, xd:0}; return r; })();
      out.neg = Mn>0? armSecao(mc,Mn,dn,h,Asm,Math.min(2*h,200)) : null;
      out.F=F; out.L=L;
      out.dirPrinc = xMenor?"x":"y";
      // flecha
      const Ma=F.mp*KNM2(pqp)*1000*L*L; out.fl=flechaFaixa(mc,h,d1,out.pos.bar?out.pos.bar.area:out.pos.Asc,Ma,F.c,KNM2(pqp)*1000,L,t0); out.fl.Ma=Ma;
      out.Vd = Math.max(...F.v)*KNM2(p)*1000*L;
    } else {
      const cx=fx.c, cy=fy.c;
      const kx = cy*ly**4/(cx*lx**4+cy*ly**4), ky=1-kx;
      const px=kx*p, py=ky*p; // kN/m²
      const nx=1-(20/3)*fx.mp*(lx/ly)**2*kx, ny=1-(20/3)*fy.mp*(ly/lx)**2*ky;
      const Mxp=Math.max(0,nx)*fx.mp*KNM2(px)*1000*lx*lx, Myp=Math.max(0,ny)*fy.mp*KNM2(py)*1000*ly*ly;
      const Mxn=fx.mn*KNM2(px)*1000*lx*lx, Myn=fy.mn*KNM2(py)*1000*ly*ly;
      Object.assign(out,{kx,ky,px,py,nx,ny,Mxp,Myp,Mxn,Myn});
      // camada externa para a direção de maior momento
      const xFora = Mxp>=Myp; const dx = xFora?d1:d2, dy = xFora?d2:d1;
      out.ax = armSecao(mc,Mxp,dx,h,0.67*Asm,Math.min(2*h,200)); out.ay = armSecao(mc,Myp,dy,h,0.67*Asm,Math.min(2*h,200));
      out.nxA = Mxn>0? armSecao(mc,Mxn,dn,h,Asm,Math.min(2*h,200)) : null; out.nyA = Myn>0? armSecao(mc,Myn,dn,h,Asm,Math.min(2*h,200)) : null;
      out.xFora=xFora;
      // flecha: maior entre as faixas (parcela de carga de cada direção, sem redução por torção – a favor da segurança)
      const pqx=kx*pqp, pqy=ky*pqp;
      const Max=fx.mp*KNM2(pqx)*1000*lx*lx, May=fy.mp*KNM2(pqy)*1000*ly*ly;
      const flx=flechaFaixa(mc,h,dx,out.ax.bar?out.ax.bar.area:out.ax.Asc,Max,cx,KNM2(pqx)*1000,lx,t0); flx.Ma=Max; flx.dir="x"; flx.L=lx;
      const fly=flechaFaixa(mc,h,dy,out.ay.bar?out.ay.bar.area:out.ay.Asc,May,cy,KNM2(pqy)*1000,ly,t0); fly.Ma=May; fly.dir="y"; fly.L=ly;
      out.fl = flx.u>=fly.u? flx : fly; out.flx=flx; out.fly=fly;
      // cortante: reação conservadora (carga total na direção do menor vão)
      const F = lx<=ly? fx : fy; out.Vd = Math.max(...F.v)*KNM2(p)*1000*lmin; out.F=F;
    }
    out.ulim=out.lmin/lim;
    // cisalhamento com a armadura inferior da direção do menor vão
    const Ainf = out.umaDir? out.pos : (lx<=ly? out.ax : out.ay);
    const dV = Ainf.d; out.v=VRd1Laje(mc,1000,dV,Ainf.bar?Ainf.bar.area:Ainf.Asc); out.dV=dV;
    out.Vd*=1; // N/mm por m → N (b = 1000 mm)
    const arms = out.umaDir? [out.pos,out.neg].filter(Boolean) : [out.ax,out.ay,out.nxA,out.nyA].filter(Boolean);
    out.okFlex = arms.every(a=>!a.dupla && a.bar && a.bar.area>=a.Asc-1e-6);
    out.okFl = out.fl.u<=out.ulim; out.okV = out.Vd<=out.v.VRd1; out.okH = h>=80;
    out.ok = out.okFlex && out.okFl && out.okV && out.okH;
    return out;
  };
  let R;
  if(auto){ for(let h=80;h<=300;h+=10){ R=tenta(h); if(R.ok) break; } }
  else { const h=num(st.h)*10; if(h<50) return {err:"Espessura muito pequena: a NBR 6118 pede no mínimo 8 cm para lajes de piso."}; R=tenta(h); }
  const r=R; r.auto=auto; r.mc=mc; r.tipo="laje"; r.lx=lx; r.ly=ly; r.fx=fx; r.fy=fy;
  // ---------- verificações ----------
  const chk=[];
  chk.push({t:"Espessura mínima (lajes de piso)", util:80/r.h, det:`h = ${fmt(r.h/10,0)} cm ≥ 8 cm (item 13.2.4.1)`});
  if(r.umaDir){
    chk.push(chkFlexao(`Flexão – armadura principal (direção ${r.dirPrinc}, M+)`,r.pos));
    if(r.neg) chk.push(chkFlexao("Flexão – momento negativo (engaste)",r.neg));
  } else {
    chk.push(chkFlexao("Flexão – armadura positiva em x",r.ax)); chk.push(chkFlexao("Flexão – armadura positiva em y",r.ay));
    if(r.nxA) chk.push(chkFlexao("Flexão – negativo nas bordas engastadas de l<sub>y</sub> (direção x)",r.nxA));
    if(r.nyA) chk.push(chkFlexao("Flexão – negativo nas bordas engastadas de l<sub>x</sub> (direção y)",r.nyA));
  }
  chk.push({t:"Cisalhamento sem estribos (V<sub>Rd1</sub>)", util:r.Vd/r.v.VRd1, det:`V<sub>Sd</sub> = ${fmt(r.Vd/1000,1)} kN/m · V<sub>Rd1</sub> = ${fmt(r.v.VRd1/1000,1)} kN/m`});
  chk.push({t:"Flecha (combinação quase permanente, com fluência)", util:r.fl.u/r.ulim, det:`u = ${fmt(r.fl.u,1)} mm · limite l/${lim} = ${fmt(r.ulim,1)} mm`});
  r.chk=chk; r.ok=chk.every(c=>c.util<=1);
  // ---------- memória ----------
  const mem=[secConcreto(mc)];
  mem.push(SEC("Cargas na laje", eqs(`h = ${fmt(r.h/10,0)} cm${auto?" (escolhida pelo app: a menor espessura que passa)":""} · peso próprio = 25 × ${fmt(r.h/1000,2)} = ${fmt(r.pp,2)} kN/m²`, `g = ${fmt(r.g,2)} kN/m² · q = ${fmt(q,2)} kN/m² · p<sub>d</sub> = ${fmt(gg,2)}·g + ${fmt(gq,2)}·q = <b>${fmt(r.p,2)} kN/m²</b>`, `quase permanente: g + ψ<sub>2</sub>·q = ${fmt(r.pqp,2)} kN/m² (ψ<sub>2</sub> = ${fmt(psi2,1)})`),
    [ P("Peso próprio","g<sub>pp</sub> = γ<sub>c</sub> · h",`g<sub>pp</sub> = 25 × ${fmt(r.h/1000,3)}`,`g<sub>pp</sub> = ${fmt(r.pp,2)} kN/m²`,"NBR 6120"),
      P("Carga permanente total","g = g<sub>pp</sub> + g<sub>rev</sub> + g<sub>alv</sub>",`g = ${fmt(r.pp,2)} + ${fmt(gr,2)} + ${fmt(ga,2)}`,`g = ${fmt(r.g,2)} kN/m²`),
      P("Carga de cálculo","p<sub>d</sub> = γ<sub>g</sub>·g + γ<sub>q</sub>·q",`p<sub>d</sub> = ${fmt(gg,2)} × ${fmt(r.g,2)} + ${fmt(gq,2)} × ${fmt(q,2)}`,`p<sub>d</sub> = ${fmt(r.p,2)} kN/m²`) ]));
  if(r.umaDir){
    const F=r.F, L=r.L;
    mem.push(SEC("Esforços – laje armada em uma direção", eqs(`λ = l<sub>maior</sub>/l<sub>menor</sub> = ${fmt(r.lam,2)} > 2 → armada em uma direção (${r.dirPrinc}), faixa ${F.nome}`, `M<sub>d</sub><sup>+</sup> = ${kNm_m(r.pos.M)}${r.neg?` · M<sub>d</sub><sup>−</sup> = ${kNm_m(r.neg.M)}`:""}`),
      [ P("Relação entre os vãos","λ = l<sub>maior</sub> / l<sub>menor</sub>",`λ = ${fmt(r.lmax/1000,2)} / ${fmt(r.lmin/1000,2)}`,`λ = ${fmt(r.lam,2)} > 2 → uma direção`,"item 14.7.6"),
        P("Momento positivo",`M<sup>+</sup> = ${F.mpT} · p<sub>d</sub> · l²`,`M<sup>+</sup> = ${F.mpT} × ${fmt(r.p,2)} × ${fmt(L/1000,2)}²`,`M<sub>d</sub><sup>+</sup> = ${kNm_m(r.pos.M)}`),
        ...(r.neg?[P("Momento negativo (engaste)",`M<sup>−</sup> = ${F.mnT} · p<sub>d</sub> · l²`,`M<sup>−</sup> = ${F.mnT} × ${fmt(r.p,2)} × ${fmt(L/1000,2)}²`,`M<sub>d</sub><sup>−</sup> = ${kNm_m(r.neg.M)}`)]:[]) ]));
    mem.push(SEC("Armaduras", eqs(`principal (${r.dirPrinc}): <b>${txtBL(r.pos.bar)}</b> · distribuição: <b>${txtBL(r.sec.bar)}</b>${r.neg?` · negativa: <b>${txtBL(r.neg.bar)}</b>`:""}`),
      [ ...passosFlex("Armadura principal",r.pos,"Tabela 19.1: ρ<sub>s</sub> ≥ ρ<sub>mín</sub>"),
        P("Armadura de distribuição","A<sub>s,dist</sub> ≥ máx(0,2·A<sub>s,princ</sub>; 0,9 cm²/m; 0,5·ρ<sub>mín</sub>·b·h) · s ≤ 33 cm",`máx(${cm2m(0.2*r.pos.Asc)}; 0,90; ${cm2m(0.5*r.Asm)})`,`A<sub>s,dist</sub> = ${cm2m(r.sec.As)} → ${txtBL(r.sec.bar)}`,"Tabela 19.1"),
        ...(r.neg? passosFlex("Armadura negativa",r.neg) : []) ]));
  } else {
    mem.push(SEC("Esforços – método de Marcus (laje armada em cruz)", eqs(`λ = ${fmt(r.lam,2)} ≤ 2 → armada em duas direções · faixa x: ${r.fx.nome} · faixa y: ${r.fy.nome}`, `k<sub>x</sub> = ${fmt(r.kx,3)} · k<sub>y</sub> = ${fmt(r.ky,3)} · ν<sub>x</sub> = ${fmt(r.nx,3)} · ν<sub>y</sub> = ${fmt(r.ny,3)}`, `M<sub>x</sub><sup>+</sup> = ${kNm_m(r.Mxp)} · M<sub>y</sub><sup>+</sup> = ${kNm_m(r.Myp)}${r.Mxn?` · M<sub>x</sub><sup>−</sup> = ${kNm_m(r.Mxn)}`:""}${r.Myn?` · M<sub>y</sub><sup>−</sup> = ${kNm_m(r.Myn)}`:""}`),
      [ P("Divisão da carga entre as direções (igualdade de flechas no centro)","k<sub>x</sub> = c<sub>y</sub>·l<sub>y</sub>⁴ / (c<sub>x</sub>·l<sub>x</sub>⁴ + c<sub>y</sub>·l<sub>y</sub>⁴) · k<sub>y</sub> = 1 − k<sub>x</sub>",`c<sub>x</sub> = ${r.fx.cT} · c<sub>y</sub> = ${r.fy.cT} · l<sub>x</sub> = ${fmt(lx/1000,2)} m · l<sub>y</sub> = ${fmt(ly/1000,2)} m`,`k<sub>x</sub> = ${fmt(r.kx,3)} → p<sub>x</sub> = ${fmt(r.px,2)} kN/m² · p<sub>y</sub> = ${fmt(r.py,2)} kN/m²`,"Marcus"),
        P("Correção dos momentos positivos (efeito da torção)","ν<sub>x</sub> = 1 − (20/3)·m<sub>x</sub>·(l<sub>x</sub>/l<sub>y</sub>)²·k<sub>x</sub>",`ν<sub>x</sub> = 1 − 6,667 × ${r.fx.mpT} × (${fmt(lx/ly,3)})² × ${fmt(r.kx,3)} · ν<sub>y</sub> análogo`,`ν<sub>x</sub> = ${fmt(r.nx,3)} · ν<sub>y</sub> = ${fmt(r.ny,3)}`),
        P("Momento positivo em x","M<sub>x</sub><sup>+</sup> = ν<sub>x</sub> · m<sub>x</sub> · p<sub>x</sub> · l<sub>x</sub>²",`M<sub>x</sub><sup>+</sup> = ${fmt(r.nx,3)} × ${r.fx.mpT} × ${fmt(r.px,2)} × ${fmt(lx/1000,2)}²`,`M<sub>x</sub><sup>+</sup> = ${kNm_m(r.Mxp)}`),
        P("Momento positivo em y","M<sub>y</sub><sup>+</sup> = ν<sub>y</sub> · m<sub>y</sub> · p<sub>y</sub> · l<sub>y</sub>²",`M<sub>y</sub><sup>+</sup> = ${fmt(r.ny,3)} × ${r.fy.mpT} × ${fmt(r.py,2)} × ${fmt(ly/1000,2)}²`,`M<sub>y</sub><sup>+</sup> = ${kNm_m(r.Myp)}`),
        ...(r.Mxn?[P("Momento negativo em x (engaste)","M<sub>x</sub><sup>−</sup> = n<sub>x</sub> · p<sub>x</sub> · l<sub>x</sub>²",`M<sub>x</sub><sup>−</sup> = ${r.fx.mnT} × ${fmt(r.px,2)} × ${fmt(lx/1000,2)}²`,`M<sub>x</sub><sup>−</sup> = ${kNm_m(r.Mxn)}`)]:[]),
        ...(r.Myn?[P("Momento negativo em y (engaste)","M<sub>y</sub><sup>−</sup> = n<sub>y</sub> · p<sub>y</sub> · l<sub>y</sub>²",`M<sub>y</sub><sup>−</sup> = ${r.fy.mnT} × ${fmt(r.py,2)} × ${fmt(ly/1000,2)}²`,`M<sub>y</sub><sup>−</sup> = ${kNm_m(r.Myn)}`)]:[]) ]));
    mem.push(SEC("Armaduras", eqs(`inferior x: <b>${txtBL(r.ax.bar)}</b> · inferior y: <b>${txtBL(r.ay.bar)}</b> (camada externa: ${r.xFora?"x":"y"})${r.nxA?` · negativa x: <b>${txtBL(r.nxA.bar)}</b>`:""}${r.nyA?` · negativa y: <b>${txtBL(r.nyA.bar)}</b>`:""}`),
      [ ...passosFlex("Direção x",r.ax,"Tabela 19.1: positiva em cruz ρ<sub>s</sub> ≥ 0,67·ρ<sub>mín</sub>"), ...passosFlex("Direção y",r.ay,"Tabela 19.1: positiva em cruz ρ<sub>s</sub> ≥ 0,67·ρ<sub>mín</sub>"),
        ...(r.nxA?passosFlex("Negativa em x",r.nxA):[]), ...(r.nyA?passosFlex("Negativa em y",r.nyA):[]) ]));
  }
  mem.push(SEC("Cisalhamento (laje sem estribos)", eqs(`V<sub>Sd</sub> = ${fmt(r.Vd/1000,1)} kN/m ≤ V<sub>Rd1</sub> = ${fmt(r.v.VRd1/1000,1)} kN/m ${r.okV?"✓":"✗"}`),
    [ P("Força cortante de cálculo junto ao apoio (a favor da segurança: toda a carga na direção do menor vão)","V<sub>Sd</sub> = k<sub>v</sub> · p<sub>d</sub> · l<sub>menor</sub>",`V<sub>Sd</sub> = ${fmt(Math.max(...r.F.v),3)} × ${fmt(r.p,2)} × ${fmt(r.lmin/1000,2)}`,`V<sub>Sd</sub> = ${fmt(r.Vd/1000,2)} kN/m`),
      P("Resistência sem armadura transversal","V<sub>Rd1</sub> = τ<sub>Rd</sub>·k·(1,2 + 40·ρ<sub>1</sub>)·b<sub>w</sub>·d, τ<sub>Rd</sub> = 0,25·f<sub>ctd</sub>, k = 1,6 − d ≥ 1",`τ<sub>Rd</sub> = ${MPa(r.v.tRd)} · k = ${fmt(r.v.k,3)} · ρ<sub>1</sub> = ${fmt(r.v.rho*100,3)}% · d = ${fmt(r.dV,0)} mm`,`V<sub>Rd1</sub> = ${fmt(r.v.VRd1/1000,2)} kN/m`,"item 19.4.1") ]));
  const f=r.fl;
  mem.push(SEC("Flecha (ELS)", eqs(`u = ${fmt(f.u,1)} mm ≤ l/${lim} = ${fmt(r.ulim,1)} mm ${r.okFl?"✓":"✗"}`),
    [ P("Momento de fissuração","M<sub>r</sub> = α·f<sub>ct,m</sub>·I<sub>c</sub>/y<sub>t</sub>, α = 1,5",`M<sub>r</sub> = 1,5 × ${fmt(mc.fctm,3)} × I<sub>c</sub> / ${fmt(r.h/2,0)}`,`M<sub>r</sub> = ${kNm_m(f.Mr)} · M<sub>a</sub> = ${kNm_m(f.Ma)}`,"item 17.3.1"),
      P("Inércia equivalente (Branson)","I<sub>eq</sub> = (M<sub>r</sub>/M<sub>a</sub>)³·I<sub>c</sub> + [1 − (M<sub>r</sub>/M<sub>a</sub>)³]·I<sub>II</sub> ≤ I<sub>c</sub>",`I<sub>c</sub> = ${cm4(f.Ic)}/m · I<sub>II</sub> = ${cm4(f.I2)}/m`,`I<sub>eq</sub> = ${cm4(f.Ieq)}/m`,"item 17.3.2.1.1"),
      P("Flecha imediata"+(r.umaDir?"":` (faixa ${f.dir}, parcela de carga da direção, sem redução por torção)`),`u<sub>i</sub> = c · p<sub>qp</sub> · l⁴ / (E<sub>cs</sub>·I<sub>eq</sub>)`,`c = ${(r.umaDir?r.F:(f.dir==="x"?r.fx:r.fy)).cT}`,`u<sub>i</sub> = ${fmt(f.ui,2)} mm`),
      P("Flecha diferida (fluência)","u = u<sub>i</sub>·(1 + α<sub>f</sub>), α<sub>f</sub> = 2 − ξ(t<sub>0</sub>)",`α<sub>f</sub> = ${fmt(f.af,3)}`,`u = ${fmt(f.u,2)} mm`,"item 17.3.2.1.2") ]));
  r.mem=mem;
  r.det={kind:"lajeM"};
  r.mat=matLajeMacica(r,st);
  r.gen=genLajeMacica(r,st);
  return r;
}
function negComp(r,L){ return 2*0.25*L+2*(r.h-2*r.mc.cob); } // barra negativa: 0,25·l de cada lado + ganchos
function matLajeMacica(r,st){
  const A=r.lx*r.ly/1e6, V=A*r.h/1000, kg=[];
  const add=(nome,bar,compBar,largura)=>{ if(!bar) return; const n=Math.ceil(largura/bar.s)+1; const m=n*compBar/1000; kg.push({nome,phi:bar.phi,n,comp:compBar/1000,m,kg:m*kgPhi(bar.phi)}); };
  const gx=2*(r.h-2*r.mc.cob); // ganchos nas pontas
  if(r.umaDir){
    const xP=r.dirPrinc==="x"; const Lp=xP?r.lx:r.ly, Ls=xP?r.ly:r.lx;
    add("Armadura principal",r.pos.bar,Lp+gx,Ls); add("Distribuição",r.sec.bar,Ls+gx,Lp);
    if(r.neg){ const nb=(xP?[st.be,st.bd]:[st.bi,st.bs]).filter(x=>x==="engaste").length; for(let i=0;i<nb;i++) add("Negativa (borda engastada)",r.neg.bar,negComp(r,r.lmin),Ls); }
  } else {
    add("Inferior em x",r.ax.bar,r.lx+gx,r.ly); add("Inferior em y",r.ay.bar,r.ly+gx,r.lx);
    [st.be,st.bd].forEach(b=>{ if(b==="engaste"&&r.nxA) add("Negativa nas bordas de l<sub>y</sub>",r.nxA.bar,negComp(r,r.lmin),r.ly); });
    [st.bi,st.bs].forEach(b=>{ if(b==="engaste"&&r.nyA) add("Negativa nas bordas de l<sub>x</sub>",r.nyA.bar,negComp(r,r.lmin),r.lx); });
  }
  return {concreto:V, forma:A, barras:kg};
}
function genLajeMacica(r,st){
  const arm = r.umaDir? [["Principal ("+r.dirPrinc+")",txtBL(r.pos.bar)],["Distribuição",txtBL(r.sec.bar)],...(r.neg?[["Negativa",txtBL(r.neg.bar)]]:[])]
    : [["Inferior x",txtBL(r.ax.bar)],["Inferior y",txtBL(r.ay.bar)],...(r.nxA?[["Negativa x",txtBL(r.nxA.bar)]]:[]),...(r.nyA?[["Negativa y",txtBL(r.nyA.bar)]]:[])];
  const bordas = b=>({apoio:"apoiada",engaste:"engastada"}[b]||b);
  return {
    titulo:"Laje maciça", tituloRel:"MEMÓRIA DE CÁLCULO – LAJE MACIÇA DE CONCRETO ARMADO", norma:"NBR 6118:2023 + Emenda 1:2026 · NBR 6120",
    status:[r.ok?"A laje atende às verificações":"A laje NÃO atende", r.ok?`Espessura h = ${fmt(r.h/10,0)} cm${r.auto?" (a menor que passa)":""}.`:"Aumente a espessura ou o f<sub>ck</sub>, ou reveja os vínculos e as cargas."],
    kpis:[["Espessura",fmt(r.h/10,0),"cm"],["Momento máx.",fmt(Math.max(r.umaDir?r.pos.M:Math.max(r.Mxp,r.Myp), r.neg?r.neg.M:0, r.Mxn||0, r.Myn||0)/1e6,2),"kN·m/m"],["Flecha",fmt(r.fl.u,1),`mm (lim ${fmt(r.ulim,1)})`]],
    cards:[`<div class="card"><h2>Armaduras (por metro)</h2>${svgLajePlanta(r,st)}<table class="props wide">${arm.map(a=>`<tr><td>${a[0]}</td><td><b>${a[1]}</b></td></tr>`).join("")}</table><p class="note">${r.umaDir?"Laje armada em uma direção (λ > 2).":"Laje armada em cruz pelo método de Marcus."} Negativas com 0,25 do menor vão para cada lado do apoio.</p></div>`],
    figs:[{t:"Planta e armaduras",svg:svgLajePlanta(r,st)}],
    kp:[["Espessura",`h = ${fmt(r.h/10,0)} cm`],["Armaduras",arm.map(a=>`${a[0]}: ${a[1]}`).join(" · ")],["Flecha",`${fmt(r.fl.u,1)} mm (lim. ${fmt(r.ulim,1)})`],["Concreto",`${fmt(r.mat.concreto,2)} m³`]],
    entradas:[["Vãos",`l<sub>x</sub> = ${esc(st.lx)} m · l<sub>y</sub> = ${esc(st.ly)} m`],["Bordas",`esquerda ${bordas(st.be)} · direita ${bordas(st.bd)} · inferior ${bordas(st.bi)} · superior ${bordas(st.bs)}`],["Espessura",num(st.h)>0?esc(st.h)+" cm":"automática"],["Cargas",`revestimento ${esc(st.grev)} kN/m² · paredes ${esc(st.galv)} kN/m² · q = ${esc(st.q)} kN/m²`],["Coeficientes",`γ<sub>g</sub> = ${esc(st.gg)} · γ<sub>q</sub> = ${esc(st.gq)}`],["Concreto",`C${st.fck} · CAA ${st.caa} · cobrimento ${r.mc.cob} mm · aço CA-50`]],
    nota:"Laje maciça retangular com bordas apoiadas ou engastadas (sem bordas livres). Lajes em cruz: método de Marcus (grelha com correção de torção), momentos negativos sem compatibilização com lajes vizinhas. Flecha pela faixa mais deformável com Branson e fluência (α<sub>f</sub>). Cortante por V<sub>Rd1</sub> (sem estribos), com a reação calculada a favor da segurança. Não inclui: punção de cargas concentradas, aberturas, bordas livres e lajes em balanço."
  };
}
function svgLajePlanta(r,st){
  const W=320,H=250; const k=Math.min(220/r.lx,170/r.ly); const w=r.lx*k, hh=r.ly*k, x=(W-w)/2, y=(H-hh)/2-6;
  const borda=(x1,y1,x2,y2,t)=> t==="engaste"? `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#2b1d12" stroke-width="5" stroke-dasharray="2 3"/>` : `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#2b1d12" stroke-width="2.2"/>`;
  let s=`<svg class="figure" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${DEFS}
   <rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="url(#gConc)" opacity=".55"/>
   ${borda(x,y,x,y+hh,st.be)}${borda(x+w,y,x+w,y+hh,st.bd)}${borda(x,y+hh,x+w,y+hh,st.bi)}${borda(x,y,x+w,y,st.bs)}`;
  const bx = r.umaDir? (r.dirPrinc==="x"? r.pos.bar : r.sec.bar) : r.ax.bar, by = r.umaDir? (r.dirPrinc==="y"? r.pos.bar : r.sec.bar) : r.ay.bar;
  s+=`<line x1="${x+8}" y1="${y+hh*0.62}" x2="${x+w-8}" y2="${y+hh*0.62}" stroke="#b3261e" stroke-width="2.4"/><text x="${x+w/2}" y="${y+hh*0.62-5}" font-size="10.5" font-weight="700" fill="#b3261e" text-anchor="middle">${txtBL(bx)}</text>`;
  s+=`<line x1="${x+w*0.3}" y1="${y+8}" x2="${x+w*0.3}" y2="${y+hh-8}" stroke="#1f5f8b" stroke-width="2.4"/><text x="${x+w*0.3+5}" y="${y+hh*0.3}" font-size="10.5" font-weight="700" fill="#1f5f8b">${txtBL(by)}</text>`;
  const neg=(lado,bar)=>{ if(!bar) return ""; const L=0.25*r.lmin*k;
    if(lado==="e") return `<line x1="${x-L}" y1="${y+hh*0.85}" x2="${x+L}" y2="${y+hh*0.85}" stroke="#7a1d16" stroke-width="2" stroke-dasharray="6 3"/>`;
    if(lado==="d") return `<line x1="${x+w-L}" y1="${y+hh*0.85}" x2="${x+w+L}" y2="${y+hh*0.85}" stroke="#7a1d16" stroke-width="2" stroke-dasharray="6 3"/>`;
    if(lado==="i") return `<line x1="${x+w*0.8}" y1="${y+hh-L}" x2="${x+w*0.8}" y2="${y+hh+L}" stroke="#7a1d16" stroke-width="2" stroke-dasharray="6 3"/>`;
    return `<line x1="${x+w*0.8}" y1="${y-L}" x2="${x+w*0.8}" y2="${y+L}" stroke="#7a1d16" stroke-width="2" stroke-dasharray="6 3"/>`; };
  const nX = r.umaDir? (r.dirPrinc==="x"?r.neg:null) : r.nxA, nY = r.umaDir? (r.dirPrinc==="y"?r.neg:null) : r.nyA;
  if(st.be==="engaste") s+=neg("e",nX&&nX.bar); if(st.bd==="engaste") s+=neg("d",nX&&nX.bar);
  if(st.bi==="engaste") s+=neg("i",nY&&nY.bar); if(st.bs==="engaste") s+=neg("s",nY&&nY.bar);
  s+=`${cota(x,y+hh+16,x+w,y+hh+16,`l<tspan font-size="8">x</tspan> = ${fmt(r.lx/1000,2)} m`,19)}<g transform="translate(${x+w+14},0)">${cota(0,y,0,y+hh,"")}</g>
   <text x="${x+w+19}" y="${y+hh/2}" font-size="11" font-weight="600" dominant-baseline="middle">l<tspan font-size="8">y</tspan></text>
   <text x="${W/2}" y="11" font-size="10.5" fill="#7b6a5a" text-anchor="middle">Planta – h = ${fmt(r.h/10,0)} cm · traço grosso tracejado = engaste</text></svg>`;
  return s;
}

/* ---------------------------------------------------------------------
   LAJE TRELIÇADA (nervurada unidirecional com vigotas treliçadas)
   --------------------------------------------------------------------- */
const TRELICAS = ["TR08644","TR12645","TR16745","TR20745","TR25856"];
function decodTrel(c){ const s=String(c||"").replace(/\D/g,""); if(s.length<5) return null; const dm={3:3.4,4:4.2,5:5,6:6,7:7,8:8,9:9.5,1:10};
  const h=+s.slice(0,2); const sup=dm[s[2]], dia=dm[s[3]], inf=dm[s[4]]; if(!(h>0&&sup&&dia&&inf)) return null; return {cod:"TR"+s.slice(0,5),h:h*10,sup,dia,inf}; }
function calcLajeTrel(st){
  const mc=matConc(st); const L=num(st.L)*1000; if(!(L>0)) return {err:"Informe o vão das vigotas (em metros)."};
  const he=num(st.he)*10, hf=num(st.hf)*10, ie=num(st.ie)*10, bw=num(st.bw)*10;
  if(!(he>0&&hf>0&&ie>0&&bw>0)) return {err:"Informe enchimento, capa, intereixo e largura da nervura."};
  if(ie<=bw) return {err:"O intereixo precisa ser maior que a largura da nervura."};
  if(ie>650) return {err:"Intereixo acima de 65 cm: a NBR 6118 pede que as nervuras sejam verificadas como vigas (fora do escopo deste cálculo)."};
  const h=he+hf; const cobInf=Math.max(15,(mc.caa[3]||25)-5), cobSup=(mc.caa[3]||25);
  let tr = st.trel==="auto"||!st.trel ? null : decodTrel(st.trel);
  if(!tr){ const cand=TRELICAS.map(decodTrel).filter(t=>t.h<=he+1e-6).sort((a,b)=>b.h-a.h); tr=cand[0]||decodTrel(TRELICAS[0]); }
  if(tr.h>h-cobSup) return {err:`A treliça ${tr.cod} (${fmt(tr.h/10,0)} cm) não cabe na laje de ${fmt(h/10,0)} cm.`};
  const vinc=st.vincT||"aa"; const F = vinc==="ee"? faixa("engaste","engaste") : vinc==="ea"? faixa("engaste","apoio") : faixa("apoio","apoio");
  const aEf = vinc==="ee"?0.6*L : vinc==="ea"?0.75*L : L;
  const b1=Math.min(0.1*aEf,(ie-bw)/2), bf=Math.min(ie,bw+2*b1);
  const gr=nz(st.grev), ga=nz(st.galv), q=nz(st.q); const gg=num(st.gg)||1.4, gq=num(st.gq)||1.4, psi2=usoDe(st.uso)[4], lim=num(st.flim)||250, t0=num(st.t0)||1;
  const gEnch = st.ench==="eps"? 0.2 : 6.0; // kN/m³ equivalentes do bloco
  const ppC = CON.peso*(hf/1000 + (bw*he)/(ie*1000)); const ppE = gEnch*he/1000*(ie-bw)/ie; const pp=ppC+ppE;
  const g=pp+gr+ga, p=gg*g+gq*q, pqp=g+psi2*q; // kN/m²
  const pr = KNM2(p)*ie, prq=KNM2(pqp)*ie; // N/mm por nervura
  const Mp=F.mp*pr*L*L, Mn=F.mn*pr*L*L, Vd=Math.max(...F.v)*pr*L;
  // ---- flexão positiva (seção T)
  const d=h-cobInf-tr.inf/2; const fyd60=600/1.15; const AsTr=2*areaBar(tr.inf); const AsTrEq=AsTr*fyd60/mc.fyd;
  let y=d-Math.sqrt(Math.max(0,d*d-2*Mp/(mc.scd*bf))), AsNec, Tsec=false, Mf=0;
  if(y<=hf){ AsNec=mc.scd*bf*y/mc.fyd; } else { Tsec=true; Mf=mc.scd*(bf-bw)*hf*(d-hf/2); const M2=Mp-Mf; y=d-Math.sqrt(Math.max(0,d*d-2*M2/(mc.scd*bw))); AsNec=(mc.scd*(bf-bw)*hf+mc.scd*bw*y)/mc.fyd; }
  const xd=y/0.8/d; const Asmin=CON.rhoMin[mc.fck]/100*(bw*he+bf*hf);
  const AsReq=Math.max(AsNec,Asmin);
  let adic=null; if(AsReq>AsTrEq+1e-6){ const falta=AsReq-AsTrEq; for(const phi of [6.3,8,10,12.5,16]) for(const n of [1,2]){ const a=n*areaBar(phi); if(a>=falta-1e-6 && (!adic||a<adic.area)) adic={phi,n,area:a}; } }
  const AsProv=AsTrEq+(adic?adic.area:0); const MRd = (()=>{ const T=AsProv*mc.fyd; const yy=T/(mc.scd*bf); if(yy<=hf) return T*(d-yy/2); const Cf=mc.scd*(bf-bw)*hf; const y2=(T-Cf)/(mc.scd*bw); return Cf*(d-hf/2)+mc.scd*bw*y2*(d-y2/2); })();
  // ---- negativo (compressão na nervura)
  let neg=null;
  if(Mn>0){ const dn=h-cobSup-5; const rr=dimFlexao(Mn,bw,dn,0,mc); const AsN=Math.max(rr.As,CON.rhoMin[mc.fck]/100*bw*h); const porM=AsN*1000/ie; neg={...rr,d:dn,M:Mn,As:rr.As,Asc:AsN,porM,bar:barrasLaje(porM,h,200,[6.3,8,10,12.5,16]),Asmin:CON.rhoMin[mc.fck]/100*bw*h}; }
  // ---- cisalhamento (como laje: intereixo ≤ 65 cm)
  const v=VRd1Laje(mc,bw,d,AsTr+(adic?adic.area:0));
  // ---- capa
  const hfMin=Math.max(40,(ie-bw)/15);
  const AsCapa=Math.max(90, 0.2*AsProv*1000/ie*0); const capaBar={phi:5,s:Math.min(200,Math.floor(1000*areaBar(5)/AsCapa/10)*10)}; capaBar.area=1000*areaBar(5)/capaBar.s;
  // ---- flecha (seção T, Branson com α = 1,2)
  const A1=bf*hf, A2=bw*he, yc=(A1*hf/2+A2*(hf+he/2))/(A1+A2);
  const Ic=bf*hf**3/12+A1*(yc-hf/2)**2+bw*he**3/12+A2*(hf+he/2-yc)**2; const yt=h-yc;
  const Mr=1.2*mc.fctm*Ic/yt; const ae=CON.Es/mc.Ecs; const As2=AsTr*1+(adic?adic.area:0);
  let x2=(-ae*As2+Math.sqrt((ae*As2)**2+2*bf*ae*As2*d))/bf, I2;
  if(x2<=hf) I2=bf*x2**3/3+ae*As2*(d-x2)**2; else { const a=bw/2, bq=(bf-bw)*hf+ae*As2, cq=-((bf-bw)*hf*hf/2+ae*As2*d); x2=(-bq+Math.sqrt(bq*bq-4*a*cq))/(2*a); I2=bw*x2**3/3+(bf-bw)*hf**3/12+(bf-bw)*hf*(x2-hf/2)**2+ae*As2*(d-x2)**2; }
  const Ma=F.mp*prq*L*L; const rr=Ma>0?Mr/Ma:1; const Ieq=Ma<=Mr?Ic:Math.min(Ic,rr**3*Ic+(1-rr**3)*I2);
  const ui=F.c*prq*L**4/(mc.Ecs*Ieq), af=2-xiT(t0), u=ui*(1+af), ulim=L/lim;
  // ---- verificações
  const chk=[];
  chk.push({t:"Espessura da capa", util:hfMin/hf, det:`h<sub>f</sub> = ${fmt(hf/10,1)} cm ≥ máx(4 cm; (i<sub>e</sub> − b<sub>w</sub>)/15 = ${fmt((ie-bw)/150,1)} cm) (item 13.2.4.2)`});
  chk.push({t:"Flexão – momento positivo (seção T)", util:(xd>0.45?9:AsReq/AsProv), det:`M<sub>d</sub> = ${fmt(Mp/1e6,2)} kN·m por nervura · M<sub>Rd</sub> = ${fmt(MRd/1e6,2)} kN·m · b<sub>f</sub> = ${fmt(bf/10,0)} cm · A<sub>s,nec</sub> = ${cm2(AsReq)} · treliça ${tr.cod} (2 φ ${fmt(tr.inf,1)} CA-60 ≈ ${cm2(AsTrEq)} em CA-50)${adic?` + <b>${adic.n} φ ${fmt(adic.phi,1)}</b> adicionais`:""}${xd>0.45?" · <b>x/d > 0,45</b>":""}`});
  if(neg) chk.push({t:"Flexão – momento negativo (nervura comprimida)", util: neg.dupla?9:(neg.bar? neg.porM/neg.bar.area : 9), det:`M<sub>d</sub> = ${fmt(Mn/1e6,2)} kN·m por nervura · x/d = ${fmt(neg.xd,2)} · A<sub>s</sub> = ${cm2m(neg.porM)} → ${txtBL(neg.bar)} na capa${neg.dupla?" · <b>x/d > 0,45: alargue a nervura ou faça faixa maciça junto ao apoio</b>":""}`});
  chk.push({t:"Cisalhamento na nervura (V<sub>Rd1</sub>, i<sub>e</sub> ≤ 65 cm)", util:Vd/v.VRd1, det:`V<sub>Sd</sub> = ${fmt(Vd/1000,2)} kN · V<sub>Rd1</sub> = ${fmt(v.VRd1/1000,2)} kN por nervura`});
  chk.push({t:"Flecha (combinação quase permanente, com fluência)", util:u/ulim, det:`u = ${fmt(u,1)} mm · limite L/${lim} = ${fmt(ulim,1)} mm${u>ulim?" · pode-se prever contraflecha ou aumentar a altura":""}`});
  const ok=chk.every(c=>c.util<=1);
  const r={tipo:"laje",trel:true,ok,chk,mc,L,h,he,hf,ie,bw,bf,tr,adic,AsTr,AsTrEq,AsReq,AsProv,MRd,Mp,Mn,Vd,v,neg,pp,ppC,ppE,g,p,pqp,u,ui,af,ulim,Ic,I2,Ieq,Mr,Ma,d,xd,Tsec,capaBar,F,vinc,hfMin};
  // ---- memória
  const mem=[secConcreto(mc)];
  mem.push(SEC("Geometria e cargas", eqs(`h = ${fmt(he/10,0)} + ${fmt(hf/10,0)} = <b>${fmt(h/10,0)} cm</b> · intereixo ${fmt(ie/10,0)} cm · nervura ${fmt(bw/10,0)} cm · ${st.ench==="eps"?"EPS":"lajota cerâmica"}`, `peso próprio ${fmt(pp,2)} kN/m² · g = ${fmt(g,2)} kN/m² · q = ${fmt(q,2)} kN/m² · p<sub>d</sub> = ${fmt(p,2)} kN/m²`),
    [ P("Peso próprio do concreto","g<sub>c</sub> = 25·(h<sub>f</sub> + b<sub>w</sub>·h<sub>e</sub>/i<sub>e</sub>)",`g<sub>c</sub> = 25 × (${fmt(hf/1000,3)} + ${fmt(bw/1000,3)} × ${fmt(he/1000,3)} / ${fmt(ie/1000,3)})`,`g<sub>c</sub> = ${fmt(ppC,2)} kN/m²`),
      P("Peso do enchimento",`g<sub>e</sub> = γ<sub>e</sub>·h<sub>e</sub>·(i<sub>e</sub> − b<sub>w</sub>)/i<sub>e</sub>, γ<sub>e</sub> ≈ ${fmt(gEnch,1)} kN/m³ (${st.ench==="eps"?"EPS":"bloco cerâmico vazado"})`,"",`g<sub>e</sub> = ${fmt(ppE,2)} kN/m²`,"valor médio adotado – confira com o fabricante"),
      P("Carga de cálculo por nervura","p<sub>d,n</sub> = p<sub>d</sub> · i<sub>e</sub>",`p<sub>d,n</sub> = ${fmt(p,2)} × ${fmt(ie/1000,2)}`,`p<sub>d,n</sub> = ${fmt(pr,2)} kN/m`),
      P("Momento positivo",`M<sub>d</sub><sup>+</sup> = ${F.mpT}·p<sub>d,n</sub>·L²`,`M<sub>d</sub><sup>+</sup> = ${F.mpT} × ${fmt(pr,2)} × ${fmt(L/1000,2)}²`,`M<sub>d</sub><sup>+</sup> = ${fmt(Mp/1e6,2)} kN·m`) ]));
  mem.push(SEC("Flexão positiva – seção T", eqs(`b<sub>f</sub> = ${fmt(bf/10,1)} cm · d = ${fmt(d,0)} mm · ${Tsec?"linha neutra na nervura":"linha neutra na capa"} · x/d = ${fmt(xd,3)}`, `A<sub>s,nec</sub> = ${cm2(AsReq)} · fornecido: treliça ${tr.cod}${adic?` + ${adic.n} φ ${fmt(adic.phi,1)}`:""} = ${cm2(AsProv)} (equivalente CA-50)`),
    [ P("Largura colaborante da mesa","b<sub>f</sub> = b<sub>w</sub> + 2·b<sub>1</sub>, b<sub>1</sub> ≤ 0,1·a e ≤ (i<sub>e</sub> − b<sub>w</sub>)/2",`a = ${fmt(aEf/1000,2)} m · b<sub>1</sub> = ${fmt(b1/10,1)} cm`,`b<sub>f</sub> = ${fmt(bf/10,1)} cm`,"item 14.6.2.2"),
      P("Altura útil","d = h − c − φ<sub>inf</sub>/2",`d = ${fmt(h,0)} − ${cobInf} − ${fmt(tr.inf/2,1)}`,`d = ${fmt(d,0)} mm`,"cobrimento da vigota pré-moldada com Δc = 5 mm (item 7.4.7.4)"),
      P("Profundidade do bloco comprimido","y = d − √(d² − 2·M<sub>d</sub>/(σ<sub>cd</sub>·b<sub>f</sub>))",`σ<sub>cd</sub> = ${MPa(mc.scd)}`,`y = ${fmt(y,1)} mm ${y<=hf?"≤":">"} h<sub>f</sub> = ${fmt(hf,0)} mm`),
      P("Armadura da treliça (banzo inferior)","A<sub>s,tr</sub> = 2·π·φ²/4 (CA-60), equivalente em CA-50 = A<sub>s,tr</sub>·f<sub>yd,60</sub>/f<sub>yd,50</sub>",`2 φ ${fmt(tr.inf,1)} → ${cm2(AsTr)} × 521,7/434,8`,`${cm2(AsTrEq)}`,"NBR 14859-2 (treliças)"),
      P("Armadura adicional",`A<sub>s,ad</sub> = A<sub>s,nec</sub> − A<sub>s,tr,eq</sub>`,`${cm2(AsReq)} − ${cm2(AsTrEq)}`,adic?`${adic.n} φ ${fmt(adic.phi,1)} (${cm2(adic.area)}) por vigota`:"não precisa") ]));
  if(neg) mem.push(SEC("Momento negativo", eqs(`M<sub>d</sub><sup>−</sup> = ${fmt(Mn/1e6,2)} kN·m por nervura · ${txtBL(neg.bar)} na capa`), passosFlex("Negativo (largura b<sub>w</sub> comprimida)",{...neg,As:neg.As*1000/ie,Asmin:neg.Asmin*1000/ie,Asc:neg.porM,M:Mn*1000/ie})));
  mem.push(SEC("Cisalhamento", eqs(`V<sub>Sd</sub> = ${fmt(Vd/1000,2)} kN ≤ V<sub>Rd1</sub> = ${fmt(v.VRd1/1000,2)} kN por nervura`),
    [ P("Força cortante",`V<sub>Sd</sub> = ${fmt(Math.max(...F.v),3)}·p<sub>d,n</sub>·L`,"",`V<sub>Sd</sub> = ${fmt(Vd/1000,2)} kN`),
      P("Resistência (laje nervurada com i<sub>e</sub> ≤ 65 cm verificada como laje)","V<sub>Rd1</sub> = τ<sub>Rd</sub>·k·(1,2 + 40·ρ<sub>1</sub>)·b<sub>w</sub>·d",`τ<sub>Rd</sub> = ${MPa(v.tRd)} · k = ${fmt(v.k,3)} · ρ<sub>1</sub> = ${fmt(v.rho*100,3)}%`,`V<sub>Rd1</sub> = ${fmt(v.VRd1/1000,2)} kN`,"itens 13.2.4.2 e 19.4.1") ]));
  mem.push(SEC("Flecha (ELS)", eqs(`u = ${fmt(u,1)} mm ≤ L/${lim} = ${fmt(ulim,1)} mm ${u<=ulim?"✓":"✗"}`),
    [ P("Inércia bruta da seção T","I<sub>c</sub> (mesa + nervura, centro de gravidade a "+fmt(yc/10,1)+" cm do topo)","",`I<sub>c</sub> = ${cm4(Ic)} · M<sub>r</sub> = 1,2·f<sub>ct,m</sub>·I<sub>c</sub>/y<sub>t</sub> = ${fmt(Mr/1e6,2)} kN·m`),
      P("Inércia equivalente (Branson)","I<sub>eq</sub> = (M<sub>r</sub>/M<sub>a</sub>)³·I<sub>c</sub> + [1 − (M<sub>r</sub>/M<sub>a</sub>)³]·I<sub>II</sub>",`M<sub>a</sub> = ${fmt(Ma/1e6,2)} kN·m · I<sub>II</sub> = ${cm4(I2)}`,`I<sub>eq</sub> = ${cm4(Ieq)}`),
      P("Flecha total",`u = ${F.cT}·p<sub>qp,n</sub>·L⁴/(E<sub>cs</sub>·I<sub>eq</sub>)·(1 + α<sub>f</sub>)`,`u<sub>i</sub> = ${fmt(ui,2)} mm · α<sub>f</sub> = ${fmt(af,3)}`,`u = ${fmt(u,2)} mm`) ]));
  r.mem=mem;
  // materiais
  const larg=num(st.larg)*1000; const nV = larg>0? Math.ceil(larg/ie) : null; const A=larg>0? L*larg/1e6 : null;
  const consumo=(hf/1000+(bw*he)/(ie*1000)); // m³/m²
  const kg=[];
  if(nV){ if(adic) kg.push({nome:"Barras adicionais nas vigotas",phi:adic.phi,n:adic.n*nV,comp:L/1000,m:adic.n*nV*L/1000,kg:adic.n*nV*L/1000*kgPhi(adic.phi)});
    kg.push({nome:"Capa: distribuição nas duas direções",phi:5,n:Math.ceil(larg/capaBar.s)+Math.ceil(L/capaBar.s),comp:0,m:(Math.ceil(larg/capaBar.s)+1)*L/1000+(Math.ceil(L/capaBar.s)+1)*larg/1000,kg:((Math.ceil(larg/capaBar.s)+1)*L/1000+(Math.ceil(L/capaBar.s)+1)*larg/1000)*kgPhi(5)});
    if(neg&&neg.bar){ const nb=vinc==="ee"?2:1; const n=Math.ceil(larg/neg.bar.s)+1; const c=0.5*L+0.2*1000; kg.push({nome:"Negativa na capa",phi:neg.bar.phi,n:n*nb,comp:c/1000,m:n*nb*c/1000,kg:n*nb*c/1000*kgPhi(neg.bar.phi)}); } }
  r.mat={concreto:A?A*consumo:null, consumo, forma:null, barras:kg, extra: nV? [["Vigotas treliçadas",`${nV} × ${fmt(L/1000,2)} m (${tr.cod})`],["Treliça (total)",`${fmt(nV*L/1000,1)} m`],[st.ench==="eps"?"Blocos de EPS":"Lajotas cerâmicas (20 cm)",st.ench==="eps"?`${fmt((nV)*L/1000,1)} m lineares de enchimento`:`≈ ${Math.ceil(L/200)*nV} peças`],["Área da laje",`${fmt(A,2)} m²`]] : [["Consumo de concreto",`${fmt(consumo,3)} m³ por m² de laje`],["Quantidades","Informe a largura da laje para calcular as vigotas e os materiais"]]};
  r.det={kind:"lajeT"};
  const vincTxt={aa:"apoiada nos dois lados",ea:"engastada de um lado",ee:"engastada nos dois lados"}[vinc];
  r.gen={ titulo:"Laje treliçada", tituloRel:"MEMÓRIA DE CÁLCULO – LAJE TRELIÇADA (VIGOTAS PRÉ-MOLDADAS)", norma:"NBR 6118:2023 · NBR 14859 · NBR 6120",
    status:[ok?"A laje treliçada atende às verificações":"A laje treliçada NÃO atende", ok?`H${fmt(h/10,0)} (${fmt(he/10,0)} + ${fmt(hf/10,0)}) com ${tr.cod}${adic?` + ${adic.n} φ ${fmt(adic.phi,1)} por vigota`:""}.`:"Aumente a altura do enchimento, reduza o intereixo ou o vão, ou acrescente barras."],
    kpis:[["Altura",`H${fmt(h/10,0)}`,`${fmt(he/10,0)} + ${fmt(hf/10,0)} cm`],["Treliça",tr.cod.replace("TR","TR "),adic?`+ ${adic.n} φ ${fmt(adic.phi,1)}`:"sem adicional"],["Flecha",fmt(u,1),`mm (lim ${fmt(ulim,1)})`]],
    cards:[`<div class="card"><h2>Seção da nervura</h2>${svgNervura(r)}<p class="note">Capa: φ 5,0 c/ ${fmt(capaBar.s/10,0)} cm nas duas direções (tela soldada equivalente). ${neg?`Negativa na capa: <b>${txtBL(neg.bar)}</b>, com 0,25·L para cada lado do apoio.`:""} Escore as vigotas conforme o fabricante; a contraflecha usual é de L/300 a L/500.</p></div>`],
    figs:[{t:"Seção da nervura",svg:svgNervura(r),half:true}],
    kp:[["Laje",`H${fmt(h/10,0)} · intereixo ${fmt(ie/10,0)} cm · ${st.ench==="eps"?"EPS":"lajota cerâmica"}`],["Vigota",`${tr.cod}${adic?` + ${adic.n} φ ${fmt(adic.phi,1)} CA-50`:""}`],["M<sub>d</sub> × M<sub>Rd</sub> por nervura",`${fmt(Mp/1e6,2)} × ${fmt(MRd/1e6,2)} kN·m`],["Flecha",`${fmt(u,1)} mm (lim. ${fmt(ulim,1)})`]],
    entradas:[["Vão das vigotas",`${esc(st.L)} m · ${vincTxt}`],["Seção",`enchimento ${esc(st.he)} cm · capa ${esc(st.hf)} cm · intereixo ${esc(st.ie)} cm · nervura ${esc(st.bw)} cm`],["Treliça",st.trel==="auto"||!st.trel?`automática (${tr.cod})`:esc(st.trel)],["Cargas",`revestimento ${esc(st.grev)} kN/m² · paredes ${esc(st.galv)} kN/m² · q = ${esc(st.q)} kN/m²`],["Coeficientes",`γ<sub>g</sub> = ${esc(st.gg)} · γ<sub>q</sub> = ${esc(st.gq)}`],["Concreto",`C${st.fck} · CAA ${st.caa}`]],
    nota:"Laje nervurada unidirecional com vigotas treliçadas (NBR 14859) e capa moldada no local. Nervura calculada como viga T com largura colaborante; cortante como laje (intereixo ≤ 65 cm, item 13.2.4.2); flecha com Branson (α = 1,2) e fluência. O banzo inferior da treliça (CA-60) entra como armadura. Não inclui: nervuras transversais, cargas concentradas e escoramento – siga o fabricante das vigotas."};
  return r;
}
function svgNervura(r){
  const W=300,H=200; const k=Math.min(240/r.ie,130/r.h); const w=r.ie*k, x=(W-w)/2, y=40, hf=r.hf*k, he=r.he*k, bw=r.bw*k, cx=W/2;
  let s=`<svg class="figure" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${DEFS}
   <path d="M${x} ${y} H${x+w} V${y+hf} H${cx+bw/2} V${y+hf+he} H${cx-bw/2} V${y+hf} H${x} Z" fill="url(#gConc)" stroke="#5c6066" stroke-width="1.8"/>
   <rect x="${x+2}" y="${y+hf+2}" width="${cx-bw/2-x-4}" height="${he-4}" fill="${r.trel&&r.ppE<0.3?"#f3f0e6":"#d9a07a"}" stroke="#8a6b45" stroke-dasharray="3 2"/>
   <rect x="${cx+bw/2+2}" y="${y+hf+2}" width="${x+w-cx-bw/2-4}" height="${he-4}" fill="${r.trel&&r.ppE<0.3?"#f3f0e6":"#d9a07a"}" stroke="#8a6b45" stroke-dasharray="3 2"/>
   <line x1="${x+4}" y1="${y+hf/2}" x2="${x+w-4}" y2="${y+hf/2}" stroke="#1f5f8b" stroke-width="1.5" stroke-dasharray="4 3"/>`;
  const ht=r.tr.h*k, yb=y+hf+he-5;
  s+=`<path d="M${cx-bw/3} ${yb} L${cx} ${yb-ht+6} L${cx+bw/3} ${yb}" fill="none" stroke="#7a1d16" stroke-width="1.6"/>
   <circle cx="${cx}" cy="${yb-ht+6}" r="3" fill="#b3261e"/><circle cx="${cx-bw/3}" cy="${yb}" r="2.6" fill="#b3261e"/><circle cx="${cx+bw/3}" cy="${yb}" r="2.6" fill="#b3261e"/>
   ${r.adic?`<circle cx="${cx}" cy="${yb}" r="3.2" fill="#2e7d4f"/>`:""}
   ${cota(x,y+hf+he+16,x+w,y+hf+he+16,`intereixo ${fmt(r.ie/10,0)}`,19)}
   <g transform="translate(${x+w+10},0)">${cota(0,y,0,y+hf+he,"")}</g><text x="${x+w-2}" y="${y-8}" font-size="11" font-weight="600" text-anchor="end">H${fmt(r.h/10,0)} = ${fmt(r.he/10,0)} + ${fmt(r.hf/10,0)}</text>
   <text x="${x}" y="${y-8}" font-size="10.5" fill="#7a1d16" font-weight="700">${r.tr.cod}${r.adic?` + ${r.adic.n} φ ${fmt(r.adic.phi,1)}`:""}</text></svg>`;
  return s;
}
function calcLaje(st){
  if(st.tipo!=="tre") return calcLajeMacica(st);
  if(st.he!=="auto") return calcLajeTrel(st);
  let r=null; for(const he of ["7","8","12","16","20","25"]){ const x=calcLajeTrel(Object.assign({},st,{he})); if(x.err) continue; r=x; if(x.ok) break; }
  if(!r) return calcLajeTrel(Object.assign({},st,{he:"12"}));
  r.heAuto=true; if(r.gen){ r.gen.status=[r.gen.status[0], `Enchimento de ${fmt(r.he/10,0)} cm escolhido pelo app (o menor que passa). `+r.gen.status[1]]; r.gen.entradas=r.gen.entradas.map(e=>e[0]==="Seção"? [e[0], e[1].replace(/^enchimento ([^ ]+) cm/,"enchimento $1 cm (automático)")] : e); }
  return r;
}

/* ---------------------------------------------------------------------
   ESCADA – lance armado longitudinalmente, com patamar opcional
   --------------------------------------------------------------------- */
function calcEscada(st){
  const mc=matConc(st); mc.cob=(mc.caa[3]||25);
  const L=num(st.L)*1000, Hd=num(st.H)*1000, lp=Math.max(0,nz(st.lp)*1000), larg=num(st.b)*1000;
  if(!(L>0&&Hd>0)) return {err:"Informe o comprimento horizontal do lance e o desnível."};
  const n=Math.max(2,Math.round(Hd/175)); const e=Hd/n, piso=L/(n-1); const bl=2*e+piso; const alfa=Math.atan(Hd/L), ca=Math.cos(alfa);
  const gr=nz(st.grev), q=nz(st.q), gg=num(st.gg)||1.4, gq=num(st.gq)||1.4, psi2=usoDe(st.uso)[4], lim=num(st.flim)||250, t0=num(st.t0)||1;
  const Lt=L+lp; const auto=!(num(st.h)>0);
  const tenta=h=>{
    const gL = CON.peso*(h/ca+e/2)/1000 + gr, gP = CON.peso*h/1000 + gr; // kN/m² na projeção horizontal
    const pL=gg*gL+gq*q, pP=gg*gP+gq*q, qL=gL+psi2*q, qP=gP+psi2*q;
    // viga biapoiada com carga por trechos (lance em [0,L] e patamar em [L,Lt] se posPat=fim; senão invertido)
    const trechos = lp>0? (st.posPat==="ini"? [[0,lp,"P"],[lp,Lt,"L"]] : [[0,L,"L"],[L,Lt,"P"]]) : [[0,L,"L"]];
    const esf=(cL,cP)=>{ const ws=trechos.map(t=>({a:t[0],b:t[1],w:KNM2(t[2]==="L"?cL:cP)*1000})); const W=ws.reduce((s,t)=>s+t.w*(t.b-t.a),0); const Mo=ws.reduce((s,t)=>s+t.w*(t.b-t.a)*(t.a+t.b)/2,0);
      const RB=Mo/Lt, RA=W-RB; let Mmax=0; for(let i=0;i<=200;i++){ const x=Lt*i/200; let M=RA*x; ws.forEach(t=>{ if(x>t.a){ const l=Math.min(x,t.b)-t.a; M-=t.w*l*(x-t.a-l/2); } }); if(M>Mmax) Mmax=M; } return {RA,RB,W,Mmax}; };
    const Ed=esf(pL,pP), Eq=esf(qL,qP);
    const c=mc.cob, d=h-c-5; const Asm=CON.rhoMin[mc.fck]/100*1000*h;
    const pos=armSecao(mc,Ed.Mmax,d,h,Asm,Math.min(2*h,200)); const dist=Math.max(0.2*pos.Asc,90,0.5*Asm); const sec={As:dist,bar:barrasLaje(dist,h,330)};
    const v=VRd1Laje(mc,1000,d,pos.bar?pos.bar.area:pos.Asc); const Vd=Math.max(Ed.RA,Ed.RB);
    const peq=8*Eq.Mmax/(Lt*Lt); const fl=flechaFaixa(mc,h,d,pos.bar?pos.bar.area:pos.Asc,Eq.Mmax,5/384,peq,Lt,t0); fl.Ma=Eq.Mmax;
    const ulim=Lt/lim;
    const ok = !pos.dupla && pos.bar && pos.bar.area>=pos.Asc-1e-6 && Vd<=v.VRd1 && fl.u<=ulim && h>=80;
    return {h,gL,gP,pL,pP,qL,qP,Ed,Eq,d,pos,sec,v,Vd,fl,ulim,ok,Asm};
  };
  let R; if(auto){ for(let h=80;h<=300;h+=10){ R=tenta(h); if(R.ok) break; } } else R=tenta(num(st.h)*10);
  const r={...R,tipo:"escada",mc,L,Hd,lp,Lt,n,e,piso,bl,alfa,auto,larg};
  const chk=[ {t:"Espessura mínima", util:80/r.h, det:`h = ${fmt(r.h/10,0)} cm ≥ 8 cm`},
    chkFlexao("Flexão – armadura longitudinal",r.pos),
    {t:"Cisalhamento sem estribos (V<sub>Rd1</sub>)", util:r.Vd/r.v.VRd1, det:`V<sub>Sd</sub> = ${fmt(r.Vd/1000,1)} kN/m · V<sub>Rd1</sub> = ${fmt(r.v.VRd1/1000,1)} kN/m`},
    {t:"Flecha (com fluência)", util:r.fl.u/r.ulim, det:`u = ${fmt(r.fl.u,1)} mm · limite = ${fmt(r.ulim,1)} mm`},
    {t:"Conforto dos degraus (Blondel 63 a 65 cm)", util: (bl>=620&&bl<=660)?0.8:1.0, det:`${n} espelhos de ${fmt(e/10,1)} cm e pisos de ${fmt(piso/10,1)} cm → 2e + p = ${fmt(bl/10,1)} cm${(bl<620||bl>660)?" (fora da faixa recomendada: ajuste o comprimento do lance)":""}`} ];
  r.chk=chk; r.ok=chk.slice(0,4).every(c=>c.util<=1);
  const mem=[secConcreto(mc)];
  mem.push(SEC("Geometria", eqs(`${n} degraus: espelho e = ${fmt(e/10,1)} cm · piso p = ${fmt(piso/10,1)} cm · 2e + p = ${fmt(bl/10,1)} cm · inclinação α = ${fmt(alfa*180/Math.PI,1)}°`),
    [ P("Número de espelhos","n = H / 17,5 cm (arredondado)",`n = ${fmt(Hd/10,0)} / 17,5`,`n = ${n} → e = ${fmt(e/10,2)} cm`),
      P("Piso","p = L / (n − 1)",`p = ${fmt(L/10,0)} / ${n-1}`,`p = ${fmt(piso/10,2)} cm`),
      P("Regra de Blondel","63 cm ≤ 2e + p ≤ 65 cm (conforto)",`2 × ${fmt(e/10,1)} + ${fmt(piso/10,1)}`,`${fmt(bl/10,1)} cm`) ]));
  mem.push(SEC("Cargas (projeção horizontal) e esforços", eqs(`lance: g = ${fmt(r.gL,2)} kN/m²${lp>0?` · patamar: g = ${fmt(r.gP,2)} kN/m²`:""} · q = ${fmt(q,2)} kN/m²`, `vão de cálculo ${fmt(Lt/1000,2)} m · M<sub>d</sub> = ${kNm_m(r.Ed.Mmax)} · V<sub>d</sub> = ${fmt(r.Vd/1000,2)} kN/m`),
    [ P("Peso próprio do lance (por m² em planta)","g = γ<sub>c</sub>·(h/cos α + e/2) + g<sub>rev</sub>",`g = 25 × (${fmt(r.h/1000,3)}/${fmt(ca,3)} + ${fmt(e/2000,3)}) + ${fmt(gr,2)}`,`g = ${fmt(r.gL,2)} kN/m²`),
      P("Momento máximo (viga biapoiada com carga por trechos)","M<sub>d</sub> = máx[R<sub>A</sub>·x − Σ p·(x − a)²/2]",`R<sub>A</sub> = ${fmt(r.Ed.RA/1000,2)} kN/m · R<sub>B</sub> = ${fmt(r.Ed.RB/1000,2)} kN/m`,`M<sub>d</sub> = ${kNm_m(r.Ed.Mmax)}`) ]));
  mem.push(SEC("Armaduras", eqs(`longitudinal: <b>${txtBL(r.pos.bar)}</b> · distribuição: <b>${txtBL(r.sec.bar)}</b>`), [ ...passosFlex("Armadura longitudinal",r.pos),
    P("Distribuição","A<sub>s,dist</sub> ≥ máx(0,2·A<sub>s</sub>; 0,9 cm²/m; 0,5·ρ<sub>mín</sub>·b·h)","",`${cm2m(r.sec.As)} → ${txtBL(r.sec.bar)}`,"Tabela 19.1") ]));
  mem.push(SEC("Cisalhamento e flecha", eqs(`V<sub>Sd</sub> = ${fmt(r.Vd/1000,1)} ≤ V<sub>Rd1</sub> = ${fmt(r.v.VRd1/1000,1)} kN/m · u = ${fmt(r.fl.u,1)} mm ≤ ${fmt(r.ulim,1)} mm`),
    [ P("V<sub>Rd1</sub>","V<sub>Rd1</sub> = τ<sub>Rd</sub>·k·(1,2 + 40·ρ<sub>1</sub>)·b·d",`τ<sub>Rd</sub> = ${MPa(r.v.tRd)} · k = ${fmt(r.v.k,3)} · ρ<sub>1</sub> = ${fmt(r.v.rho*100,3)}%`,`V<sub>Rd1</sub> = ${fmt(r.v.VRd1/1000,2)} kN/m`,"item 19.4.1"),
      P("Flecha (carga uniforme equivalente, Branson e fluência)","u = 5·p<sub>eq</sub>·L⁴/(384·E<sub>cs</sub>·I<sub>eq</sub>)·(1 + α<sub>f</sub>)",`I<sub>eq</sub> = ${cm4(r.fl.Ieq)}/m · α<sub>f</sub> = ${fmt(r.fl.af,3)}`,`u = ${fmt(r.fl.u,2)} mm`) ]));
  r.mem=mem;
  const Linc=L/ca; const V = larg>0? larg/1000*(Linc/1000*r.h/1000 + (n-1)*e*piso/2/1e6 + lp/1000*r.h/1000) : null;
  const kg=[]; if(larg>0){ const gx=2*(r.h-2*mc.cob); const comp=Linc+lp+gx+300; const nL=Math.ceil(larg/r.pos.bar.s)+1; kg.push({nome:"Longitudinal (com dobra na quebra)",phi:r.pos.bar.phi,n:nL,comp:comp/1000,m:nL*comp/1000,kg:nL*comp/1000*kgPhi(r.pos.bar.phi)});
    const nD=Math.ceil((Linc+lp)/r.sec.bar.s)+1; kg.push({nome:"Distribuição",phi:r.sec.bar.phi,n:nD,comp:(larg+gx)/1000,m:nD*(larg+gx)/1000,kg:nD*(larg+gx)/1000*kgPhi(r.sec.bar.phi)}); }
  r.mat={concreto:V, forma: larg>0? (Linc+lp)*larg/1e6 + n*e*larg/1e6 : null, barras:kg, extra: larg>0?[]:[["Quantidades","Informe a largura da escada para calcular os materiais"]]};
  r.det={kind:"escada"};
  r.gen={ titulo:"Escada", tituloRel:"MEMÓRIA DE CÁLCULO – ESCADA DE CONCRETO ARMADO (LANCE LONGITUDINAL)", norma:"NBR 6118:2023 · NBR 6120 · NBR 9077 (degraus)",
    status:[r.ok?"A escada atende às verificações":"A escada NÃO atende", r.ok?`Laje h = ${fmt(r.h/10,0)} cm${auto?" (a menor que passa)":""} · ${n} degraus de ${fmt(e/10,1)} × ${fmt(piso/10,1)} cm.`:"Aumente a espessura ou o f<sub>ck</sub>, ou reduza o vão."],
    kpis:[["Espessura",fmt(r.h/10,0),"cm"],["Degraus",String(n),`${fmt(e/10,1)} × ${fmt(piso/10,1)} cm`],["Flecha",fmt(r.fl.u,1),`mm (lim ${fmt(r.ulim,1)})`]],
    cards:[`<div class="card"><h2>Corte longitudinal</h2>${svgEscada(r,st)}<table class="props wide"><tr><td>Longitudinal</td><td><b>${txtBL(r.pos.bar)}</b></td></tr><tr><td>Distribuição</td><td><b>${txtBL(r.sec.bar)}</b></td></tr></table><p class="note">Na quebra entre lance e patamar (canto reentrante), as barras inferiores devem se cruzar e ancorar, nunca seguir dobradas pelo canto de dentro.</p></div>`],
    figs:[{t:"Corte longitudinal",svg:svgEscada(r,st)}],
    kp:[["Espessura",`h = ${fmt(r.h/10,0)} cm`],["Degraus",`${n} × (${fmt(e/10,1)} × ${fmt(piso/10,1)} cm)`],["Armaduras",`longitudinal ${txtBL(r.pos.bar)} · distribuição ${txtBL(r.sec.bar)}`],["Flecha",`${fmt(r.fl.u,1)} mm (lim. ${fmt(r.ulim,1)})`]],
    entradas:[["Lance",`L = ${esc(st.L)} m (horizontal) · desnível ${esc(st.H)} m · largura ${esc(st.b)} m`],["Patamar",lp>0?`${esc(st.lp)} m no ${st.posPat==="ini"?"início":"fim"}`:"sem patamar"],["Espessura",num(st.h)>0?esc(st.h)+" cm":"automática"],["Cargas",`revestimento ${esc(st.grev)} kN/m² · q = ${esc(st.q)} kN/m²`],["Concreto",`C${st.fck} · CAA ${st.caa}`]],
    nota:"Escada em laje armada longitudinalmente, biapoiada nas vigas do início e do fim do vão (projeção horizontal), com patamar opcional na mesma laje. Cargas por m² em planta; sobrecarga usual de escadas residenciais 2,5 kN/m² e de uso comum 3,0 kN/m² (NBR 6120 – confira o caso). Não inclui escadas em balanço, helicoidais, apoiadas em vigas laterais ou patamares apoiados em três lados."};
  return r;
}
function svgEscada(r,st){
  const W=340,H=230; const k=Math.min(280/r.Lt,150/(r.Hd+200)); const x0=(W-r.Lt*k)/2, yb=H-35;
  const inicioL = r.lp>0&&st.posPat==="ini"? r.lp : 0; const y0=yb, yT=yb-r.Hd*k;
  let pts=[]; const xs=x0+inicioL*k; pts.push([x0,y0]); if(inicioL>0) pts.push([xs,y0]);
  for(let i=0;i<r.n-1;i++){ const x=xs+i*r.piso*k, y=y0-(i+1)*r.e*k; pts.push([x,y+r.e*k]); pts.push([x,y]); }
  const xe=xs+r.L*k; pts.push([xe,yT]); if(r.lp>0&&st.posPat!=="ini") pts.push([xe+r.lp*k,yT]); else pts.push([xe,yT]);
  const hh=r.h*k/Math.cos(r.alfa);
  const top=pts.map((p,i)=>`${i?"L":"M"}${p[0]} ${p[1]}`).join(" ");
  const bot = `L${pts[pts.length-1][0]} ${yT+r.h*k} L${xe+ (r.lp>0&&st.posPat!=="ini"?0:0)} ${yT+r.h*k} L${xs} ${y0+hh*0.0+r.h*k} L${x0} ${y0+r.h*k} Z`;
  let s=`<svg class="figure" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${DEFS}<path d="${top} ${bot}" fill="url(#gConc)" stroke="#5c6066" stroke-width="1.6"/>
   <path d="M${x0+4} ${y0+r.h*k-4} L${xs} ${y0+r.h*k-4} L${xe} ${yT+r.h*k-4} L${pts[pts.length-1][0]-4} ${yT+r.h*k-4}" fill="none" stroke="#b3261e" stroke-width="2"/>
   ${pino(x0,y0+r.h*k)}${rolete(pts[pts.length-1][0],yT+r.h*k)}
   <text x="${W/2}" y="14" font-size="10.5" fill="#7b6a5a" text-anchor="middle">h = ${fmt(r.h/10,0)} cm · ${txtBL(r.pos.bar)} longitudinal</text>
   ${cota(x0,yb+24,x0+r.Lt*k,yb+24,`${fmt(r.Lt/1000,2)} m`,18)}</svg>`;
  return s;
}

/* ---------------------------------------------------------------------
   MURO DE ARRIMO DE CONCRETO ARMADO (flexão, em L invertido)
   --------------------------------------------------------------------- */
function calcMuro(st){
  const mc=matConc(st); const cob=CON.cobSolo[st.caa]||30; mc.cob=cob;
  const H=num(st.H)*1000; if(!(H>0)) return {err:"Informe a altura de terra a conter."};
  if(H>8000) return {err:"Altura acima de 8 m: use contrafortes ou outra solução (fora do escopo)."};
  const gs=num(st.gs)||18, phi=num(st.phi)||30, q=nz(st.q), sadm=num(st.sadm); if(!(sadm>0)) return {err:"Informe a tensão admissível do solo da base (kPa)."};
  if(phi<15||phi>45) return {err:"Ângulo de atrito fora da faixa usual (15° a 45°)."};
  const mu = num(st.mu)>0? num(st.mu) : Math.tan(2/3*phi*Math.PI/180);
  const FSt=num(st.fst)||2.0, FSd=num(st.fsd)||1.5;
  const Ka=Math.tan((45-phi/2)*Math.PI/180)**2;
  const tt=(num(st.tt)||20)*10;
  const tenta=(tb,hb)=>{
  if(tb<tt) tb=tt;
  const est=(B,tp)=>{
    const Ht=H+hb, heel=B-tp-tb; if(heel<0) return null;
    const g=v=>v/1e6*25; // área (mm²) → kN/m
    const Wr=g(tt*H), xr=tp+tb-tt/2, Wt=g((tb-tt)*H/2), xt=tp+2/3*(tb-tt), Wb=g(B*hb), xb=B/2, Ws=gs*H/1000*heel/1000, xs=tp+tb+heel/2, Wq=q*heel/1000;
    const V=Wr+Wt+Wb+Ws, Mr=(Wr*xr+Wt*xt+Wb*xb+Ws*xs)/1000; // kN, kN·m
    const E1=0.5*gs*Ka*(Ht/1000)**2, E2=q*Ka*Ht/1000, Eh=E1+E2, Mo=E1*Ht/3000+E2*Ht/2000;
    const FSt0=Mr/Mo, FSd0=mu*V/Eh;
    const N=V+Wq, Mrq=Mr+Wq*xs/1000; const xR=(Mrq-Mo)/N; const e=B/2000-xR; const Bm=B/1000;
    let smax, smin; if(Math.abs(e)<=Bm/6){ smax=N/Bm*(1+6*Math.abs(e)/Bm); smin=N/Bm*(1-6*Math.abs(e)/Bm); } else { smax= xR>0? 2*N/(3*Math.min(xR,Bm-xR)) : Infinity; smin=0; }
    return {B,tp,heel,Ht,Wr,Wt,Wb,Ws,Wq,V,Mr,E1,E2,Eh,Mo,FSt:FSt0,FSd:FSd0,N,e,smax,smin,xR,ok: FSt0>=FSt && FSd0>=FSd && smax<=sadm && Math.abs(e)<=Bm/6};
  };
  let G; const auto=!(num(st.B)>0);
  if(auto){ busB: for(let B=Math.max(ceil5mm(0.4*(H+hb)),tb+300); B<=4*H; B+=50){ const tps= num(st.tp)>0? [num(st.tp)*10] : [0.25,0.15,0.33,0.1,0.2,0.3,0.05].map(f=>Math.max(0,Math.round(f*B/50)*50)); for(const tp of tps){ const g2=est(B,Math.min(tp,B-tb)); if(!g2) continue; G=g2; if(g2.ok) break busB; } } }
  else { const B=num(st.B)*10, tp=num(st.tp)>0? num(st.tp)*10 : Math.max(0,ceil5mm(B/3)-50); if(B<tb) return {err:"A base precisa ser maior que a espessura do muro."}; G=est(B,Math.min(tp,B-tb)); }
  if(!G) return {err:"Não foi possível montar a geometria: confira a base, a ponta e as espessuras."};
  // ---- estrutura (γf = 1,4)
  const Asm=t=>CON.rhoMin[mc.fck]/100*1000*t;
  const Mf=1.4*(gs*Ka*(H/1000)**3/6+q*Ka*(H/1000)**2/2)*1e6, Vf=1.4*(gs*Ka*(H/1000)**2/2+q*Ka*H/1000)*1000;
  const fuste=armSecao(mc,Mf,tb-cob-5,tb,Asm(tb),200,[8,10,12.5,16,20]);
  const vF=VRd1Laje(mc,1000,fuste.d,fuste.bar?fuste.bar.area:fuste.Asc);
  const wHeel=gs*H/1000+25*hb/1000+q; const Bm=G.B/1000, lt=G.heel/1000, lp=G.tp/1000;
  const sT= Math.abs(G.e)<=Bm/6? G.N/Bm*(1+6*G.e/Bm) : (G.e>0? G.smax:0), sH= Math.abs(G.e)<=Bm/6? G.N/Bm*(1-6*G.e/Bm) : (G.e>0? 0:G.smax); // σ na ponta e no fim do talão
  const Mh=1.4*Math.max(0, wHeel*lt*lt/2 - (sH*lt*lt/2 - (sH-sT)*lt**3/(3*Bm)))*1e6, Vh=1.4*Math.max(0, wHeel*lt - (sH*lt - (sH-sT)*lt*lt/(2*Bm)))*1000;
  const talao=armSecao(mc,Mh,hb-cob-5,hb,Asm(hb),200,[8,10,12.5,16,20]);
  const wb=25*hb/1000, sF=sT+(sH-sT)*lp/Bm; const Mt=1.4*Math.max(0,(sT-wb)*lp*lp/2+(sF-sT)*lp*lp/6)*1e6, Vt=1.4*Math.max(0,(sT-wb)*lp+(sF-sT)*lp/2)*1000;
  const ponta=armSecao(mc,Mt,hb-cob-5,hb,Asm(hb),200,[8,10,12.5,16,20]);
  const vB=VRd1Laje(mc,1000,talao.d,talao.bar?talao.bar.area:talao.Asc); const vP=VRd1Laje(mc,1000,ponta.d,ponta.bar?ponta.bar.area:ponta.Asc);
  const dist=t=>{ const As=Math.max(90,0.5*Asm(t)*0+0.2*Asm(t)/0.2*0.2); return {As,bar:barrasLaje(Math.max(90,0.2*fuste.Asc),t,300,[6.3,8,10])}; };
  const hor=dist(tb);
  const chk=[ {t:"Tombamento", util:FSt/G.FSt, det:`FS = M<sub>estab</sub>/M<sub>tomb</sub> = ${fmt(G.Mr,1)}/${fmt(G.Mo,1)} = <b>${fmt(G.FSt,2)}</b> (mín. ${fmt(FSt,1)})`},
    {t:"Deslizamento", util:FSd/G.FSd, det:`FS = μ·ΣV/E<sub>h</sub> = ${fmt(mu,2)} × ${fmt(G.V,1)}/${fmt(G.Eh,1)} = <b>${fmt(G.FSd,2)}</b> (mín. ${fmt(FSd,1)})${G.FSd<FSd?" · pode-se usar dente (chave) sob a base":""}`},
    {t:"Tensão no solo da base", util:G.smax/sadm, det:`σ<sub>máx</sub> = ${isFinite(G.smax)?fmt(G.smax,0):"∞"} kPa · σ<sub>mín</sub> = ${fmt(G.smin,0)} kPa · σ<sub>adm</sub> = ${fmt(sadm,0)} kPa`},
    {t:"Resultante no terço central da base", util:Math.abs(G.e)/(G.B/6000), det:`e = ${fmt(G.e*100,1)} cm ≤ B/6 = ${fmt(G.B/60,1)} cm (base toda comprimida)`},
    chkFlexao("Muro (fuste) – flexão na base",fuste), {t:"Muro (fuste) – cisalhamento", util:Vf/vF.VRd1, det:`V<sub>Sd</sub> = ${fmt(Vf/1000,1)} kN/m · V<sub>Rd1</sub> = ${fmt(vF.VRd1/1000,1)} kN/m`},
    chkFlexao("Talão (parte de trás da base) – flexão",talao), {t:"Talão – cisalhamento", util:Vh/vB.VRd1, det:`V<sub>Sd</sub> = ${fmt(Vh/1000,1)} kN/m · V<sub>Rd1</sub> = ${fmt(vB.VRd1/1000,1)} kN/m`} ];
  if(G.tp>0){ chk.push(chkFlexao("Ponta (parte da frente da base) – flexão",ponta)); chk.push({t:"Ponta – cisalhamento", util:Vt/vP.VRd1, det:`V<sub>Sd</sub> = ${fmt(Vt/1000,1)} kN/m · V<sub>Rd1</sub> = ${fmt(vP.VRd1/1000,1)} kN/m`}); }
  const ok=chk.every(c=>c.util<=1);
  return {tb,hb,G,auto,fuste,vF,wHeel,Mh,Vh,talao,Mt,Vt,ponta,vB,vP,hor,chk,ok,Mf,Vf,sT,sH};
  };
  const tbF=num(st.tb)>0? num(st.tb)*10 : 0, hbF=num(st.hb)>0? num(st.hb)*10 : 0;
  const tbs= tbF? [tbF] : [0,50,100,150,200,250,300].map(k=>Math.max(200,ceil5mm(0.1*H))+k), hbs= hbF? [hbF] : [0,50,100,150,200,250,300,400].map(k=>Math.max(250,ceil5mm(0.1*H))+k);
  let R=null; busca: for(const tb0 of tbs) for(const hb0 of hbs){ const X=tenta(tb0,hb0); if(X.err) return X; if(!R) R=X; if(X.ok){ R=X; break busca; } }
  const {tb,hb,G,auto,fuste,vF,wHeel,Mh,Vh,talao,Mt,Vt,ponta,vB,vP,hor,chk,ok,Mf,Vf}=R;
  const autoEsp=!tbF||!hbF;
  const r={tipo:"muro",ok,chk,mc,H,G,Ka,mu,gs,phi,q,sadm,tt,tb,hb,fuste,talao,ponta,hor,Mf,Vf,Mh,Mt,auto,FSt,FSd};
  const mem=[secConcreto(mc)];
  mem.push(SEC("Empuxo ativo (Rankine)", eqs(`K<sub>a</sub> = tg²(45° − φ/2) = ${fmt(Ka,3)} · E<sub>1</sub> = ${fmt(G.E1,1)} kN/m · E<sub>2</sub> (sobrecarga) = ${fmt(G.E2,1)} kN/m · E<sub>h</sub> = <b>${fmt(G.Eh,1)} kN/m</b>`),
    [ P("Coeficiente de empuxo ativo","K<sub>a</sub> = tg²(45° − φ/2)",`K<sub>a</sub> = tg²(45° − ${fmt(phi,0)}°/2)`,`K<sub>a</sub> = ${fmt(Ka,3)}`,"terrapleno horizontal, parede lisa, solo drenado"),
      P("Empuxo do solo","E<sub>1</sub> = ½·γ·K<sub>a</sub>·H<sub>t</sub>² (a H<sub>t</sub>/3 da base)",`E<sub>1</sub> = 0,5 × ${fmt(gs,1)} × ${fmt(Ka,3)} × ${fmt(G.Ht/1000,2)}²`,`E<sub>1</sub> = ${fmt(G.E1,2)} kN/m`),
      P("Empuxo da sobrecarga","E<sub>2</sub> = q·K<sub>a</sub>·H<sub>t</sub> (a H<sub>t</sub>/2 da base)",`E<sub>2</sub> = ${fmt(q,1)} × ${fmt(Ka,3)} × ${fmt(G.Ht/1000,2)}`,`E<sub>2</sub> = ${fmt(G.E2,2)} kN/m`) ]));
  mem.push(SEC("Estabilidade (por metro de muro)", eqs(`B = ${fmt(G.B/10,0)} cm (ponta ${fmt(G.tp/10,0)} · muro ${fmt(tb/10,0)} · talão ${fmt(G.heel/10,0)}) · base h = ${fmt(hb/10,0)} cm${(auto||autoEsp)?" · dimensões escolhidas pelo app":""}`, `FS<sub>tomb</sub> = ${fmt(G.FSt,2)} · FS<sub>desl</sub> = ${fmt(G.FSd,2)} · σ<sub>máx</sub> = ${fmt(G.smax,0)} kPa`),
    [ P("Pesos estabilizantes","muro + base + solo sobre o talão",`${fmt(G.Wr+G.Wt,1)} + ${fmt(G.Wb,1)} + ${fmt(G.Ws,1)} kN/m`,`ΣV = ${fmt(G.V,1)} kN/m · M<sub>estab</sub> = ${fmt(G.Mr,1)} kN·m/m (em torno da ponta)`),
      P("Tombamento","FS = M<sub>estab</sub> / M<sub>tomb</sub> ≥ "+fmt(FSt,1),`M<sub>tomb</sub> = E<sub>1</sub>·H<sub>t</sub>/3 + E<sub>2</sub>·H<sub>t</sub>/2 = ${fmt(G.Mo,1)} kN·m/m`,`FS = ${fmt(G.FSt,2)}`,"valor mínimo usual – confirme com o projeto geotécnico (NBR 11682)"),
      P("Deslizamento","FS = μ·ΣV / E<sub>h</sub> ≥ "+fmt(FSd,1),`μ = ${fmt(mu,2)}${num(st.mu)>0?"":" (= tg(2φ/3))"} · empuxo passivo na frente desprezado`,`FS = ${fmt(G.FSd,2)}`),
      P("Tensões na base","e = B/2 − (M<sub>estab</sub> − M<sub>tomb</sub>)/N · σ = N/B·(1 ± 6e/B)",`N = ${fmt(G.N,1)} kN/m (com sobrecarga sobre o talão) · e = ${fmt(G.e*100,1)} cm`,`σ<sub>máx</sub> = ${fmt(G.smax,0)} kPa · σ<sub>mín</sub> = ${fmt(G.smin,0)} kPa`,"NBR 6122") ]));
  mem.push(SEC("Armaduras (γ<sub>f</sub> = 1,4)", eqs(`muro (face do aterro): <b>${txtBL(fuste.bar)}</b> vertical · talão (face de cima): <b>${txtBL(talao.bar)}</b>${G.tp>0?` · ponta (face de baixo): <b>${txtBL(ponta.bar)}</b>`:""} · horizontais: <b>${txtBL(hor.bar)}</b>`),
    [ P("Momento na base do muro","M<sub>d</sub> = 1,4·(γ·K<sub>a</sub>·H³/6 + q·K<sub>a</sub>·H²/2)",`H = ${fmt(H/1000,2)} m`,`M<sub>d</sub> = ${kNm_m(Mf)}`), ...passosFlex("Muro",fuste),
      P("Momento no talão (cargas para baixo menos a reação do solo)","M<sub>d</sub> = 1,4·[(γ·H + 25·h<sub>b</sub> + q)·l<sub>t</sub>²/2 − ∫σ·s·ds]",`l<sub>t</sub> = ${fmt(G.heel/1000,2)} m · σ sob o talão de ${fmt(R.sH,0)} a ${fmt(R.sT+(R.sH-R.sT)*(G.tp+tb)/G.B,0)} kPa`,`M<sub>d</sub> = ${kNm_m(Mh)}`), ...passosFlex("Talão",talao),
      ...(G.tp>0?[P("Momento na ponta","M<sub>d</sub> = 1,4·∫(σ − 25·h<sub>b</sub>)·s·ds (reação do solo sob a ponta)",`l<sub>p</sub> = ${fmt(G.tp/1000,2)} m`,`M<sub>d</sub> = ${kNm_m(Mt)}`), ...passosFlex("Ponta",ponta)]:[]) ]));
  r.mem=mem;
  const comp=num(st.comp)*1000; const area=(tt+tb)/2*H+G.B*hb; const kg=[];
  if(comp>0){ const add=(nome,bar,c)=>{ if(!bar) return; const n=Math.ceil(comp/bar.s)+1; kg.push({nome,phi:bar.phi,n,comp:c/1000,m:n*c/1000,kg:n*c/1000*kgPhi(bar.phi)}); };
    add("Muro – vertical (face do aterro), com dobra na base",fuste.bar,H+hb+G.heel*0.6); add("Talão – face de cima",talao.bar,G.heel+tb+300); if(G.tp>0) add("Ponta – face de baixo",ponta.bar,G.tp+tb+300);
    if(hor.bar){ const nh=Math.ceil(H/hor.bar.s)+1; kg.push({nome:"Horizontais do muro",phi:hor.bar.phi,n:nh,comp:comp/1000,m:nh*comp/1000,kg:nh*comp/1000*kgPhi(hor.bar.phi)}); } }
  r.mat={concreto: comp>0? area/1e6*comp/1000 : null, porMetro:area/1e6, forma: comp>0? 2*H*comp/1e6 : null, barras:kg, extra: comp>0?[]:[["Concreto por metro de muro",`${fmt(area/1e6,3)} m³/m`],["Quantidades","Informe o comprimento do muro para calcular os materiais"]]};
  r.det={kind:"muro"};
  r.gen={ titulo:"Muro de arrimo", tituloRel:"MEMÓRIA DE CÁLCULO – MURO DE ARRIMO DE CONCRETO ARMADO", norma:"NBR 6118:2023 · NBR 6122:2022 · NBR 11682",
    status:[ok?"O muro atende às verificações":"O muro NÃO atende", ok?`Base B = ${fmt(G.B/10,0)} cm${auto?" (dimensionada pelo app)":""} · FS tombamento ${fmt(G.FSt,2)} · deslizamento ${fmt(G.FSd,2)}.`:"Aumente a base ou o talão, reveja o solo ou use dente sob a base."],
    kpis:[["Base",fmt(G.B/10,0),`cm (h = ${fmt(hb/10,0)} cm)`],["Tombamento",fmt(G.FSt,2),`FS (mín ${fmt(FSt,1)})`],["Deslizamento",fmt(G.FSd,2),`FS (mín ${fmt(FSd,1)})`]],
    cards:[`<div class="card"><h2>Corte do muro</h2>${svgMuro(r)}<table class="props wide"><tr><td>Muro (face do aterro)</td><td><b>${txtBL(fuste.bar)}</b></td></tr><tr><td>Talão (em cima)</td><td><b>${txtBL(talao.bar)}</b></td></tr>${G.tp>0?`<tr><td>Ponta (embaixo)</td><td><b>${txtBL(ponta.bar)}</b></td></tr>`:""}<tr><td>Horizontais</td><td><b>${txtBL(hor.bar)}</b></td></tr></table>
      <p class="note"><b>Drenagem é obrigatória:</b> o cálculo considera o aterro drenado, sem água. Faça dreno de brita com manta atrás do muro e barbacãs (tubos de 75 a 100 mm) a cada 1,5 a 2 m. Na face da frente, use armadura construtiva nas duas direções.</p></div>`],
    figs:[{t:"Corte e esforços",svg:svgMuro(r)}],
    kp:[["Geometria",`H = ${fmt(H/1000,2)} m · base ${fmt(G.B/10,0)} cm (ponta ${fmt(G.tp/10,0)}, muro ${fmt(tb/10,0)}, talão ${fmt(G.heel/10,0)}) · espessura da base ${fmt(hb/10,0)} cm · topo ${fmt(tt/10,0)} cm`],["Estabilidade",`tombamento ${fmt(G.FSt,2)} · deslizamento ${fmt(G.FSd,2)} · σ<sub>máx</sub> = ${fmt(G.smax,0)} kPa`],["Armaduras",`muro ${txtBL(fuste.bar)} · talão ${txtBL(talao.bar)}${G.tp>0?` · ponta ${txtBL(ponta.bar)}`:""}`]],
    entradas:[["Altura de terra",`H = ${esc(st.H)} m · sobrecarga ${esc(st.q)} kPa`],["Solo do aterro",`γ = ${esc(st.gs)} kN/m³ · φ = ${esc(st.phi)}° (c = 0)`],["Solo da base",`σ<sub>adm</sub> = ${esc(st.sadm)} kPa · μ = ${num(st.mu)>0?esc(st.mu):"tg(2φ/3)"}`],["Fatores mínimos",`tombamento ${fmt(FSt,1)} · deslizamento ${fmt(FSd,1)}`],["Dimensões",num(st.B)>0?`B = ${esc(st.B)} cm`:"automáticas"],["Concreto",`C${st.fck} · CAA ${st.caa} · cobrimento ${cob} mm`]],
    nota:"Muro de arrimo de concreto armado em L (muro + base com ponta e talão), terrapleno horizontal, solo sem coesão e drenado (sem pressão de água), empuxo ativo de Rankine sobre o plano vertical que passa pelo fim do talão, empuxo passivo desprezado. Fatores de segurança mínimos editáveis (valores usuais de 2,0 e 1,5). A tensão admissível e os parâmetros do solo devem vir de investigação geotécnica. Não inclui: sismo, aterro inclinado, contrafortes, recalques e estabilidade global do talude."};
  return r;
}
function svgMuro(r){
  const G=r.G, W=330,H=260; const k=Math.min(170/G.B,190/(G.Ht+300)); const x0=40, yb=H-40;
  const X=v=>x0+v*k, Y=v=>yb-v*k;
  const hb=r.hb, tb=r.tb, tt=r.tt;
  let s=`<svg class="figure" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${DEFS}
   <rect x="${X(G.tp+tb)}" y="${Y(G.Ht)}" width="${(G.heel)*k+60}" height="${G.Ht*k-hb*k}" fill="#efe3cf" opacity=".8"/>
   <line x1="${X(G.tp+tb)}" y1="${Y(G.Ht)}" x2="${W-6}" y2="${Y(G.Ht)}" stroke="#8a6b45" stroke-dasharray="6 4"/>
   <path d="M${X(0)} ${Y(0)} H${X(G.B)} V${Y(hb)} H${X(G.tp+tb)} V${Y(G.Ht)} H${X(G.tp+tb-tt)} L${X(G.tp)} ${Y(hb)} H${X(0)} Z" fill="url(#gConc)" stroke="#5c6066" stroke-width="1.8"/>
   <path d="M${X(G.tp+tb)-4} ${Y(G.Ht)+6} V${Y(hb)+4} H${X(G.B)-4}" fill="none" stroke="#b3261e" stroke-width="2"/>
   <path d="M${X(4*k>0?40:40)} ${Y(40)} H${X(G.tp+tb)}" fill="none" stroke="#b3261e" stroke-width="2"/>`;
  // diagrama de empuxo
  const pmax=r.gs*r.Ka*G.Ht/1000+r.q*r.Ka; const sc=50/Math.max(pmax,1e-6); const xd=X(G.B)+8;
  s+=`<path d="M${xd} ${Y(G.Ht)} L${xd+r.q*r.Ka*sc} ${Y(G.Ht)} L${xd+pmax*sc} ${Y(0)} L${xd} ${Y(0)} Z" fill="#b3261e" fill-opacity=".14" stroke="#b3261e"/>
   <text x="${xd+2}" y="${Y(0)+13}" font-size="10" fill="#b3261e" font-weight="700">${fmt(pmax,1)} kPa</text>
   ${cota(X(0),yb+20,X(G.B),yb+20,`B = ${fmt(G.B/10,0)} cm`,17)}
   <g transform="translate(${X(0)-12},0)">${cota(0,Y(G.Ht),0,Y(0),"")}</g><text x="${X(0)-16}" y="${Y(G.Ht/2)}" font-size="11" font-weight="600" text-anchor="end" dominant-baseline="middle">${fmt(G.Ht/1000,2)} m</text>
   <text x="${W/2}" y="12" font-size="10.5" fill="#7b6a5a" text-anchor="middle">Corte – aterro à direita · empuxo ativo (Rankine)</text></svg>`;
  return s;
}
