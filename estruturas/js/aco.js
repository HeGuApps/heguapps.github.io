/* =====================================================================
   AÇO — seções: W/HP, U laminado, tubo retangular, cantoneira (L),
   dupla cantoneira (2L) e duplo U (2U) — NBR 8800
   Propriedades de U, tubos e compostas calculadas pela geometria de chapas.
   ===================================================================== */
const U_RAW = [ // [pol, massa kg/m, d, bf, tw, tf] (polegadas – série americana, padrão Gerdau)
 ['3"',6.1,3,1.41,0.170,0.273],['3"',7.44,3,1.50,0.258,0.273],['3"',8.93,3,1.60,0.356,0.273],
 ['4"',8.04,4,1.58,0.184,0.296],['4"',10.8,4,1.72,0.321,0.296],
 ['6"',12.2,6,1.92,0.200,0.343],['6"',15.6,6,2.03,0.314,0.343],['6"',19.4,6,2.16,0.437,0.343],
 ['8"',17.1,8,2.26,0.220,0.390],['8"',20.5,8,2.34,0.303,0.390],['8"',27.9,8,2.53,0.487,0.390],
 ['10"',22.7,10,2.60,0.240,0.436],['10"',29.8,10,2.74,0.379,0.436],['10"',37.2,10,2.89,0.526,0.436],
 ['12"',30.7,12,2.94,0.282,0.501],['12"',37.2,12,3.05,0.387,0.501],['12"',44.6,12,3.17,0.510,0.501]];
const PERFIS_U = U_RAW.map(([pol,m,d,bf,tw,tf])=>({nome:`U ${pol} × ${fmt(m,1)} kg/m`,pol,m,d:d*25.4,bf:bf*25.4,tw:tw*25.4,tf:tf*25.4}));
const TUBOS_RAW = [[60,40,3],[80,40,3],[80,60,4],[100,50,4],[100,60,4],[120,60,5],[120,80,5],[150,100,5],[160,80,6],[200,100,6],[200,120,8],[250,150,8],[300,200,10],
  [50,50,3],[60,60,4],[80,80,4],[100,100,5],[120,120,6],[150,150,6],[200,200,8],[250,250,10]];
const nomeTubo = (H,B,t) => `${fmt(H,0)} × ${fmt(B,0)} × ${fmt(t,t%1?2:1)}`;
const TUBOS = TUBOS_RAW.map(([H,B,t])=>({nome:nomeTubo(H,B,t),H,B,t}));
const TIPOS_ACO = {W:"W / HP",IS:"I soldado",U:"U",RHS:"Tubo ret.",L:"L",LL:"2L",UU:"2U"};
const TIPOS_ACO_LONGO = {W:"Perfil I laminado W / HP (Gerdau)",IS:"Perfil I soldado (chapas: CVS, VS, CS ou sob medida)",U:"Perfil U laminado",RHS:"Tubo retangular / quadrado",L:"Cantoneira simples",LL:"Dupla cantoneira (costas com costas)",UU:"Duplo U (costas com costas)"};

/* ---------- propriedades a partir de retângulos {x,y,w,h} (centros) ---------- */
function _absMom(R,p,ax){ let s=0; for(const r of R){ const c=ax==="y"?r.y:r.x, h=ax==="y"?r.h:r.w, w=ax==="y"?r.w:r.h, lo=c-h/2, hi=c+h/2;
  if(p<=lo) s+=w*h*(c-p); else if(p>=hi) s+=w*h*(p-c); else s+=w*((hi-p)**2+(p-lo)**2)/2; } return s; }
function _areaAbaixo(R,p,ax){ let s=0; for(const r of R){ const c=ax==="y"?r.y:r.x, h=ax==="y"?r.h:r.w, w=ax==="y"?r.w:r.h; s+=w*Math.min(h,Math.max(0,p-(c-h/2))); } return s; }
function propsRet(R){
  const A=R.reduce((s,r)=>s+r.w*r.h,0);
  const cx=R.reduce((s,r)=>s+r.w*r.h*r.x,0)/A, cy=R.reduce((s,r)=>s+r.w*r.h*r.y,0)/A;
  const Ix=R.reduce((s,r)=>s+r.w*r.h**3/12+r.w*r.h*(r.y-cy)**2,0);
  const Iy=R.reduce((s,r)=>s+r.h*r.w**3/12+r.w*r.h*(r.x-cx)**2,0);
  const Ixy=R.reduce((s,r)=>s+r.w*r.h*(r.x-cx)*(r.y-cy),0);
  const xmin=Math.min(...R.map(r=>r.x-r.w/2)), xmax=Math.max(...R.map(r=>r.x+r.w/2));
  const ymin=Math.min(...R.map(r=>r.y-r.h/2)), ymax=Math.max(...R.map(r=>r.y+r.h/2));
  const pna=ax=>{ let lo=ax==="y"?ymin:xmin, hi=ax==="y"?ymax:xmax; for(let k=0;k<60;k++){ const m=(lo+hi)/2; _areaAbaixo(R,m,ax)<A/2?lo=m:hi=m; } return (lo+hi)/2; };
  const yp=pna("y"), xp=pna("x");
  return {A,cx,cy,Ix,Iy,Ixy,xmin,xmax,ymin,ymax,Wx:Ix/Math.max(ymax-cy,cy-ymin),Wy:Iy/Math.max(xmax-cx,cx-xmin),Zx:_absMom(R,yp,"y"),Zy:_absMom(R,xp,"x"),rx:Math.sqrt(Ix/A),ry:Math.sqrt(Iy/A)};
}
const espelhar = R => R.map(r=>({...r,x:-r.x}));

/* ---------- construtores ---------- */
function secaoW(p0){
  const p={...p0,tipo:"W",sim:"2",x0:0,y0:0};
  p.elems=[{nome:"mesas (AL)",b:p.bf/2,t:p.tf,g:4,n:4,bTxt:"b<sub>f</sub>/2"},{nome:"alma (AA)",b:p.dl,t:p.tw,g:2,n:1,bTxt:"d'"}];
  p.Aw=p.d*p.tw; p.AwF="A<sub>w</sub> = d·t<sub>w</sub>"; p.AwV=`${fmt(p.d,0)} × ${fmt(p.tw,1)}`; p.lv=p.dl/p.tw; p.lvV=`${p.dl}/${fmt(p.tw,1)}`; p.lfl=p.bf/(2*p.tf); p.lflF="b<sub>f</sub>/(2t<sub>f</sub>)";
  p.rmin=Math.min(p.rx,p.ry); return p;
}
/* ---------- perfil I soldado (dimensões em mm), NBR 8800 com k_c para mesas ---------- */
function secaoIS(d,bf,tw,tf){
  d=Math.max(d,2*tf+10); const h=d-2*tf;
  const A=2*bf*tf+h*tw;
  const Ix=bf*d**3/12-(bf-tw)*h**3/12, Iy=2*tf*bf**3/12+h*tw**3/12;
  const Zx=bf*tf*(d-tf)+tw*h*h/4, Zy=2*tf*bf*bf/4+h*tw*tw/4;
  const It=(2*bf*tf**3+(d-tf)*tw**3)/3, Cw=Iy*(d-tf)**2/4;
  const kc=Math.min(0.76,Math.max(0.35,4/Math.sqrt(h/tw)));
  const nome=`I soldado ${fmt(d,0)} × ${fmt(bf,0)} (alma ${fmt(tw,1)}, mesas ${fmt(tf,1)} mm)`;
  const p={nome,m:A*0.00785,d,bf,tw,tf,h,dl:h,A,Ix,Wx:Ix/(d/2),Zx,Iy,Wy:Iy/(bf/2),Zy,rx:Math.sqrt(Ix/A),ry:Math.sqrt(Iy/A),It,Cw,soldado:true,kc};
  const q=secaoW(p); const sk=Math.sqrt(kc);
  q.elems[0]={nome:"mesas (AL, grupo 5)",b:bf/2,t:tf,g:5,n:4,bTxt:"b<sub>f</sub>/2",coef:[0.64*sk,1.17*sk,1.415,0.65/sk,0.90*kc]};
  return q;
}
function retsU(d,bf,tw,tf,x0=0){ // mesas com inclinação de 1:6 (espessura média t_f no meio da aba), em 4 fatias
  const R=[{x:x0+tw/2,y:0,w:tw,h:d}], Lf=bf-tw, n=4;
  for(let i=0;i<n;i++){ const xc=(i+0.5)*Lf/n, t=tf+(Lf/2-xc)/6; [1,-1].forEach(sg=>R.push({x:x0+tw+xc,y:sg*(d/2-t/2),w:Lf/n,h:t})); }
  return R; }
