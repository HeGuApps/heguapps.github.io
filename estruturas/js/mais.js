/* =====================================================================
   HeGu Estruturas 10.6 – recursos novos
   Lajes, escada e muro · cálculos salvos · menor seção que passa · lista de materiais ·
   DXF · modo estudante · "lido como" · QR na memória
   Carregado depois de ui.js: substitui algumas funções globais por versões ampliadas.
   ===================================================================== */
(function(){ const css=`
.lido{display:block;font-size:11.5px;color:var(--muted);margin-top:2px;min-height:0}
.lido.bad{color:var(--bad);font-weight:600}
.estud{background:#fff4d6;border:1px solid #e7c66a;border-radius:12px;padding:8px 12px;font-size:13px;margin:0 0 12px}
.salvo{border:1px solid var(--line);border-radius:14px;padding:10px 12px;margin:0 0 10px;background:var(--card)}
.salvo .sn{font-weight:700;color:var(--dark)} .salvo .sd{font-size:12px;color:var(--muted)}
.salvo .row{margin-top:8px} .salvo input[type=checkbox]{transform:scale(1.25);margin-right:8px}
.qrbox{display:flex;gap:14px;align-items:center;break-inside:avoid;page-break-inside:avoid}
.qrbox svg{width:150px;height:150px;flex:none}
.qrbox p{font-size:11.5px;margin:0}
.mats td:nth-child(n+2){text-align:right;white-space:nowrap}
.busca{font-size:13.5px}
.okmsg{color:var(--ok);font-weight:600}
.badmsg{color:var(--bad);font-weight:600}
textarea.cod{width:100%;min-height:90px;font:12px monospace;border:1px solid var(--line);border-radius:10px;padding:8px;box-sizing:border-box}
`; const s=document.createElement("style"); s.textContent=css; document.head.appendChild(s); })();

/* ---------------- novos elementos de concreto ---------------- */
const DEF2 = {
  laje:{tipo:"mac",lx:"4",ly:"5",be:"apoio",bd:"apoio",bi:"apoio",bs:"apoio",h:"",grev:"1,0",galv:"0",q:"1,5",fck:"25",caa:"II",agreg:"gran",t0:"1",uso:"res",gg:"1,4",gq:"1,4",flim:"250",
        L:"4",larg:"",vincT:"aa",ench:"cer",he:"auto",hf:"4",ie:"42",bw:"9",trel:"auto"},
  escada:{L:"2,25",H:"1,6",b:"1,2",lp:"1,2",posPat:"fim",h:"",grev:"1,0",q:"2,5",fck:"25",caa:"II",agreg:"gran",t0:"1",uso:"res",gg:"1,4",gq:"1,4",flim:"250"},
  muro:{H:"2,5",q:"10",gs:"18",phi:"30",sadm:"200",mu:"",fst:"2,0",fsd:"1,5",tt:"20",tb:"",hb:"",B:"",tp:"",comp:"",fck:"25",caa:"II",agreg:"gran"},
};
(function(){ let s0=null; try{ s0=JSON.parse(localStorage.getItem("estruturas_v2")||"null"); }catch(e){}
  for(const el in DEF2) S.concreto[el]=Object.assign(JSON.parse(JSON.stringify(DEF2[el])), (s0&&s0.concreto&&s0.concreto[el])||{}); })();
CALC.concreto.laje=calcLaje; CALC.concreto.escada=calcEscada; CALC.concreto.muro=calcMuro;
const GENS=["laje","escada","muro"];
const ehGen=(m,el)=>m==="concreto"&&GENS.includes(el);
function nomeEl(el,st){ return {viga:"Viga",pilar:"Pilar",sapata:"Sapata",laje:(st&&st.tipo==="tre")?"Laje treliçada":"Laje maciça",escada:"Escada",muro:"Muro de arrimo",barra:"Barra de treliça"}[el]||el; }
const nomeMat = m => ({madeira:"madeira",concreto:"concreto armado",aco:"aço"}[m]||m);

/* ---------------- E10: "lido como" ao lado dos campos numéricos ---------------- */
const _fld0 = fld;
window.fld = function(k,label,st,o={}){
  const h=_fld0(k,label,st,o); const u=String(o.unit||"").replace(/<[^>]+>/g,"");
  return h.replace(/<\/label>$/,`<small class="lido" data-lido="${esc(k)}" data-u="${esc(u)}"></small></label>`);
};
function txtNum(x){ return x.toLocaleString("pt-BR",{maximumFractionDigits:4}); }
function atualizarLido(inp){
  const sm=inp.parentElement&&inp.parentElement.querySelector("small.lido"); if(!sm) return;
  const v=String(inp.value||"").trim(); if(!v){ sm.textContent=""; sm.className="lido"; return; }
  const x=num(v);
  if(!isFinite(x)){ sm.textContent="não entendi este número"; sm.className="lido bad"; return; }
  sm.textContent=`lido como ${txtNum(x)}${sm.dataset.u?" "+sm.dataset.u:""}`; sm.className="lido";
}
document.addEventListener("input",ev=>{ const t=ev.target; if(t&&t.matches&&t.matches("input[data-k],input[data-vao],input[data-cv],input[data-pt]")) atualizarLido(t); },true);
function atualizarLidos(){ document.querySelectorAll("small.lido").forEach(sm=>{ const i=sm.parentElement.querySelector("input"); if(i) atualizarLido(i); }); }

/* ---------------- E7: modo estudante ---------------- */
const ESTK="hegu_estruturas_estudante";
const estudante = ()=>{ try{ return localStorage.getItem(ESTK)==="1"; }catch(e){ return false; } };
function alternaEstudante(){ try{ localStorage.setItem(ESTK, estudante()?"0":"1"); }catch(e){} rerender(); }

/* ---------------- E1: cálculos salvos ---------------- */
const SALVK="hegu_estruturas_salvos";
function salvos(){ try{ const a=JSON.parse(localStorage.getItem(SALVK)||"[]"); return Array.isArray(a)?a:[]; }catch(e){ return []; } }
function gravarSalvos(a){ try{ localStorage.setItem(SALVK,JSON.stringify(a)); return true; }catch(e){ return false; } }
function novoId(){ return Date.now().toString(36)+Math.random().toString(36).slice(2,6); }
function salvarCalculo(nome,m,el,r){
  const a=salvos(); const st=JSON.parse(JSON.stringify(S[m][el]));
  const it={id:novoId(),nome,m,el,st,data:new Date().toISOString(),ok:!!(r&&r.ok)};
  if(el==="barra") it.tr=JSON.parse(JSON.stringify(S.trelica));
  const i=a.findIndex(x=>x.nome.toLowerCase()===nome.toLowerCase());
  if(i>=0){ it.id=a[i].id; a[i]=it; } else a.unshift(it);
  return gravarSalvos(a);
}
function abrirSalvo(it,destino){
  S[it.m][it.el]=Object.assign(JSON.parse(JSON.stringify((it.m==="concreto"&&DEF2[it.el])||DEF[it.m][it.el]||{})), JSON.parse(JSON.stringify(it.st)));
  if(it.tr) S.trelica=JSON.parse(JSON.stringify(it.tr));
  salvar(); go(`#${destino||"res"}/${it.m}/${it.el}`);
}
function descSalvo(it){
  const d=new Date(it.data); const dt=isFinite(d)?d.toLocaleDateString("pt-BR"):"";
  return `${nomeEl(it.el,it.st)} de ${nomeMat(it.m)} · ${dt} · ${it.ok?"atende":"não atende"}`;
}
function blocoSalvar(m,el){
  const sug = (S.rel&&S.rel.elemento) || "";
  return `<div class="card noprint" id="cardSalvar"><h2>💾 Salvar este cálculo</h2>
    <label class="f"><span>Nome <i>(ex.: V3 da casa do João)</i></span><input id="salvNome" value="${esc(sug)}" placeholder="Dê um nome para achar depois"></label>
    <div class="row"><button class="btn sm" id="salvOk">Salvar</button><button class="btn sec sm" onclick="go('#salvos')">📁 Ver salvos</button></div>
    <div id="salvMsg" class="hint"></div></div>`;
}
function ligarSalvar(m,el,r){
  const b=$("#salvOk"); if(!b) return; let confirma=null;
  b.addEventListener("click",()=>{
    const nome=$("#salvNome").value.trim(); const msg=$("#salvMsg");
    if(!nome){ msg.innerHTML=`<span class="badmsg">Escreva um nome para o cálculo.</span>`; $("#salvNome").focus(); return; }
    const existe=salvos().some(x=>x.nome.toLowerCase()===nome.toLowerCase());
    if(existe && confirma!==nome){ confirma=nome; msg.innerHTML=`<span class="badmsg">Já existe um cálculo com esse nome. Toque em Salvar de novo para substituir.</span>`; return; }
    if(salvarCalculo(nome,m,el,r)){ confirma=null; msg.innerHTML=`<span class="okmsg">Salvo ✓ Abra em 📁 Cálculos salvos, na tela inicial.</span>`; }
    else msg.innerHTML=`<span class="badmsg">Não foi possível salvar (memória do aparelho cheia?).</span>`;
  });
}
function telaSalvos(){
  setHeader("Cálculos salvos","Abra, renomeie, apague ou some os materiais",true);
  const a=salvos();
  app().innerHTML=`
   ${a.length? `<div class="card"><p class="note" style="margin:0 0 8px">Marque os cálculos e toque em <b>Somar materiais</b> para ter o total da obra.</p>
     ${a.map(it=>`<div class="salvo" data-id="${it.id}"><div class="row ac" style="margin:0"><label style="flex:none"><input type="checkbox" data-sel="${it.id}"></label><div style="flex:1"><div class="sn">${esc(it.nome)}</div><div class="sd">${descSalvo(it)}</div></div></div>
       <div class="row"><button class="btn sm" data-abre="${it.id}">Abrir</button><button class="btn sec sm" data-ren="${it.id}">Renomear</button><button class="btn sec sm" data-del="${it.id}">Apagar</button></div><div class="ren" id="ren_${it.id}"></div></div>`).join("")}
     <button class="btn" id="somar">🧮 Somar materiais dos marcados</button><div id="soma"></div></div>`
   : `<div class="card"><p class="note" style="margin:0">Nenhum cálculo salvo ainda. Depois de calcular, use <b>💾 Salvar este cálculo</b> na tela do resultado.</p></div>`}
   <div class="card"><h2>Abrir pelo código do QR</h2><p class="note" style="margin:0 0 8px">O PDF da memória traz um QR. Leia o QR com a câmera do celular, copie o texto e cole aqui para reabrir o cálculo completo.</p>
    <textarea class="cod" id="qrcod" placeholder="Cole aqui o texto lido no QR"></textarea>
    <button class="btn sec" id="qrabre">Abrir cálculo do QR</button><div id="qrmsg" class="hint"></div></div>
   <button class="btn sec" onclick="go('#home')">⌂ Início</button>`;
  const achar=id=>salvos().find(x=>x.id===id);
  app().querySelectorAll("[data-abre]").forEach(b=>b.addEventListener("click",()=>{ const it=achar(b.dataset.abre); if(it) abrirSalvo(it); }));
  app().querySelectorAll("[data-del]").forEach(b=>b.addEventListener("click",()=>{
    if(b.dataset.arm!=="1"){ b.dataset.arm="1"; b.textContent="Toque de novo para apagar"; b.classList.remove("sec"); setTimeout(()=>{ if(b.isConnected){ b.dataset.arm=""; b.textContent="Apagar"; b.classList.add("sec"); } },4000); return; }
    gravarSalvos(salvos().filter(x=>x.id!==b.dataset.del)); telaSalvos(); }));
  app().querySelectorAll("[data-ren]").forEach(b=>b.addEventListener("click",()=>{
    const id=b.dataset.ren, it=achar(id), box=$("#ren_"+id);
    box.innerHTML=`<div class="row" style="margin-top:8px"><input id="rn_${id}" value="${esc(it.nome)}" style="flex:2"><button class="btn sm" id="rok_${id}" style="flex:1">OK</button></div>`;
    $("#rn_"+id).focus();
    $("#rok_"+id).addEventListener("click",()=>{ const nv=$("#rn_"+id).value.trim(); if(!nv) return; const arr=salvos(); const x=arr.find(z=>z.id===id); if(x){ x.nome=nv; gravarSalvos(arr); } telaSalvos(); });
  }));
  const bs=$("#somar"); if(bs) bs.addEventListener("click",()=>{
    const ids=[...app().querySelectorAll("[data-sel]:checked")].map(c=>c.dataset.sel);
    $("#soma").innerHTML= ids.length? somaMateriais(ids.map(achar).filter(Boolean)) : `<p class="hint badmsg">Marque pelo menos um cálculo.</p>`;
  });
  $("#qrabre").addEventListener("click",()=>{
    const it=lerCodigoQR($("#qrcod").value);
    if(!it){ $("#qrmsg").innerHTML=`<span class="badmsg">Não achei um cálculo neste texto. Ele deve conter a linha que começa com HEGU1:</span>`; return; }
    abrirSalvo(it,"passos");
  });
}

