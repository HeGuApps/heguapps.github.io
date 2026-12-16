/* =====================================================================
   DESENHOS (SVG)
   ===================================================================== */
const fmt = (x,d=2) => isFinite(x) ? x.toLocaleString("pt-BR",{minimumFractionDigits:d,maximumFractionDigits:d}) : "—";
let _uid=0; const uid=()=>"u"+(++_uid);

const DEFS = `<defs>
 <linearGradient id="gWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9a96b"/><stop offset=".5" stop-color="#b9824a"/><stop offset="1" stop-color="#8a5a2b"/></linearGradient>
 <linearGradient id="gWoodV" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a5a2b"/><stop offset=".45" stop-color="#d9a96b"/><stop offset="1" stop-color="#8a5a2b"/></linearGradient>
 <linearGradient id="gConc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9cbcd"/><stop offset="1" stop-color="#9a9da1"/></linearGradient>
 <linearGradient id="gConcV" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9a9da1"/><stop offset=".5" stop-color="#d3d5d7"/><stop offset="1" stop-color="#9a9da1"/></linearGradient>
 <linearGradient id="gSteel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d93ab"/><stop offset=".5" stop-color="#b9c8d8"/><stop offset="1" stop-color="#5e7690"/></linearGradient>
 <linearGradient id="gSteelV" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5e7690"/><stop offset=".5" stop-color="#c3d1df"/><stop offset="1" stop-color="#5e7690"/></linearGradient>
 <pattern id="dots" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r="1" fill="#6f7377" opacity=".5"/><circle cx="6.5" cy="7" r=".8" fill="#6f7377" opacity=".45"/></pattern>
 <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="#6b5a4a" stroke-width="1.4"/></pattern>
 <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#b3261e"/></marker>
 <marker id="arrB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#2b1d12"/></marker>
</defs>`;
const FILL = {madeira:{h:"url(#gWood)",v:"url(#gWoodV)",stroke:"#5b3a1c"}, concreto:{h:"url(#gConc)",v:"url(#gConcV)",stroke:"#5c6066"}, aco:{h:"url(#gSteel)",v:"url(#gSteelV)",stroke:"#38506a"}};

function grainLines(x,y,w,h,horizontal=true){
  let s=""; const n = horizontal? Math.max(2,Math.round(h/4)) : Math.max(2,Math.round(w/4));
  for(let i=1;i<n;i++){
    if(horizontal){ const yy=y+i*h/n, a=(i%2?1.6:-1.2); s+=`<path d="M${x} ${yy} C ${x+w*.3} ${yy+a}, ${x+w*.6} ${yy-a}, ${x+w} ${yy+a*.5}" stroke="#7a4a20" stroke-opacity=".28" stroke-width=".8" fill="none"/>`; }
    else { const xx=x+i*w/n, a=(i%2?1.6:-1.2); s+=`<path d="M${xx} ${y} C ${xx+a} ${y+h*.3}, ${xx-a} ${y+h*.6}, ${xx+a*.5} ${y+h}" stroke="#7a4a20" stroke-opacity=".28" stroke-width=".8" fill="none"/>`; }
  }
  return s;
}
function textura(mat,x,y,w,h,horiz=true){
  if(mat==="madeira") return grainLines(x,y,w,h,horiz);
  if(mat==="concreto") return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#dots)"/>`;
  return horiz? `<line x1="${x}" y1="${y+2}" x2="${x+w}" y2="${y+2}" stroke="#38506a" stroke-width="2"/><line x1="${x}" y1="${y+h-2}" x2="${x+w}" y2="${y+h-2}" stroke="#38506a" stroke-width="2"/>`
               : `<line x1="${x+2}" y1="${y}" x2="${x+2}" y2="${y+h}" stroke="#38506a" stroke-width="2"/><line x1="${x+w-2}" y1="${y}" x2="${x+w-2}" y2="${y+h}" stroke="#38506a" stroke-width="2"/>`;
}
function pino(x,y){
  return `<path d="M${x} ${y} L${x-10} ${y+16} L${x+10} ${y+16} Z" fill="#fff" stroke="#2b1d12" stroke-width="1.7"/><circle cx="${x}" cy="${y}" r="2.3" fill="#2b1d12"/>
  <rect x="${x-15}" y="${y+16}" width="30" height="6" fill="url(#hatch)"/><line x1="${x-15}" y1="${y+16}" x2="${x+15}" y2="${y+16}" stroke="#2b1d12" stroke-width="1.7"/>`;
}
function rolete(x,y){
  return `<path d="M${x} ${y} L${x-10} ${y+12} L${x+10} ${y+12} Z" fill="#fff" stroke="#2b1d12" stroke-width="1.7"/><circle cx="${x-5}" cy="${y+15}" r="2.7" fill="#fff" stroke="#2b1d12" stroke-width="1.3"/><circle cx="${x+5}" cy="${y+15}" r="2.7" fill="#fff" stroke="#2b1d12" stroke-width="1.3"/>
  <rect x="${x-15}" y="${y+18}" width="30" height="6" fill="url(#hatch)"/><line x1="${x-15}" y1="${y+18}" x2="${x+15}" y2="${y+18}" stroke="#2b1d12" stroke-width="1.7"/>`;
}
function engasteV(x,y1,y2,lado=-1){ const w=11, xr=lado<0?x-w:x; return `<rect x="${xr}" y="${y1}" width="${w}" height="${y2-y1}" fill="url(#hatch)"/><line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="#2b1d12" stroke-width="2.2"/>`; }
function engasteMeio(x,y1,y2){ return `<rect x="${x-9}" y="${y1}" width="18" height="${y2-y1}" fill="url(#hatch)" stroke="#2b1d12" stroke-width="1.6"/>`; }
function engasteH(x1,x2,y,cima=false){ return `<rect x="${x1}" y="${cima?y-11:y}" width="${x2-x1}" height="11" fill="url(#hatch)"/><line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#2b1d12" stroke-width="2.2"/>`; }
function cota(x1,y1,x2,y2,txt,off=0){
  const mx=(x1+x2)/2,my=(y1+y2)/2, vert=Math.abs(x1-x2)<1;
  const t = vert? `<text x="${mx-6+off}" y="${my}" font-size="11.5" text-anchor="end" dominant-baseline="middle" font-weight="600">${txt}</text>` : `<text x="${mx}" y="${my-5+off}" font-size="11.5" text-anchor="middle" font-weight="600">${txt}</text>`;
  const tk = vert? `<line x1="${x1-4}" y1="${y1}" x2="${x1+4}" y2="${y1}" stroke="#2b1d12"/><line x1="${x2-4}" y1="${y2}" x2="${x2+4}" y2="${y2}" stroke="#2b1d12"/>` : `<line x1="${x1}" y1="${y1-4}" x2="${x1}" y2="${y1+4}" stroke="#2b1d12"/><line x1="${x2}" y1="${y2-4}" x2="${x2}" y2="${y2+4}" stroke="#2b1d12"/>`;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#2b1d12" marker-start="url(#arrB)" marker-end="url(#arrB)"/>${tk}${t}`;
}
function seta(x,y1,y2,cor="#b3261e",w=1.5){ return `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="${cor}" stroke-width="${w}" marker-end="url(#arr)"/>`; }