function secaoU(u){
  const {d,bf,tw,tf}=u; const R=retsU(d,bf,tw,tf); const q=propsRet(R);
  const b1=bf-tw/2, h1=d-tf;
  const e=3*b1*b1*tf/(6*b1*tf+h1*tw);           // centro de torção a partir do eixo da alma
  const x0=(q.cx-tw/2)+e;                        // distância centroide → centro de torção
  const It=(2*b1*tf**3+h1*tw**3)/3;
  const Cw=tf*b1**3*h1*h1/12*(3*b1*tf+2*h1*tw)/(6*b1*tf+h1*tw);
  const dl=d-2*tf;
  const p={...q,...u,tipo:"U",sim:"x",R,It,Cw,x0,y0:0,e,dl,h:dl,A:q.A};
  p.elems=[{nome:"mesas (AL)",b:bf,t:tf,g:4,n:2,bTxt:"b<sub>f</sub>"},{nome:"alma (AA)",b:dl,t:tw,g:2,n:1,bTxt:"d − 2t<sub>f</sub>"}];
  p.Aw=d*tw; p.AwF="A<sub>w</sub> = d·t<sub>w</sub>"; p.AwV=`${fmt(d,0)} × ${fmt(tw,1)}`; p.lv=dl/tw; p.lvV=`${fmt(dl,0)}/${fmt(tw,1)}`; p.lfl=bf/tf; p.lflF="b<sub>f</sub>/t<sub>f</sub>";
  p.rmin=Math.min(p.rx,p.ry); return p;
}
function secaoTubo(H,B,t,nome){
  const R=[{x:0,y:(H-t)/2,w:B,h:t},{x:0,y:-(H-t)/2,w:B,h:t},{x:(B-t)/2,y:0,w:t,h:H-2*t},{x:-(B-t)/2,y:0,w:t,h:H-2*t}];
  const q=propsRet(R); const Am=(B-t)*(H-t), pm=2*((B-t)+(H-t));
  const p={...q,tipo:"RHS",sim:"2",fechado:true,R,nome:nome||("Tubo "+nomeTubo(H,B,t)),H,B,t,d:H,bf:B,tw:t,tf:t,It:4*Am*Am*t/pm,Cw:0,x0:0,y0:0,m:q.A*7.85e-3};
  p.elems=[{nome:"mesas (AA tubular)",b:B-3*t,t,g:1,n:2,bTxt:"B − 3t"},{nome:"almas (AA tubular)",b:H-3*t,t,g:1,n:2,bTxt:"H − 3t"}];
  p.dl=H-3*t; p.Aw=2*(H-2*t)*t; p.AwF="A<sub>w</sub> = 2·(H − 2t)·t"; p.AwV=`2 × ${fmt(H-2*t,1)} × ${fmt(t,2)}`; p.lv=(H-3*t)/t; p.lvV=`${fmt(H-3*t,1)}/${fmt(t,2)}`;
  p.lfl=(B-3*t)/t; p.lflF="(B − 3t)/t"; p.rmin=Math.min(p.rx,p.ry); return p;
}
function retsL(b,t,x0=0){ return [{x:x0+t/2,y:b/2,w:t,h:b},{x:x0+t+(b-t)/2,y:b-t/2,w:b-t,h:t}]; }
function secaoLL(c,g){
  const R=[...retsL(c.b,c.t,g/2),...espelhar(retsL(c.b,c.t,g/2))]; const q=propsRet(R);
  const p={...q,tipo:"LL",sim:"y",R,nome:`2L ${POL[c.b]} × ${TPOL[c.t]} (g = ${fmt(g,1)} mm)`,b:c.b,t:c.t,g,d:c.b,bf:2*c.b+g,It:2*(2*c.b-c.t)*c.t**3/3,Cw:0,x0:0,y0:(c.b-c.t/2)-q.cy,m:2*c.m,un:c,ri:c.rv,riTxt:"r<sub>mín</sub> de uma cantoneira (eixo principal menor)"};
  p.elems=[{nome:"abas (AL – cantoneiras)",b:c.b,t:c.t,g:3,n:4,bTxt:"b"}]; p.rmin=Math.min(p.rx,p.ry);
  p.Aw=2*c.b*c.t; p.AwF="A<sub>w</sub> = 2·b·t (abas verticais)"; p.AwV=`2 × ${fmt(c.b,1)} × ${fmt(c.t,2)}`; p.lv=c.b/c.t; p.lvV=`${fmt(c.b,1)}/${fmt(c.t,2)}`; p.kv=1.2;
  p.Wxt=p.Ix/(p.ymax-p.cy); p.Wxb=p.Ix/(p.cy-p.ymin); return p;
}
function secaoUU(u,g){
  const R=[...retsU(u.d,u.bf,u.tw,u.tf,g/2),...espelhar(retsU(u.d,u.bf,u.tw,u.tf,g/2))]; const q=propsRet(R);
  const un=secaoU(u); const top=R.filter(r=>r.y>0&&r.h<u.d/2); const Ift=top.reduce((s,r)=>s+r.h*r.w**3/12+r.w*r.h*r.x*r.x,0);
  const h1=u.d-u.tf;
  const p={...q,tipo:"UU",sim:"2",R,nome:`2${u.nome} (g = ${fmt(g,1)} mm)`,d:u.d,bf:2*u.bf+g,tw:u.tw,tf:u.tf,g,It:2*un.It,Cw:Ift*h1*h1/2,x0:0,y0:0,m:2*u.m,un,ri:un.rmin,riTxt:"r<sub>mín</sub> de um perfil U isolado"};
  p.elems=[{nome:"mesas (AL)",b:u.bf,t:u.tf,g:4,n:4,bTxt:"b<sub>f</sub>"},{nome:"almas (AA)",b:un.dl,t:u.tw,g:2,n:2,bTxt:"d − 2t<sub>f</sub>"}];
  p.rmin=Math.min(p.rx,p.ry); p.dl=un.dl; p.h=un.dl; p.lfl=u.bf/u.tf; p.lflF="b<sub>f</sub>/t<sub>f</sub> (de cada U)";
  p.Aw=2*u.d*u.tw; p.AwF="A<sub>w</sub> = 2·d·t<sub>w</sub>"; p.AwV=`2 × ${fmt(u.d,0)} × ${fmt(u.tw,1)}`; p.lv=un.dl/u.tw; p.lvV=`${fmt(un.dl,0)}/${fmt(u.tw,1)}`; return p;
}
function secaoL(c){ const R=retsL(c.b,c.t), q=propsRet(R); const u0=Math.hypot(q.cx-c.t/2,(c.b-c.t/2)-q.cy);
  return {...q,...c,tipo:"L",R,d:c.b,bf:c.b,rmin:c.rv,It:2*(c.b-c.t/2)*c.t**3/3,Cw:0,u0,ru:Math.sqrt(c.Iu/c.A),Wxmin:q.Wx,
    Aw:c.b*c.t,AwF:"A<sub>w</sub> = b·t (aba vertical)",AwV:`${fmt(c.b,1)} × ${fmt(c.t,2)}`,lv:c.b/c.t,lvV:`${fmt(c.b,1)}/${fmt(c.t,2)}`,kv:1.2,elems:[{nome:"abas (AL)",b:c.b,t:c.t,g:3,n:2,bTxt:"b"}]}; }

function uDe(nome){ return PERFIS_U.find(x=>x.nome===nome)||PERFIS_U[5]; }
function cantDe(nome){ return CANTONEIRAS.find(c=>c.nome===nome)||CANTONEIRAS[6]; }
function perfilDe(st){
  const t=st.tipoPerf||"W", g=Math.max(0,num(st.gap)||0);
  if(t==="U") return secaoU(uDe(st.perfilU));
  if(t==="UU") return secaoUU(uDe(st.perfilU),g);
  if(t==="L") return secaoL(cantDe(st.cant));
  if(t==="LL") return secaoLL(cantDe(st.cant),g);
  if(t==="RHS"){
    if(st.tubo==="custom"){ const H=num(st.th)||100,B=num(st.tb)||50,tt=num(st.tt)||4; const t2=Math.min(tt,Math.min(H,B)/4); return secaoTubo(H,B,t2,`Tubo ${nomeTubo(H,B,t2)} (personalizado)`); }
    const tb=TUBOS.find(x=>x.nome===st.tubo)||TUBOS[4]; return secaoTubo(tb.H,tb.B,tb.t);
  }
  if(t==="IS") return secaoIS(num(st.isd)||400,num(st.isbf)||200,num(st.istw)||6.3,num(st.istf)||9.5);
  return secaoW(PERFIS.find(p=>p.nome===st.perfil)||PERFIS[0]);
}

/* ---------- flambagem local: fator Q (Anexo F) ---------- */
function fatorQ(p,ma){
  const {fy,E}=ma; const s=Math.sqrt(E/fy); let Qs=1, Aef=p.A; const det=[];
  for(const e of p.elems){ const bt=e.b/e.t;
    if(e.coef||e.g===3||e.g===4){ const [a,b2,c1,c2,c3]= e.coef? e.coef : e.g===3? [0.45,0.91,1.340,0.76,0.53] : [0.56,1.03,1.415,0.74,0.69];
      const l1=a*s, l2=b2*s; const q= bt<=l1?1 : bt<=l2? c1-c2*bt/s : c3*E/(fy*bt*bt); Qs=Math.min(Qs,q);
      det.push({...e,bt,l1,l2,q,AL:true,a,b2,c1,c2,c3}); }
    else { const ca=e.g===1?0.38:0.34, lim=(e.g===1?1.40:1.49)*s; let bef=e.b;
      if(bt>lim){ bef=Math.min(e.b,1.92*e.t*s*(1-ca/bt*s)); Aef-=(e.b-bef)*e.t*e.n; }
      det.push({...e,bt,lim,bef,ca,AL:false}); }
  }
  return {Qs,Qa:Aef/p.A,Q:Qs*Aef/p.A,Aef,det};
}
function passosQ(F,p,ma){
  const rq=Math.sqrt(ma.E/ma.fy);
  return [ ...F.det.map(d=> d.AL
    ? P(`${cap(d.nome)} – grupo ${d.g}`,`b/t ≤ ${fmt(d.a,2)}·√(E/f<sub>y</sub>) → Q<sub>s</sub> = 1 · até ${fmt(d.b2,2)}·√(E/f<sub>y</sub>): Q<sub>s</sub> = ${fmt(d.c1,3)} − ${fmt(d.c2,2)}·(b/t)·√(f<sub>y</sub>/E) · acima: Q<sub>s</sub> = ${fmt(d.c3,2)}·E/[f<sub>y</sub>·(b/t)²]`,`b = ${d.bTxt} = ${fmt(d.b,1)} mm · t = ${fmt(d.t,2)} mm · b/t = ${fmt(d.bt,2)} · limites ${fmt(d.l1,2)} / ${fmt(d.l2,2)}`,`Q<sub>s</sub> = ${fmt(d.q,3)}`,"Anexo F – F.2")
    : P(`${cap(d.nome)} – grupo ${d.g}`,`b/t ≤ ${d.g===1?"1,40":"1,49"}·√(E/f<sub>y</sub>) → elemento totalmente efetivo; senão b<sub>ef</sub> = 1,92·t·√(E/f<sub>y</sub>)·[1 − ${fmt(d.ca,2)}/(b/t)·√(E/f<sub>y</sub>)]`,`b = ${d.bTxt} = ${fmt(d.b,1)} mm · t = ${fmt(d.t,2)} mm · b/t = ${fmt(d.bt,2)} · limite ${fmt(d.lim,2)}`, d.bef<d.b?`b<sub>ef</sub> = ${fmt(d.bef,1)} mm (σ = f<sub>y</sub>, a favor da segurança)`:"totalmente efetivo","Anexo F – F.3")),
    P("Fator de redução total","Q<sub>a</sub> = A<sub>ef</sub>/A<sub>g</sub> · Q = Q<sub>s</sub> · Q<sub>a</sub>",`Q<sub>s</sub> = ${fmt(F.Qs,3)} · A<sub>ef</sub> = ${cm2(F.Aef)} → Q<sub>a</sub> = ${fmt(F.Qa,3)}`,`Q = ${fmt(F.Q,3)}`) ];
}
const cap = s => s.charAt(0).toUpperCase()+s.slice(1);