/* ---------------- E4: lista de materiais ---------------- */
const kgPhiM = phi => 0.006165*phi*phi;
function barrasViga(r,st){
  const out=[]; if(!r.sec||!r.geo) return out; const b=num(st.b)*10, h=num(st.h)*10; const cob=r.mc.cob;
  const Lt=r.geo.spans.reduce((a,c)=>a+c,0); const s=r.sec;
  if(s.Apos&&s.Apos.bb){ const an=r.det&&r.det.pos? r.det.pos.lbApoio : 10*s.Apos.bb.phi; const c=Lt+2*an; out.push({nome:"Inferior (M+)",phi:s.Apos.bb.phi,n:s.Apos.bb.n,comp:c/1000,m:s.Apos.bb.n*c/1000}); }
  if(s.Aneg&&s.Aneg.bb&&r.det&&r.det.neg){ r.det.neg.barras.forEach((bb,i)=>out.push({nome:`Superior (M−) no nó ${bb.no}`,phi:s.Aneg.bb.phi,n:s.Aneg.bb.n,comp:bb.L/1000,m:s.Aneg.bb.n*bb.L/1000})); }
  out.push({nome:"Porta-estribos",phi:6.3,n:2,comp:Lt/1000,m:2*Lt/1000});
  if(s.est&&s.zonas&&s.zonas.length){ let n=0; s.zonas.forEach(z=>n+=Math.ceil((z.x1-z.x0)/z.s)); n+=1; const per=2*(b-2*cob)+2*(h-2*cob)+20*s.est.phi; out.push({nome:"Estribos",phi:s.est.phi,n,comp:per/1000,m:n*per/1000}); }
  return out;
}
function materiais(m,el,st,r){
  if(!r||r.err) return null;
  if(r.gen&&r.mat) return {conc:r.mat.concreto, forma:r.mat.forma, barras:r.mat.barras||[], extra:r.mat.extra||[]};
  const M={conc:null,forma:null,barras:[],extra:[],madeira:null,perfil:null};
  if(m==="concreto"){
    if(el==="viga"){ const Lt=r.geo.spans.reduce((a,c)=>a+c,0), b=num(st.b)*10, h=num(st.h)*10; M.conc=b*h*Lt/1e9; M.forma=(b+2*h)*Lt/1e6; M.barras=barrasViga(r,st); }
    else if(el==="pilar"&&r.bars){ const L=num(st.L)*1000, b=num(st.b)*10, h=num(st.h)*10, cob=r.mc.cob; M.conc=b*h*L/1e9; M.forma=2*(b+h)*L/1e6;
      M.barras.push({nome:"Longitudinais (com espera de 40φ)",phi:r.bars.phi,n:r.bars.n,comp:(L+40*r.bars.phi)/1000,m:r.bars.n*(L+40*r.bars.phi)/1000});
      const n=Math.ceil(L/r.sT)+1, per=2*(b-2*cob)+2*(h-2*cob)+20*r.phiT; M.barras.push({nome:"Estribos",phi:r.phiT,n,comp:per/1000,m:n*per/1000}); }
    else if(el==="sapata"){ M.conc=r.V/1e9; M.forma=2*(r.A+r.B)*r.h0/1e6; const cob=r.mc.cob;
      if(r.barA) { const c=r.A-2*cob+2*Math.max(0,r.h0-2*cob); M.barras.push({nome:"Direção A",phi:r.barA.phi,n:r.barA.n,comp:c/1000,m:r.barA.n*c/1000}); }
      if(r.barB) { const c=r.B-2*cob+2*Math.max(0,r.h0-2*cob); M.barras.push({nome:"Direção B",phi:r.barB.phi,n:r.barB.n,comp:c/1000,m:r.barB.n*c/1000}); }
      M.extra.push(["Concreto magro (lastro de 5 cm)",`${fmt((r.A+200)*(r.B+200)*50/1e9,3)} m³`]); }
    else if(el==="barra"){ const L=r.L||0, b=num(st.b)*10, h=num(st.h)*10; M.conc=b*h*L/1e9; }
    else return null;
    M.barras.forEach(x=>x.kg=x.m*kgPhiM(x.phi));
    return M;
  }
  if(m==="madeira"){
    const A = st.secao==="circ"? Math.PI*(num(st.d)*10)**2/4 : (num(st.b)*10)*(num(st.h)*10);
    const L = el==="viga"? r.geo.spans.reduce((a,c)=>a+c,0) : el==="pilar"? num(st.L)*1000 : (r.L||0);
    M.madeira=A*L/1e9; M.extra.push(["Peça",st.secao==="circ"?`roliça d = ${esc(st.d)} cm, ${fmt(L/1000,2)} m`:`${esc(st.b)} × ${esc(st.h)} cm, ${fmt(L/1000,2)} m`]); return M;
  }
  if(m==="aco"){
    const p=r.p||perfilDe(st); const L = el==="viga"? r.geo.spans.reduce((a,c)=>a+c,0) : el==="pilar"? num(st.L)*1000 : (r.L||0);
    M.perfil={nome:p.nome,kg:p.m*L/1000,L:L/1000}; return M;
  }
  return null;
}
function tabelaMateriais(M){
  if(!M) return "";
  const rows=[]; const p=v=>fmt(v*1.1, v<10?2:1);
  if(M.conc) rows.push(["Concreto",`${fmt(M.conc,3)} m³`,`${fmt(M.conc*1.05,3)} m³`]);
  if(M.forma) rows.push(["Fôrma (área de contato)",`${fmt(M.forma,2)} m²`,"—"]);
  if(M.madeira) rows.push(["Madeira",`${fmt(M.madeira,4)} m³`,`${fmt(M.madeira*1.1,4)} m³`]);
  if(M.perfil) rows.push([esc(M.perfil.nome),`${fmt(M.perfil.kg,1)} kg (${fmt(M.perfil.L,2)} m)`,`${p(M.perfil.kg)} kg`]);
  const porPhi={}; (M.barras||[]).forEach(b=>{ porPhi[b.phi]=(porPhi[b.phi]||0)+b.kg; });
  Object.keys(porPhi).map(Number).sort((a,b)=>a-b).forEach(phi=>rows.push([`Aço φ ${fmt(phi,phi%1?1:0)} mm`,`${fmt(porPhi[phi],1)} kg`,`${p(porPhi[phi])} kg`]));
  const tot=(M.barras||[]).reduce((s,b)=>s+b.kg,0); if(tot>0) rows.push(["<b>Aço total</b>",`<b>${fmt(tot,1)} kg</b>`,`<b>${p(tot)} kg</b>`]);
  if(!rows.length&&!(M.extra||[]).length) return "";
  const det=(M.barras||[]).length? `<details class="pp"><summary>▸ ver as barras</summary><table class="props wide"><tr><th>Posição</th><th>Bitola</th><th>Qtd. × comp.</th><th>kg</th></tr>${M.barras.map(b=>`<tr><td>${b.nome}</td><td>φ ${fmt(b.phi,b.phi%1?1:0)}</td><td>${b.n} × ${fmt(b.comp,2)} m</td><td>${fmt(b.kg,1)}</td></tr>`).join("")}</table></details>`:"";
  return `<table class="props wide mats"><tr><th>Material</th><th>Quantidade</th><th>Com perda</th></tr>${rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("")}${(M.extra||[]).map(e=>`<tr><td>${e[0]}</td><td colspan="2">${e[1]}</td></tr>`).join("")}</table>${det}
   <p class="note">Estimativa para orçamento: perdas de 10% no aço e na madeira e 5% no concreto. Comprimentos de barra com ganchos e ancoragens aproximados; confira no detalhamento final.</p>`;
}
function cardMateriais(m,el,st,r){ const t=tabelaMateriais(materiais(m,el,st,r)); return t?`<div class="card"><h2>🧱 Lista de materiais</h2>${t}</div>`:""; }
function somaMateriais(itens){
  const T={conc:0,forma:0,madeira:0,barras:[],perfis:{},extra:[]}; const falhas=[];
  itens.forEach(it=>{ let r; try{ const st=Object.assign(JSON.parse(JSON.stringify((it.m==="concreto"&&DEF2[it.el])||DEF[it.m][it.el]||{})),it.st); const bak=S.trelica; if(it.tr) S.trelica=it.tr; r=CALC[it.m][it.el](st); const M=materiais(it.m,it.el,st,r); if(it.tr) S.trelica=bak;
      if(!M){ falhas.push(it.nome); return; }
      T.conc+=M.conc||0; T.forma+=M.forma||0; T.madeira+=M.madeira||0; (M.barras||[]).forEach(b=>T.barras.push(b));
      if(M.perfil){ const k=M.perfil.nome; T.perfis[k]=T.perfis[k]||{kg:0,L:0}; T.perfis[k].kg+=M.perfil.kg; T.perfis[k].L+=M.perfil.L; }
    }catch(e){ falhas.push(it.nome); } });
  const M={conc:T.conc,forma:T.forma,madeira:T.madeira,barras:T.barras,extra:Object.entries(T.perfis).map(([k,v])=>[esc(k),`${fmt(v.kg,1)} kg (${fmt(v.L,2)} m) · com perda ${fmt(v.kg*1.1,1)} kg`])};
  return `<h3 style="margin:12px 0 6px">Total de ${itens.length} cálculo${itens.length>1?"s":""}</h3>${tabelaMateriais(M)}${falhas.length?`<p class="hint badmsg">Sem materiais para: ${falhas.map(esc).join(", ")}.</p>`:""}`;
}