/* ---------- esquema da viga com vínculos e vãos ---------- */
function apoioSVG(t,x,y,j,n){
  if(t==="apoio") return j===0? pino(x,y) : rolete(x,y);
  if(t==="engaste"){ if(j===0) return engasteV(x,y-30,y+16,-1); if(j===n) return engasteV(x,y-30,y+16,1); return engasteMeio(x,y-26,y+12); }
  return "";
}
function svgVigaEsquema(st, mat){
  const W=360,H=190, x0=26, x1=334, yb=96, th=12;
  const L=st.vaos.map(v=>Math.max(0.1,num(v)||0.1)); const tot=L.reduce((a,b)=>a+b,0);
  const X=[x0]; L.forEach(l=>X.push(X[X.length-1]+(x1-x0)*l/tot));
  const F=FILL[mat];
  let s=`<svg class="figure" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${DEFS}`;
  const porVao = st.porVao && L.length>1 && st.cv;
  const cvs = L.map((l,i)=> porVao? (st.cv[i]||st) : st);
  const wv = cvs.map(c=>nz(c.g)+nz(c.q)); const wmax=Math.max(...wv,0.001);
  if(wv.some(w=>w>0)||st.pp){
    cvs.forEach((c,i)=>{
      const w=wv[i]; const top = porVao? 50+(1-(w/wmax))*26 : 50;
      if(w<=0 && !st.pp) return;
      const xa=X[i], xb=X[i+1];
      s+=`<rect x="${xa}" y="${top}" width="${xb-xa}" height="${yb-2-top}" fill="#b3261e" fill-opacity=".06"/><line x1="${xa}" y1="${top}" x2="${xb}" y2="${top}" stroke="#b3261e" stroke-width="2"/>`;
      const n=Math.max(2,Math.round((xb-xa)/24)); for(let k=0;k<=n;k++) s+=seta(xa+(xb-xa)*k/n,top,yb-2);
      if(porVao) s+=`<text x="${(xa+xb)/2}" y="${top-5}" font-size="10.5" fill="#b3261e" font-weight="700" text-anchor="middle">${fmt(w,1)} kN/m</text>`;
    });
    if(!porVao) s+=`<text x="${x0}" y="43" font-size="12" fill="#b3261e" font-weight="700">g + q = ${fmt(wv[0],2)} kN/m${st.pp?" + peso próprio":""}</text>`;
  }
  (typeof pontosDe==="function"? pontosDe(st) : []).forEach((p,k)=>{
    const i=Math.min(L.length,Math.max(1,+p.v||1))-1; const Pi=nz(p.Pg)+nz(p.Pq); if(!(Pi>0)) return;
    const a=num(p.a); const def = !(isFinite(a)&&String(p.a).trim()!=="");
    const xp = def? (st.apoios[i]==="livre"? X[i] : (st.apoios[i+1]==="livre"? X[i+1] : (X[i]+X[i+1])/2)) : X[i]+(X[i+1]-X[i])*Math.min(1,Math.max(0,a/L[i]));
    s+=`<line x1="${xp}" y1="10" x2="${xp}" y2="${yb-2}" stroke="#7a1d16" stroke-width="3" marker-end="url(#arr)"/>`;
    const right = xp>W-90;
    s+=`<text x="${xp+(right?-6:6)}" y="${18+ (k%2)*11}" font-size="11" fill="#7a1d16" font-weight="700" text-anchor="${right?"end":"start"}">P${k+1} = ${fmt(Pi,1)} kN</text>`;
    if(!def){ s+=`<line x1="${X[i]}" y1="${yb+40}" x2="${xp}" y2="${yb+40}" stroke="#7a1d16" stroke-width=".8" stroke-dasharray="3 2"/><text x="${(X[i]+xp)/2}" y="${yb+38}" font-size="9.5" fill="#7a1d16" text-anchor="middle">a = ${fmt(a,2)} m</text>`; }
  });
  s+=`<rect x="${x0}" y="${yb}" width="${x1-x0}" height="${th}" rx="1.5" fill="${F.h}" stroke="${F.stroke}" stroke-width="1.2"/>${textura(mat,x0,yb,x1-x0,th)}`;
  st.apoios.forEach((t,j)=>{ s+=apoioSVG(t,X[j],yb+th,j,L.length); if(t==="livre") s+=`<circle cx="${X[j]}" cy="${yb+th/2}" r="3" fill="#fff" stroke="#7b6a5a" stroke-dasharray="2 2"/>`; });
  L.forEach((l,i)=>{ s+=cota(X[i],H-16,X[i+1],H-16,`L${L.length>1?i+1:""} = ${fmt(l,2)} m`); });
  return s+`</svg>`;
}

/* ---------- diagramas a partir da análise ---------- */
function svgDiagrama(r, tipo, opts={}){
  const W=360, x0=26, x1=334; const tot=r.spans.reduce((a,b)=>a+b,0); const X=x=>x0+(x1-x0)*x/tot;
  let H=130, base=68, amp=44, pts, cor, rot, unit, fat;
  const envl = tipo!=="u" && r.pts.length && r.pts[0].Mmax!==undefined;
  let hi=null, lo=null;
  if(tipo==="M"){ pts=r.pts.map(p=>({x:p.x,y:p.M})); cor="#b3261e"; rot="M"; unit="kN·m"; fat=1e-6; if(envl){ hi=r.pts.map(p=>({x:p.x,y:p.Mmax})); lo=r.pts.map(p=>({x:p.x,y:p.Mmin})); } }
  else if(tipo==="V"){ pts=r.pts.map(p=>({x:p.x,y:p.V})); cor="#2a5d8f"; rot="V"; unit="kN"; fat=1e-3; if(envl){ hi=r.pts.map(p=>({x:p.x,y:p.Vmax})); lo=r.pts.map(p=>({x:p.x,y:p.Vmin})); } }
  else { pts=r.v.map(p=>({x:p.x,y:p.v})); cor="#2a5d8f"; rot="u"; unit="mm"; fat=1; }
  if(hi){ pts=[...hi,...lo]; }
  const ymax=Math.max(...pts.map(p=>p.y)), ymin=Math.min(...pts.map(p=>p.y));
  const big=Math.max(Math.abs(ymax),Math.abs(ymin))||1;
  // M positivo desenhado para baixo (lado tracionado); V positivo para cima; deformada para baixo
  const sgn = tipo==="V"? -1 : 1;
  const Y=y=> base + sgn*y/big*amp;
  const curva=a=>{ let q=`M${X(a[0].x)} ${base}`; a.forEach(p=>q+=` L${X(p.x).toFixed(1)} ${Y(p.y).toFixed(1)}`); return q+` L${X(a[a.length-1].x)} ${base}`; };
  let d = hi? curva(hi)+" "+curva(lo) : curva(pts);
  let s=`<svg class="figure" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${DEFS}`;
  if(tipo==="u"){
    s+=`<line x1="${x0}" y1="${base}" x2="${x1}" y2="${base}" stroke="#2b1d12" stroke-dasharray="4 3" stroke-opacity=".5"/>`;
    s+=`<path d="${pts.map((p,i)=>(i?"L":"M")+X(p.x).toFixed(1)+" "+Y(p.y).toFixed(1)).join(" ")}" fill="none" stroke="${opts.fill||"#8a5a2b"}" stroke-width="7" stroke-opacity=".55"/>`;
    s+=`<path d="${pts.map((p,i)=>(i?"L":"M")+X(p.x).toFixed(1)+" "+Y(p.y).toFixed(1)).join(" ")}" fill="none" stroke="${cor}" stroke-width="2"/>`;
  } else {
    s+=`<path d="${d}" fill="${cor}" fill-opacity=".14" stroke="${cor}" stroke-width="1.8"/><line x1="${x0}" y1="${base}" x2="${x1}" y2="${base}" stroke="#2b1d12" stroke-width="1.5"/>`;
  }
  // apoios (marcas)
  let acc=0; const nodes=[0]; r.spans.forEach(l=>{acc+=l;nodes.push(acc);});
  r.supports.forEach((t,j)=>{ if(t!=="livre") s+=`<path d="M${X(nodes[j])} ${base} l-5 8 h10z" fill="#2b1d12" opacity=".55"/>`; });
  // rótulos de máximos
  const lab=(p,txt)=>{ const xx=Math.min(x1-4,Math.max(x0+4,X(p.x))); const yy=Y(p.y); const up = yy<base; const anchor = xx>W-70?"end":(xx<70?"start":"middle");
    return `<circle cx="${X(p.x)}" cy="${yy}" r="2.5" fill="${cor}"/><text x="${xx}" y="${up?yy-5:yy+13}" font-size="11" font-weight="700" fill="${cor}" text-anchor="${anchor}">${txt}</text>`; };
  if(tipo==="u"){
    const pm=pts.reduce((a,p)=>Math.abs(p.y)>Math.abs(a.y)?p:a,pts[0]);
    s+=lab(pm,`${fmt(opts.umax??pm.y,1)} mm`);
  } else {
    const pmax=pts.reduce((a,p)=>p.y>a.y?p:a,pts[0]), pmin=pts.reduce((a,p)=>p.y<a.y?p:a,pts[0]);
    if(pmax.y>big*0.02) s+=lab(pmax,`${fmt(pmax.y*fat,2)}`);
    if(pmin.y<-big*0.02) s+=lab(pmin,`${fmt(pmin.y*fat,2)}`);
  }
  if(hi) s+=`<text x="${x1}" y="${H-4}" font-size="9" fill="#7b6a5a" text-anchor="end">envoltória – alternância das cargas variáveis</text>`;
  return s+`</svg>`;
}