/* ---------- flambagem global elástica (Anexo E) ---------- */
function flambElastica(p,ma,KLx,KLy,KLz){
  const {E,G}=ma, pi2=Math.PI**2;
  const Nex=pi2*E*p.Ix/KLx**2, Ney=pi2*E*p.Iy/KLy**2;
  const r0sq=p.rx**2+p.ry**2+(p.x0||0)**2+(p.y0||0)**2;
  let Nez=null, Nft=null, Ne, modo;
  if(p.tipo==="L"){ const KL=Math.max(KLx,KLy); const Nev=pi2*E*p.Iv/KL**2, Neu=pi2*E*p.Iu/KL**2; const r0=p.ru**2+p.rv**2+p.u0**2;
    const Nz=G*p.It/r0; const k=1-p.u0**2/r0; const Nuz=(Neu+Nz)/(2*k)*(1-Math.sqrt(Math.max(0,1-4*Neu*Nz*k/(Neu+Nz)**2)));
    const NeL=Math.min(Nev,Nuz); return {Nex:Nev,Ney:Neu,Nev,Neu,Nez:Nz,Nft:Nuz,Ne:NeL,r0sq:r0,modo:NeL===Nev?"flexão no eixo v (menor inércia)":"flexo-torção (u+z)",L:true}; }
  if(p.fechado){ Ne=Math.min(Nex,Ney); modo=Nex<Ney?"flexão em x":"flexão em y"; }
  else {
    Nez=(pi2*E*p.Cw/KLz**2+G*p.It)/r0sq;
    if(p.sim==="2"){ Ne=Math.min(Nex,Ney,Nez); modo= Ne===Nez?"torção":Ne===Nex?"flexão em x":"flexão em y"; }
    else { const a=p.sim==="x"?p.x0:p.y0; const k=1-a*a/r0sq; const N1=p.sim==="x"?Nex:Ney, N2=p.sim==="x"?Ney:Nex;
      Nft=(N1+Nez)/(2*k)*(1-Math.sqrt(Math.max(0,1-4*N1*Nez*k/(N1+Nez)**2))); Ne=Math.min(N2,Nft);
      modo= Ne===Nft? `flexo-torção (${p.sim}+z)` : `flexão em ${p.sim==="x"?"y":"x"}`; }
  }
  return {Nex,Ney,Nez,Nft,Ne,r0sq,modo};
}
function passosFlamb(F,p,ma,KLx,KLy,KLz){
  if(F.L) return [
    P("Eixos principais da cantoneira","I<sub>u</sub> = I<sub>x</sub> + |I<sub>xy</sub>| (eixo de simetria) · I<sub>v</sub> = I<sub>x</sub> − |I<sub>xy</sub>|",`I<sub>u</sub> = ${fmt(p.Iu/1e4,2)} cm⁴ · I<sub>v</sub> = ${fmt(p.Iv/1e4,2)} cm⁴`,`r<sub>u</sub> = ${cm(p.ru)} · r<sub>v</sub> = ${cm(p.rv)}`),
    P("Flambagem por flexão no eixo v","N<sub>ev</sub> = π²·E·I<sub>v</sub>/(KL)²",`KL = ${fmt(Math.max(KLx,KLy),0)} mm`,`N<sub>ev</sub> = ${kN(F.Nev)}`,"Anexo E"),
    P("Flexo-torção (eixo de simetria u + torção)","r₀² = r<sub>u</sub>² + r<sub>v</sub>² + u₀² · N<sub>ez</sub> = G·I<sub>t</sub>/r₀² (C<sub>w</sub> ≈ 0) · N<sub>euz</sub> = (N<sub>eu</sub> + N<sub>ez</sub>)/{2[1 − (u₀/r₀)²]}·[1 − √(1 − 4N<sub>eu</sub>N<sub>ez</sub>[1 − (u₀/r₀)²]/(N<sub>eu</sub> + N<sub>ez</sub>)²)]",`u₀ = ${fmt(p.u0,1)} mm (centroide → encontro das abas) · N<sub>eu</sub> = ${kN(F.Neu)} · N<sub>ez</sub> = ${kN(F.Nez)}`,`N<sub>euz</sub> = ${kN(F.Nft)}`,"E.1.3"),
    P("Força de flambagem elástica","N<sub>e</sub> = mín(N<sub>ev</sub>; N<sub>euz</sub>)","",`N<sub>e</sub> = ${kN(F.Ne)} (${F.modo})`) ];
  const s=[
    P("Flambagem por flexão em x","N<sub>ex</sub> = π²·E·I<sub>x</sub> / (K<sub>x</sub>L<sub>x</sub>)²",`N<sub>ex</sub> = π² × 200000 × ${fmt(p.Ix,0)} / ${fmt(KLx,0)}²`,`N<sub>ex</sub> = ${kN(F.Nex)}`,"Anexo E"),
    P("Flambagem por flexão em y","N<sub>ey</sub> = π²·E·I<sub>y</sub> / (K<sub>y</sub>L<sub>y</sub>)²",`N<sub>ey</sub> = π² × 200000 × ${fmt(p.Iy,0)} / ${fmt(KLy,0)}²`,`N<sub>ey</sub> = ${kN(F.Ney)}`) ];
  if(p.fechado){ s.push(P("Flambagem por torção","seção tubular fechada: rigidez à torção muito elevada","não governa",`N<sub>e</sub> = mín(N<sub>ex</sub>; N<sub>ey</sub>) = ${kN(F.Ne)}`)); return s; }
  const sim2=p.sim==="2";
  s.push(P("Raio de giração polar em relação ao centro de torção", sim2?"r₀² = r<sub>x</sub>² + r<sub>y</sub>²":"r₀² = r<sub>x</sub>² + r<sub>y</sub>² + x₀² + y₀²", sim2?`r₀² = ${fmt(p.rx,1)}² + ${fmt(p.ry,1)}²`:`r₀² = ${fmt(p.rx,1)}² + ${fmt(p.ry,1)}² + ${fmt(p.x0||0,1)}² + ${fmt(p.y0||0,1)}²`,`r₀ = ${fmt(Math.sqrt(F.r0sq),1)} mm`));
  s.push(P("Flambagem por torção","N<sub>ez</sub> = [π²·E·C<sub>w</sub>/(K<sub>z</sub>L<sub>z</sub>)² + G·I<sub>t</sub>] / r₀²",`N<sub>ez</sub> = [π² × 200000 × ${fmt(p.Cw,0)} / ${fmt(KLz,0)}² + 77000 × ${fmt(p.It,0)}] / ${fmt(F.r0sq,0)}`,`N<sub>ez</sub> = ${kN(F.Nez)}`));
  if(sim2) s.push(P("Força de flambagem elástica","N<sub>e</sub> = mín(N<sub>ex</sub>; N<sub>ey</sub>; N<sub>ez</sub>) – seção duplamente simétrica","",`N<sub>e</sub> = ${kN(F.Ne)} (${F.modo})`,"E.1.2"));
  else { const a=p.sim, o=a==="x"?"y":"x";
    s.push(P(`Flexo-torção (eixo de simetria ${a})`,`N<sub>e${a}z</sub> = (N<sub>e${a}</sub> + N<sub>ez</sub>)/{2·[1 − (${a}₀/r₀)²]} · [1 − √(1 − 4·N<sub>e${a}</sub>·N<sub>ez</sub>·[1 − (${a}₀/r₀)²]/(N<sub>e${a}</sub> + N<sub>ez</sub>)²)]`,`${a}₀ = ${fmt(a==="x"?p.x0:p.y0,1)} mm (centroide → centro de torção)`,`N<sub>e${a}z</sub> = ${kN(F.Nft)}`,"E.1.3"),
      P("Força de flambagem elástica",`N<sub>e</sub> = mín(N<sub>e${o}</sub>; N<sub>e${a}z</sub>) – seção monossimétrica`,"",`N<sub>e</sub> = ${kN(F.Ne)} (${F.modo})`)); }
  return s;
}