/* ---------------- E5: DXF (AutoCAD R12, unidades em cm) ---------------- */
function DXF(){
  const E=[]; const layers={"0":7};
  const asc=t=>String(t).normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[φ]/g,"%%c").replace(/[²]/g,"2").replace(/[³]/g,"3").replace(/[×]/g,"x").replace(/[–—]/g,"-").replace(/[·]/g,"-").replace(/[^\x20-\x7e]/g,"");
  const f=v=>(Math.round(v*10000)/10000).toString();
  const lay=(l,c)=>{ if(!(l in layers)) layers[l]=c||7; return l; };
  return {
    layer:lay,
    line(x1,y1,x2,y2,l){ E.push(`0\nLINE\n8\n${lay(l)}\n10\n${f(x1)}\n20\n${f(y1)}\n30\n0\n11\n${f(x2)}\n21\n${f(y2)}\n31\n0`); },
    poly(p,l,closed){ for(let i=0;i<p.length-1;i++) this.line(p[i][0],p[i][1],p[i+1][0],p[i+1][1],l); if(closed&&p.length>2) this.line(p[p.length-1][0],p[p.length-1][1],p[0][0],p[0][1],l); },
    rect(x,y,w,h,l){ this.poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],l,true); },
    circle(x,y,r,l){ E.push(`0\nCIRCLE\n8\n${lay(l)}\n10\n${f(x)}\n20\n${f(y)}\n30\n0\n40\n${f(r)}`); },
    text(x,y,h,t,l,ang=0){ E.push(`0\nTEXT\n8\n${lay(l)}\n10\n${f(x)}\n20\n${f(y)}\n30\n0\n40\n${f(h)}\n1\n${asc(t)}${ang?`\n50\n${f(ang)}`:""}`); },
    toString(){
      const L=Object.entries(layers);
      return ["0","SECTION","2","HEADER","9","$ACADVER","1","AC1009","9","$INSBASE","10","0.0","20","0.0","30","0.0","0","ENDSEC",
        "0","SECTION","2","TABLES","0","TABLE","2","LTYPE","70","1","0","LTYPE","2","CONTINUOUS","70","0","3","Solid line","72","65","73","0","40","0.0","0","ENDTAB",
        "0","TABLE","2","LAYER","70",String(L.length), ...L.flatMap(([n,c])=>["0","LAYER","2",n,"70","0","62",String(c),"6","CONTINUOUS"]),"0","ENDTAB","0","ENDSEC",
        "0","SECTION","2","ENTITIES", ...E.join("\n").split("\n"), "0","ENDSEC","0","EOF"].join("\r\n")+"\r\n";
    }
  };
}
const LC="CONCRETO", LA="ARMADURA", LE="ESTRIBOS", LT="TEXTOS", LCOT="COTAS";
function cotaDXF(D,x1,y1,x2,y2,off,txt){ // cota alinhada simples
  const dx=x2-x1, dy=y2-y1, L=Math.hypot(dx,dy)||1, nx=-dy/L*off, ny=dx/L*off;
  D.layer(LCOT,3); D.line(x1,y1,x1+nx,y1+ny,LCOT); D.line(x2,y2,x2+nx,y2+ny,LCOT); D.line(x1+nx*0.8,y1+ny*0.8,x2+nx*0.8,y2+ny*0.8,LCOT);
  const ang=Math.atan2(dy,dx)*180/Math.PI; D.text((x1+x2)/2+nx*0.8+(-dy/L)*1.5, (y1+y2)/2+ny*0.8+(dx/L)*1.5, 2.5, txt, LCOT, ang);
}
function secaoRetDXF(D,x0,y0,b,h,cob,phit,inf,sup,titulo){ // cm
  D.layer(LC,8); D.layer(LA,1); D.layer(LE,5); D.layer(LT,7);
  D.rect(x0,y0,b,h,LC); const c=cob+phit/2; D.rect(x0+c,y0+c,b-2*c,h-2*c,LE);
  const lin=(bb,y)=>{ if(!bb) return; const r=bb.phi/20, n=bb.n, xi=x0+cob+phit+r, xf=x0+b-cob-phit-r; for(let i=0;i<n;i++){ const x= n===1? x0+b/2 : xi+(xf-xi)*i/(n-1); D.circle(x,y,r,LA); } };
  if(inf) lin(inf, y0+cob+phit+inf.phi/20); if(sup) lin(sup, y0+h-cob-phit-sup.phi/20);
  cotaDXF(D,x0,y0,x0+b,y0,-6,`${fmt(b,0)}`); cotaDXF(D,x0,y0+h,x0,y0,-6,`${fmt(h,0)}`);
  if(titulo) D.text(x0,y0+h+8,3,titulo,LT);
}
function dxfViga(st,r){
  const D=DXF(); const b=num(st.b), h=num(st.h), cob=r.mc.cob/10, s=r.sec; const phit=s.est?s.est.phi/10:0.5;
  const inf=s.Apos&&s.Apos.bb, sup=s.Aneg&&s.Aneg.bb? s.Aneg.bb : {phi:6.3,n:2};
  secaoRetDXF(D,0,0,b,h,cob,phit,inf,sup,"SECAO TRANSVERSAL");
  const lab=[]; if(inf) lab.push(`INF: ${inf.n} %%c${fmt(inf.phi,1)}`); lab.push(`SUP: ${sup.n} %%c${fmt(sup.phi,1)}`); if(s.est) lab.push(`ESTR: %%c${fmt(s.est.phi,1)}`);
  lab.forEach((t,i)=>D.text(b+12,h-4-i*5,2.5,t,LT));
  // elevação
  const y0=-h-60, Lt=r.geo.spans.reduce((a,c)=>a+c,0)/10; D.rect(0,y0,Lt,h,LC);
  let x=0; r.geo.supports.forEach((t,j)=>{ if(t!=="livre"){ D.poly([[x,y0],[x-6,y0-8],[x+6,y0-8]],LC,true); D.text(x-2,y0-14,2.5,`N${j+1}`,LT); } if(j<r.geo.spans.length){ const L=r.geo.spans[j]/10; cotaDXF(D,x,y0,x+L,y0,-20,`${fmt(L,0)}`); x+=L; } });
  if(inf){ const an=(r.det&&r.det.pos?r.det.pos.lbApoio:10*inf.phi)/10; const yb=y0+cob+phit; D.line(-Math.min(an,cob)+cob,yb,Lt-cob,yb,LA); D.text(Lt/2-20,yb+2,2.5,`${inf.n} %%c${fmt(inf.phi,1)} C=${fmt((Lt*10+2*an*10)/10,0)}`,LT); }
  if(s.Aneg&&s.Aneg.bb&&r.det&&r.det.neg) r.det.neg.barras.forEach(bb=>{ const yt=y0+h-cob-phit; D.line(bb.x0/10,yt,bb.x1/10,yt,LA); D.text(bb.x0/10+2,yt-5,2.5,`${s.Aneg.bb.n} %%c${fmt(s.Aneg.bb.phi,1)} C=${fmt(bb.L/10,0)}`,LT); });
  if(s.est&&s.zonas) s.zonas.forEach(z=>{ const s0=z.s/10; for(let xx=z.x0/10+s0/2; xx<z.x1/10; xx+=s0) D.line(xx,y0+cob,xx,y0+h-cob,LE); D.text((z.x0+z.x1)/20-8,y0-30,2.5,`%%c${fmt(s.est.phi,1)} c/${fmt(z.s/10,0)}`,LT); });
  D.text(0,y0-40,3,"ELEVACAO - ARMADURAS (cm)",LT);
  return D;
}
function dxfPilar(st,r){
  const D=DXF(); const b=num(st.b), h=num(st.h), cob=r.mc.cob/10, phit=r.phiT/10; const B=Math.max(b,h), H=Math.min(b,h);
  D.layer(LC,8); D.layer(LA,1); D.layer(LE,5); D.layer(LT,7);
  D.rect(0,0,B,H,LC); const c=cob+phit/2; D.rect(c,c,B-2*c,H-2*c,LE);
  if(r.bars){ const n=r.bars.n, rr=r.bars.phi/20; const xi=cob+phit+rr, xf=B-cob-phit-rr, yi=cob+phit+rr, yf=H-cob-phit-rr; const P=[[xi,yi],[xf,yi],[xi,yf],[xf,yf]];
    let extra=n-4; const longa=Math.ceil(extra/2), curta=0; const porL=B>H*1.6||extra<4? Math.floor(extra/2) : Math.ceil(extra/4); const porC=Math.max(0,(extra-2*porL)/2);
    for(let i=1;i<=porL;i++){ const x=xi+(xf-xi)*i/(porL+1); P.push([x,yi],[x,yf]); } for(let i=1;i<=porC;i++){ const y=yi+(yf-yi)*i/(porC+1); P.push([xi,y],[xf,y]); }
    P.slice(0,n).forEach(p=>D.circle(p[0],p[1],rr,LA));
    D.text(B+10,H-4,2.5,`${n} %%c${fmt(r.bars.phi,1)}`,LT); }
  D.text(B+10,H-10,2.5,`ESTR %%c${fmt(r.phiT,1)} c/${Math.floor(r.sT/10)}`,LT);
  cotaDXF(D,0,0,B,0,-6,fmt(B,0)); cotaDXF(D,0,H,0,0,-6,fmt(H,0)); D.text(0,H+8,3,"PILAR - SECAO (cm)",LT); return D;
}
function dxfSapata(st,r){
  const D=DXF(); const A=r.A/10, B=r.B/10, ap=r.ap/10, bp=r.bp/10, h=r.h/10, h0=r.h0/10, cob=r.mc.cob/10;
  D.layer(LC,8); D.layer(LA,1); D.layer(LT,7);
  D.rect(0,0,A,B,LC); D.rect((A-ap)/2,(B-bp)/2,ap,bp,LC);
  if(r.barA){ for(let i=0;i<r.barA.n;i++){ const y=cob+(B-2*cob)*(r.barA.n===1?0.5:i/(r.barA.n-1)); D.line(cob,y,A-cob,y,LA); } D.text(A+8,B*0.6,2.5,`A: ${r.barA.n} %%c${fmt(r.barA.phi,1)} c/${fmt(r.barA.s/10,0)}`,LT); }
  if(r.barB){ for(let i=0;i<r.barB.n;i++){ const x=cob+(A-2*cob)*(r.barB.n===1?0.5:i/(r.barB.n-1)); D.line(x,cob,x,B-cob,LA); } D.text(A+8,B*0.4,2.5,`B: ${r.barB.n} %%c${fmt(r.barB.phi,1)} c/${fmt(r.barB.s/10,0)}`,LT); }
  cotaDXF(D,0,0,A,0,-8,fmt(A,0)); cotaDXF(D,0,B,0,0,-8,fmt(B,0)); D.text(0,B+8,3,"SAPATA - PLANTA (cm)",LT);
  const y0=-h-40; D.poly([[0,y0],[A,y0],[A,y0+h0],[(A+ap)/2,y0+h],[(A-ap)/2,y0+h],[0,y0+h0]],LC,true); D.rect((A-ap)/2,y0+h,ap,30,LC);
  D.poly([[cob,y0+h0-cob],[cob,y0+cob],[A-cob,y0+cob],[A-cob,y0+h0-cob]],LA);
  cotaDXF(D,A,y0,A,y0+h,-8,fmt(h,0)); D.text(0,y0-10,3,"SAPATA - CORTE (cm)",LT); return D;
}
function dxfLaje(st,r){
  const D=DXF(); D.layer(LC,8); D.layer(LA,1); D.layer(LT,7);
  if(r.trel){ const ie=r.ie/10, bw=r.bw/10, he=r.he/10, hf=r.hf/10; const x=0, y=0;
    D.poly([[x-ie/2,y+he+hf],[x+ie/2,y+he+hf],[x+ie/2,y+he],[x+bw/2,y+he],[x+bw/2,y],[x-bw/2,y],[x-bw/2,y+he],[x-ie/2,y+he]],LC,true);
    D.rect(x+bw/2+0.5,y+0.5,(ie-bw)/2-1,he-1,"ENCHIMENTO"); D.rect(x-ie/2+0.5,y+0.5,(ie-bw)/2-1,he-1,"ENCHIMENTO");
    const ht=r.tr.h/10, yb=1.5; D.poly([[x-bw/3,y+yb],[x,y+yb+ht-1.5],[x+bw/3,y+yb]],LA); D.circle(x,y+yb+ht-1.5,r.tr.sup/20,LA); D.circle(x-bw/3,y+yb,r.tr.inf/20,LA); D.circle(x+bw/3,y+yb,r.tr.inf/20,LA);
    if(r.adic) D.circle(x,y+yb,r.adic.phi/20,LA);
    D.line(x-ie/2+1,y+he+hf/2,x+ie/2-1,y+he+hf/2,LA);
    cotaDXF(D,x-ie/2,y,x+ie/2,y,-6,fmt(ie,0)); cotaDXF(D,x+ie/2,y,x+ie/2,y+he+hf,-6,fmt(he+hf,0));
    D.text(x-ie/2,y+he+hf+8,3,`LAJE TRELICADA H${fmt(he+hf,0)} - ${r.tr.cod}${r.adic?` + ${r.adic.n} %%c${fmt(r.adic.phi,1)}`:""}`,LT);
    D.text(x-ie/2,y+he+hf+4,2.5,`CAPA: %%c5,0 c/${fmt(r.capaBar.s/10,0)}${r.neg&&r.neg.bar?` - NEGATIVA %%c${fmt(r.neg.bar.phi,1)} c/${fmt(r.neg.bar.s/10,0)}`:""}`,LT);
    return D; }
  const lx=r.lx/10, ly=r.ly/10; D.rect(0,0,lx,ly,LC);
  const bx = r.umaDir? (r.dirPrinc==="x"? r.pos.bar : r.sec.bar) : r.ax.bar, by = r.umaDir? (r.dirPrinc==="y"? r.pos.bar : r.sec.bar) : r.ay.bar;
  if(bx){ D.line(5,ly*0.4,lx-5,ly*0.4,LA); D.text(lx*0.3,ly*0.4+2,3,`POS ${txtBL(bx).replace("φ","%%c")} (x)`,LT); }
  if(by){ D.line(lx*0.6,5,lx*0.6,ly-5,LA); D.text(lx*0.6+2,ly*0.7,3,`POS ${txtBL(by).replace("φ","%%c")} (y)`,LT,90); }
  const nx = r.umaDir? (r.dirPrinc==="x"?r.neg:null) : r.nxA, ny = r.umaDir? (r.dirPrinc==="y"?r.neg:null) : r.nyA; const ln=0.25*r.lmin/10;
  if(st.be==="engaste"&&nx&&nx.bar){ D.line(-ln,ly*0.8,ln,ly*0.8,LA); D.text(-ln,ly*0.8+2,2.5,`NEG ${txtBL(nx.bar).replace("φ","%%c")}`,LT); }
  if(st.bd==="engaste"&&nx&&nx.bar){ D.line(lx-ln,ly*0.8,lx+ln,ly*0.8,LA); D.text(lx-ln,ly*0.8+2,2.5,`NEG ${txtBL(nx.bar).replace("φ","%%c")}`,LT); }
  if(st.bi==="engaste"&&ny&&ny.bar){ D.line(lx*0.85,-ln,lx*0.85,ln,LA); D.text(lx*0.85+2,0,2.5,`NEG ${txtBL(ny.bar).replace("φ","%%c")}`,LT,90); }
  if(st.bs==="engaste"&&ny&&ny.bar){ D.line(lx*0.85,ly-ln,lx*0.85,ly+ln,LA); D.text(lx*0.85+2,ly-ln,2.5,`NEG ${txtBL(ny.bar).replace("φ","%%c")}`,LT,90); }
  cotaDXF(D,0,0,lx,0,-10,fmt(lx,0)); cotaDXF(D,0,ly,0,0,-10,fmt(ly,0)); D.text(0,ly+10,3,`LAJE MACICA h=${fmt(r.h/10,0)} cm - PLANTA (cm)`,LT);
  return D;
}
function dxfEscada(st,r){
  const D=DXF(); D.layer(LC,8); D.layer(LA,1); D.layer(LT,7);
  const e=r.e/10, p=r.piso/10, lp=r.lp/10, h=r.h/10, L=r.L/10, Hd=r.Hd/10; const ini=r.lp>0&&st.posPat==="ini"? lp:0;
  const pts=[[0,0]]; if(ini) pts.push([ini,0]);
  for(let i=0;i<r.n-1;i++){ const x=ini+i*p; pts.push([x,(i+1)*e]); pts.push([x+p,(i+1)*e]); }
  // último espelho até o topo
  const xe=ini+L; pts[pts.length-1]=[xe,(r.n-1)*e]; pts.push([xe,Hd]); if(r.lp>0&&st.posPat!=="ini") pts.push([xe+lp,Hd]);
  D.poly(pts,LC); const tot=L+lp, ca=Math.cos(r.alfa), hv=h/ca;
  const bot=[[tot,Hd-h]]; if(r.lp>0&&st.posPat!=="ini") bot.push([xe,Hd-h]); bot.push([ini,-h]); bot.push([0,-h]);
  D.poly([pts[pts.length-1],...bot,[0,0]],LC);
  const c=r.mc.cob/10; D.poly([[0,-h+c],[ini,-h+c],[xe,Hd-h+c],[tot,Hd-h+c]].filter((q,i,a)=>i===0||q[0]!==a[i-1][0]||q[1]!==a[i-1][1]),LA);
  D.text(tot/2,-h-12,3,`LONG ${txtBL(r.pos.bar).replace("φ","%%c")} - DIST ${txtBL(r.sec.bar).replace("φ","%%c")} - h=${fmt(h,0)}`,LT);
  cotaDXF(D,0,-h,tot,-h,-20,fmt(tot,0)); cotaDXF(D,tot,Hd,tot,0,-15,fmt(Hd,0)); D.text(0,Hd+15,3,`ESCADA - ${r.n} ESPELHOS ${fmt(e,1)} x PISO ${fmt(p,1)} (cm)`,LT);
  return D;
}
function dxfMuro(st,r){
  const D=DXF(); D.layer(LC,8); D.layer(LA,1); D.layer(LT,7); const G=r.G;
  const B=G.B/10, tp=G.tp/10, tb=r.tb/10, tt=r.tt/10, hb=r.hb/10, Ht=G.Ht/10, c=r.mc.cob/10;
  D.poly([[0,0],[B,0],[B,hb],[tp+tb,hb],[tp+tb,Ht],[tp+tb-tt,Ht],[tp,hb],[0,hb]],LC,true);
  D.poly([[tp+tb-c,Ht-c],[tp+tb-c,c],[B-c-G.heel/10*0.4,c]],LA);
  D.poly([[tp+tb-c,hb-c],[B-c,hb-c]],LA); if(tp>0) D.poly([[c,c],[tp+tb,c]],LA);
  D.text(B+8,Ht*0.7,2.5,`MURO ${txtBL(r.fuste.bar).replace("φ","%%c")}`,LT); D.text(B+8,Ht*0.7-5,2.5,`TALAO ${txtBL(r.talao.bar).replace("φ","%%c")}`,LT);
  if(tp>0) D.text(B+8,Ht*0.7-10,2.5,`PONTA ${txtBL(r.ponta.bar).replace("φ","%%c")}`,LT); D.text(B+8,Ht*0.7-15,2.5,`HORIZ ${txtBL(r.hor.bar).replace("φ","%%c")}`,LT);
  cotaDXF(D,0,0,B,0,-12,fmt(B,0)); cotaDXF(D,0,Ht,0,0,-12,fmt(Ht,0)); D.text(0,Ht+10,3,"MURO DE ARRIMO - CORTE (cm)",LT);
  return D;
}
function dxfDe(m,el,st,r){
  if(m!=="concreto"||!r||r.err) return null;
  try{ if(el==="viga") return dxfViga(st,r); if(el==="pilar"&&r.bars) return dxfPilar(st,r); if(el==="sapata") return dxfSapata(st,r);
    if(el==="laje") return dxfLaje(st,r); if(el==="escada") return dxfEscada(st,r); if(el==="muro") return dxfMuro(st,r); }catch(e){ return null; }
  return null;
}
function b64utf8(s){ return btoa(unescape(encodeURIComponent(s))); }
function deB64utf8(b){ return decodeURIComponent(escape(atob(b))); }
async function salvarArquivo(nome,mime,texto,msgEl){
  const msg=t=>{ if(msgEl) msgEl.innerHTML=t; };
  if(window.HeGuArq&&HeGuArq.salvar){ const r=String(HeGuArq.salvar(nome,mime,b64utf8(texto))); msg(r==="ok"?`<span class="okmsg">Arquivo ${esc(nome)} salvo em Downloads ✓</span>`:`<span class="badmsg">Não foi possível salvar: ${esc(r)}</span>`); return; }
  const blob=new Blob([texto],{type:mime});
  let dl=null; try{ dl=window.claude&&claude.use? await claude.use("downloads") : null; }catch(e){ dl=null; }
  if(dl){ try{ await dl.save({filename:nome,data:blob}); msg(`<span class="okmsg">Arquivo salvo ✓</span>`); }catch(e){ msg(`<span class="badmsg">${e&&e.code==="declined"?"Salvamento cancelado.":"Não foi possível salvar."}</span>`); } return; }
  try{ const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=nome; document.body.appendChild(a); a.click(); a.remove(); msg(`<span class="okmsg">Download iniciado ✓</span>`); }catch(e){ msg(`<span class="badmsg">Não foi possível baixar o arquivo.</span>`); }
}
function nomeArq(m,el,ext){ const e=(S.rel&&S.rel.elemento||"").replace(/[^\w-]+/g,""); return `HeGu_${el}_${m}${e?"_"+e:""}.${ext}`; }