/* ---------- seções ---------- */
function svgSecaoMadeira(b,h,titulo="Seção transversal"){
  const W=170,H=180; b=b>0?b:1; h=h>0?h:1;
  const k=Math.min(84/b,120/h), w=b*k, hh=h*k, x=(W-w)/2-18, y=(H-hh)/2-4; const id=uid();
  let rings=""; const cx=x-w*.35, cy=y+hh*1.25;
  for(let r=12;r<300;r+=9) rings+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#7a4a20" stroke-opacity="${r%18?0.22:0.35}" stroke-width="${r%18?0.8:1.4}"/>`;
  return `<svg class="figure" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${DEFS}<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${hh}"/></clipPath>
   <rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="#e7c08d"/><g clip-path="url(#${id})">${rings}</g>
   <rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="none" stroke="#5b3a1c" stroke-width="2"/>
   ${cota(x,y+hh+16,x+w,y+hh+16,`b = ${fmt(b,1)}`,20)}<g transform="translate(${x+w+12},0)">${cota(0,y,0,y+hh,"")}</g>
   <text x="${x+w+18}" y="${y+hh/2}" font-size="11.5" font-weight="600" dominant-baseline="middle">h = ${fmt(h,1)}</text>
   <text x="${W/2}" y="12" font-size="10.5" fill="#7b6a5a" text-anchor="middle">${titulo} (cm)</text></svg>`;
}
function svgSecaoCirc(d){
  const W=170,H=180, r=Math.min(55,Math.max(30,d*2.2)), cx=W/2-8, cy=H/2-6;
  let rings=""; for(let rr=4;rr<r;rr+=6) rings+=`<circle cx="${cx+1}" cy="${cy-1}" r="${rr}" fill="none" stroke="#7a4a20" stroke-opacity="${rr%12?0.22:0.4}" stroke-width="${rr%12?0.8:1.3}"/>`;
  return `<svg class="figure" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${DEFS}<circle cx="${cx}" cy="${cy}" r="${r}" fill="#e7c08d" stroke="#5b3a1c" stroke-width="2"/>${rings}
   <circle cx="${cx}" cy="${cy}" r="${r+3}" fill="none" stroke="#6b4220" stroke-width="5" stroke-opacity=".7"/>${cota(cx-r,cy+r+20,cx+r,cy+r+20,`d = ${fmt(d,1)} cm`,22)}
   <text x="${W/2}" y="12" font-size="10.5" fill="#7b6a5a" text-anchor="middle">Seção circular (roliça)</text></svg>`;
}
// concreto: viga com armaduras  (b,h em cm; info opcional do resultado)
function svgSecaoConcretoViga(b,h,info){
  const W=200,H=200; b=b>0?b:1;h=h>0?h:1;
  const k=Math.min(100/b,140/h), w=b*k, hh=h*k, x=(W-w)/2-10, y=(H-hh)/2-6;
  const c=(info?info.cob:30)/10*k, et=Math.max(1.5,0.63*k*0.6);
  let s=`<svg class="figure" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${DEFS}
   <rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="url(#gConc)" stroke="#5c6066" stroke-width="2"/><rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="url(#dots)"/>
   <rect x="${x+c}" y="${y+c}" width="${w-2*c}" height="${hh-2*c}" rx="3" fill="none" stroke="#1f5f8b" stroke-width="${et}"/>`;
  const barras=(bb,yy,dir)=>{ if(!bb) return ""; const rr=Math.max(2.4,bb.phi/20*k); const n1=Math.min(bb.n,bb.porCam||bb.n); let o="";
     const linha=(n,yl)=>{ for(let i=0;i<n;i++){ const xx = n===1? x+w/2 : x+c+et+rr + i*(w-2*c-2*et-2*rr)/(n-1); o+=`<circle cx="${xx}" cy="${yl}" r="${rr}" fill="#b3261e" stroke="#5a0f0a"/>`; } };
     linha(n1,yy); if(bb.n>n1) linha(bb.n-n1, yy+dir*(2*rr+Math.max(2,2*k)));
     return o; };
  const rb = info&&info.Apos&&info.Apos.bb ? Math.max(2.4,info.Apos.bb.phi/20*k):3;
  s+= info? barras(info.Apos&&info.Apos.bb, y+hh-c-et-rb, -1) : "";
  const rt = info&&info.Aneg&&info.Aneg.bb ? Math.max(2.4,info.Aneg.bb.phi/20*k):2.4;
  if(info && info.Aneg && info.Aneg.bb) s+=barras(info.Aneg.bb, y+c+et+rt, 1);
  else s+=[0,1].map(i=>`<circle cx="${i? x+w-c-et-2.4 : x+c+et+2.4}" cy="${y+c+et+2.4}" r="2.4" fill="#7b6a5a"/>`).join("");
  if(!info) s+=[0,1].map(i=>`<circle cx="${i? x+w-c-et-3 : x+c+et+3}" cy="${y+hh-c-et-3}" r="3" fill="#b3261e"/>`).join("");
  s+=`${cota(x,y+hh+15,x+w,y+hh+15,`b<tspan font-size="8">w</tspan> = ${fmt(b,0)}`,19)}<g transform="translate(${x+w+12},0)">${cota(0,y,0,y+hh,"")}</g>
   <text x="${x+w+17}" y="${y+hh/2}" font-size="11.5" font-weight="600" dominant-baseline="middle">h = ${fmt(h,0)}</text>
   <text x="${W/2}" y="11" font-size="10.5" fill="#7b6a5a" text-anchor="middle">Seção (cm)${info?" – armadura calculada":""}</text></svg>`;
  return s;
}
function svgSecaoPilarConcreto(b,h,bars,cob=30){
  const W=200,H=200; b=b>0?b:1;h=h>0?h:1; const bb=Math.min(b,h), hh0=Math.max(b,h);
  const k=Math.min(120/hh0,120/bb); const w=hh0*k, hh=bb*k; const x=(W-w)/2-8, y=(H-hh)/2-4; const c=cob/10*k;
  let s=`<svg class="figure" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${DEFS}
   <rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="url(#gConc)" stroke="#5c6066" stroke-width="2"/><rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="url(#dots)"/>
   <rect x="${x+c}" y="${y+c}" width="${w-2*c}" height="${hh-2*c}" rx="3" fill="none" stroke="#1f5f8b" stroke-width="1.8"/>`;
  const n=bars?bars.n:4, r=bars?Math.max(2.5,bars.phi/20*k):3;
  // distribui barras no perímetro: cantos + faces longas primeiro
  const xi=x+c+r+1, xf=x+w-c-r-1, yi=y+c+r+1, yf=y+hh-c-r-1;
  const extra=n-4; const longas=Math.ceil(extra/2/ (hh0>bb*1.6?1:2))*1;
  let porLonga = Math.floor(extra/2), porCurta=0;
  if(hh0<=bb*1.6 && extra>=4){ porLonga=Math.ceil(extra/4); porCurta=(extra-2*porLonga)/2; }
  const P=[[xi,yi],[xf,yi],[xi,yf],[xf,yf]];
  for(let i=1;i<=porLonga;i++){ const xx=xi+(xf-xi)*i/(porLonga+1); P.push([xx,yi],[xx,yf]); }
  for(let i=1;i<=porCurta;i++){ const yy=yi+(yf-yi)*i/(porCurta+1); P.push([xi,yy],[xf,yy]); }
  P.forEach(p=>s+=`<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="#b3261e" stroke="#5a0f0a"/>`);
  s+=`${cota(x,y+hh+15,x+w,y+hh+15,`${fmt(hh0,0)}`,19)}<g transform="translate(${x+w+12},0)">${cota(0,y,0,y+hh,"")}</g>
   <text x="${x+w+17}" y="${y+hh/2}" font-size="11.5" font-weight="600" dominant-baseline="middle">${fmt(bb,0)}</text>
   <text x="${W/2}" y="11" font-size="10.5" fill="#7b6a5a" text-anchor="middle">Seção (cm)${bars?` – ${bars.n} φ ${fmt(bars.phi,bars.phi%1?1:0)}`:""}</text></svg>`;
  return s;
}
function svgPerfilW(p, opts={}){
  const W=200,H=200; const k=Math.min(130/p.d,110/p.bf);
  const d=p.d*k, bf=p.bf*k, tw=Math.max(2,p.tw*k), tf=Math.max(2.5,p.tf*k);
  const cx=W/2-10, y=(H-d)/2+2;
  const path=`M${cx-bf/2} ${y} h${bf} v${tf} h${-(bf-tw)/2} v${d-2*tf} h${(bf-tw)/2} v${tf} h${-bf} v${-tf} h${(bf-tw)/2} v${-(d-2*tf)} h${-(bf-tw)/2} Z`;
  return `<svg class="figure" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${DEFS}
   <path d="${path}" fill="url(#gSteelV)" stroke="#2c3f55" stroke-width="1.6" stroke-linejoin="round"/>
   <line x1="${cx-bf/2-8}" y1="${y+d/2}" x2="${cx+bf/2+8}" y2="${y+d/2}" stroke="#2b1d12" stroke-dasharray="5 3" stroke-opacity=".5"/><text x="${cx+bf/2+10}" y="${y+d/2+4}" font-size="10" fill="#7b6a5a">x</text>
   <line x1="${cx}" y1="${y-8}" x2="${cx}" y2="${y+d+8}" stroke="#2b1d12" stroke-dasharray="5 3" stroke-opacity=".5"/><text x="${cx+3}" y="${y-2}" font-size="10" fill="#7b6a5a">y</text>
   ${cota(cx-bf/2,y-12,cx+bf/2,y-12,`b<tspan font-size="8">f</tspan> = ${fmt(p.bf,0)}`)}
   <g transform="translate(${cx+bf/2+14},0)">${cota(0,y,0,y+d,"")}</g><text x="${cx+bf/2+18}" y="${y+d/2+4}" font-size="11" font-weight="600" transform="rotate(-90 ${cx+bf/2+18} ${y+d/2+4})" text-anchor="middle" dy="10">d = ${fmt(p.d,0)}</text>
   <text x="${cx+tw/2+4}" y="${y+d*0.7}" font-size="10" fill="#2c3f55">t<tspan font-size="7">w</tspan> ${fmt(p.tw,1)}</text>
   <text x="${cx-bf/2}" y="${y+d+14}" font-size="10" fill="#2c3f55">t<tspan font-size="7">f</tspan> ${fmt(p.tf,1)} mm</text>
   <text x="${W/2}" y="${H-3}" font-size="11" fill="#38506a" text-anchor="middle" font-weight="700">${p.nome}</text></svg>`;
}