/* ---------- momento fletor resistente (Anexo G) ---------- */
function MRdX(p,ma,Lb,Cb){
  if(p.tipo==="RHS") return MRdTubo(p,ma,Lb,Cb);
  const {fy,E}=ma; const sr=0.3*fy, ga=ACO.ga1;
  const Mpl=Math.min(p.Zx*fy,1.5*p.Wx*fy);
  const lw=p.dl/p.tw, lpw=3.76*Math.sqrt(E/fy), lrw=5.70*Math.sqrt(E/fy);
  let Mfla = lw<=lpw? Mpl : (lw<=lrw? Mpl-(Mpl-fy*p.Wx)*(lw-lpw)/(lrw-lpw) : NaN);
  const lf=p.lfl, lpf=0.38*Math.sqrt(E/fy), lrf= p.kc? 0.95*Math.sqrt(E*p.kc/(fy-sr)) : 0.83*Math.sqrt(E/(fy-sr));
  const Mrf=(fy-sr)*p.Wx;
  let Mflm = lf<=lpf? Mpl : (lf<=lrf? Mpl-(Mpl-Mrf)*(lf-lpf)/(lrf-lpf) : (p.kc?0.90*E*p.kc:0.69*E)*p.Wx/lf**2);
  const lt=Lb/p.ry, lpt=1.76*Math.sqrt(E/fy);
  const b1=(fy-sr)*p.Wx/(E*p.It);
  const lrt=1.38*Math.sqrt(p.Iy*p.It)/(p.ry*p.It*b1)*Math.sqrt(1+Math.sqrt(1+27*p.Cw*b1*b1/p.Iy));
  const Mr=(fy-sr)*p.Wx;
  const Mcr=Cb*Math.PI**2*E*p.Iy/Lb**2*Math.sqrt(p.Cw/p.Iy*(1+0.039*p.It*Lb*Lb/p.Cw));
  let Mflt = lt<=lpt? Mpl : (lt<=lrt? Math.min(Mpl, Cb*(Mpl-(Mpl-Mr)*(lt-lpt)/(lrt-lpt))) : Math.min(Mpl,Mcr));
  const Mrk=Math.min(Mfla,Mflm,Mflt);
  return {MRd:Mrk/ga,Mrk,Mpl,Mfla,Mflm,Mflt,lw,lpw,lrw,lf,lpf,lrf,lt,lpt,lrt,Mcr,Cb,Lb,Mr,b1,sr};
}
function WefTubo(p,bef){ // mesa comprimida (superior) com largura efetiva
  const red=p.B-3*p.t-bef; if(red<=0) return p.Wx;
  const R=p.R.map((r,i)=> i===0? {...r,w:r.w-red} : r); const q=propsRet(R); return q.Ix/Math.max(q.ymax-q.cy,q.cy-q.ymin);
}
function MRdTubo(p,ma,Lb,Cb){
  const {fy,E}=ma, ga=ACO.ga1, s=Math.sqrt(E/fy);
  const Mpl=Math.min(p.Zx*fy,1.5*p.Wx*fy);
  const lw=(p.H-3*p.t)/p.t, lpw=2.42*s, lrw=5.70*s; const Mrw=fy*p.Wx;
  const Mfla = lw<=lpw? Mpl : lw<=lrw? Mpl-(Mpl-Mrw)*(lw-lpw)/(lrw-lpw) : NaN;
  const lf=(p.B-3*p.t)/p.t, lpf=1.12*s, lrf=1.40*s;
  const bef=Math.min(p.B-3*p.t,1.92*p.t*s*(1-0.38/lf*s)); const Wef=WefTubo(p,bef); const Mrf=fy*Wef;
  const Mflm = lf<=lpf? Mpl : lf<=lrf? Mpl-(Mpl-Mrf)*(lf-lpf)/(lrf-lpf) : fy*Wef*Wef/p.Wx;
  const rIA=Math.sqrt(p.It*p.A); const Mr=fy*p.Wx;
  const lt=Lb>0?Lb/p.ry:0, lpt=0.13*E*rIA/Mpl, lrt=2.00*E*rIA/Mr;
  const Mcr= lt>0? 2.00*Cb*E*rIA/lt : Infinity;
  const Mflt = lt<=lpt? Mpl : lt<=lrt? Math.min(Mpl,Cb*(Mpl-(Mpl-Mr)*(lt-lpt)/(lrt-lpt))) : Math.min(Mpl,Mcr);
  const Mrk=Math.min(Mfla,Mflm,Mflt);
  return {MRd:Mrk/ga,Mrk,Mpl,Mfla,Mflm,Mflt,lw,lpw,lrw,lf,lpf,lrf,lt,lpt,lrt,Mcr,Cb,Lb,Mr,Wef,bef,tubo:true};
}
function passosMRd(R,p,ma,titulo){
  const {fy}=ma;
  const fim=P(titulo||"Momento resistente de cálculo","M<sub>Rd</sub> = mín(M<sub>Rk,FLA</sub>; M<sub>Rk,FLM</sub>; M<sub>Rk,FLT</sub>) / γ<sub>a1</sub>",`mín(${fmt(R.Mfla/1e6,2)}; ${fmt(R.Mflm/1e6,2)}; ${fmt(R.Mflt/1e6,2)}) / 1,10`,`M<sub>Rd</sub> = ${kNm(R.MRd)}`);
  const mpl=P("Momento de plastificação","M<sub>pl</sub> = Z<sub>x</sub>·f<sub>y</sub> ≤ 1,5·W<sub>x</sub>·f<sub>y</sub>",`M<sub>pl</sub> = ${fmt(p.Zx/1e3,1)} cm³ × ${fmt(fy/10,1)} kN/cm²`,`M<sub>pl</sub> = ${kNm(R.Mpl)}`,"Anexo G");
  const flt=lab=>`${R.lt<=R.lpt?"λ ≤ λ<sub>p</sub> → M<sub>Rk</sub> = M<sub>pl</sub>":R.lt<=R.lrt?"M<sub>Rk</sub> = C<sub>b</sub>·[M<sub>pl</sub> − (M<sub>pl</sub> − M<sub>r</sub>)·(λ − λ<sub>p</sub>)/(λ<sub>r</sub> − λ<sub>p</sub>)] ≤ M<sub>pl</sub>":"λ > λ<sub>r</sub> → M<sub>Rk</sub> = M<sub>cr</sub> ≤ M<sub>pl</sub>"}`;
  if(R.tubo) return [ mpl,
    P("FLA – esbeltez das almas (tubo)","λ = (H − 3t)/t · λ<sub>p</sub> = 2,42·√(E/f<sub>y</sub>) · λ<sub>r</sub> = 5,70·√(E/f<sub>y</sub>) · M<sub>r</sub> = f<sub>y</sub>·W<sub>x</sub>",`λ = ${fmt(R.lw,2)} · λ<sub>p</sub> = ${fmt(R.lpw,2)} · λ<sub>r</sub> = ${fmt(R.lrw,2)}`,`M<sub>Rk,FLA</sub> = ${kNm(R.Mfla)}`,"Tabela G.1 – seções tubulares retangulares"),
    P("FLM – esbeltez da mesa comprimida","λ = (B − 3t)/t · λ<sub>p</sub> = 1,12·√(E/f<sub>y</sub>) · λ<sub>r</sub> = 1,40·√(E/f<sub>y</sub>) · M<sub>r</sub> = f<sub>y</sub>·W<sub>ef</sub>",`λ = ${fmt(R.lf,2)} · λ<sub>p</sub> = ${fmt(R.lpf,2)} · λ<sub>r</sub> = ${fmt(R.lrf,2)} · W<sub>ef</sub> = ${cm3(R.Wef)}`,`M<sub>Rk,FLM</sub> = ${kNm(R.Mflm)}`),
    P("FLT – tubo retangular","λ = L<sub>b</sub>/r<sub>y</sub> · λ<sub>p</sub> = 0,13·E·√(I<sub>t</sub>·A)/M<sub>pl</sub> · λ<sub>r</sub> = 2,00·E·√(I<sub>t</sub>·A)/M<sub>r</sub> · M<sub>cr</sub> = 2,00·C<sub>b</sub>·E·√(I<sub>t</sub>·A)/λ",`λ = ${fmt(R.lt,1)} · λ<sub>p</sub> = ${fmt(R.lpt,1)} · λ<sub>r</sub> = ${fmt(R.lrt,0)}`,`${flt()} → M<sub>Rk,FLT</sub> = ${kNm(R.Mflt)}`),
    fim ];
  const U=p.tipo==="U"||p.tipo==="UU";
  return [ mpl,
    P("FLA – esbeltez da alma","λ = h/t<sub>w</sub> · λ<sub>p</sub> = 3,76·√(E/f<sub>y</sub>) · λ<sub>r</sub> = 5,70·√(E/f<sub>y</sub>)",`λ = ${fmt(p.dl,0)}/${fmt(p.tw,1)} = ${fmt(R.lw,2)} · λ<sub>p</sub> = ${fmt(R.lpw,2)} · λ<sub>r</sub> = ${fmt(R.lrw,2)}`,`${R.lw<=R.lpw?"alma compacta → M<sub>Rk</sub> = M<sub>pl</sub>":"alma semicompacta"} = ${kNm(R.Mfla)}`),
    P("FLM – esbeltez da mesa",`λ = ${p.lflF} · λ<sub>p</sub> = 0,38·√(E/f<sub>y</sub>) · ${p.kc?`λ<sub>r</sub> = 0,95·√(E·k<sub>c</sub>/(f<sub>y</sub>−σ<sub>r</sub>)), k<sub>c</sub> = 4/√(h/t<sub>w</sub>) = ${fmt(p.kc,3)} (perfil soldado)`:"λ<sub>r</sub> = 0,83·√(E/(f<sub>y</sub>−σ<sub>r</sub>))"}`,`λ = ${fmt(p.bf,0)}/${U?"":"(2×"}${fmt(p.tf,1)}${U?"":")"} = ${fmt(R.lf,2)} · λ<sub>p</sub> = ${fmt(R.lpf,2)} · λ<sub>r</sub> = ${fmt(R.lrf,2)} (σ<sub>r</sub> = 0,3·f<sub>y</sub>)`,`${R.lf<=R.lpf?"mesa compacta → M<sub>Rk</sub> = M<sub>pl</sub>":R.lf<=R.lrf?"M<sub>Rk</sub> = M<sub>pl</sub> − (M<sub>pl</sub> − M<sub>r</sub>)(λ−λ<sub>p</sub>)/(λ<sub>r</sub>−λ<sub>p</sub>)":"M<sub>Rk</sub> = 0,69·E·W/λ²"} = ${kNm(R.Mflm)}`),
    P("FLT – esbeltez lateral","λ = L<sub>b</sub>/r<sub>y</sub> · λ<sub>p</sub> = 1,76·√(E/f<sub>y</sub>)",`λ = ${fmt(R.Lb,0)} / ${fmt(p.ry,1)} = ${fmt(R.lt,2)} · λ<sub>p</sub> = ${fmt(R.lpt,2)}`,`λ ${R.lt<=R.lpt?"≤":">"} λ<sub>p</sub>`),
    P("FLT – parâmetro β₁","β₁ = (f<sub>y</sub> − σ<sub>r</sub>)·W<sub>x</sub> / (E·I<sub>t</sub>)",`β₁ = (${fy} − ${fmt(R.sr,1)}) × ${fmt(p.Wx,0)} / (200000 × ${fmt(p.It,0)})`,`β₁ = ${fmt(R.b1,6)} mm⁻¹`),
    P("FLT – esbeltez limite λ<sub>r</sub>","λ<sub>r</sub> = 1,38·√(I<sub>y</sub>·I<sub>t</sub>)/(r<sub>y</sub>·I<sub>t</sub>·β₁) · √(1 + √(1 + 27·C<sub>w</sub>·β₁²/I<sub>y</sub>))","valores em mm",`λ<sub>r</sub> = ${fmt(R.lrt,2)}`),
    P("FLT – momento crítico elástico","M<sub>cr</sub> = C<sub>b</sub>·π²·E·I<sub>y</sub>/L<sub>b</sub>² · √[C<sub>w</sub>/I<sub>y</sub>·(1 + 0,039·I<sub>t</sub>·L<sub>b</sub>²/C<sub>w</sub>)]",`C<sub>b</sub> = ${fmt(R.Cb,3)} · L<sub>b</sub> = ${fmt(R.Lb,0)} mm`,`M<sub>cr</sub> = ${kNm(R.Mcr)} · M<sub>r</sub> = (f<sub>y</sub>−σ<sub>r</sub>)·W<sub>x</sub> = ${kNm(R.Mr)}`),
    P("FLT – momento resistente característico", flt(), `λ = ${fmt(R.lt,2)} · λ<sub>p</sub> = ${fmt(R.lpt,2)} · λ<sub>r</sub> = ${fmt(R.lrt,2)}`,`M<sub>Rk,FLT</sub> = ${kNm(R.Mflt)}`),
    ...(p.tipo==="U"?[P("Perfil U – carregamento","a carga deve passar pelo centro de torção ou o perfil deve ser travado contra torção",`centro de torção a e = ${fmt(p.e,1)} mm da alma (lado oposto às mesas)`,"Tabela G.1 – U sem torção","NBR 8800 Anexo G")]:[]),
    fim ];
}
function MRdY(p,ma){ // flexão em torno do eixo de menor inércia (sem FLT)
  const {fy,E}=ma;
  if(p.tipo==="RHS"){ const q=secaoTubo(p.B,p.H,p.t,p.nome); return MRdTubo(q,ma,0,1); }
  const Mpl=Math.min(p.Zy*fy,1.5*p.Wy*fy); const lf=p.lfl, lpf=0.38*Math.sqrt(E/fy), lrf=p.kc? 0.95*Math.sqrt(E*p.kc/(0.7*fy)) : 0.83*Math.sqrt(E/(0.7*fy)); const Mr=0.7*fy*p.Wy;
  const Mrk= lf<=lpf? Mpl : lf<=lrf? Mpl-(Mpl-Mr)*(lf-lpf)/(lrf-lpf) : (p.kc?0.90*E*p.kc:0.69*E)*p.Wy/lf**2;
  return {MRd:Mrk/ACO.ga1,Mpl,lf,lpf,lrf};
}
function VRdAco(p,ma){
  const {fy,E}=ma; const kv=p.kv||5; const l=p.lv, lp=1.10*Math.sqrt(kv*E/fy), lr=1.37*Math.sqrt(kv*E/fy);
  const Vpl=0.6*p.Aw*fy;
  const Vrk = l<=lp? Vpl : (l<=lr? lp/l*Vpl : 1.24*(lp/l)**2*Vpl);
  return {VRd:Vrk/ACO.ga1,Vpl,l,lp,lr};
}