/* ---------------- E11: QR code na memória ---------------- */
function qrSVG(texto){
  const q=qrcode(0,"L"); q.addData(texto,"Byte"); q.make(); const n=q.getModuleCount(), b=4, N=n+2*b;
  let p=""; for(let r=0;r<n;r++) for(let c=0;c<n;c++) if(q.isDark(r,c)) p+=`M${c+b} ${r+b}h1v1h-1z`;
  return `<svg viewBox="0 0 ${N} ${N}" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges"><rect width="${N}" height="${N}" fill="#fff"/><path d="${p}" fill="#000"/></svg>`;
}
qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];
function textoPlano(h){ const d=document.createElement("div"); d.innerHTML=String(h).replace(/<sub>/g,"").replace(/<\/sub>/g,"").replace(/<sup>/g,"^").replace(/<\/sup>/g,""); return (d.textContent||"").replace(/\s+/g," ").trim(); }
function conteudoQR(m,el,st,r,kp){
  const hoje=new Date().toLocaleDateString("pt-BR"); const R=S.rel||{};
  const linhas=[`HeGu Estruturas NBR - memoria de calculo`,`${nomeEl(el,st)} de ${nomeMat(m)}${R.elemento?" - "+R.elemento:""}${R.obra?" - "+R.obra:""}`,`${hoje} - ${r.ok?"ATENDE":"NAO ATENDE"}`];
  (kp||[]).slice(0,4).forEach(k=>linhas.push(textoPlano(k[0])+": "+textoPlano(k[1])));
  let txt=linhas.join("\n");
  const dados={m,el,st}; if(el==="barra") dados.tr=S.trelica;
  const cod="HEGU1:"+b64utf8(JSON.stringify(dados));
  const comp=txt+"\n\nPara reabrir no app (Calculos salvos > Abrir pelo codigo do QR):\n"+cod;
  if(new TextEncoder().encode(comp).length<=1800) return {txt:comp,completo:true};
  return {txt,completo:false};
}
function lerCodigoQR(t){
  const mm=String(t||"").match(/HEGU1:([A-Za-z0-9+/=\s]+)/); if(!mm) return null;
  try{ const d=JSON.parse(deB64utf8(mm[1].replace(/\s+/g,""))); if(!d||!MATS[d.m]||!CALC[d.m]||!CALC[d.m][d.el]||typeof d.st!=="object") return null;
    return {m:d.m,el:d.el,st:d.st,tr:d.tr}; }catch(e){ return null; }
}
function blocoQR(m,el,st,r,kp){
  let q; try{ q=conteudoQR(m,el,st,r,kp); }catch(e){ return ""; }
  let svg; try{ svg=qrSVG(q.txt); }catch(e){ return ""; }
  return `<h3>5. QR da memória</h3><div class="qrbox">${svg}<p>Leia com a câmera do celular para ver o resumo deste cálculo.${q.completo?" O QR também traz o código para reabrir a memória completa no app HeGu Estruturas NBR: copie o texto lido e cole em <b>Cálculos salvos → Abrir pelo código do QR</b>.":" Este cálculo é grande demais para caber inteiro no QR; ele traz só o resumo."}</p></div>`;
}