/* ---------- pilar ---------- */
const VINC_NOME = {art:"Biarticulado", eng:"Engastado e livre", engart:"Engastado e articulado", bieng:"Biengastado"};
function modo(vinc,t){ // forma de flambagem normalizada (t = 0 base … 1 topo)
  if(vinc==="eng") return 1-Math.cos(Math.PI*t/2);
  if(vinc==="bieng") return (1-Math.cos(2*Math.PI*t))/2;
  if(vinc==="engart"){ const k=4.4934; const y=(1-Math.cos(k*t))-(1-Math.cos(k))*t - Math.sin(k*t)/k + Math.sin(k)/k*t; return y/1.2; }
  return Math.sin(Math.PI*t);
}
function svgPilarEsquema(st, mat, K, opts={}){
  const W=200,H=300, xc=100, yt=48, yb=250; const F=FILL[mat];
  const wpx = mat==="aco"?18:(mat==="concreto"?26:22);
  let s=`<svg class="figure" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${DEFS}`;
  const N=nz(st.Ng)+nz(st.Nq);
  s+=`<line x1="${xc}" y1="4" x2="${xc}" y2="${yt-6}" stroke="#7a1d16" stroke-width="3.2" marker-end="url(#arr)"/><text x="${xc+10}" y="20" font-size="12" fill="#7a1d16" font-weight="700">N = ${fmt(N,1)} kN</text>`;
  s+=`<rect x="${xc-wpx/2}" y="${yt}" width="${wpx}" height="${yb-yt}" fill="${F.v}" stroke="${F.stroke}" stroke-width="1.2"/>${textura(mat,xc-wpx/2,yt,wpx,yb-yt,false)}`;
  const amp=opts.amp||26; let path=""; for(let i=0;i<=40;i++){ const t=i/40; path+=(i?"L":"M")+(xc+amp*modo(st.vinc,t)).toFixed(1)+" "+(yb-(yb-yt)*t).toFixed(1); }
  s+=`<path d="${path}" fill="none" stroke="#2a5d8f" stroke-width="2" stroke-dasharray="6 4"/>`;
  // base
  if(st.vinc==="art") s+=pino(xc,yb); else s+=engasteH(xc-32,xc+32,yb);
  // topo
  if(st.vinc==="art"||st.vinc==="engart") s+=`<path d="M${xc-wpx/2-1} ${yt+6} l-12 -6 l0 12 z" fill="#fff" stroke="#2b1d12" stroke-width="1.4"/><line x1="${xc-wpx/2-17}" y1="${yt-4}" x2="${xc-wpx/2-17}" y2="${yt+16}" stroke="#2b1d12" stroke-width="2"/>`;
  if(st.vinc==="bieng") s+=`<rect x="${xc-wpx/2-16}" y="${yt+2}" width="14" height="24" fill="url(#hatch)"/><line x1="${xc-wpx/2-2}" y1="${yt+2}" x2="${xc-wpx/2-2}" y2="${yt+26}" stroke="#2b1d12" stroke-width="2"/><text x="${xc+wpx/2+4}" y="${yt+14}" font-size="9.5" fill="#7b6a5a">rotação impedida</text>`;
  if(st.vinc==="eng") s+=`<text x="${xc+wpx/2+6}" y="${yt+12}" font-size="10" fill="#7b6a5a">topo livre</text>`;
  s+=cota(28,yt,28,yb,"");
  s+=`<text x="22" y="${(yt+yb)/2}" font-size="12" font-weight="700" text-anchor="end" dominant-baseline="middle" transform="rotate(-90 22 ${(yt+yb)/2})">L = ${fmt(num(st.L),2)} m</text>`;
  s+=`<text x="${W/2}" y="${H-6}" font-size="11.5" fill="#2a5d8f" text-anchor="middle" font-weight="600">L<tspan font-size="8">e</tspan> = ${fmt(K,2)} × L = ${fmt(K*num(st.L),2)} m</text>`;
  return s+`</svg>`;
}
function svgPilarDeformado(mat,vinc,Nd,etxt){
  const W=200,H=270, xc=86, yt=36, yb=236; const F=FILL[mat];
  const amp=34; let path=""; for(let i=0;i<=40;i++){ const t=i/40; path+=(i?"L":"M")+(xc+amp*modo(vinc,t)).toFixed(1)+" "+(yb-(yb-yt)*t).toFixed(1); }
  let tm=0.5,best=0; for(let i=0;i<=40;i++){const v=modo(vinc,i/40); if(v>best){best=v;tm=i/40;}}
  const ym=yb-(yb-yt)*tm, xm=xc+amp*best;
  const topx = xc+amp*modo(vinc,1);
  return `<svg class="figure" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${DEFS}
   <line x1="${xc}" y1="${yt}" x2="${xc}" y2="${yb}" stroke="#2b1d12" stroke-dasharray="4 4" stroke-opacity=".5"/>
   <path d="${path}" fill="none" stroke="${mat==="madeira"?"#8a5a2b":mat==="concreto"?"#9a9da1":"#5e7690"}" stroke-width="14" opacity=".85"/><path d="${path}" fill="none" stroke="#2a5d8f" stroke-width="2"/>
   <line x1="${xc}" y1="${ym}" x2="${xm}" y2="${ym}" stroke="#b3261e" stroke-width="1.3" marker-start="url(#arrB)" marker-end="url(#arrB)"/>
   <text x="${xc+4}" y="${ym-8}" font-size="11.5" font-weight="700" fill="#b3261e">${etxt}</text>
   ${vinc==="art"? pino(xc,yb) : engasteH(xc-30,xc+30,yb)}
   <line x1="${topx}" y1="6" x2="${topx}" y2="${yt-6}" stroke="#7a1d16" stroke-width="3" marker-end="url(#arr)"/>
   <text x="${topx+8}" y="18" font-size="11.5" fill="#7a1d16" font-weight="700">N<tspan font-size="8" dy="3">d</tspan><tspan dy="-3"> = ${fmt(Nd/1000,1)} kN</tspan></text>
   <text x="${W/2}" y="${H-6}" font-size="10.5" fill="#7b6a5a" text-anchor="middle">deformada (ampliada)</text></svg>`;
}
function svgEscala(val,faixas,rotulo){
  const W=360,H=78,x0=14,x1=346, max=faixas[faixas.length-1][1]; const X=v=>x0+(x1-x0)*Math.min(v,max)/max;
  let s=`<svg class="figure" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;
  faixas.forEach(([a,b,cor,nome])=>{ s+=`<rect x="${X(a)}" y="22" width="${X(b)-X(a)}" height="16" fill="${cor}" fill-opacity=".8"/><text x="${(X(a)+X(b))/2}" y="66" font-size="9.5" text-anchor="middle" fill="#2b1d12">${nome}</text><text x="${X(a)}" y="52" font-size="10" text-anchor="middle">${a}</text>`; });
  s+=`<text x="${X(max)}" y="52" font-size="10" text-anchor="end">${max}</text>`;
  const xv=X(val); s+=`<path d="M${xv} 20 l-7 -12 h14 z" fill="#2b1d12"/><text x="${xv+(val>max*0.75?-10:10)}" y="13" font-size="12" font-weight="700" text-anchor="${val>max*0.75?"end":"start"}">${rotulo} = ${fmt(val,1)}</text>`;
  return s+`</svg>`;
}

/* ---------- ilustrações dos menus ---------- */
function icoMaterial(m){
  if(m==="madeira") return `<svg viewBox="0 0 360 130" xmlns="http://www.w3.org/2000/svg">${DEFS}
   <rect x="40" y="52" width="200" height="26" rx="3" fill="url(#gWood)" stroke="#5b3a1c"/>${grainLines(40,52,200,26)}
   <g transform="translate(290,65)"><circle r="44" fill="#e2b77f" stroke="#6b4220" stroke-width="5"/>${[8,16,24,32,40].map(r=>`<circle r="${r}" fill="none" stroke="#8a5a2b" stroke-opacity=".45"/>`).join("")}<path d="M0 0 L30 -32" stroke="#6b4220" stroke-width="2" opacity=".5"/></g>
   <rect x="40" y="88" width="200" height="16" rx="3" fill="url(#gWood)" stroke="#5b3a1c" opacity=".8"/></svg>`;
  if(m==="concreto") return `<svg viewBox="0 0 360 130" xmlns="http://www.w3.org/2000/svg">${DEFS}
   <rect x="30" y="34" width="210" height="62" fill="url(#gConc)" stroke="#5c6066" stroke-width="1.5"/><rect x="30" y="34" width="210" height="62" fill="url(#dots)"/>
   ${[0,1,2,3,4,5,6,7].map(i=>`<rect x="${42+i*26}" y="40" width="4" height="50" fill="none" stroke="#1f5f8b" stroke-width="1.5" opacity=".6"/>`).join("")}
   <line x1="36" y1="86" x2="234" y2="86" stroke="#b3261e" stroke-width="4"/><line x1="36" y1="44" x2="234" y2="44" stroke="#7b6a5a" stroke-width="2.5"/>
   <g transform="translate(300,65)"><rect x="-38" y="-40" width="76" height="80" fill="url(#gConc)" stroke="#5c6066" stroke-width="2"/><rect x="-38" y="-40" width="76" height="80" fill="url(#dots)"/><rect x="-28" y="-30" width="56" height="60" rx="3" fill="none" stroke="#1f5f8b" stroke-width="2"/>${[[-22,-24],[22,-24],[-22,24],[22,24],[0,-24],[0,24]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#b3261e"/>`).join("")}</g></svg>`;
  return `<svg viewBox="0 0 360 130" xmlns="http://www.w3.org/2000/svg">${DEFS}
   <rect x="30" y="40" width="210" height="10" fill="url(#gSteel)" stroke="#38506a"/><rect x="30" y="80" width="210" height="10" fill="url(#gSteel)" stroke="#38506a"/><rect x="30" y="50" width="210" height="30" fill="#9fb2c6" stroke="#38506a"/>
   ${[60,110,160,210].map(x=>`<circle cx="${x}" cy="65" r="3" fill="#38506a" opacity=".4"/>`).join("")}
   <g transform="translate(300,65)"><path d="M-40 -48 h80 v12 h-34 v72 h34 v12 h-80 v-12 h34 v-72 h-34z" fill="url(#gSteelV)" stroke="#2c3f55" stroke-width="2" stroke-linejoin="round"/></g></svg>`;
}
function icoElemento(m,el){
  const F=FILL[m];
  if(el==="sapata") return `<svg viewBox="0 0 360 140" xmlns="http://www.w3.org/2000/svg">${DEFS}
   <rect x="0" y="40" width="360" height="100" fill="#efe3cf" opacity=".6"/>
   <path d="M90 118 L270 118 L270 100 L196 70 L164 70 L90 100 Z" fill="url(#gConc)" stroke="#5c6066" stroke-width="2"/>
   <rect x="166" y="10" width="28" height="60" fill="url(#gConcV)" stroke="#5c6066"/>
   <line x1="180" y1="0" x2="180" y2="8" stroke="#7a1d16" stroke-width="3" marker-end="url(#arr)"/>
   <line x1="96" y1="112" x2="264" y2="112" stroke="#b3261e" stroke-width="2.5"/>
   ${[100,125,150,175,200,225,250].map(x=>`<line x1="${x}" y1="136" x2="${x}" y2="122" stroke="#2a5d8f" stroke-width="1.5" marker-end="url(#arrB)"/>`).join("")}
   <text x="280" y="134" font-size="11" fill="#2a5d8f">tensão no solo</text></svg>`;
  if(el==="viga") return `<svg viewBox="0 0 360 140" xmlns="http://www.w3.org/2000/svg">${DEFS}
   <line x1="40" y1="30" x2="320" y2="30" stroke="#b3261e" stroke-width="2"/>${[40,75,110,145,180,215,250,285,320].map(x=>seta(x,30,58)).join("")}
   <rect x="40" y="60" width="280" height="16" fill="${F.h}" stroke="${F.stroke}"/>${textura(m,40,60,280,16)}
   ${pino(40,76)}${rolete(180,76)}${engasteV(320,44,92,1)}
   <path d="M40 78 Q110 112 180 78 Q250 98 320 78" fill="none" stroke="#2a5d8f" stroke-width="2" stroke-dasharray="6 4"/></svg>`;
  return `<svg viewBox="0 0 360 140" xmlns="http://www.w3.org/2000/svg">${DEFS}
   <line x1="180" y1="2" x2="180" y2="18" stroke="#7a1d16" stroke-width="3.4" marker-end="url(#arr)"/>
   <rect x="168" y="22" width="24" height="98" fill="${F.v}" stroke="${F.stroke}"/>${textura(m,168,22,24,98,false)}
   <path d="M180 120 Q214 71 180 22" fill="none" stroke="#2a5d8f" stroke-width="2" stroke-dasharray="6 4"/>${engasteH(140,220,120)}
   <text x="222" y="76" font-size="11" fill="#2a5d8f">flambagem</text></svg>`;
}

/* ---------- sapata ---------- */
function svgSapataPlanta(A,B,ap,bp,barA,barB){
  const W=360,H=300; const k=Math.min(260/A,210/B); const w=A*k,hh=B*k; const x=(W-w)/2-12,y=(H-hh)/2-8;
  const pw=ap*k, ph=bp*k; const cx=x+w/2, cy=y+hh/2;
  let s=`<svg class="figure" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${DEFS}
   <rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="url(#gConc)" stroke="#5c6066" stroke-width="2"/><rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="url(#dots)"/>
   <path d="M${x} ${y} L${cx-pw/2-6} ${cy-ph/2-6} M${x+w} ${y} L${cx+pw/2+6} ${cy-ph/2-6} M${x} ${y+hh} L${cx-pw/2-6} ${cy+ph/2+6} M${x+w} ${y+hh} L${cx+pw/2+6} ${cy+ph/2+6}" stroke="#5c6066" stroke-width="1" opacity=".7"/>
   <rect x="${cx-pw/2-6}" y="${cy-ph/2-6}" width="${pw+12}" height="${ph+12}" fill="none" stroke="#5c6066" stroke-width="1" opacity=".7"/>`;
  const c=6;
  if(barA){ const n=Math.min(barA.n,30); for(let i=0;i<n;i++){ const yy=y+c+(hh-2*c)*i/(n-1); s+=`<line x1="${x+c}" y1="${yy}" x2="${x+w-c}" y2="${yy}" stroke="#b3261e" stroke-width="1.2" opacity=".85"/>`; } }
  if(barB){ const n=Math.min(barB.n,30); for(let i=0;i<n;i++){ const xx=x+c+(w-2*c)*i/(n-1); s+=`<line x1="${xx}" y1="${y+c}" x2="${xx}" y2="${y+hh-c}" stroke="#1f5f8b" stroke-width="1.2" opacity=".85"/>`; } }
  s+=`<rect x="${cx-pw/2}" y="${cy-ph/2}" width="${pw}" height="${ph}" fill="#4a4f55" stroke="#2b2f33" stroke-width="1.5"/>
   <text x="${cx}" y="${cy+4}" font-size="10" fill="#fff" text-anchor="middle">pilar</text>
   ${cota(x,y+hh+16,x+w,y+hh+16,`A = ${fmt(A/10,0)} cm`,20)}
   <g transform="translate(${x+w+14},0)">${cota(0,y,0,y+hh,"")}</g>
   <text x="${x+w+20}" y="${y+hh/2}" font-size="11.5" font-weight="600" transform="rotate(-90 ${x+w+20} ${y+hh/2})" text-anchor="middle" dy="10">B = ${fmt(B/10,0)} cm</text>
   <text x="${cx}" y="${cy-ph/2-10}" font-size="10" fill="#2b2f33" text-anchor="middle">${fmt(ap/10,0)} × ${fmt(bp/10,0)}</text>
   ${barA?`<text x="${x}" y="14" font-size="10.5" fill="#b3261e" font-weight="700">— dir. A: ${barA.n} φ ${fmt(barA.phi,barA.phi%1?1:0)} c/ ${fmt(Math.floor(barA.s/10*2)/2,1)}</text>`:""}
   ${barB?`<text x="${x+w}" y="14" font-size="10.5" fill="#1f5f8b" font-weight="700" text-anchor="end">| dir. B: ${barB.n} φ ${fmt(barB.phi,barB.phi%1?1:0)} c/ ${fmt(Math.floor(barB.s/10*2)/2,1)}</text>`:""}
   <text x="${W/2}" y="${H-4}" font-size="10.5" fill="#7b6a5a" text-anchor="middle">Planta</text></svg>`;
  return s;
}
function svgSapataCorte(A,h,h0,ap,ts,sadm){
  const W=360,H=290; const k=Math.min(220/A, 120/Math.max(h,300)); const w=A*k, hh=h*k, hb=h0*k, pw=ap*k;
  const x=(W-w)/2+4, yb=170, yt=yb-hh, cx=x+w/2; const a0=pw+12;
  let s=`<svg class="figure" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${DEFS}
   <rect x="0" y="${yt-28}" width="${W}" height="${yb-yt+40}" fill="#efe3cf" opacity=".5"/>
   <line x1="0" y1="${yt-28}" x2="${W}" y2="${yt-28}" stroke="#8a6b45" stroke-dasharray="6 4"/><text x="6" y="${yt-32}" font-size="9.5" fill="#8a6b45">terreno</text>
   <rect x="${x-6}" y="${yb}" width="${w+12}" height="7" fill="#b9bcc0"/><text x="${x+w+10}" y="${yb+7}" font-size="9" fill="#7b6a5a">lastro 5 cm</text>
   <path d="M${x} ${yb} L${x+w} ${yb} L${x+w} ${yb-hb} L${cx+a0/2} ${yt} L${cx-a0/2} ${yt} L${x} ${yb-hb} Z" fill="url(#gConc)" stroke="#5c6066" stroke-width="2"/>
   <path d="M${x} ${yb} L${x+w} ${yb} L${x+w} ${yb-hb} L${cx+a0/2} ${yt} L${cx-a0/2} ${yt} L${x} ${yb-hb} Z" fill="url(#dots)"/>
   <rect x="${cx-pw/2}" y="${yt-40}" width="${pw}" height="40" fill="url(#gConcV)" stroke="#5c6066" stroke-width="1.5"/>
   ${[cx-pw/2+5,cx+pw/2-5].map(xx=>`<path d="M${xx} ${yt-40} L${xx} ${yb-10} L${xx+(xx<cx?-14:14)} ${yb-10}" fill="none" stroke="#7a1d16" stroke-width="2"/>`).join("")}
   <path d="M${x+5} ${yb-hb+6} L${x+5} ${yb-6} L${x+w-5} ${yb-6} L${x+w-5} ${yb-hb+6}" fill="none" stroke="#b3261e" stroke-width="2.4"/>
   ${Array.from({length:9},(_,i)=>`<circle cx="${x+10+(w-20)*i/8}" cy="${yb-10}" r="2.2" fill="#1f5f8b"/>`).join("")}`;
  // diagrama de tensões no solo
  if(ts && isFinite(ts.smax)){
    const sc=50/Math.max(ts.smax,1e-9); const y0=yb+20;
    const smaxL=ts.smax, sminR=ts.smin;
    const ya=y0+smaxL*sc, yb2=y0+Math.max(0,sminR)*sc;
    s+=`<path d="M${x} ${y0} L${x+w} ${y0} L${x+w} ${yb2} L${x} ${ya} Z" fill="#2a5d8f" fill-opacity=".15" stroke="#2a5d8f" stroke-width="1.5"/>`;
    for(let i=0;i<=8;i++){ const xx=x+w*i/8; const yy=ya+(yb2-ya)*i/8; if(yy-y0>6) s+=`<line x1="${xx}" y1="${yy}" x2="${xx}" y2="${y0+2}" stroke="#2a5d8f" stroke-width="1.2" marker-end="url(#arrB)"/>`; }
    s+=`<text x="${x}" y="${ya+13}" font-size="10.5" fill="#2a5d8f" font-weight="700">σ<tspan font-size="8">máx</tspan> = ${fmt(ts.smax*1000,0)} kPa</text>`;
    s+=`<text x="${x+w}" y="${yb2+13}" font-size="10.5" fill="#2a5d8f" font-weight="700" text-anchor="end">σ<tspan font-size="8">mín</tspan> = ${fmt(Math.max(0,ts.smin)*1000,0)} kPa</text>`;
  }
  s+=`<g transform="translate(${x-12},0)">${cota(0,yt,0,yb,"")}</g><text x="${x-18}" y="${(yt+yb)/2}" font-size="11" font-weight="600" text-anchor="end" dominant-baseline="middle">h = ${fmt(h/10,0)}</text>
   <g transform="translate(${x+w+12},0)">${cota(0,yb-hb,0,yb,"")}</g><text x="${x+w+18}" y="${yb-hb/2}" font-size="10.5" dominant-baseline="middle">h₀ = ${fmt(h0/10,0)}</text>
   <text x="${W/2}" y="${H-4}" font-size="10.5" fill="#7b6a5a" text-anchor="middle">Corte na direção A (cm)</text></svg>`;
  return s;
}

/* ---------- elevação lateral da viga de concreto (estribos por trecho) ---------- */
function svgElevacaoViga(st, r){
  const W=360, x0=20, x1=340, yb=96, hp=46; const tot=r.geo.spans.reduce((a,b)=>a+b,0); const X=x=>x0+(x1-x0)*x/tot;
  const zonas=r.zonas||[]; const est=r.sec.est;
  const coresZ=["#1f5f8b","#2e7d4f","#8a5a2b","#6a3d9a","#b26a00"];
  let s=`<svg class="figure" viewBox="0 0 ${W} 250" xmlns="http://www.w3.org/2000/svg">${DEFS}`;
  // cargas
  const L=r.geo.spans; let acc=0; const Xn=[x0]; L.forEach(l=>{acc+=l;Xn.push(X(acc));});
  s+=`<line x1="${x0}" y1="${yb-hp-22}" x2="${x1}" y2="${yb-hp-22}" stroke="#b3261e" stroke-width="1.3" opacity=".6"/>`;
  for(let i=0;i<=24;i++) s+=`<line x1="${x0+(x1-x0)*i/24}" y1="${yb-hp-22}" x2="${x0+(x1-x0)*i/24}" y2="${yb-hp-3}" stroke="#b3261e" stroke-width=".9" opacity=".45" marker-end="url(#arr)"/>`;
  (r.cv||[]).forEach((c,i)=>{ let off=0; for(let k=0;k<i;k++) off+=L[k]; c.pts.forEach(p=>{ const xp=X(off+p.a); s+=`<line x1="${xp}" y1="${yb-hp-44}" x2="${xp}" y2="${yb-hp-3}" stroke="#7a1d16" stroke-width="3" marker-end="url(#arr)"/><text x="${xp+4}" y="${yb-hp-36}" font-size="10" fill="#7a1d16" font-weight="700">${fmt(p.Pg+p.Pq,1)} kN</text>`; }); });
  // viga
  s+=`<rect x="${x0}" y="${yb-hp}" width="${x1-x0}" height="${hp}" fill="url(#gConc)" stroke="#5c6066" stroke-width="1.6"/><rect x="${x0}" y="${yb-hp}" width="${x1-x0}" height="${hp}" fill="url(#dots)" opacity=".6"/>`;
  // estribos
  zonas.forEach((z,i)=>{
    const c=coresZ[i%coresZ.length]; const a=X(z.x0)+2, b=X(z.x1)-2; const sp=(X(z.s)-X(0));
    const step=Math.max(1,Math.ceil(2.2/sp)); let k=0;
    for(let xx=z.x0+z.s/2; xx<z.x1; xx+=z.s, k++){ if(k%step) continue; const px=X(xx); s+=`<line x1="${px}" y1="${yb-hp+3}" x2="${px}" y2="${yb-3}" stroke="${c}" stroke-width="1"/>`; }
    s+=`<rect x="${X(z.x0)}" y="${yb+30}" width="${X(z.x1)-X(z.x0)}" height="5" fill="${c}" opacity=".8"/>`;
    s+=`<text x="${(X(z.x0)+X(z.x1))/2}" y="${yb+48}" font-size="10" font-weight="700" fill="${c}" text-anchor="middle">T${i+1}</text>`;
  });
  // armaduras longitudinais
  s+=`<line x1="${x0+3}" y1="${yb-6}" x2="${x1-3}" y2="${yb-6}" stroke="#b3261e" stroke-width="2.6"/>`;
  const neg=[]; let cur=null; [...r.elu.pts].sort((a,b)=>a.x-b.x).forEach(p=>{ if(p.M<-1e5){ if(!cur){cur={a:p.x,b:p.x}; neg.push(cur);} cur.b=p.x; } else cur=null; });
  s+=`<line x1="${x0+3}" y1="${yb-hp+6}" x2="${x1-3}" y2="${yb-hp+6}" stroke="#7b6a5a" stroke-width="1.4" stroke-dasharray="5 3"/>`;
  const nb = r.det&&r.det.neg? r.det.neg.barras : neg.map(n=>{ const ext=0.15*Math.max(...L); return {x0:Math.max(0,n.a-ext),x1:Math.min(tot,n.b+ext)}; });
  nb.forEach(n=>{ s+=`<line x1="${X(n.x0)}" y1="${yb-hp+6}" x2="${X(n.x1)}" y2="${yb-hp+6}" stroke="#b3261e" stroke-width="2.6"/><line x1="${X(n.x0)}" y1="${yb-hp+1}" x2="${X(n.x0)}" y2="${yb-hp+11}" stroke="#b3261e" stroke-width="1.2"/><line x1="${X(n.x1)}" y1="${yb-hp+1}" x2="${X(n.x1)}" y2="${yb-hp+11}" stroke="#b3261e" stroke-width="1.2"/>`;
    if(n.L) s+=`<text x="${(X(n.x0)+X(n.x1))/2}" y="${yb-hp+20}" font-size="9.5" fill="#b3261e" font-weight="700" text-anchor="middle">L = ${fmt(n.L/10,0)} cm</text>`; });
  // apoios
  r.geo.supports.forEach((t,j)=>{ const xx=Xn[j]; if(t==="apoio") s+= j===0? pino(xx,yb) : rolete(xx,yb); else if(t==="engaste") s+= j===0? engasteV(xx,yb-hp-6,yb+10,-1) : j===r.geo.supports.length-1? engasteV(xx,yb-hp-6,yb+10,1) : engasteMeio(xx,yb-hp-4,yb+8); });
  // cotas dos vãos
  L.forEach((l,i)=>{ s+=cota(Xn[i],yb+70,Xn[i+1],yb+70,`${fmt(l/1000,2)} m`); });
  // legenda
  let ly=yb+92; s+=`<text x="${x0}" y="${ly}" font-size="10.5" fill="#2b1d12" font-weight="700">Estribos ${est?`φ ${fmt(est.phi,1)} (2 ramos)`:""}:</text>`;
  zonas.forEach((z,i)=>{ const c=coresZ[i%coresZ.length]; const col=i%2, row=Math.floor(i/2); s+=`<text x="${x0+col*165}" y="${ly+15+row*14}" font-size="10.5" fill="${c}" font-weight="700">T${i+1}: c/ ${fmt(z.s/10,0)} cm – ${z.n} un. (${fmt((z.x1-z.x0)/10,0)} cm)</text>`; });
  const rows=Math.ceil(zonas.length/2); const yl=ly+22+rows*14;
  s+=`<line x1="${x0}" y1="${yl}" x2="${x0+18}" y2="${yl}" stroke="#b3261e" stroke-width="2.6"/><text x="${x0+22}" y="${yl+4}" font-size="10" fill="#2b1d12">${r.sec.Apos&&r.sec.Apos.bb?`inferior: ${txtBar(r.sec.Apos.bb)}`:""}${r.sec.Aneg&&r.sec.Aneg.bb?` · superior (M−): ${txtBar(r.sec.Aneg.bb)}${r.sec.Aneg.bb.n2?` (${r.sec.Aneg.bb.n1}+${r.sec.Aneg.bb.n2})`:""}`:""}</text>`;
  s+=`<text x="${W/2}" y="${yl+20}" font-size="9.5" fill="#7b6a5a" text-anchor="middle">Elevação esquemática – altura fora de escala</text>`;
  return s.replace(`viewBox="0 0 ${W} 250"`,`viewBox="0 0 ${W} ${yl+26}"`)+`</svg>`;
}

function icoTrelica(){
  const pts=[[40,110],[95,110],[150,110],[205,110],[260,110],[315,110]], top=[[95,40],[150,40],[205,40],[260,40]];
  let s=`<svg viewBox="0 0 360 140" xmlns="http://www.w3.org/2000/svg">${DEFS}`;
  const L=(a,b,c)=>s+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;
  for(let i=0;i<5;i++) L(pts[i],pts[i+1],"#1f5f8b");
  L(pts[0],top[0],"#b3261e"); for(let i=0;i<3;i++) L(top[i],top[i+1],"#b3261e"); L(top[3],pts[5],"#b3261e");
  top.forEach((t,i)=>L(t,pts[i+1],"#6f5a45")); L(top[0],pts[2],"#1f5f8b"); L(top[3],pts[3],"#1f5f8b");
  [...pts,...top].forEach(p=>s+=`<circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="#fff" stroke="#2b1d12" stroke-width="1.6"/>`);
  s+=pino(40,114)+rolete(315,114);
  top.forEach(t=>s+=`<line x1="${t[0]}" y1="6" x2="${t[0]}" y2="32" stroke="#7a1d16" stroke-width="2.4" marker-end="url(#arr)"/>`);
  return s+`</svg>`;
}

// esquema do telhado inclinado com a peça (terça girada ou caibro) e a decomposição da carga
function svgTelhado(tel,incl,circ,trav=true){
  const a=Math.atan((incl||0)/100), W=200,H=150, cx=100, cy=82, dx=Math.cos(a), dy=Math.sin(a);
  let s=`<svg class="figure" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${DEFS}`;
  s+=`<line x1="${cx-85*dx}" y1="${cy+85*dy}" x2="${cx+85*dx}" y2="${cy-85*dy}" stroke="#a0522d" stroke-width="4" stroke-linecap="round"/>`;
  s+=`<line x1="${cx-85*dx}" y1="${cy+85*dy}" x2="${cx-20}" y2="${cy+85*dy}" stroke="#7b6a5a" stroke-dasharray="3 2"/><text x="${cx-40}" y="${cy+85*dy-4}" font-size="10" fill="#7b6a5a">α = ${fmt(a*180/Math.PI,1)}°</text>`;
  let tx=cx, ty=cy;
  if(tel==="terca"){
    if(circ){ s+=`<circle cx="${cx-13*dy}" cy="${cy-13*dx}" r="13" fill="#c8995a" stroke="#6b4a2b" stroke-width="1.4"/>`; tx=cx-26*dy; ty=cy-26*dx; }
    else { s+=`<g transform="translate(${cx} ${cy}) rotate(${-a*180/Math.PI})"><rect x="-7" y="-32" width="14" height="32" fill="#c8995a" stroke="#6b4a2b" stroke-width="1.4"/></g>`; tx=cx-32*dy; ty=cy-32*dx; }
    s+=`<line x1="${tx}" y1="${ty-34}" x2="${tx}" y2="${ty-4}" stroke="#b3261e" stroke-width="2" marker-end="url(#arr)"/><text x="${tx+5}" y="${ty-24}" font-size="11" fill="#b3261e" font-weight="700">w</text>`;
    s+=`<text x="6" y="${H-18}" font-size="9.5" fill="#2b1d12">w<tspan font-size="7">n</tspan> = w·cos α → eixo forte</text><text x="6" y="${H-6}" font-size="9.5" fill="#2b1d12">${trav?"w<tspan font-size=\"7\">t</tspan> = w·sen α → plano do telhado":circ?"tora: flexão resultante":"w<tspan font-size=\"7\">t</tspan> = w·sen α → eixo fraco"}</text>`;
  } else {
    for(let k=-2;k<=2;k++){ const x=cx+k*30*dx, y=cy-k*30*dy-4; s+=`<line x1="${x}" y1="${y-24}" x2="${x}" y2="${y}" stroke="#b3261e" stroke-width="1.6" marker-end="url(#arr)"/>`; }
    s+=`<text x="6" y="${H-18}" font-size="9.5" fill="#2b1d12">caibro ao longo da água</text><text x="6" y="${H-6}" font-size="9.5" fill="#2b1d12">w<tspan font-size="7">n</tspan> = w·cos α (normal ao caibro)</text>`;
  }
  return s+`<text x="${W-6}" y="12" font-size="10" fill="#7b6a5a" text-anchor="end">i = ${fmt(incl||0,0)}%</text></svg>`;
}