/* ---------- memória: propriedades ---------- */
function secPerfil(p,ma){
  const t=p.tipo, I4=x=>fmt(x/1e4,x<1e5?2:0)+" cm⁴";
  const resumo=eqs(`f<sub>y</sub> = ${ma.fy} MPa · E = 200 000 MPa · G = 77 000 MPa · γ<sub>a1</sub> = 1,10`, `A = ${cm2(p.A)} · I<sub>x</sub> = ${I4(p.Ix)} · W<sub>x</sub> = ${cm3(p.Wx)} · I<sub>y</sub> = ${I4(p.Iy)} · r<sub>x</sub> = ${cm(p.rx)} · r<sub>y</sub> = ${cm(p.ry)} · I<sub>t</sub> = ${fmt(p.It/1e4,2)} cm⁴`);
  const s=[];
  if(t==="W"){
    s.push(p.soldado? P("Dimensões do perfil soldado (chapas)","d · b<sub>f</sub> · t<sub>w</sub> · t<sub>f</sub> · h = d − 2t<sub>f</sub> · A = 2b<sub>f</sub>t<sub>f</sub> + h·t<sub>w</sub> · I<sub>x</sub> = b<sub>f</sub>d³/12 − (b<sub>f</sub> − t<sub>w</sub>)h³/12 · Z<sub>x</sub> = b<sub>f</sub>t<sub>f</sub>(d − t<sub>f</sub>) + t<sub>w</sub>h²/4 · I<sub>t</sub> = [2b<sub>f</sub>t<sub>f</sub>³ + (d − t<sub>f</sub>)t<sub>w</sub>³]/3",`${fmt(p.d,0)} · ${fmt(p.bf,0)} · ${fmt(p.tw,1)} · ${fmt(p.tf,1)} · ${fmt(p.h,0)} mm (soldas desprezadas)`,`massa = ${fmt(p.m,1)} kg/m · k<sub>c</sub> = ${fmt(p.kc,3)}`)
      : P("Dimensões (tabela Gerdau)","d · b<sub>f</sub> · t<sub>w</sub> · t<sub>f</sub> · h · d'",`${p.d} · ${p.bf} · ${fmt(p.tw,1)} · ${fmt(p.tf,1)} · ${p.h} · ${p.dl} mm`,`massa = ${fmt(p.m,1)} kg/m`),
      P("Propriedades em torno de x","tabela",`I<sub>x</sub> = ${cm4(p.Ix)} · W<sub>x</sub> = ${cm3(p.Wx)} · Z<sub>x</sub> = ${cm3(p.Zx)}`,`r<sub>x</sub> = ${cm(p.rx)}`),
      P("Propriedades em torno de y","tabela",`I<sub>y</sub> = ${cm4(p.Iy)} · W<sub>y</sub> = ${cm3(p.Wy)} · Z<sub>y</sub> = ${cm3(p.Zy)}`,`r<sub>y</sub> = ${cm(p.ry)}`),
      P("Constante de empenamento","C<sub>w</sub> = I<sub>y</sub>·(d − t<sub>f</sub>)²/4",`C<sub>w</sub> = ${fmt(p.Iy/1e4,0)} × (${fmt(p.d/10,1)} − ${fmt(p.tf/10,2)})² / 4`,`C<sub>w</sub> = ${fmt(p.Cw/1e6,0)} cm⁶ · I<sub>t</sub> = ${fmt(p.It/1e4,2)} cm⁴`));
  } else {
    const dims = t==="U"? `d = ${fmt(p.d,1)} · b<sub>f</sub> = ${fmt(p.bf,1)} · t<sub>w</sub> = ${fmt(p.tw,2)} · t<sub>f</sub> (média) = ${fmt(p.tf,2)} mm`
      : t==="RHS"? `H = ${fmt(p.H,0)} · B = ${fmt(p.B,0)} · t = ${fmt(p.t,2)} mm`
      : t==="L"? `b = ${fmt(p.b,1)} · t = ${fmt(p.t,2)} mm`
      : t==="LL"? `2 × L ${fmt(p.b,1)} × ${fmt(p.t,2)} mm · espaçamento g = ${fmt(p.g,1)} mm`
      : `2 × ${p.un.nome} (d = ${fmt(p.d,1)} · b<sub>f</sub> = ${fmt(p.un.bf,1)} · t<sub>w</sub> = ${fmt(p.tw,2)} · t<sub>f</sub> = ${fmt(p.tf,2)} mm) · g = ${fmt(p.g,1)} mm`;
    s.push(P("Dimensões",TIPOS_ACO_LONGO[t],dims,`massa = ${fmt(p.m,2)} kg/m`, t==="RHS"?"cantos vivos (raios desprezados)":t==="U"?"série americana (Gerdau)":""),
      P("Propriedades por decomposição em retângulos","A = ΣA<sub>i</sub> · y<sub>g</sub> = ΣA<sub>i</sub>y<sub>i</sub>/A · I = Σ(I<sub>i</sub> + A<sub>i</sub>·d<sub>i</sub>²) · Z = Σ|A<sub>i</sub>·d<sub>i</sub>| (linha neutra plástica)",`${p.R.length} retângulos`,`A = ${cm2(p.A)} · I<sub>x</sub> = ${I4(p.Ix)} · I<sub>y</sub> = ${I4(p.Iy)}`),
      P("Módulos e raios de giração","W = I/y<sub>máx</sub> · r = √(I/A)",`W<sub>x</sub> = ${cm3(p.Wx)} · W<sub>y</sub> = ${cm3(p.Wy)} · Z<sub>x</sub> = ${cm3(p.Zx)} · Z<sub>y</sub> = ${cm3(p.Zy)}`,`r<sub>x</sub> = ${cm(p.rx)} · r<sub>y</sub> = ${cm(p.ry)}`));
    if(t==="U") s.push(P("Torção e empenamento (U)","I<sub>t</sub> = (2·b'·t<sub>f</sub>³ + h'·t<sub>w</sub>³)/3 · e = 3b'²t<sub>f</sub>/(6b't<sub>f</sub> + h't<sub>w</sub>) · C<sub>w</sub> = t<sub>f</sub>b'³h'²/12 · (3b't<sub>f</sub> + 2h't<sub>w</sub>)/(6b't<sub>f</sub> + h't<sub>w</sub>)",`b' = b<sub>f</sub> − t<sub>w</sub>/2 = ${fmt(p.bf-p.tw/2,1)} · h' = d − t<sub>f</sub> = ${fmt(p.d-p.tf,1)} mm`,`I<sub>t</sub> = ${fmt(p.It/1e4,2)} cm⁴ · C<sub>w</sub> = ${fmt(p.Cw/1e6,0)} cm⁶ · x₀ = ${fmt(p.x0,1)} mm`));
    if(t==="RHS") s.push(P("Torção (seção fechada)","I<sub>t</sub> = 4·A<sub>m</sub>²·t / p<sub>m</sub>, A<sub>m</sub> = (B − t)(H − t), p<sub>m</sub> = 2[(B − t) + (H − t)]",`A<sub>m</sub> = ${fmt((p.B-p.t)*(p.H-p.t)/100,1)} cm²`,`I<sub>t</sub> = ${fmt(p.It/1e4,1)} cm⁴`));
    if(t==="LL") s.push(P("Torção e centro de torção (2L)","I<sub>t</sub> = 2·Σb·t³/3 · C<sub>w</sub> ≈ 0 · centro de torção no encontro das abas horizontais",`y₀ = ${fmt(p.y0,1)} mm`,`I<sub>t</sub> = ${fmt(p.It/1e4,3)} cm⁴`));
    if(t==="UU") s.push(P("Torção e empenamento (2U)","I<sub>t</sub> = 2·I<sub>t,U</sub> · C<sub>w</sub> ≈ I<sub>f,y</sub>·h'²/2 (mesas como as de um I)",`h' = ${fmt(p.d-p.tf,1)} mm`,`I<sub>t</sub> = ${fmt(p.It/1e4,2)} cm⁴ · C<sub>w</sub> = ${fmt(p.Cw/1e6,0)} cm⁶`));
  }
  s.push(P("Aço",ma.nome,`f<sub>y</sub> = ${ma.fy} MPa · f<sub>u</sub> = ${ma.fu} MPa`,"γ<sub>a1</sub> = 1,10","item 4.8"));
  return SEC(`Perfil ${p.nome} – ${ma.nome}`, resumo, s);
}