/* ---------------- E3: menor seção que passa ---------------- */
const MAD_COM=[[6,12],[6,16],[5,20],[7.5,15],[7.5,23],[10,10],[10,15],[10,20],[12,12],[15,15],[15,20],[15,30],[20,20],[20,30],[25,25],[30,30]];
function candidatos(m,el,st){
  const C=[];
  if(m==="concreto"&&el==="viga"){ [12,14,15,17,19,20,25,30].forEach(b=>{ for(let h=20;h<=150;h+=5) if(h>=b) C.push({b:String(b),h:String(h),_a:b*h,_t:`${b} × ${h} cm`}); }); C.sort((a,b)=>a._a-b._a||(+a.h)-(+b.h)); }
  else if(m==="concreto"&&el==="pilar"){ for(let b=14;b<=60;b+=1) for(let h=b;h<=120;h+=5) if(b*h>=360 && (b<=40||b%5===0)) C.push({b:String(b),h:String(h),_a:b*h,_t:`${b} × ${h} cm`}); C.sort((a,b)=>a._a-b._a||(+b.b)-(+a.b)); }
  else if(m==="madeira"){ if(st.secao==="circ"){ for(let d=10;d<=50;d+=2) C.push({d:String(d),_a:d*d,_t:`roliça d = ${d} cm`}); }
    else { MAD_COM.forEach(([b,h])=>{ C.push({b:String(b).replace(".",","),h:String(h).replace(".",","),_a:b*h,_t:`${String(b).replace(".",",")} × ${h} cm`}); }); C.sort((a,b)=>a._a-b._a); } }
  else if(m==="aco"){ const t=st.tipoPerf||"W";
    if(t==="W") PERFIS.slice().sort((a,b)=>a.m-b.m).forEach(p=>C.push({perfil:p.nome,_t:p.nome}));
    else if(t==="U"||t==="UU") PERFIS_U.map(u=>({u,p:secaoU(u)})).sort((a,b)=>a.p.m-b.p.m).forEach(x=>C.push({perfilU:x.u.nome,_t:(t==="UU"?"2 × ":"")+x.u.nome}));
    else if(t==="RHS") TUBOS.map(x=>({x,p:secaoTubo(x.H,x.B,x.t)})).sort((a,b)=>a.p.m-b.p.m).forEach(o=>C.push({tubo:o.x.nome,_t:"Tubo "+o.x.nome}));
    else if(t==="L"||t==="LL") CANTONEIRAS.slice().sort((a,b)=>a.m-b.m).forEach(c=>C.push({cant:c.nome,_t:(t==="LL"?"2 × ":"")+c.nome})); }
  return C;
}
let _buscaId=0;
function buscarSecao(m,el){
  const st=S[m][el]; const box=$("#busca"); if(!box) return;
  if(m==="aco"&&st.tipoPerf==="IS"){ box.innerHTML=`<p class="hint">No I soldado, ajuste as chapas: a busca automática percorre as tabelas de perfis laminados, tubos e cantoneiras.</p>`; return; }
  const C=candidatos(m,el,st); if(!C.length){ box.innerHTML=`<p class="hint">Sem lista de seções para este caso.</p>`; return; }
  const id=++_buscaId; let i=0; box.innerHTML=`<p class="hint">Procurando… 0 de ${C.length}</p>`;
  const passo=()=>{
    if(id!==_buscaId||!box.isConnected) return;
    const t0=Date.now();
    while(i<C.length && Date.now()-t0<40){
      const c=C[i++]; const s2=Object.assign(JSON.parse(JSON.stringify(st)),c); let r; try{ r=CALC[m][el](s2); }catch(e){ r={err:1}; }
      if(r&&!r.err&&r.ok&&!r.excesso){ const kg = m==="aco"? ` · ${fmt((r.p||perfilDe(s2)).m,1)} kg/m` : "";
        box.innerHTML=`<div class="statusmini"><p class="okmsg" style="margin:6px 0">A menor seção que passa é <b>${esc(c._t)}</b>${kg}.</p>
          <p class="hint">Mantidos os vãos, cargas e materiais que você informou${m==="concreto"&&el==="viga"?"; larguras usuais de 12 a 30 cm e alturas de 5 em 5 cm":""}.</p>
          <button class="btn sm" id="usaSec">Usar esta seção</button></div>`;
        $("#usaSec").addEventListener("click",()=>{ Object.keys(c).filter(k=>k[0]!=="_").forEach(k=>st[k]=c[k]); salvar(); rerender(); setTimeout(()=>{ const e=$("#err"); if(e) e.scrollIntoView({block:"center"}); },30); });
        return; }
    }
    if(i>=C.length){ box.innerHTML=`<p class="badmsg">Nenhuma seção da lista atende. Reduza o vão ou as cargas, troque o material ou use outro tipo de perfil.</p>`; return; }
    box.innerHTML=`<p class="hint">Procurando… ${i} de ${C.length}</p>`; setTimeout(passo,0);
  };
  setTimeout(passo,0);
}
function blocoBusca(m,el){ return `<div class="card noprint busca"><button class="btn sec" id="btBusca">🔎 Menor seção que passa</button><div id="busca"></div></div>`; }