/* ---------- pilar / barra comprimida (W, U, tubo, 2L, 2U) ---------- */
function calcPilarAco(st){
  const p=perfilDe(st), ma=matAco(st); const L=num(st.L)*1000; if(!(L>0)) return {err:"Informe o comprimento L."};
  const {fy}=ma; const K=ACO.KE[st.vinc]||1;
  const Ly = num(st.Ly)>0? Math.min(num(st.Ly)*1000,L) : L;
  const Lx=L, Kx=K, Ky= num(st.Ly)>0? 1.0 : K, Kz=Ky, Lz=Ly;
  const KLx=Kx*Lx, KLy=Ky*Ly, KLz=Kz*Lz;
  const F=flambElastica(p,ma,KLx,KLy,KLz); const {Nex,Ney,Ne}=F;
  const Qf=fatorQ(p,ma); const Q=Qf.Q;
  const l0=Math.sqrt(Q*p.A*fy/Ne);
  const chi = l0<=1.5? Math.pow(0.658,l0*l0) : 0.877/(l0*l0);
  const NcRd=chi*Q*p.A*fy/ACO.ga1;
  const esb= p.tipo==="L"? Math.max(KLx,KLy)/p.rv : Math.max(KLx/p.rx, KLy/p.ry);
  const esbTxt= p.tipo==="L"? `KL/r<sub>v</sub> = ${fmt(esb,1)}` : `K<sub>x</sub>L<sub>x</sub>/r<sub>x</sub> = ${fmt(KLx/p.rx,1)} · K<sub>y</sub>L<sub>y</sub>/r<sub>y</sub> = ${fmt(KLy/p.ry,1)}`;
  const gg=num(st.gg)||1.4,gq=num(st.gq)||1.5;
  const Ng=nz(st.Ng), Nq=nz(st.Nq);
  const Nd=gg*Ng*1000+gq*Nq*1000;
  const flex=["W","U","RHS","UU"].includes(p.tipo);
  if(!flex && (nz(st.ex)||nz(st.ey))) return {err:"Perfis L e 2L: o app verifica apenas compressão centrada. Zere as excentricidades e<sub>x</sub>/e<sub>y</sub> ou escolha W, U, 2U ou tubo."};
  const ex=flex?nz(st.ex)*10:0, ey=flex?nz(st.ey)*10:0;
  const B1x = Nd<Nex? 1/(1-Nd/Nex) : Infinity, B1y = Nd<Ney? 1/(1-Nd/Ney) : Infinity;
  const Mx= ex? Nd*ex*Math.max(1,B1x) : 0, My= ey? Nd*ey*Math.max(1,B1y) : 0;
  const Rx= (ex||ey)? MRdX(p,ma,Ly,1.0) : null, Ry=(ex||ey)? MRdY(p,ma) : null;
  const n=Nd/NcRd, mx=Mx? Mx/Rx.MRd:0, my=My? My/Ry.MRd:0;
  const inter = n>=0.2? n+8/9*(mx+my) : n/2+(mx+my);
  function U(N){ const b1x=N<Nex?1/(1-N/Nex):1e9, b1y=N<Ney?1/(1-N/Ney):1e9; const a=N/NcRd, bx=ex?N*ex*b1x/Rx.MRd:0, by=ey?N*ey*b1y/Ry.MRd:0; return a>=0.2? a+8/9*(bx+by) : a/2+bx+by; }
  let lo=0,hi=NcRd; for(let k=0;k<70;k++){const mid=(lo+hi)/2; U(mid)<=1?lo=mid:hi=mid;}
  const NRd=(ex||ey)?lo:NcRd;
  const comp=p.tipo==="LL"||p.tipo==="UU";
  const lmax=comp? 0.5*esb*p.ri : 0, nEsp=comp? Math.max(1,Math.ceil(L/lmax)-1) : 0;
  const chk=[
    {t:"Compressão (flambagem global e local)", util:Nd/NcRd, det:`N<sub>c,Sd</sub> = ${fmt(Nd/1000,1)} kN · N<sub>c,Rd</sub> = ${fmt(NcRd/1000,1)} kN · χ = ${fmt(chi,3)} · Q = ${fmt(Q,3)} · ${F.modo}`},
    ...((ex||ey)?[{t:"Interação N + M", util:inter, det: n>=0.2? `N/N<sub>Rd</sub> + 8/9·(M<sub>x</sub>/M<sub>Rdx</sub> + M<sub>y</sub>/M<sub>Rdy</sub>) = ${fmt(inter,3)}`:`N/2N<sub>Rd</sub> + M<sub>x</sub>/M<sub>Rdx</sub> + M<sub>y</sub>/M<sub>Rdy</sub> = ${fmt(inter,3)}`}]:[]),
    {t:"Esbeltez KL/r ≤ 200", util:esb/200, det:esbTxt},
  ];
  const mem=[ secPerfil(p,ma),
    SEC("Força normal de cálculo", eqs(`N<sub>Sd</sub> = ${fmt(gg,2)}·N<sub>g</sub> + ${fmt(gq,2)}·N<sub>q</sub> = <b>${kN(Nd)}</b>`),
      [P("Combinação última normal","N<sub>Sd</sub> = γ<sub>g</sub>·N<sub>g</sub> + γ<sub>q</sub>·N<sub>q</sub>",`N<sub>Sd</sub> = ${fmt(gg,2)} × ${fmt(Ng,2)} + ${fmt(gq,2)} × ${fmt(Nq,2)}`,`N<sub>Sd</sub> = ${kN(Nd)}`,"item 4.7.7")]),
    SEC("Flambagem global", eqs(`K = ${fmt(K,2)} · K<sub>x</sub>L<sub>x</sub> = ${fmt(KLx/1000,2)} m · K<sub>y</sub>L<sub>y</sub> = ${fmt(KLy/1000,2)} m${p.fechado?"":` · K<sub>z</sub>L<sub>z</sub> = ${fmt(KLz/1000,2)} m`}`, `N<sub>ex</sub> = ${fmt(Nex/1000,0)} kN · N<sub>ey</sub> = ${fmt(Ney/1000,0)} kN${F.Nez?` · N<sub>ez</sub> = ${fmt(F.Nez/1000,0)} kN`:""}${F.Nft?` · N<sub>e,ft</sub> = ${fmt(F.Nft/1000,0)} kN`:""} → N<sub>e</sub> = ${fmt(Ne/1000,0)} kN (${F.modo})`),
      [ P("Coeficiente de flambagem",`${VINC_NOME[st.vinc]||"Biarticulado"}`,num(st.Ly)>0?`eixo y travado a cada ${fmt(Ly/1000,2)} m (K<sub>y</sub> = 1,0)`:"",`K<sub>x</sub> = ${fmt(Kx,2)} · K<sub>y</sub> = ${fmt(Ky,2)} · K<sub>z</sub> = ${fmt(Kz,2)}`,"Tabela E.1 (valores recomendados)"),
        ...passosFlamb(F,p,ma,KLx,KLy,KLz),
        P("Limite de esbeltez","KL/r ≤ 200",esbTxt, esb<=200?"OK":"NÃO ATENDE","item 5.3.4") ]),
    SEC("Flambagem local – fator Q", eqs(Qf.det.map(d=>`${d.nome}: b/t = ${fmt(d.bt,2)} (limite ${fmt(d.AL?d.l1:d.lim,2)})`).join(" · ")+` → Q = ${fmt(Q,3)}`), passosQ(Qf,p,ma)),
    SEC("Força axial resistente", eqs(`λ₀ = ${fmt(l0,3)} · χ = ${fmt(chi,3)} · N<sub>c,Rd</sub> = <b>${kN(NcRd)}</b>`),
      [ P("Índice de esbeltez reduzido","λ₀ = √(Q·A<sub>g</sub>·f<sub>y</sub> / N<sub>e</sub>)",`λ₀ = √(${fmt(Q,3)} × ${fmt(p.A,0)} × ${fy} / ${fmt(Ne,0)})`,`λ₀ = ${fmt(l0,4)}`,"item 5.3.3"),
        P("Fator de redução χ", l0<=1.5?"λ₀ ≤ 1,5 → χ = 0,658<sup>λ₀²</sup>":"λ₀ > 1,5 → χ = 0,877/λ₀²", l0<=1.5?`χ = 0,658<sup>${fmt(l0*l0,4)}</sup>`:`χ = 0,877 / ${fmt(l0*l0,4)}`,`χ = ${fmt(chi,4)}`),
        P("Força axial de compressão resistente","N<sub>c,Rd</sub> = χ·Q·A<sub>g</sub>·f<sub>y</sub> / γ<sub>a1</sub>",`N<sub>c,Rd</sub> = ${fmt(chi,4)} × ${fmt(Q,3)} × ${fmt(p.A/100,2)} cm² × ${fmt(fy/10,1)} kN/cm² / 1,10`,`N<sub>c,Rd</sub> = ${kN(NcRd)} ${Nd<=NcRd?"≥":"<"} N<sub>Sd</sub> = ${kN(Nd)}`,"item 5.3.2") ]) ];
  if(comp) mem.push(SEC("Barra composta – chapas espaçadoras", eqs(`ℓ<sub>máx</sub> = ${fmt(lmax/10,1)} cm → no mínimo <b>${nEsp} chapa(s) espaçadora(s)</b> intermediária(s)`),
      [ P("Condição para trabalho conjunto","ℓ/r<sub>i</sub> ≤ ½ · (KL/r)<sub>máx do conjunto</sub>",`r<sub>i</sub> = ${p.riTxt} = ${cm(p.ri)} · (KL/r)<sub>máx</sub> = ${fmt(esb,1)}`,`ℓ<sub>máx</sub> = 0,5 × ${fmt(esb,1)} × ${fmt(p.ri,1)} = ${fmt(lmax,0)} mm`,"NBR 8800 – barras compostas"),
        P("Número de chapas espaçadoras","n = ⌈L/ℓ<sub>máx</sub>⌉ − 1 (mínimo 1)",`L = ${fmt(L,0)} mm`,`n = ${nEsp} → espaçamento ≈ ${fmt(L/(nEsp+1)/10,0)} cm`),
        P("Ligação das chapas","chapas soldadas ou parafusadas (≥ 2 parafusos ou solda) com a mesma espessura g","g = "+fmt(p.g,1)+" mm","garante a seção composta") ]));
  if(ex||ey) mem.push(SEC("Flexocompressão", eqs(`M<sub>x,Sd</sub> = ${kNm(Mx)} · M<sub>y,Sd</sub> = ${kNm(My)} · M<sub>Rd,x</sub> = ${kNm(Rx.MRd)} · M<sub>Rd,y</sub> = ${kNm(Ry.MRd)}`, `interação = <b>${fmt(inter,3)}</b> ≤ 1 · N<sub>Rd</sub> (com estas excentricidades) = ${kN(NRd)}`),
      [ P("Amplificação de 2ª ordem (barra)","B₁ = C<sub>m</sub> / (1 − N<sub>Sd</sub>/N<sub>e1</sub>) ≥ 1, C<sub>m</sub> = 1,0",`B<sub>1x</sub> = 1/(1 − ${fmt(Nd/1000,1)}/${fmt(Nex/1000,0)}) · B<sub>1y</sub> = 1/(1 − ${fmt(Nd/1000,1)}/${fmt(Ney/1000,0)})`,`B<sub>1x</sub> = ${fmt(B1x,3)} · B<sub>1y</sub> = ${fmt(B1y,3)}`,"Anexo D"),
        P("Momentos solicitantes","M<sub>Sd</sub> = N<sub>Sd</sub> · e · B₁",`M<sub>x</sub> = ${fmt(Nd/1000,1)} × ${fmt(ex/10,2)} cm × ${fmt(Math.max(1,B1x),3)} · M<sub>y</sub> = ${fmt(Nd/1000,1)} × ${fmt(ey/10,2)} cm × ${fmt(Math.max(1,B1y),3)}`,`M<sub>x,Sd</sub> = ${kNm(Mx)} · M<sub>y,Sd</sub> = ${kNm(My)}`),
        ...passosMRd(Rx,p,ma,"Momento resistente em x (L<sub>b</sub> = L<sub>y</sub>, C<sub>b</sub> = 1)"),
        P("Momento resistente em y","M<sub>pl,y</sub> = Z<sub>y</sub>·f<sub>y</sub> ≤ 1,5·W<sub>y</sub>·f<sub>y</sub> · FLM/FLA no eixo de menor inércia",`M<sub>pl,y</sub> = ${fmt(p.Zy/1e3,1)} × ${fmt(fy/10,1)} = ${kNm(Ry.Mpl)}`,`M<sub>Rd,y</sub> = ${kNm(Ry.MRd)}`),
        P("Equação de interação", n>=0.2?"N<sub>Sd</sub>/N<sub>Rd</sub> ≥ 0,2 → N/N<sub>Rd</sub> + 8/9·(M<sub>x</sub>/M<sub>Rd,x</sub> + M<sub>y</sub>/M<sub>Rd,y</sub>) ≤ 1":"N<sub>Sd</sub>/N<sub>Rd</sub> < 0,2 → N/(2·N<sub>Rd</sub>) + (M<sub>x</sub>/M<sub>Rd,x</sub> + M<sub>y</sub>/M<sub>Rd,y</sub>) ≤ 1",`${fmt(n,3)} ${n>=0.2?"+ 8/9 ×":"/2 +"} (${fmt(mx,3)} + ${fmt(my,3)})`,`= ${fmt(inter,3)} → ${inter<=1?"OK":"NÃO ATENDE"}`,"item 5.5.1.2") ]));
  return {tipo:"pilar",mat:"aco",ok:chk.every(c=>c.util<=1),chk,mem,p,ma,Nd,NcRd,NRd,chi,l0,Q,K,L,Lx,Ly,lam:esb,Md:Math.max(Mx,My),nEsp,lmax,modo:F.modo,
    kpi:{R:NcRd,M:Math.max(Mx,My),u:Math.max(ex?ex*(Math.max(1,B1x)-1):0,ey?ey*(Math.max(1,B1y)-1):0)}};
}