/* ---------------- ícones dos novos elementos ---------------- */
function icoNovo(el){
  if(el==="laje") return `<svg viewBox="0 0 360 140" xmlns="http://www.w3.org/2000/svg">${DEFS}<path d="M40 60 L250 40 L330 70 L120 95 Z" fill="url(#gConc)" stroke="#5c6066" stroke-width="2"/><path d="M40 60 L40 72 L120 107 L120 95 Z" fill="#8f9398"/><path d="M120 95 L120 107 L330 82 L330 70 Z" fill="#b6b9bd"/><line x1="90" y1="78" x2="280" y2="56" stroke="#b3261e" stroke-width="3"/><line x1="160" y1="50" x2="220" y2="82" stroke="#1f5f8b" stroke-width="3"/></svg>`;
  if(el==="escada") return `<svg viewBox="0 0 360 140" xmlns="http://www.w3.org/2000/svg">${DEFS}<path d="M60 120 H110 V104 H140 V88 H170 V72 H200 V56 H230 V40 H300 V54 H236 L116 134 H60 Z" fill="url(#gConc)" stroke="#5c6066" stroke-width="2"/><path d="M64 128 H114 L232 49 H296" fill="none" stroke="#b3261e" stroke-width="3"/></svg>`;
  return `<svg viewBox="0 0 360 140" xmlns="http://www.w3.org/2000/svg">${DEFS}<rect x="180" y="20" width="150" height="100" fill="#efe3cf"/><path d="M110 128 H290 V112 H190 V18 H172 L160 112 H110 Z" fill="url(#gConc)" stroke="#5c6066" stroke-width="2"/><path d="M186 24 V122 H285" fill="none" stroke="#b3261e" stroke-width="3"/><path d="M296 30 L330 120 L296 120 Z" fill="#b3261e" fill-opacity=".15" stroke="#b3261e"/></svg>`;
}