/* ---------- barra de treliça em aço ---------- */
function calcBarraAco(st){
  const L=num(st.L)*1000; const e=esforcosBarra(st); const ma=matAco(st); const {fy,fu,E}=ma;
  const p=perfilDe(st); const cant=p.tipo==="L";
  const Ag=p.A, rmin=p.rmin; const ae=Math.min(1,num(st.ae)||0.85);
  let rc=null, rt=null;
  if(e.comp<0){
    if(!cant) rc=calcPilarAco({...st,vinc:"art",L:String(L/1000),Ly:"",Ng:String(e.Ng),Nq:String(e.Nq),ex:"0",ey:"0"});
    else {
      const Nd=-e.comp; const Qf=fatorQ(p,ma); const Qs=Qf.Q;
      const r1=p.rx, l1=L/r1; const KLr0= l1<=80? 72+0.75*l1 : 32+1.25*l1; const KLr=KLr0;
      const Ne=Math.PI**2*E*Ag/KLr**2; const l0=Math.sqrt(Qs*Ag*fy/Ne); const chi=l0<=1.5?Math.pow(0.658,l0*l0):0.877/(l0*l0);
      const NcRd=chi*Qs*Ag*fy/ACO.ga1; const lam=KLr;
      rc={NcRd,chk:[{t:"Compressão (cantoneira simples – esbeltez equivalente E.1.4)",util:Nd/NcRd,det:`N<sub>c,Sd</sub> = ${kN(Nd)} · N<sub>c,Rd</sub> = ${kN(NcRd)} · (KL/r)<sub>eq</sub> = ${fmt(KLr,1)} · χ = ${fmt(chi,3)} · Q = ${fmt(Qs,3)}`},{t:"Esbeltez KL/r ≤ 200",util:lam/200,det:`(KL/r)<sub>eq</sub> = ${fmt(lam,1)}`}],
        mem:[SEC(`Compressão – cantoneira ${p.nome}`,eqs(`A = ${cm2(Ag)} · r<sub>x1</sub> = ${cm(r1)} · L/r<sub>x1</sub> = ${fmt(l1,1)} → (KL/r)<sub>eq</sub> = ${fmt(KLr,1)} · χ = ${fmt(chi,3)} · N<sub>c,Rd</sub> = <b>${kN(NcRd)}</b>`),
          [ P("Propriedades (abas iguais)","A = t·(2b − t) · r<sub>x1</sub> = raio de giração em relação ao eixo paralelo à aba conectada",`b = ${fmt(p.b,1)} mm · t = ${fmt(p.t,2)} mm`,`A = ${cm2(Ag)} · r<sub>x1</sub> = ${cm(r1)} · r<sub>mín</sub> = ${cm(p.rv)}`),
            ...passosQ(Qf,p,ma),
            P("Esbeltez equivalente – cantoneira conectada por uma aba (treliça plana, barras adjacentes do mesmo lado)", l1<=80?"0 ≤ L/r<sub>x1</sub> ≤ 80 → (KL/r) = 72 + 0,75·L/r<sub>x1</sub>":"L/r<sub>x1</sub> > 80 → (KL/r) = 32 + 1,25·L/r<sub>x1</sub> ≤ 200",`L/r<sub>x1</sub> = ${fmt(L,0)} / ${fmt(r1,1)} = ${fmt(l1,1)}`,`(KL/r)<sub>eq</sub> = ${fmt(KLr,1)}`,"NBR 8800 E.1.4 (dispensa flexo-torção)"),
            P("Força de flambagem elástica","N<sub>e</sub> = π²·E·A<sub>g</sub>/(KL/r)²",`N<sub>e</sub> = π² × 200000 × ${fmt(Ag,0)} / ${fmt(KLr,1)}²`,`N<sub>e</sub> = ${kN(Ne)}`),
            P("Fator de redução","λ₀ = √(Q·A·f<sub>y</sub>/N<sub>e</sub>) · χ = 0,658<sup>λ₀²</sup> (λ₀ ≤ 1,5) ou 0,877/λ₀²",`λ₀ = ${fmt(l0,4)}`,`χ = ${fmt(chi,4)}`),
            P("Força resistente","N<sub>c,Rd</sub> = χ·Q·A·f<sub>y</sub>/γ<sub>a1</sub>",`${fmt(chi,4)} × ${fmt(Qs,3)} × ${fmt(Ag,0)} × ${fy} / 1,10`,`N<sub>c,Rd</sub> = ${kN(NcRd)} ${Nd<=NcRd?"≥":"<"} N<sub>c,Sd</sub> = ${kN(Nd)}`) ])]};
    }
  }
  if(e.trac>0){
    const Nd=e.trac; const N1=Ag*fy/ACO.ga1, N2=ae*Ag*fu/1.35; const NtRd=Math.min(N1,N2); const lam=L/rmin;
    const comp=p.tipo==="LL"||p.tipo==="UU"; const lEsp=comp? 300*p.ri : 0;
    rt={NtRd,chk:[{t:"Tração (escoamento e ruptura)",util:Nd/NtRd,det:`N<sub>t,Sd</sub> = ${kN(Nd)} · N<sub>t,Rd</sub> = ${kN(NtRd)}`},{t:"Esbeltez de barra tracionada L/r ≤ 300",util:lam/300,det:`L/r<sub>mín</sub> = ${fmt(lam,1)}`}],
      mem:[SEC("Tração (NBR 8800)",eqs(`N<sub>t,Rd</sub> = mín(A<sub>g</sub>f<sub>y</sub>/1,10; A<sub>e</sub>f<sub>u</sub>/1,35) = <b>${kN(NtRd)}</b>`),
        [ P("Escoamento da seção bruta","N<sub>t,Rd</sub> = A<sub>g</sub>·f<sub>y</sub>/γ<sub>a1</sub>",`${fmt(Ag,0)} × ${fy} / 1,10`,`N<sub>t,Rd</sub> = ${kN(N1)}`,"5.2.2"),
          P("Ruptura da seção líquida efetiva","N<sub>t,Rd</sub> = A<sub>e</sub>·f<sub>u</sub>/γ<sub>a2</sub>, A<sub>e</sub> = C<sub>t</sub>·A<sub>n</sub> (adotado A<sub>e</sub>/A<sub>g</sub> = "+fmt(ae,2)+")",`${fmt(ae,2)} × ${fmt(Ag,0)} × ${fu} / 1,35`,`N<sub>t,Rd</sub> = ${kN(N2)}`,"γ<sub>a2</sub> = 1,35"),
          P("Verificação","N<sub>t,Sd</sub> ≤ N<sub>t,Rd</sub>",`${kN(Nd)} ≤ ${kN(NtRd)}`,Nd<=NtRd?"OK":"NÃO ATENDE"),
          P("Esbeltez","L/r ≤ 300",`${fmt(L,0)} / ${fmt(rmin,1)}`,`L/r = ${fmt(lam,1)}`,"5.2.8"),
          ...(comp?[P("Barra composta tracionada – espaçadores","ℓ/r<sub>i</sub> ≤ 300 para cada perfil isolado",`r<sub>i</sub> = ${cm(p.ri)}`,`espaçamento máximo ${fmt(lEsp/10,0)} cm`)]:[]) ])]};
  }
  return fecharBarra(rc,rt,e,{mat:"aco",L,p,ma,cant});
}

/* ---------- desenho genérico da seção ---------- */
function svgPerfilI(p, opts={}){
  if(!p.tipo||p.tipo==="W") return svgPerfilW(p,opts);
  const W=200,H=200; const q=propsRet(p.R);
  const bw=q.xmax-q.xmin, bh=q.ymax-q.ymin; const k=Math.min(130/bh,120/bw);
  const ox=W/2-10-(q.xmin+bw/2)*k, oy=H/2-4+(q.ymin+bh/2)*k; // y para cima
  const X=x=>ox+x*k, Y=y=>oy-y*k;
  let s=`<svg class="figure" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${DEFS}`;
  if(p.tipo==="RHS"){ const t=Math.max(2,p.t*k);
    s+=`<path d="M${X(-p.B/2)} ${Y(p.H/2)} h${p.B*k} v${p.H*k} h${-p.B*k} Z M${X(-p.B/2)+t} ${Y(p.H/2)+t} v${p.H*k-2*t} h${p.B*k-2*t} v${-(p.H*k-2*t)} Z" fill="url(#gSteelV)" fill-rule="evenodd" stroke="#2c3f55" stroke-width="1.6"/>`;
  } else {
    if(p.g>0) s+=`<rect x="${X(-p.g/2)}" y="${Y(q.ymax)-10}" width="${p.g*k}" height="${bh*k+20}" fill="#d8dee6" stroke="#7d93ab" stroke-dasharray="3 2"/><text x="${X(0)}" y="${Y(q.ymin)+20}" font-size="9" fill="#7b6a5a" text-anchor="middle">chapa g = ${fmt(p.g,1)}</text>`;
    p.R.forEach(r=>{ s+=`<rect x="${X(r.x-r.w/2)}" y="${Y(r.y+r.h/2)}" width="${Math.max(1.5,r.w*k)}" height="${Math.max(1.5,r.h*k)}" fill="url(#gSteelV)" stroke="#2c3f55" stroke-width=".6"/>`; });
  }
  const gx=X(q.cx), gy=Y(q.cy);
  s+=`<line x1="${X(q.xmin)-10}" y1="${gy}" x2="${X(q.xmax)+10}" y2="${gy}" stroke="#2b1d12" stroke-dasharray="5 3" stroke-opacity=".5"/><text x="${X(q.xmax)+12}" y="${gy+4}" font-size="10" fill="#7b6a5a">x</text>`;
  s+=`<line x1="${gx}" y1="${Y(q.ymax)-10}" x2="${gx}" y2="${Y(q.ymin)+10}" stroke="#2b1d12" stroke-dasharray="5 3" stroke-opacity=".5"/><text x="${gx+3}" y="${Y(q.ymax)-4}" font-size="10" fill="#7b6a5a">y</text>`;
  s+=`<circle cx="${gx}" cy="${gy}" r="2.6" fill="#b3261e"/>`;
  if(p.tipo==="U"){ const cxs=X(q.cx-p.x0); s+=`<circle cx="${cxs}" cy="${gy}" r="3" fill="none" stroke="#1f5f8b" stroke-width="1.5"/><text x="${cxs}" y="${gy-6}" font-size="8.5" fill="#1f5f8b" text-anchor="middle">CT</text>`; }
  s+=cota(X(q.xmin),Y(q.ymax)-14,X(q.xmax),Y(q.ymax)-14,`${fmt(bw,0)}`);
  s+=`<g>${cota(X(q.xmax)+22,Y(q.ymax),X(q.xmax)+22,Y(q.ymin),"")}</g><text x="${X(q.xmax)+28}" y="${(Y(q.ymax)+Y(q.ymin))/2}" font-size="10.5" font-weight="600" transform="rotate(-90 ${X(q.xmax)+28} ${(Y(q.ymax)+Y(q.ymin))/2})" text-anchor="middle" dy="8">${fmt(bh,0)}</text>`;
  const esp = p.tipo==="RHS"? `t = ${fmt(p.t,2)} mm` : (p.tipo==="L"||p.tipo==="LL")? `t = ${fmt(p.t,2)} mm` : `t<tspan font-size="7">w</tspan> ${fmt(p.tw,1)} · t<tspan font-size="7">f</tspan> ${fmt(p.tf,1)} mm`;
  s+=`<text x="${W/2}" y="${H-17}" font-size="9.5" fill="#2c3f55" text-anchor="middle">${esp} · ● CG</text>`;
  s+=`<text x="${W/2}" y="${H-3}" font-size="${p.nome.length>26?9.5:11}" fill="#38506a" text-anchor="middle" font-weight="700">${esc(p.nome)}</text></svg>`;
  return s;
}
function tabelaPerfil(p){
  const I4=x=>fmt(x/1e4,x<1e5?2:0);
  const rows=[["massa",`${fmt(p.m,p.m<20?2:1)} kg/m`],["A",`${fmt(p.A/100,2)} cm²`],["I<sub>x</sub>",`${I4(p.Ix)} cm⁴`],["W<sub>x</sub>",`${fmt(p.Wx/1e3,1)} cm³`]];
  if(p.tipo!=="L"&&p.tipo!=="LL") rows.push(["Z<sub>x</sub>",`${fmt(p.Zx/1e3,1)} cm³`]);
  rows.push(["I<sub>y</sub>",`${I4(p.Iy)} cm⁴`],["r<sub>x</sub> / r<sub>y</sub>",`${fmt(p.rx/10,2)} / ${fmt(p.ry/10,2)} cm`]);
  if(p.tipo==="L") rows.push(["r<sub>mín</sub> (eixo v)",`${fmt(p.rv/10,2)} cm`]);
  if(p.tipo==="LL"||p.tipo==="UU") rows.push(["r<sub>i</sub> (perfil isolado)",`${fmt(p.ri/10,2)} cm`]);
  if(p.It) rows.push(["I<sub>t</sub>",`${fmt(p.It/1e4,p.It<1e4?3:2)} cm⁴`]);
  return `<table class="props">${rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join("")}</table>`;
}