/* ---------------- entradas: laje, escada, muro ---------------- */
function blocoConc(st,n,cobTxt,comT0){
  const caa=CON.caa.find(c=>c[0]===st.caa)||CON.caa[1];
  return `<div class="card"><h2><span class="n">${n}</span>Concreto e ambiente</h2>
   <div class="row">${sel("fck","f<sub>ck</sub> (MPa)",st,CON.fcks.map(f=>[f,"C"+f]))}${sel("caa","Agressividade (CAA)",st,CON.caa.map(c=>[c[0],c[0]]))}</div>
   <div class="hint">${caa[1]} → ${cobTxt(caa)}. Aço CA-50.</div>
   ${sel("agreg","Agregado graúdo (módulo de elasticidade)",st,CON.agreg.map(a=>[a[0],a[1]]))}
   ${comT0?fld("t0","Idade de aplicação da carga de longa duração",st,{unit:"meses"}):""}</div>`;
}
function blocoCargasArea(st,n,qhint){
  return `<div class="card"><h2><span class="n">${n}</span>Cargas (características, por m²)</h2>
   <div class="row">${fld("grev","Revestimento e contrapiso",st,{unit:"kN/m²",hint:"piso cerâmico + contrapiso ≈ 1,0"})}${st.galv!==undefined?fld("galv","Paredes sobre a laje",st,{unit:"kN/m²",hint:"distribuídas na área"}):""}</div>
   ${fld("q","Sobrecarga de uso q",st,{unit:"kN/m²",hint:qhint})}
   ${sel("uso","Uso (fator ψ₂ da combinação quase permanente)",st,USO.map(u=>[u[0],`${u[1]} – ψ₂ = ${String(u[4]).replace(".",",")}`]))}
   <div class="row">${fld("gg","γ<sub>g</sub>",st)}${fld("gq","γ<sub>q</sub>",st)}</div>
   ${sel("flim","Limite de flecha",st,[[250,"L/250 (aceitabilidade visual)"],[350,"L/350 (paredes sobre a laje)"],[500,"L/500 (alvenaria/divisórias)"]])}</div>`;
}
function previewGen(el){
  const st=S.concreto[el]; let r; try{ r=CALC.concreto[el](st); }catch(e){ r={err:e.message}; }
  if(r.err) return `<div class="hint">${r.err}</div>`;
  if(el==="laje") return r.trel? `${svgNervura(r)}<div class="hint">Altura H${fmt(r.h/10,0)} com ${r.tr.cod}${r.adic?` + ${r.adic.n} φ ${fmt(r.adic.phi,1)}`:""} · ${r.ok?"atende":"não atende"}</div>`
    : `${svgLajePlanta(r,st)}<div class="hint">${r.umaDir?"Armada em uma direção":"Armada em cruz"} · h = <b>${fmt(r.h/10,0)} cm</b>${r.auto?" (automático)":""} · ${r.ok?"atende":"não atende"}</div>`;
  if(el==="escada") return `${svgEscada(r,st)}<div class="hint">${r.n} degraus de ${fmt(r.e/10,1)} × ${fmt(r.piso/10,1)} cm · 2e + p = ${fmt(r.bl/10,1)} cm · h = <b>${fmt(r.h/10,0)} cm</b></div>`;
  return `${svgMuro(r)}<div class="hint">Base B = <b>${fmt(r.G.B/10,0)} cm</b> · tombamento ${fmt(r.G.FSt,2)} · deslizamento ${fmt(r.G.FSd,2)} · ${r.ok?"atende":"não atende"}</div>`;
}
function telaEntradaLaje(){
  const m="concreto", st=S.concreto.laje; const tre=st.tipo==="tre";
  setHeader(tre?"Laje treliçada":"Laje maciça","Dados de entrada",true,m);
  const bor=[["apoio","Apoiada"],["engaste","Engastada (laje vizinha contínua)"]];
  app().innerHTML=`<div class="card"><h2><span class="n">1</span>Tipo de laje</h2>${seg("tipo",st,[["mac","Maciça"],["tre","Treliçada (vigotas)"]])}
     <div class="hint">${tre?"Vigotas treliçadas pré-moldadas com lajota cerâmica ou EPS e capa de concreto, apoiadas em uma direção.":"Laje de concreto armado moldada no local, apoiada nas quatro bordas."}</div></div>
   ${tre? `<div class="card"><h2><span class="n">2</span>Vão e seção</h2>
      <div class="row">${fld("L","Vão das vigotas",st,{unit:"m",hint:"entre os apoios, no sentido das vigotas"})}${fld("larg","Largura da laje",st,{unit:"m",ph:"opcional",hint:"para a lista de materiais"})}</div>
      ${chips("vincT",st,[["aa","Apoiada nos dois lados"],["ea","Contínua de um lado"],["ee","Contínua dos dois lados"]])}
      ${seg("ench",st,[["cer","Lajota cerâmica"],["eps","EPS (isopor)"]])}
      <div class="row">${sel("he","Altura do enchimento",st,[["auto","Automática (a menor que passa)"],["7","7 cm"],["8","8 cm"],["12","12 cm"],["16","16 cm"],["20","20 cm"],["25","25 cm"]])}${sel("hf","Capa",st,[["4","4 cm"],["5","5 cm"],["6","6 cm"]])}</div>
      <div class="row">${fld("ie","Intereixo",st,{unit:"cm",hint:"usual: 42 (cerâmica) ou 50 (EPS)"})}${fld("bw","Largura da nervura",st,{unit:"cm"})}</div>
      ${sel("trel","Treliça",st,[["auto","Automática (a mais alta que cabe)"],...TRELICAS.map(t=>[t,t.replace("TR","TR ")])])}
      <div id="esq">${previewGen("laje")}</div></div>`
   : `<div class="card"><h2><span class="n">2</span>Vãos e bordas</h2>
      <div class="row">${fld("lx","Vão l<sub>x</sub> (horizontal)",st,{unit:"m"})}${fld("ly","Vão l<sub>y</sub> (vertical)",st,{unit:"m"})}</div>
      <div class="row">${sel("be","Borda esquerda",st,bor)}${sel("bd","Borda direita",st,bor)}</div>
      <div class="row">${sel("bi","Borda inferior",st,bor)}${sel("bs","Borda superior",st,bor)}</div>
      ${fld("h","Espessura h",st,{unit:"cm",ph:"automática",hint:"em branco: o app escolhe a menor espessura que passa"})}
      <div id="esq">${previewGen("laje")}</div>
      <div class="hint">Engaste = a laje continua na laje vizinha (armadura negativa por cima). Bordas livres e balanços não entram neste cálculo.</div></div>`}
   ${blocoCargasArea(st,3,"NBR 6120: residencial 1,5 · escritórios 2,5 · garagens 3,0")}
   ${blocoConc(st,4,c=>`cobrimento nominal das lajes ${c[3]} mm${tre?` (vigota pré-moldada: ${Math.max(15,c[3]-5)} mm)`:""}`,true)}
   <div class="err" id="err"></div><button class="btn" onclick="calcular('concreto','laje')">Calcular laje →</button>`;
  bind(m,"laje");
}
function telaEntradaEscada(){
  const m="concreto", st=S.concreto.escada; setHeader("Escada","Dados de entrada",true,m);
  app().innerHTML=`<div class="card"><h2><span class="n">1</span>Geometria</h2>
    <div class="row">${fld("L","Comprimento do lance (em planta)",st,{unit:"m",hint:"medido na horizontal, do primeiro ao último espelho"})}${fld("H","Desnível a vencer",st,{unit:"m"})}</div>
    <div class="row">${fld("b","Largura da escada",st,{unit:"m"})}${fld("lp","Patamar",st,{unit:"m",ph:"0",hint:"0 = sem patamar"})}</div>
    ${num(st.lp)>0?seg("posPat",st,[["ini","Patamar no início"],["fim","Patamar no fim"]]):""}
    ${fld("h","Espessura da laje h",st,{unit:"cm",ph:"automática"})}
    <div id="esq">${previewGen("escada")}</div>
    <div class="hint">Lance apoiado nas vigas do início e do fim (laje armada no sentido da escada).</div></div>
   <div class="card"><h2><span class="n">2</span>Cargas (características, por m² em planta)</h2>
    <div class="row">${fld("grev","Revestimento",st,{unit:"kN/m²"})}${fld("q","Sobrecarga q",st,{unit:"kN/m²",hint:"NBR 6120: residencial 2,5 · uso público 3,0"})}</div>
    ${sel("uso","Uso (fator ψ₂)",st,USO.map(u=>[u[0],`${u[1]} – ψ₂ = ${String(u[4]).replace(".",",")}`]))}
    <div class="row">${fld("gg","γ<sub>g</sub>",st)}${fld("gq","γ<sub>q</sub>",st)}</div>
    ${sel("flim","Limite de flecha",st,[[250,"L/250"],[350,"L/350"]])}</div>
   ${blocoConc(st,3,c=>`cobrimento nominal das lajes ${c[3]} mm`,true)}
   <div class="err" id="err"></div><button class="btn" onclick="calcular('concreto','escada')">Calcular escada →</button>`;
  bind(m,"escada");
}
function telaEntradaMuro(){
  const m="concreto", st=S.concreto.muro; setHeader("Muro de arrimo","Dados de entrada",true,m);
  app().innerHTML=`<div class="card"><h2><span class="n">1</span>Altura e sobrecarga</h2>
    <div class="row">${fld("H","Altura de terra a conter",st,{unit:"m",hint:"do topo da base até o topo do aterro"})}${fld("q","Sobrecarga no aterro",st,{unit:"kPa",hint:"10 = calçada/quintal; 20 = rua com veículos"})}</div>
    ${fld("comp","Comprimento do muro",st,{unit:"m",ph:"opcional",hint:"para a lista de materiais"})}
    <div id="esq">${previewGen("muro")}</div></div>
   <div class="card"><h2><span class="n">2</span>Solo</h2>
    <div class="row">${fld("gs","Peso do aterro γ",st,{unit:"kN/m³"})}${fld("phi","Ângulo de atrito φ",st,{unit:"graus"})}</div>
    <div class="row">${fld("sadm","Tensão admissível da base",st,{unit:"kPa"})}${fld("mu","Atrito base-solo μ",st,{ph:"tg(2φ/3)"})}</div>
    <div class="hint">Valores usuais: areia compacta φ = 32° a 36°; argila arenosa φ = 25° a 30°. Confirme com sondagem e com o projeto geotécnico.</div>
    <div class="row">${fld("fst","FS mínimo ao tombamento",st)}${fld("fsd","FS mínimo ao deslizamento",st)}</div></div>
   <div class="card"><h2><span class="n">3</span>Dimensões (opcional)</h2>
    <div class="row">${fld("tt","Espessura no topo",st,{unit:"cm"})}${fld("tb","Espessura na base",st,{unit:"cm",ph:"auto"})}</div>
    <div class="row">${fld("hb","Espessura da base",st,{unit:"cm",ph:"auto"})}${fld("B","Largura da base B",st,{unit:"cm",ph:"auto"})}</div>
    ${fld("tp","Ponta (parte da base na frente do muro)",st,{unit:"cm",ph:"auto ≈ B/3"})}
    <div class="hint">Em branco, o app escolhe a menor base que atende aos fatores de segurança e à tensão do solo.</div></div>
   ${blocoConc(st,4,c=>`cobrimento em contato com o solo ${CON.cobSolo[c[0]]} mm`,false)}
   <div class="err" id="err"></div><button class="btn" onclick="calcular('concreto','muro')">Calcular muro →</button>`;
  bind(m,"muro");
}
const ENTRADA_GEN={laje:telaEntradaLaje,escada:telaEntradaEscada,muro:telaEntradaMuro};
const _redes0 = redesenhar;
window.redesenhar = function(m,el,k){
  if(ehGen(m,el)){ if(["caa","tipo","lp"].includes(k)){ rerender(); return; } const e=$("#esq"); if(e) e.innerHTML=previewGen(el); return; }
  return _redes0(m,el,k);
};