/* ---------- seletor de perfil (telas de entrada) ---------- */
function seletorAco(st,tipos){
  if(!tipos.includes(st.tipoPerf)) st.tipoPerf=tipos.includes("W")?"W":tipos[0];
  const t=st.tipoPerf; let h=seg("tipoPerf",st,tipos.map(x=>[x,TIPOS_ACO[x]]));
  if(t==="LL"||t==="UU"||t==="L") h+=`<p class="note" style="margin:6px 0">${TIPOS_ACO_LONGO[t]}</p>`;
  if(t==="IS"){ ["isd","isbf","istw","istf"].forEach((k,i)=>{ if(st[k]===undefined) st[k]=["400","200","6,3","9,5"][i]; });
    h+=`<div class="row">${fld("isd","Altura d",st,{unit:"mm"})}${fld("isbf","Largura da mesa b<sub>f</sub>",st,{unit:"mm"})}</div><div class="row">${fld("istw","Espessura da alma t<sub>w</sub>",st,{unit:"mm"})}${fld("istf","Espessura da mesa t<sub>f</sub>",st,{unit:"mm"})}</div>
    <div class="hint">Informe as chapas do perfil (tabelas CVS, VS e CS de Usiminas, ArcelorMittal e outros, ou sob medida). As propriedades são calculadas pela geometria e a flambagem local da mesa usa k<sub>c</sub>.</div>`; }
  if(t==="W"){ const grupos={}; PERFIS.forEach(x=>{ const g=x.nome.replace(/ x .*$/,"").replace(/\s+/g," "); (grupos[g]=grupos[g]||[]).push(x); });
    h+=`<label class="f"><span>Perfil W / HP (Gerdau)</span><select data-k="perfil">${Object.entries(grupos).map(([g,a])=>`<optgroup label="${g}">${a.map(x=>`<option ${x.nome===st.perfil?"selected":""}>${x.nome}</option>`).join("")}</optgroup>`).join("")}</select></label>`; }
  if(t==="U"||t==="UU"){ if(!PERFIS_U.some(u=>u.nome===st.perfilU)) st.perfilU=PERFIS_U[5].nome;
    h+=`<label class="f"><span>Perfil U laminado</span><select data-k="perfilU">${PERFIS_U.map(u=>`<option ${u.nome===st.perfilU?"selected":""}>${esc(u.nome)}</option>`).join("")}</select></label>`; }
  if(t==="L"||t==="LL"){ if(!CANTONEIRAS.some(c=>c.nome===st.cant)) st.cant=CANTONEIRAS[6].nome;
    h+=`<label class="f"><span>Cantoneira de abas iguais</span><select data-k="cant">${CANTONEIRAS.map(c=>`<option ${c.nome===st.cant?"selected":""}>${esc(c.nome)}</option>`).join("")}</select></label>`; }
  if(t==="LL"||t==="UU"){ if(st.gap===undefined) st.gap="8"; h+=fld("gap","Espaçamento entre perfis g (chapa de ligação)",st,{unit:"mm",hint:"igual à espessura da chapa gusset; 0 = perfis encostados"}); }
  if(t==="RHS"){ if(!st.tubo) st.tubo=TUBOS[4].nome;
    h+=`<label class="f"><span>Tubo H × B × t (mm)</span><select data-k="tubo">${TUBOS.map(x=>`<option ${x.nome===st.tubo?"selected":""}>${x.nome}</option>`).join("")}<option value="custom" ${st.tubo==="custom"?"selected":""}>Personalizado…</option></select></label>`;
    if(st.tubo==="custom"){ ["th","tb","tt"].forEach((k,i)=>{ if(st[k]===undefined) st[k]=["150","100","5"][i]; }); h+=`<div class="row">${fld("th","Altura H",st,{unit:"mm"})}${fld("tb","Largura B",st,{unit:"mm"})}${fld("tt","Espessura t",st,{unit:"mm"})}</div>`; } }
  const p=perfilDe(st);
  h+=`<div class="row ac"><div id="sec" style="flex:1">${svgPerfilI(p)}</div><div style="flex:1" id="props">${tabelaPerfil(p)}</div></div>`;
  return h;
}
const CHAVES_SECAO_ACO = ["perfil","perfilU","cant","gap","th","tb","tt","isd","isbf","istw","istf"];
function atualizarSecaoAco(st){ if(!$("#sec")) return; const p=perfilDe(st); $("#sec").innerHTML=svgPerfilI(p); if($("#props")) $("#props").innerHTML=tabelaPerfil(p); }

/* ---------- flexão de cantoneira simples (L) e dupla (2L) ----------
   A NBR 8800 não detalha T/cantoneiras fletidas: adota-se o AISC 360-16 (F9 e F10) como complemento,
   com γa1 = 1,10. sinal = +1 (momento positivo: abas horizontais/topo comprimidos), −1 (negativo). */
function MRdAng(p,ma,Lb,Cb,sinal){
  const {fy,E,G}=ma, s=Math.sqrt(E/fy), ga=ACO.ga1, bt=p.b/p.t;
  const lp=0.54*s, lr=0.91*s;
  const legM=Sc=> bt<=lp? Infinity : bt<=lr? fy*Sc*(2.43-1.72*bt/s) : 0.71*E/bt**2*Sc;
  if(p.tipo==="L"){
    const My=0.8*fy*p.Wxmin, Myld=1.5*My;
    let Mcr=Infinity, Mlt=Myld;
    if(Lb>0){ Mcr=0.58*E*p.b**4*p.t*Cb/Lb**2*(Math.sqrt(1+0.88*(Lb*p.t/p.b**2)**2)-1);
      Mlt = My/Mcr<=1? Math.min(Myld,(1.92-1.17*Math.sqrt(My/Mcr))*My) : (0.92-0.17*Mcr/My)*Mcr; }
    const Mleg=legM(0.8*p.Wxmin);
    const Mrk=Math.min(Myld,Mlt,Mleg);
    return {MRd:Mrk/ga,Mrk,My,Myld,Mcr,Mlt,Mleg,bt,lp,lr,Lb,Cb,ang:"L",Mpl:Myld,Mfla:Myld,Mflm:Mleg,Mflt:Mlt};
  }
  // 2L (forma de T: abas horizontais em cima = "mesa", abas verticais = "alma")
  const Sx=Math.min(p.Wxt,p.Wxb), My=fy*Sx, J=p.It, d=p.d;
  const tracAlma = sinal>0; // M+ comprime as abas horizontais (topo) → abas verticais tracionadas
  const Mp = tracAlma? Math.min(fy*p.Zx,1.6*My) : 1.5*My;
  const B=(tracAlma?1:-1)*2.3*(d/Math.max(Lb,1))*Math.sqrt(p.Iy/J);
  const Mcr= Lb>0? 1.95*E/Lb*Math.sqrt(p.Iy*J)*(B+Math.sqrt(1+B*B)) : Infinity;
  let Mlt, Lp=1.76*p.ry*s, Lr=1.95*(E/fy)*Math.sqrt(p.Iy*J)/Sx*Math.sqrt(2.36*(fy/E)*d*Sx/J+1);
  if(tracAlma) Mlt = Lb<=Lp? Mp : Lb<=Lr? Mp-(Mp-My)*(Lb-Lp)/(Lr-Lp) : Math.min(Mp,Mcr);
  else Mlt = Math.min(My,Mcr);
  const Mleg = legM(tracAlma? p.Wxt : p.Wxb);
  const Mrk=Math.min(Mp,Mlt,Mleg);
  return {MRd:Mrk/ga,Mrk,My,Mp,Mcr,Mlt,Mleg,bt,lp,lr,Lb,Cb,B,Lp,Lr,ang:"LL",tracAlma,Mpl:Mp,Mfla:Mp,Mflm:Mleg,Mflt:Mlt};
}
function passosMRdAng(R,p,ma,titulo){
  const ref="AISC 360-16 "+(R.ang==="L"?"F10":"F9")+" (complementar à NBR 8800)";
  const leg=P("Flambagem local das abas comprimidas","λ = b/t · λ<sub>p</sub> = 0,54·√(E/f<sub>y</sub>) · λ<sub>r</sub> = 0,91·√(E/f<sub>y</sub>) · M = f<sub>y</sub>·S<sub>c</sub>·(2,43 − 1,72·λ·√(f<sub>y</sub>/E)) ou 0,71·E·S<sub>c</sub>/λ²",`λ = ${fmt(R.bt,2)} · λ<sub>p</sub> = ${fmt(R.lp,2)} · λ<sub>r</sub> = ${fmt(R.lr,2)}`, isFinite(R.Mleg)?`M<sub>Rk,FLM</sub> = ${kNm(R.Mleg)}`:"abas compactas – não limita",ref);
  const fim=P(titulo||"Momento resistente de cálculo","M<sub>Rd</sub> = M<sub>Rk</sub>/γ<sub>a1</sub>",`M<sub>Rk</sub> = ${kNm(R.Mrk)} / 1,10`,`M<sub>Rd</sub> = ${kNm(R.MRd)}`);
  if(R.ang==="L") return [
    P("Momento de início de escoamento (eixo geométrico)","M<sub>y</sub> = 0,8·f<sub>y</sub>·S<sub>x,mín</sub> · escoamento: M = 1,5·M<sub>y</sub>",`S<sub>x,mín</sub> = ${cm3(p.Wxmin)}`,`M<sub>y</sub> = ${kNm(R.My)} · 1,5·M<sub>y</sub> = ${kNm(R.Myld)}`,ref),
    P("FLT – cantoneira sem contenção lateral","M<sub>cr</sub> = 0,58·E·b⁴·t·C<sub>b</sub>/L<sub>b</sub>²·[√(1 + 0,88·(L<sub>b</sub>·t/b²)²) − 1] (máx. compressão na ponta da aba)",`L<sub>b</sub> = ${fmt(R.Lb,0)} mm · C<sub>b</sub> = ${fmt(R.Cb,2)}`,`M<sub>cr</sub> = ${kNm(R.Mcr)} → M<sub>Rk,FLT</sub> = ${kNm(R.Mlt)}`),
    leg, fim ];
  return [
    P("Momento de escoamento (2L como seção T)","M<sub>y</sub> = f<sub>y</sub>·S<sub>x</sub> · abas verticais tracionadas: M<sub>p</sub> = f<sub>y</sub>·Z<sub>x</sub> ≤ 1,6·M<sub>y</sub> · comprimidas: 1,5·M<sub>y</sub>",`S<sub>x,topo</sub> = ${cm3(p.Wxt)} · S<sub>x,base</sub> = ${cm3(p.Wxb)} · momento ${R.tracAlma?"positivo (topo comprimido)":"negativo (pontas das abas verticais comprimidas)"}`,`M<sub>y</sub> = ${kNm(R.My)} · M<sub>p</sub> = ${kNm(R.Mp)}`,ref),
    P("FLT – seção T / dupla cantoneira","M<sub>cr</sub> = 1,95·E/L<sub>b</sub>·√(I<sub>y</sub>·J)·(B + √(1 + B²)), B = ±2,3·(d/L<sub>b</sub>)·√(I<sub>y</sub>/J)",`L<sub>b</sub> = ${fmt(R.Lb,0)} mm · B = ${fmt(R.B,3)}${R.tracAlma?` · L<sub>p</sub> = ${fmt(R.Lp,0)} · L<sub>r</sub> = ${fmt(R.Lr,0)} mm`:""}`,`M<sub>cr</sub> = ${kNm(R.Mcr)} → M<sub>Rk,FLT</sub> = ${kNm(R.Mlt)}`),
    leg, fim ];
}
function MRdSinal(p,ma,Lb,Cb,sinal){ return (p.tipo==="L"||p.tipo==="LL")? MRdAng(p,ma,Lb,Cb,sinal) : MRdX(p,ma,Lb,Cb); }
function passosMRdG(R,p,ma,t){ return R.ang? passosMRdAng(R,p,ma,t) : passosMRd(R,p,ma,t); }