/* ---------------- resultado, passo a passo e relatório dos novos elementos ---------------- */
function botoesExtras(m,el,st,r){
  let h=cardMateriais(m,el,st,r);
  const temDxf = m==="concreto" && dxfDe(m,el,st,r);
  if(temDxf) h+=`<div class="card noprint"><h2>📐 Desenho para CAD</h2><p class="note" style="margin:0 0 8px">Seção e armaduras em DXF (unidades em cm), para abrir no AutoCAD, LibreCAD ou outro programa de CAD.</p><button class="btn sec" id="btDxf">Baixar desenho DXF</button><div id="dxfMsg" class="hint"></div></div>`;
  h+=blocoSalvar(m,el);
  return h;
}
function ligarExtras(m,el,st,r){
  ligarSalvar(m,el,r);
  const b=$("#btDxf"); if(b) b.addEventListener("click",()=>{ const D=dxfDe(m,el,st,r); if(!D) return; salvarArquivo(nomeArq(m,el,"dxf"),"application/dxf",D.toString(),$("#dxfMsg")); });
}
function memHTML(m,el,r){
  if(estudante()) return `<details class="memwrap" open><summary>📐 Memória de cálculo – todas as contas</summary><div class="estud">🎓 Modo estudante: cada passo mostra a fórmula, os números substituídos e o resultado.</div><div class="mem">${memCompleta(r.mem)}</div></details>`;
  return `<details class="memwrap"><summary>📐 Memória de cálculo</summary><div class="mem">${memResumo(r.mem)}
     <button class="btn sec sm" onclick="go('#passos/${m}/${el}')">🔍 Ver todas as contas passo a passo</button></div></details>`;
}
function telaResultadoGen(m,el){
  const st=S[m][el]; let r; try{ r=CALC[m][el](st); }catch(e){ r={err:e.message}; }
  if(r.err){ voltarEntrada(m,el); return; }
  const g=r.gen; setHeader(`Resultado – ${g.titulo}`, g.norma, true, m);
  let h=statusBox(r.ok,g.status[0],g.status[1])+kpis(g.kpis);
  h+=`<div class="card"><h2>Verificações</h2>${r.chk.map(barra).join("")}</div>`;
  h+=g.cards.join("");
  h+=botoesExtras(m,el,st,r);
  h+=memHTML(m,el,r)+`
   <button class="btn" onclick="go('#rel/${m}/${el}/resumo')">📄 Exportar PDF da memória de cálculo</button>
   <div class="row"><button class="btn sec" onclick="history.back()">‹ Alterar dados</button><button class="btn sec" onclick="go('#home')">⌂ Início</button></div>
   <p class="note">${g.nota}</p>`;
  app().innerHTML=h; ligarExtras(m,el,st,r);
}
const _tr0 = telaResultado;
window.telaResultado = function(m,el){
  if(ehGen(m,el)) return telaResultadoGen(m,el);
  _tr0(m,el);
  const mw=app().querySelector(".memwrap"); if(!mw) return;
  const st=S[m][el]; const r=resultadoDe(m,el); if(r.err) return;
  mw.insertAdjacentHTML("beforebegin",botoesExtras(m,el,st,r));
  if(estudante()&&r.mem){ mw.outerHTML=memHTML(m,el,r); }
  ligarExtras(m,el,st,r);
};
const _tp0 = telaPassos;
window.telaPassos = function(m,el){
  if(!ehGen(m,el)) return _tp0(m,el);
  const r=resultadoDe(m,el); if(r.err||!r.mem){ voltarEntrada(m,el); return; }
  setHeader("Passo a passo", `${r.gen.titulo} · ${r.gen.norma}`, true, m);
  app().innerHTML=`<div class="card"><p class="note" style="margin:0">Cada passo mostra a <b>fórmula</b>, a <b>substituição dos valores</b> e o <b>resultado</b>, com a referência da norma quando aplicável.</p></div>
   <div class="card mem">${memCompleta(r.mem)}</div>
   <button class="btn" onclick="go('#rel/${m}/${el}/completo')">📄 Exportar este passo a passo em PDF</button>
   <button class="btn sec" onclick="history.back()">‹ Voltar</button>`;
};
function kpRelatorio(m,el,st,r){ // mesmo conteúdo da tabela de resultado do relatório original
  if(r.gen) return r.gen.kp;
  const t=document.querySelectorAll("#rel table.rtab")[1]; if(!t) return [];
  return [...t.querySelectorAll("tr")].map(tr=>[tr.cells[0].innerHTML,tr.cells[1].innerHTML]);
}
const _rel0 = telaRelatorio;
window.telaRelatorio = function(m,el,modo){
  if(ehGen(m,el)) telaRelatorioGen(m,el,modo); else _rel0(m,el,modo);
  const rel=$("#rel"); if(!rel) return; const st=S[m][el]; const r=resultadoDe(m,el); if(r.err) return;
  const mats=tabelaMateriais(materiais(m,el,st,r));
  const foot=rel.querySelector(".rfoot");
  const extra=(mats?`<h3>${ehGen(m,el)?"5":"5"}. Lista de materiais</h3>${mats.replace(/<details[\s\S]*?<\/details>/,"")}`:"")+blocoQR(m,el,st,r,kpRelatorio(m,el,st,r)).replace("<h3>5.",mats?"<h3>6.":"<h3>5.");
  if(foot) foot.insertAdjacentHTML("beforebegin",extra); else rel.insertAdjacentHTML("beforeend",extra);
};
function telaRelatorioGen(m,el,modo){
  const st=S[m][el]; const r=resultadoDe(m,el); if(r.err){ voltarEntrada(m,el); return; }
  const g=r.gen; setHeader("Relatório – PDF", modo==="completo"?"Memória passo a passo":"Memória resumida", true, m);
  const hoje=new Date().toLocaleDateString("pt-BR"); const R=S.rel;
  const figs=g.figs.map(f=>`<div class="rfig${f.half?" half":""}">${f.t?`<h3>${f.t}</h3>`:""}${f.svg}</div>`).join("");
  app().innerHTML=`
   <div class="card noprint"><h2>Dados do relatório</h2>
    ${["obra","elemento","resp"].map((k,i)=>`<label class="f"><span>${["Obra / projeto","Elemento (ex.: L1, M2)","Responsável técnico"][i]}</span><input data-rel="${k}" value="${esc(R[k])}"></label>`).join("")}
    <div class="seg"><button class="${modo==="resumo"?"on":""}" onclick="location.replace('#rel/${m}/${el}/resumo')">Memória resumida</button><button class="${modo==="completo"?"on":""}" onclick="location.replace('#rel/${m}/${el}/completo')">Passo a passo</button></div>
    <button class="btn" onclick="gerarPDF('${m}','${el}','${modo}')">📄 Gerar PDF</button>
    <div id="pdfmsg" class="pdfmsg"></div>
    <p class="note">${window.Android?"Abre a tela de impressão do Android: escolha <b>“Salvar como PDF”</b> como impressora e toque no ícone de PDF para salvar ou compartilhar.":"No computador, o PDF é gerado aqui mesmo e você confirma onde salvar."}</p></div>
   <div id="rel" class="rel">
    ${(()=>{ const e=emp()||{}; return (e.nome||e.logo)?`<div class="emp">${e.logo?`<img src="${e.logo}" alt="">`:""}<div><b>${esc(e.nome)}</b>${e.linha?`<br><small>${esc(e.linha)}</small>`:""}</div></div>`:""; })()}
    <div class="rhead"><div><div class="rt">${g.tituloRel}</div><div class="rs">${g.norma}</div></div><div class="rd">${hoje}</div></div>
    <table class="rinfo"><tr><td>Obra</td><td id="r_obra">${esc(R.obra)||"—"}</td><td>Elemento</td><td id="r_elemento">${esc(R.elemento)||"—"}</td></tr>
     <tr><td>Responsável</td><td colspan="3" id="r_resp">${esc(R.resp)||"—"}</td></tr></table>
    <h3>1. Dados de entrada</h3><table class="rtab">${g.entradas.map(x=>`<tr><td>${x[0]}</td><td>${x[1]}</td></tr>`).join("")}</table>
    <h3>2. Resultado</h3>
    <div class="rstatus ${r.ok?"ok":"bad"}">${r.ok?"✓ ATENDE a todas as verificações":"✗ NÃO ATENDE – ver verificações"}</div>
    <table class="rtab">${g.kp.map(k=>`<tr><td>${k[0]}</td><td><b>${k[1]}</b></td></tr>`).join("")}</table>
    <table class="rtab chk"><tr><th>Verificação</th><th>Detalhe</th><th>Uso</th></tr>${r.chk.map(c=>`<tr><td>${c.t}</td><td>${c.det}</td><td class="${c.util<=1?"okc":"badc"}">${isFinite(c.util)?fmt(c.util*100,0)+"%":"—"}</td></tr>`).join("")}</table>
    <h3>3. Desenhos</h3><div class="rfigs">${figs}</div>
    <h3>4. Memória de cálculo ${modo==="completo"?"(passo a passo)":"(resumida)"}</h3>
    <div class="mem rmem">${modo==="completo"? memCompleta(r.mem) : r.mem.map(sc=>`<div class="msec"><h4>${sc.t}</h4>${sc.resumo}</div>`).join("")}</div>
    <p class="note rfoot">${g.nota}<br>Gerado pelo app HeGu Estruturas NBR em ${hoje}. Ferramenta de apoio – os resultados devem ser conferidos pelo responsável técnico.</p>
   </div>`;
  app().querySelectorAll("[data-rel]").forEach(inp=>inp.addEventListener("input",()=>{ R[inp.dataset.rel]=inp.value; $("#r_"+inp.dataset.rel).textContent=inp.value||"—"; salvar(); }));
}

/* ---------------- telas: início e material ---------------- */
const _home0 = telaHome;
window.telaHome = function(){
  _home0();
  const n=salvos().length; const row=app().querySelector(".row");
  const h=`<div class="row"><button class="btn sec" onclick="go('#salvos')">📁 Cálculos salvos${n?` (${n})`:""}</button><button class="btn sec" id="btEst">🎓 Modo estudante: ${estudante()?"ligado":"desligado"}</button></div>`;
  if(row) row.insertAdjacentHTML("beforebegin",h); else app().insertAdjacentHTML("beforeend",h);
  const b=$("#btEst"); if(b) b.addEventListener("click",alternaEstudante);
};
const _mat0 = telaMaterial;
window.telaMaterial = function(m){
  _mat0(m);
  if(m!=="concreto") return;
  app().insertAdjacentHTML("beforeend",`
   <button class="choice mat-concreto" onclick="go('#in/concreto/laje')">${icoNovo("laje")}<div class="t">Laje</div><div class="d">Maciça (armada em cruz ou em uma direção, método de Marcus) ou treliçada com vigotas · espessura automática, armaduras, cortante e flecha</div></button>
   <button class="choice mat-concreto" onclick="go('#in/concreto/escada')">${icoNovo("escada")}<div class="t">Escada</div><div class="d">Lance com ou sem patamar · degraus pela regra de Blondel, espessura, armaduras e flecha</div></button>
   <button class="choice mat-concreto" onclick="go('#in/concreto/muro')">${icoNovo("muro")}<div class="t">Muro de arrimo</div><div class="d">Muro em L de concreto armado · empuxo de Rankine, tombamento, deslizamento, tensão no solo e armaduras</div></button>`);
};

/* ---------------- roteador ---------------- */
const _render0 = render;
window.render = function(keep){
  const h=(location.hash||"#home").slice(1).split("/");
  if(h[0]==="in"&&h[1]==="concreto"&&ENTRADA_GEN[h[2]]){ if(!keep) window.scrollTo(0,0); ENTRADA_GEN[h[2]](); return posRender(h); }
  if(h[0]==="salvos"){ if(!keep) window.scrollTo(0,0); telaSalvos(); return posRender(h); }
  _render0(keep); posRender(h);
};
function posRender(h){
  atualizarLidos();
  if(h[0]==="in"&&MATS[h[1]]&&(h[2]==="viga"||h[2]==="pilar")){
    const err=$("#err"); if(err&&!$("#btBusca")){ err.insertAdjacentHTML("beforebegin",blocoBusca(h[1],h[2])); $("#btBusca").addEventListener("click",()=>buscarSecao(h[1],h[2])); }
  }
}
render();
