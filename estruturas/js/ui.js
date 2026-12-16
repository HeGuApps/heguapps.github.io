/* =====================================================================
   INTERFACE
   ===================================================================== */
const MATS = {
  madeira:{nome:"Madeira", norma:"NBR 7190-1:2022", desc:"Peças maciças serradas ou roliças · kmod · flambagem com kc"},
  concreto:{nome:"Concreto armado", norma:"NBR 6118:2023 + Emenda 1:2026", desc:"Dimensiona armaduras de flexão, estribos e pilares com 2ª ordem"},
  aco:{nome:"Aço", norma:"NBR 8800 · perfis Gerdau", desc:"Perfis laminados W e HP · FLT, FLM, FLA · flambagem global e local"},
};
const DEF = {
  madeira:{
    viga:{vaos:["4"],apoios:["apoio","apoio"],secao:"ret",d:"15",telhado:"nao",incl:"30",travFraco:true,cf:"",b:"6",h:"16",g:"0,5",q:"0,5",Pg:"0",Pq:"0",pp:true,L1:"",cls:"D40",carg:"longa",umid:"2",uso:"res",gg:"1,4",gq:"1,4",flim:"250",pers:{}},
    pilar:{vinc:"art",secao:"ret",L:"3",b:"15",h:"15",d:"20",Ng:"40",Nq:"20",ex:"0",ey:"0",cls:"D40",carg:"longa",umid:"2",gg:"1,4",gq:"1,4",pers:{}},
    barra:{secao:"ret",b:"6",h:"12",d:"10",cls:"D40",carg:"longa",umid:"2",an:"1",gg:"1,4",gq:"1,4",pers:{}} },
  concreto:{
    viga:{vaos:["5"],apoios:["apoio","apoio"],b:"15",h:"40",g:"8",q:"4",Pg:"0",Pq:"0",pp:true,fck:"30",caa:"II",agreg:"gran",t0:"1",uso:"res",gg:"1,4",gq:"1,4",flim:"250"},
    pilar:{vinc:"art",L:"3",b:"20",h:"40",Ng:"500",Nq:"200",ex:"0",ey:"0",fck:"30",caa:"II",agreg:"gran",gg:"1,4",gq:"1,4"},
    barra:{b:"20",h:"20",fck:"30",caa:"II",agreg:"gran",gg:"1,4",gq:"1,4"},
    sapata:{ap:"40",bp:"20",Ng:"500",Nq:"200",MA:"0",MB:"0",sadm:"300",kmaj:"1,05",A:"",B:"",h:"",h0:"",fck:"25",caa:"II",agreg:"gran",phil:"12.5",gg:"1,4",gq:"1,4"} },
  aco:{
    viga:{vaos:["6"],apoios:["apoio","apoio"],tipoPerf:"W",perfil:"W 310 x 38,7",perfilU:'U 8" × 17,1 kg/m',tubo:"200 × 100 × 6,0",aco:"A572",g:"5",q:"5",Pg:"0",Pq:"0",pp:true,Lb:"",uso:"res",gg:"1,4",gq:"1,5",flim:"350"},
    pilar:{vinc:"art",L:"4",Ly:"",tipoPerf:"W",perfil:"W 200 x 46,1 (H)",perfilU:'U 6" × 15,6 kg/m',tubo:"150 × 150 × 6,0",aco:"A572",Ng:"300",Nq:"200",ex:"0",ey:"0",gg:"1,4",gq:"1,5"},
    barra:{tipoPerf:"L",cant:CANTONEIRAS[6].nome,gap:"8",perfilU:'U 4" × 8,0 kg/m',tubo:"80 × 40 × 3,0",perfil:"W 150 x 13,0",aco:"A572",ae:"0,85",gg:"1,4",gq:"1,4"} },
};
let S = JSON.parse(JSON.stringify(DEF));
try{ const s=JSON.parse(localStorage.getItem("estruturas_v2")||"null"); if(s) for(const m in DEF) for(const e in DEF[m]) Object.assign(S[m][e], (s[m]||{})[e]||{}); }catch(e){}
function salvar(){ try{ localStorage.setItem("estruturas_v2",JSON.stringify(S)); }catch(e){} }
try{ const s0=JSON.parse(localStorage.getItem("estruturas_v2")||"null"); if(s0&&s0.rel) S.rel=s0.rel; if(s0&&s0.trelica) S.trelica=s0.trelica; if(s0&&s0.barra) S.barra=s0.barra; if(s0&&typeof s0.trelSel==="number") S.trelSel=s0.trelSel; }catch(e){}

const $ = s=>document.querySelector(s);
const esc = s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const app = ()=>$("#app");
function go(h){ location.hash=h; }
function setHeader(t,sub,back,mat){
  $("#title").innerHTML=t+(sub?`<span class="sub">${sub}</span>`:"");
  $("#back").style.visibility=back?"visible":"hidden";
  document.body.dataset.mat = mat||"";
}


/* ---------------- HeGu: dados da empresa (primeiro uso) ---------------- */
const EMPK="hegu_estruturas_empresa";
function emp(){ try{ return JSON.parse(localStorage.getItem(EMPK)||"null"); }catch(e){ return null; } }
function salvarEmp(o){ try{ localStorage.setItem(EMPK,JSON.stringify(o)); }catch(e){ alert("Não foi possível salvar (logo muito grande?)."); } atualizarLogo(); }
function atualizarLogo(){ const e=emp()||{}, i=$("#hlogo"); if(!i) return; if(e.logo){ i.src=e.logo; i.style.display="block"; } else { i.removeAttribute("src"); i.style.display="none"; } }
function lerLogo(file,cb){
  if(!file) return cb(null);
  const fr=new FileReader(); fr.onload=()=>{ const img=new Image(); img.onload=()=>{ const k=Math.min(1,320/Math.max(img.width,img.height)); const c=document.createElement("canvas"); c.width=Math.round(img.width*k); c.height=Math.round(img.height*k); c.getContext("2d").drawImage(img,0,0,c.width,c.height); cb(c.toDataURL("image/png")); }; img.onerror=()=>cb(null); img.src=fr.result; }; fr.readAsDataURL(file);
}
function telaEmpresa(primeira){
  const e=emp()||{};
  setHeader("Sua empresa", primeira?"Primeiro uso – leva 30 segundos":"Aparece no topo dos relatórios", !primeira);
  app().innerHTML=`
   ${primeira?`<div class="card"><h2>Bem-vindo ao HeGu Estruturas NBR</h2><p class="note">Calcule vigas, pilares, sapatas e treliças em madeira, aço e concreto pelas normas ABNT e gere a memória de cálculo em PDF.<br><br>Informe o nome da sua empresa e, se quiser, o logo. Eles saem no cabeçalho de cada relatório. Dá para mudar depois em <b>⚙️ Minha empresa</b>.</p></div>`:""}
   <div class="card"><h2><span class="n">1</span>Nome da empresa ou profissional</h2>
    <label class="f"><span>Nome</span><input id="empnome" value="${esc(e.nome)}" placeholder="Ex.: Silva Engenharia"></label>
    <label class="f"><span>Linha abaixo do nome <i>(opcional: CREA, telefone, site)</i></span><input id="emplinha" value="${esc(e.linha)}" placeholder="Ex.: Projetos estruturais"></label></div>
   <div class="card"><h2><span class="n">2</span>Logo <i style="font-weight:400;font-size:12px">(opcional)</i></h2>
    ${e.logo?`<img class="empprev" id="empprev" src="${e.logo}">`:`<img class="empprev" id="empprev" style="display:none">`}
    <input type="file" id="emplogo" accept="image/*">
    <div class="row" style="margin-top:8px"><button class="btn sec sm" id="emptira">Tirar logo</button></div></div>
   <button class="btn" id="empok">${primeira?"Começar":"Salvar"}</button>
   ${primeira?`<button class="btn sec" id="emppula" style="margin-top:10px">Pular por agora</button>`:""}
   <div class="hegufoot">HeGu · <b>Aplicativos para festas, família e seu negócio</b></div>`;
  let logo=e.logo||null;
  $("#emplogo").addEventListener("change",ev=>lerLogo(ev.target.files[0],u=>{ if(!u){ alert("Não consegui ler essa imagem."); return; } logo=u; const pv=$("#empprev"); pv.src=u; pv.style.display="block"; }));
  $("#emptira").addEventListener("click",()=>{ logo=null; const pv=$("#empprev"); pv.removeAttribute("src"); pv.style.display="none"; $("#emplogo").value=""; });
  $("#empok").addEventListener("click",()=>{ salvarEmp({nome:$("#empnome").value.trim(), linha:$("#emplinha").value.trim(), logo, ok:1}); location.replace("#home"); render(); });
  if(primeira) $("#emppula").addEventListener("click",()=>{ const o=emp()||{}; o.ok=1; salvarEmp(o); render(); });
}

/* ---------------- componentes de formulário ---------------- */
function fld(k,label,st,{unit="",ph="",hint=""}={}){ return `<label class="f"><span>${label}${unit?` <i>(${unit})</i>`:""}</span><input data-k="${k}" inputmode="decimal" value="${esc(st[k])}" placeholder="${esc(ph)}">${hint?`<small>${hint}</small>`:""}</label>`; }
function sel(k,label,st,opts){ return `<label class="f"><span>${label}</span><select data-k="${k}">${opts.map(o=>`<option value="${esc(o[0])}" ${String(o[0])===String(st[k])?"selected":""}>${o[1]}</option>`).join("")}</select></label>`; }
function seg(k,st,opts){ return `<div class="seg">${opts.map(o=>`<button data-seg="${k}" data-v="${o[0]}" class="${st[k]===o[0]?"on":""}">${o[1]}</button>`).join("")}</div>`; }
function chips(k,st,opts){ return `<div class="chips">${opts.map(o=>`<button data-chip="${k}" data-v="${o[0]}" class="chip2 ${st[k]===o[0]?"on":""}">${o[1]}</button>`).join("")}</div>`; }

/* ---------------- telas ---------------- */
function telaHome(){
  setHeader("HeGu Estruturas","Concreto · Aço · Madeira — normas ABNT",false);
  app().innerHTML=`
   <p class="lead">Escolha o material da estrutura</p>
   ${Object.entries(MATS).map(([k,m])=>`<button class="choice mat-${k}" onclick="go('#m/${k}')">${icoMaterial(k)}<div class="t">${m.nome}</div><div class="d"><b>${m.norma}</b> · ${m.desc}</div></button>`).join("")}
   <button class="choice mat-trel" onclick="go('#trel')">${icoTrelica()}<div class="t">Treliças</div><div class="d"><b>Análise de treliças planas</b> · gere ou desenhe a treliça, calcule os esforços e dimensione cada barra em madeira, aço ou concreto</div></button>
   <div class="row"><button class="btn sec" onclick="go('#perfis')">📋 Perfis de aço</button><button class="btn sec" onclick="go('#normas')">📘 Normas</button></div>
   <button class="btn sec" style="margin-top:10px" onclick="go('#empresa')">⚙️ Minha empresa${(emp()||{}).nome?` · ${esc(emp().nome)}`:""}</button>
   <div class="foot">Ferramenta de apoio ao projeto. Confira os resultados com o responsável técnico.</div>
   <div class="hegufoot">HeGu · <b>Aplicativos para festas, família e seu negócio</b></div>`;
}
function telaMaterial(m){
  const M=MATS[m]; setHeader(M.nome,M.norma,true,m);
  app().innerHTML=`<p class="lead">Qual elemento você vai calcular?</p>
   <button class="choice mat-${m}" onclick="go('#in/${m}/viga')">${icoElemento(m,"viga")}<div class="t">Viga</div><div class="d">${m==="concreto"?"Armadura longitudinal, estribos e flecha com fissuração":m==="aco"?"Flambagem lateral com torção, local da mesa e da alma, cortante e flecha":"Flexão, cisalhamento, estabilidade lateral e flecha"}<br>Vãos múltiplos com apoios, engastes ou balanços</div></button>
   <button class="choice mat-${m}" onclick="go('#in/${m}/pilar')">${icoElemento(m,"pilar")}<div class="t">Pilar</div><div class="d">${m==="concreto"?"Esbeltez, momento mínimo, 2ª ordem (pilar-padrão) e armadura":m==="aco"?"Flambagem por flexão e torção, flambagem local (Q) e flexocompressão":"Esbeltez λ, coeficiente k<sub>c</sub> e flexocompressão"}</div></button>
   ${m==="concreto"?`<button class="choice mat-${m}" onclick="go('#in/${m}/sapata')">${icoElemento(m,"sapata")}<div class="t">Sapata isolada</div><div class="d">NBR 6122:2022 + NBR 6118:2023 · dimensões, tensões no solo com momentos, altura rígida, armaduras (CEB-70) e punção</div></button>`:""}`;
}

const PRESETS=[["Biapoiada",["apoio","apoio"]],["Balanço",["engaste","livre"]],["Engastada e apoiada",["engaste","apoio"]],["Biengastada",["engaste","engaste"]],["Contínua 2 vãos",["apoio","apoio","apoio"]],["Contínua 3 vãos",["apoio","apoio","apoio","apoio"]],["Apoiada c/ balanço",["apoio","apoio","livre"]]];
const SUP_OPTS=[["apoio","△ Apoio"],["engaste","▥ Engaste"],["livre","○ Livre"]];

function blocoVinculosViga(m,st){
  return `<div class="card"><h2><span class="n">1</span>Vínculos e vãos</h2>
   <div class="chips">${PRESETS.map((p,i)=>`<button class="chip2 ${JSON.stringify(p[1])===JSON.stringify(st.apoios)?"on":""}" data-preset="${i}">${p[0]}</button>`).join("")}</div>
   <div id="esq">${svgVigaEsquema(st,m)}</div>
   <div class="nodes">${st.apoios.map((a,j)=>`<label class="f sm"><span>Nó ${j+1}</span><select data-ap="${j}">${SUP_OPTS.map(o=>`<option value="${o[0]}" ${o[0]===a?"selected":""}>${o[1]}</option>`).join("")}</select></label>`).join("")}</div>
   <div class="nodes">${st.vaos.map((v,i)=>`<label class="f sm"><span>Vão ${i+1} <i>(m)</i></span><input data-vao="${i}" inputmode="decimal" value="${esc(v)}"></label>`).join("")}</div>
   <div class="row"><button class="btn sec sm" data-act="addvao" ${st.vaos.length>=5?"disabled":""}>+ vão</button><button class="btn sec sm" data-act="rmvao" ${st.vaos.length<=1?"disabled":""}>− vão</button></div>
   <div class="hint">Apoio = articulação (impede deslocamento vertical) · Engaste = impede deslocamento e rotação · Livre = extremidade em balanço.</div></div>`;
}
function syncCv(st){ st.cv=st.cv||[]; while(st.cv.length<st.vaos.length) st.cv.push({g:st.g,q:st.q,Pg:st.Pg,Pq:st.Pq}); st.cv.length=st.vaos.length; return st.cv; }
function cvf(i,k,label,unit,c){ return `<label class="f sm"><span>${label} <i>(${unit})</i></span><input data-cv="${i}:${k}" inputmode="decimal" value="${esc(c[k])}"></label>`; }
function blocoCargasViga(m,st){
  const flims = m==="madeira"?[[250,"L/250 (mínimo da norma)"],[300,"L/300"],[350,"L/350"]] : m==="concreto"?[[250,"L/250 (aceitabilidade visual)"],[350,"L/350 (paredes sobre a viga)"],[500,"L/500 (alvenaria/divisórias)"]] : [[350,"L/350 (vigas de piso)"],[250,"L/250 (cobertura)"],[400,"L/400"],[500,"L/500 (alvenarias)"]];
  return `<div class="card"><h2><span class="n">3</span>Cargas (características)</h2>
   ${st.vaos.length>1?`<label class="f ck"><input type="checkbox" data-k="porVao" ${st.porVao?"checked":""}><span><b>Cargas diferentes em cada vão</b></span></label>`:""}
   ${st.porVao&&st.vaos.length>1 ? syncCv(st).map((c,i)=>`<div class="vaobox"><div class="vt">Vão ${i+1} <small>(${esc(st.vaos[i])} m)</small></div>
      <div class="row">${cvf(i,"g","g perm.","kN/m",c)}${cvf(i,"q","q var.","kN/m",c)}</div></div>`).join("")
   : `<div class="row">${fld("g","g permanente",st,{unit:"kN/m"})}${fld("q","q variável",st,{unit:"kN/m"})}</div>`}
   <div class="subt">Cargas concentradas</div>
   ${st.pts.map((p,i)=>`<div class="ptrow"><div class="pti">P${i+1}</div>
      ${st.vaos.length>1?`<label class="f sm"><span>Vão</span><select data-pt="${i}:v">${st.vaos.map((v,j)=>`<option value="${j+1}" ${(+p.v||1)===j+1?"selected":""}>${j+1}</option>`).join("")}</select></label>`:""}
      <label class="f sm"><span>P<sub>g</sub> <i>(kN)</i></span><input data-pt="${i}:Pg" inputmode="decimal" value="${esc(p.Pg)}"></label>
      <label class="f sm"><span>P<sub>q</sub> <i>(kN)</i></span><input data-pt="${i}:Pq" inputmode="decimal" value="${esc(p.Pq)}"></label>
      <label class="f sm"><span>a <i>(m)</i></span><input data-pt="${i}:a" inputmode="decimal" value="${esc(p.a)}" placeholder="meio"></label>
      <button class="rm" data-act="rmpt" data-i="${i}">✕</button></div>`).join("")}
   <button class="btn sec sm" data-act="addpt">+ carga concentrada</button>
   <div class="hint"><b>a</b> = distância a partir do início do vão (apoio da esquerda). Em branco = meio do vão; nos balanços, na ponta livre.</div>
   <label class="f ck"><input type="checkbox" data-k="pp" ${st.pp?"checked":""}><span>Incluir peso próprio</span></label>
   ${sel("uso","Uso (fator ψ₂ da combinação quase permanente)",st,USO.map(u=>[u[0],`${u[1]} – ψ₂ = ${String(u[4]).replace(".",",")}`]))}
   <div class="row">${fld("gg","γ<sub>g</sub>",st)}${fld("gq","γ<sub>q</sub>",st)}</div>
   ${sel("flim",m==="madeira"?"Limite da flecha final líquida (instantânea: L/300 · final: L/150)":"Limite de flecha",st,flims)}${m==="madeira"?fld("cf","Contraflecha executada (opcional)",st,{unit:"mm",ph:"0"}):""}
   ${m==="madeira"?fld("L1","Distância entre travamentos laterais L₁",st,{unit:"m",ph:"maior vão",hint:"terça ou caibro travado por caibros/ripas: use o espaçamento entre eles"}):""}
   ${m==="aco"?fld("Lb","Comprimento destravado L<sub>b</sub> (FLT)",st,{unit:"m",ph:"vão inteiro"}):""}
  </div>`;
}
function blocoSecao(m,el,st){
  if(m==="madeira"){
    if(el==="pilar") return `<div class="card"><h2><span class="n">2</span>Seção transversal</h2>${seg("secao",st,[["ret","Retangular"],["circ","Roliça"]])}
      <div class="row ac"><div id="sec" style="flex:1.1">${st.secao==="circ"?svgSecaoCirc(num(st.d)):svgSecaoMadeira(num(st.b),num(st.h))}</div><div>${st.secao==="circ"?fld("d","Diâmetro d",st,{unit:"cm"}):fld("b","Base b",st,{unit:"cm"})+fld("h","Altura h",st,{unit:"cm"})}</div></div></div>`;
    const circ=st.secao==="circ", tel=st.telhado||"nao";
    return `<div class="card"><h2><span class="n">2</span>Seção transversal</h2>${seg("secao",st,[["ret","Serrada (retangular)"],["circ","Roliça (tora)"]])}
      <div class="row ac"><div id="sec" style="flex:1.1">${circ?svgSecaoCirc(num(st.d)):svgSecaoMadeira(num(st.b),num(st.h))}</div><div>${circ?fld("d","Diâmetro d",st,{unit:"cm",hint:"diâmetro no meio do vão, sem casca"}):fld("b","Base b",st,{unit:"cm"})+fld("h","Altura h",st,{unit:"cm"})}</div></div>
      <div class="hint">${circ?"Tora de eucalipto tratado: escolha a classe pela espécie (ex.: citriodora ≈ D40–D50; grandis/saligna ≈ D20–D30) ou informe valores de ensaio em “Personalizada”.":"Bitolas comerciais: 6×12, 6×16, 5×20, 7,5×15, 7,5×23, 10×10, 15×15…"}</div></div>
    <div class="card"><h2>Telhado inclinado</h2>${seg("telhado",st,[["nao","Horizontal"],["terca","Terça"],["caibro","Caibro"]])}
      ${tel!=="nao"?`<div class="row ac"><div style="flex:1">${fld("incl","Inclinação do telhado",st,{unit:"%",ph:"30",hint:tel==="terca"?"terça horizontal, seção girada com o telhado; cargas verticais por metro de terça":"vão medido ao longo do caibro; cargas verticais por metro de caibro"})}${tel==="terca"?`<label class="f ck"><input type="checkbox" data-k="travFraco" ${st.travFraco!==false?"checked":""}><span>Eixo fraco travado pelo telhado (caibros/ripas pregados)</span></label>`:""}</div><div id="tels" style="flex:1">${svgTelhado(tel,nz(st.incl),circ,st.travFraco!==false)}</div></div>`:`<p class="note" style="margin:4px 0 0">Para terças e caibros, escolha o tipo: as cargas são decompostas pela inclinação.</p>`}</div>`;
  }
  if(m==="concreto"){
    const draw = el==="viga"? svgSecaoConcretoViga(num(st.b),num(st.h)) : svgSecaoPilarConcreto(num(st.b),num(st.h),null);
    return `<div class="card"><h2><span class="n">2</span>Seção transversal</h2><div class="row ac"><div id="sec" style="flex:1.1">${draw}</div><div>${fld("b",el==="viga"?"Largura b<sub>w</sub>":"Lado b",st,{unit:"cm"})}${fld("h",el==="viga"?"Altura h":"Lado h",st,{unit:"cm"})}</div></div>
     ${el==="pilar"?`<div class="hint">Menor dimensão ≥ 19 cm (entre 14 e 19 cm aplica-se γ<sub>n</sub>).</div>`:""}</div>`;
  }
  // aço
  return `<div class="card"><h2><span class="n">2</span>Perfil de aço</h2>${seletorAco(st,["W","IS","U","RHS","UU","LL","L"])}
    <button class="btn sec sm" onclick="go('#perfis')">Ver tabelas de perfis</button></div>`;
}
function blocoMaterial(m,el,st,n){
  let h=`<div class="card"><h2><span class="n">${n}</span>${m==="madeira"?"Madeira e condições de uso":m==="concreto"?"Concreto e ambiente":"Aço"}</h2><div id="matbox">`;
  if(m==="madeira"){
    const mm=matMadeira(st), c=MAD.classes[st.cls];
    h+=sel("cls","Classe de resistência / espécie",st,Object.entries(MAD.classes).map(([k,v])=>[k,v.nome]));
    if(st.cls==="PERS") h+=`<div class="row">${["fc0k","fvk","Ec0m","rho"].map((k,i)=>`<label class="f sm"><span>${["f<sub>c0,k</sub> MPa","f<sub>v0,k</sub> MPa","E<sub>c0,m</sub> MPa","ρ kg/m³"][i]}</span><input data-p="${k}" inputmode="decimal" value="${esc((st.pers||{})[k]??c[k])}"></label>`).join("")}</div>`;
    h+=`<div class="mat"><div class="sw" style="background:repeating-radial-gradient(circle at -20% 120%, ${mm.cor} 0 5px, rgba(90,50,20,.35) 5px 6px)"></div>
      <table><tr><td>f<sub>c0,k</sub></td><td>${fmt(mm.fc0k,1)} MPa</td><td>E<sub>c0,m</sub></td><td>${fmt(mm.Ec0m,0)}</td></tr>
      <tr><td>f<sub>v0,k</sub></td><td>${fmt(mm.fvk,1)} MPa</td><td>ρ</td><td>${fmt(mm.rho,0)}</td></tr>
      <tr><td>k<sub>mod</sub></td><td>${fmt(mm.kmod,2)}</td><td>f<sub>c0,d</sub></td><td>${fmt(mm.fc0d,1)}</td></tr></table></div>
      ${c.nota?`<div class="hint">${c.nota}</div>`:""}`;
    h+=sel("carg","Classe de carregamento → k<sub>mod1</sub>",st,MAD.kmod1.map(k=>[k[0],`${k[1]} – ${String(k[2]).replace(".",",")}`]));
    h+=sel("umid","Classe de umidade → k<sub>mod2</sub>",st,MAD.kmod2.map(k=>[k[0],`${k[1]} – ${String(k[2]).replace(".",",")}`]));
  } else if(m==="concreto"){
    h+=`<div class="row">${sel("fck","f<sub>ck</sub> (MPa)",st,CON.fcks.map(f=>[f,"C"+f]))}${sel("caa","Agressividade (CAA)",st,CON.caa.map(c=>[c[0],c[0]]))}</div>`;
    const caa=CON.caa.find(c=>c[0]===st.caa)||CON.caa[1];
    h+=`<div class="hint">${caa[1]} → cobrimento nominal ${caa[2]} mm (vigas e pilares). Aço CA-50.</div>`;
    h+=sel("agreg","Agregado graúdo (módulo de elasticidade)",st,CON.agreg.map(a=>[a[0],a[1]]));
    if(el==="viga") h+=fld("t0","Idade de aplicação da carga de longa duração",st,{unit:"meses"});
  } else {
    h+=sel("aco","Tipo de aço",st,ACO.aços.map(a=>[a[0],`${a[1]} – f<sub>y</sub> = ${a[2]} MPa`]).map(a=>[a[0],a[1].replace(/<\/?sub>/g,"")]));
    h+=`<div class="hint">E = 200 000 MPa · G = 77 000 MPa · γ<sub>a1</sub> = 1,10</div>`;
  }
  return h+`</div></div>`;
}

function telaEntradaViga(m){
  const st=S[m].viga; if(!Array.isArray(st.pts)) st.pts=pontosDe(st); setHeader("Viga – "+MATS[m].nome,"Dados de entrada",true,m);
  app().innerHTML = blocoVinculosViga(m,st)+blocoSecao(m,"viga",st)+blocoCargasViga(m,st)+blocoMaterial(m,"viga",st,4)+
    `<div class="err" id="err"></div><button class="btn" onclick="calcular('${m}','viga')">Calcular viga →</button>`;
  bind(m,"viga");
}
function vincOpts(m){ return m==="concreto"? [["art","Biarticulado"],["eng","Engastado e livre"]] : [["art","Biarticulado"],["eng","Engastado e livre"],["engart","Engastado e articulado"],["bieng","Biengastado"]]; }
function Kde(m,v){ if(m==="concreto") return v==="eng"?2:1; return (m==="aco"?ACO.KE:MAD.KE)[v]; }
function telaEntradaPilar(m){
  const st=S[m].pilar; if(m==="concreto" && !["art","eng"].includes(st.vinc)) st.vinc="art";
  setHeader("Pilar – "+MATS[m].nome,"Dados de entrada",true,m);
  app().innerHTML = `<div class="card"><h2><span class="n">1</span>Vínculos e comprimento</h2>
    ${chips("vinc",st,vincOpts(m))}
    <div class="row ac"><div id="esq" style="flex:1">${svgPilarEsquema(st,m,Kde(m,st.vinc))}</div>
    <div style="flex:1">${fld("L","Comprimento L",st,{unit:"m"})}
     ${m==="aco"?fld("Ly","Travamento lateral no eixo fraco (L<sub>y</sub>)",st,{unit:"m",ph:"sem travamento"}):""}
     <div class="hint">${m==="concreto"?"NBR 6118: ℓ<sub>e</sub> = L (biarticulado) ou 2L (engastado na base e livre no topo).":`Coeficiente de flambagem K = ${fmt(Kde(m,st.vinc),2)} (valores de projeto recomendados).`}</div></div></div></div>
   ${blocoSecao(m,"pilar",st)}
   <div class="card"><h2><span class="n">3</span>Cargas (características)</h2>
    <div class="row">${fld("Ng","N<sub>g</sub> permanente",st,{unit:"kN"})}${fld("Nq","N<sub>q</sub> variável",st,{unit:"kN"})}</div>
    <div class="row">${fld("ex","Excentricidade e<sub>x</sub>",st,{unit:"cm"})}${fld("ey","Excentricidade e<sub>y</sub>",st,{unit:"cm"})}</div>
    <div class="hint">e<sub>x</sub>: na direção da maior dimensão (flexão em torno do eixo forte) · e<sub>y</sub>: na direção da menor dimensão. Use 0 para carga centrada.</div>
    <div class="row">${fld("gg","γ<sub>g</sub>",st)}${fld("gq","γ<sub>q</sub>",st)}</div></div>
   ${blocoMaterial(m,"pilar",st,4)}
   <div class="err" id="err"></div><button class="btn" onclick="calcular('${m}','pilar')">Calcular pilar →</button>`;
  bind(m,"pilar");
}

function redesenhar(m,el,k){
  const st=S[m][el];
  if(el==="sapata"){ if($("#esq")) $("#esq").innerHTML=previewSapata(); if(k==="caa") rerender(); return; }
  if(el==="viga" && $("#esq")) $("#esq").innerHTML=svgVigaEsquema(st,m);
  if(el==="pilar" && $("#esq")) $("#esq").innerHTML=svgPilarEsquema(st,m,Kde(m,st.vinc));
  if(["b","h","d"].includes(k) && $("#sec")){
    if((k==="incl"||k==="travFraco")&&$("#tels")) $("#tels").innerHTML=svgTelhado(st.telhado,nz(st.incl),st.secao==="circ",st.travFraco!==false);
    $("#sec").innerHTML = m==="madeira"? (st.secao==="circ"?svgSecaoCirc(num(st.d)):svgSecaoMadeira(num(st.b),num(st.h))) : (el==="viga"?svgSecaoConcretoViga(num(st.b),num(st.h)):svgSecaoPilarConcreto(num(st.b),num(st.h),null));
  }
  if(m==="aco"){ if(k==="tubo"){ rerender(); return; } if(CHAVES_SECAO_ACO.includes(k)) atualizarSecaoAco(st); }
  if(el==="barra") return;
  if(["cls","carg","umid","caa","pers"].includes(k)) rerender();
}
function rerender(){ const y=window.scrollY; render(true); window.scrollTo(0,y); }
function bind(m,el){
  const st=S[m][el];
  app().querySelectorAll("[data-k]").forEach(inp=>{
    const k=inp.dataset.k; const ev=(inp.tagName==="SELECT"||inp.type==="checkbox")?"change":"input";
    inp.addEventListener(ev,()=>{ st[k]= inp.type==="checkbox"? inp.checked : inp.value; salvar(); if(k==="porVao"){ if(st.porVao) st.cv=st.vaos.map(()=>({g:st.g,q:st.q,Pg:st.Pg,Pq:st.Pq})); rerender(); } else redesenhar(m,el,k); });
  });
  app().querySelectorAll("[data-p]").forEach(inp=>inp.addEventListener("change",()=>{ st.pers=st.pers||{}; st.pers[inp.dataset.p]=inp.value; salvar(); rerender(); }));
  app().querySelectorAll("[data-seg]").forEach(b=>b.addEventListener("click",()=>{ st[b.dataset.seg]=b.dataset.v; salvar(); rerender(); }));
  app().querySelectorAll("[data-chip]").forEach(b=>b.addEventListener("click",()=>{ st[b.dataset.chip]=b.dataset.v; salvar(); rerender(); }));
  app().querySelectorAll("[data-pt]").forEach(inp=>inp.addEventListener(inp.tagName==="SELECT"?"change":"input",()=>{ const [i,k]=inp.dataset.pt.split(":"); st.pts[+i][k]=inp.value; salvar(); redesenhar(m,el,"pt"); }));
  app().querySelectorAll("[data-cv]").forEach(inp=>inp.addEventListener("input",()=>{ const [i,k]=inp.dataset.cv.split(":"); syncCv(st)[+i][k]=inp.value; salvar(); redesenhar(m,el,"cv"); }));
  app().querySelectorAll("[data-vao]").forEach(inp=>inp.addEventListener("input",()=>{ st.vaos[+inp.dataset.vao]=inp.value; salvar(); redesenhar(m,el,"vao"); }));
  app().querySelectorAll("[data-ap]").forEach(s=>s.addEventListener("change",()=>{ st.apoios[+s.dataset.ap]=s.value; salvar(); rerender(); }));
  app().querySelectorAll("[data-preset]").forEach(b=>b.addEventListener("click",()=>{
    const p=PRESETS[+b.dataset.preset][1]; const v0=st.vaos[0]||"4"; st.apoios=[...p];
    const n=p.length-1; st.vaos=Array.from({length:n},(_,i)=>st.vaos[i]||v0);
    if(p[n]==="livre" && n>1) st.vaos[n-1]=String(Math.max(0.5,(num(v0)||4)/3)).replace(".",",");
    salvar(); rerender(); }));
  app().querySelectorAll("[data-act]").forEach(b=>b.addEventListener("click",()=>{
    if(b.dataset.act==="addvao"&&st.vaos.length<5){ st.vaos.push(st.vaos[st.vaos.length-1]); st.apoios.push("apoio"); if(st.cv) st.cv.push({...st.cv[st.cv.length-1]}); }
    if(b.dataset.act==="rmvao"&&st.vaos.length>1){ st.vaos.pop(); st.apoios.pop(); (st.pts||[]).forEach(p=>{ if(+p.v>st.vaos.length) p.v=st.vaos.length; }); }
    if(b.dataset.act==="addpt"){ st.pts=st.pts||[]; st.pts.push({v:1,Pg:"10",Pq:"0",a:""}); }
    if(b.dataset.act==="rmpt"){ st.pts.splice(+b.dataset.i,1); }
    salvar(); rerender(); }));
}

const CALC = {madeira:{viga:calcVigaMadeira,pilar:calcPilarMadeira,barra:calcBarraMadeira},concreto:{viga:calcVigaConcreto,pilar:calcPilarConcreto,sapata:calcSapata,barra:calcBarraConcreto},aco:{viga:calcVigaAco,pilar:calcPilarAco,barra:calcBarraAco}};
function voltarEntrada(m,el){ if(el==='barra') go('#trel-barra/'+(S[m].barra.trelBar||0)); else go(`#in/${m}/${el}`); }
function calcular(m,el){
  let r; try{ r=CALC[m][el](S[m][el]); }catch(e){ r={err:"Não foi possível calcular: "+e.message}; }
  if(r.err){ const e=$("#err"); e.style.display="block"; e.innerHTML=r.err; e.scrollIntoView({behavior:"smooth",block:"center"}); return; }
  go(`#res/${m}/${el}`);
}

/* ---------------- resultados ---------------- */
function barra(c){
  const p=isFinite(c.util)?Math.max(0,c.util):9.99;
  const cor=p<=0.8?"var(--ok)":(p<=1?"#c98a12":"var(--bad)");
  const tag=p<=1?`<span class="tag ok">OK ${fmt(p*100,0)}%</span>`:`<span class="tag bad">NÃO ${p<9?fmt(p*100,0)+"%":""}</span>`;
  return `<div class="chk"><div class="top"><b>${c.t}</b>${tag}</div><div class="bar"><i style="width:${Math.min(100,p/1.25*100)}%;background:${cor}"></i><span class="lim" style="left:80%"></span></div><div class="sm">${c.det}</div></div>`;
}
function statusBox(ok,t,s){ return `<div class="status ${ok?"ok":"bad"}"><div class="ic">${ok?"✓":"!"}</div><div><b>${t}</b><small>${s}</small></div></div>`; }
function kpis(a){ return `<div class="kpis">${a.map(k=>`<div class="kpi"><div class="l">${k[0]}</div><div class="v">${k[1]}</div><div class="u">${k[2]}</div></div>`).join("")}</div>`; }

function telaResultado(m,el){
  const st=S[m][el]; let r; try{ r=CALC[m][el](st); }catch(e){ r={err:e.message}; }
  if(r.err){ voltarEntrada(m,el); return; }
  setHeader(`Resultado – ${el==="viga"?"Viga":el==="sapata"?"Sapata":el==="barra"?"Barra B"+(st.trelBar+1):"Pilar"}`, el==="sapata"?"NBR 6122:2022 · NBR 6118:2023":MATS[m].nome+" · "+MATS[m].norma, true, m);
  let h="";
  if(el==="barra"){
    const k=st.trelBar; const tr=S.trelica; const rt=resolverTrelica(tr);
    h+=statusBox(r.ok, r.ok?`A barra B${k+1} atende`:`A barra B${k+1} NÃO atende`, `${r.e.comp<0?"compressão "+fmt(-r.e.comp/1000,1)+" kN":""}${r.e.comp<0&&r.e.trac>0?" · ":""}${r.e.trac>0?"tração "+fmt(r.e.trac/1000,1)+" kN":""} · L = ${fmt(r.L/1000,2)} m`);
    h+=kpis([["Resistência",fmt(r.kpi.R/1000,1),"N<sub>Rd</sub> kN"],["Esforço",fmt(r.kpi.N/1000,1),"N<sub>d</sub> kN"],["Utilização",fmt(r.kpi.u*100,0)+"%","maior verificação"]]);
    h+=`<div class="card"><h2>Verificações</h2>${r.chk.map(barra).join("")}</div>`;
    if(!rt.err) h+=`<div class="card"><h2>Posição na treliça</h2>${svgTrelica(tr,rt,k)}</div>`;
    if(m==="aco") h+=`<div class="card"><h2>Seção</h2><div class="row ac"><div style="flex:1">${svgPerfilI(r.p)}</div><div style="flex:1">${tabelaPerfil(r.p)}</div></div>${r.rc&&r.rc.nEsp?`<p class="note">Barra composta: no mínimo ${r.rc.nEsp} chapa(s) espaçadora(s) intermediária(s), espaçamento ≤ ${fmt(r.rc.lmax/10,0)} cm.</p>`:""}</div>`;
    h+=`<button class="btn sec" onclick="go('#trel-barra/${k}')">‹ Outra seção ou material</button><button class="btn sec" onclick="go('#trel-res')">Voltar à treliça</button>`;
  } else if(el==="sapata"){
    h+=statusBox(r.ok, r.ok?"A sapata atende às verificações":"A sapata NÃO atende", r.ok?"Todas as verificações foram satisfeitas.":"Aumente as dimensões ou a altura, ou reveja a tensão admissível.");
    h+=kpis([["Tensão solo",fmt(r.ts.smax*1000,0),`kPa (adm ${fmt(r.sadm*1000,0)})`],["Dimensões",`${fmt(r.A/10,0)}×${fmt(r.B/10,0)}`,`cm · h = ${fmt(r.h/10,0)} cm`],["Momento S₁",fmt(Math.max(r.M1A,r.M1B)/1e6,1),"M<sub>1d</sub> kN·m"]]);
    h+=`<div class="card"><h2>Verificações</h2>${r.chk.map(barra).join("")}</div>`;
    h+=`<div class="card"><h2>Planta e armaduras</h2>${svgSapataPlanta(r.A,r.B,r.ap,r.bp,r.barA,r.barB)}</div>`;
    h+=`<div class="card"><h2>Corte e tensões no solo</h2>${svgSapataCorte(r.A,r.h,r.h0,r.ap,r.ts,r.sadm)}
      <p class="note">Volume de concreto ${fmt(r.V/1e9,2)} m³ · ℓ<sub>b</sub> das barras do pilar ${fmt(r.lb/10,1)} cm · cobrimento ${r.mc.cob} mm (contato com o solo).</p></div>`;
  } else if(el==="viga"){
    h+=statusBox(r.ok, r.ok?"A viga atende às verificações":"A viga NÃO atende", r.ok?"Todas as verificações foram satisfeitas.":"Aumente a seção ou o perfil, reduza os vãos ou reveja os vínculos.");
    h+=kpis([["Resistência",fmt(r.kpi.R/1e6,2),`M<sub>Rd${r.kpi.face?","+r.kpi.face:""}</sub> kN·m`],["Momento",fmt(r.kpi.M/1e6,2),`M<sub>d${r.kpi.face?","+r.kpi.face:""}</sub> kN·m`],["Flecha",fmt(r.kpi.u,1),`mm (lim ${fmt(r.kpi.ulim,1)})`]]);
    h+=`<div class="card"><h2>Verificações</h2>${r.chk.map(barra).join("")}</div>`;
    if(m==="concreto"){
      const s=r.sec;
      h+=`<div class="card"><h2>Armaduras calculadas</h2><div class="row ac"><div style="flex:1.1">${svgSecaoConcretoViga(num(st.b),num(st.h),s)}</div><div style="flex:1;font-size:13px;line-height:1.6">
        ${s.Apos?`<b style="color:#b3261e">Inferior (M+)</b><br>${txtBar(s.Apos.bb)}<br><span class="note">A<sub>s</sub> = ${fmt(s.Apos.Asc/100,2)} cm²</span><br>`:""}
        ${s.Aneg?`<b style="color:#b3261e">Superior (M−)</b><br>${txtBar(s.Aneg.bb)}<br><span class="note">A<sub>s</sub> = ${fmt(s.Aneg.Asc/100,2)} cm²</span><br>`:`<b>Superior</b><br>2 φ 6,3 (porta-estribo)<br>`}
        <b style="color:#1f5f8b">Estribos</b><br>${s.est?(s.zonas&&s.zonas.length>1?`φ ${fmt(s.est.phi,1)} c/ ${s.zonas.map(z=>fmt(z.s/10,0)).filter((v,i,a)=>a.indexOf(v)===i).join(" / ")} cm (por trecho)`:`φ ${fmt(s.est.phi,1)} c/ ${fmt((s.zonas&&s.zonas[0]?s.zonas[0].s:s.est.s)/10,0)} cm`):"não atende"}</div></div></div>
      <div class="card"><h2>Elevação lateral – estribos por trecho</h2>${svgElevacaoViga(st,r)}</div>`;
    }
    if(m==="aco") h+=`<div class="card"><h2>Perfil</h2><div class="row ac"><div style="flex:1">${svgPerfilI(r.p)}</div><div style="flex:1">${tabelaPerfil(r.p)}</div></div></div>`;
    if(m==="madeira") h+=`<div class="card"><h2>Seção</h2><div class="row ac"><div style="max-width:220px;margin:auto;flex:1">${st.secao==="circ"?svgSecaoCirc(num(st.d)):svgSecaoMadeira(num(st.b),num(st.h))}</div>${r.tel&&r.tel!=="nao"?`<div style="flex:1">${svgTelhado(r.tel,r.incl,r.circ,st.travFraco!==false)}</div>`:""}</div></div>`;
    h+=`<div class="card"><h2>Esquema estrutural</h2>${svgVigaEsquema(st,m)}</div>`;
    h+=`<div class="card"><h2>Momento fletor (ELU)</h2>${svgDiagrama(r.elu,"M")}</div>`;
    h+=`<div class="card"><h2>Esforço cortante (ELU)</h2>${svgDiagrama(r.elu,"V")}</div>`;
    h+=`<div class="card"><h2>Deformada e flecha máxima (ELS)</h2>${svgDiagrama(r.els,"u",{umax:r.fl.u,fill:m==="madeira"?"#b9824a":m==="concreto"?"#9a9da1":"#7d93ab"})}
        <p class="note">Flecha máxima ${fmt(r.fl.u,1)} mm no vão ${r.fl.s+1} · limite ${fmt(r.fl.ulim,1)} mm${r.fl.bal?" (balanço: vão de referência 2L)":""}.</p></div>`;
    h+=`<div class="card"><h2>Reações de apoio (ELU)</h2><table class="props wide"><tr><th>Nó</th><th>Vínculo</th><th>V (kN)</th><th>M (kN·m)</th></tr>${r.elu.reac.map((x,j)=>`<tr><td>${j+1}</td><td>${{apoio:"Apoio",engaste:"Engaste",livre:"Livre"}[r.geo.supports[j]]}</td><td>${r.geo.supports[j]==="livre"?"—":fmt(x.V/1000,2)}</td><td>${r.geo.supports[j]==="engaste"?fmt(-x.M/1e6,2):"—"}</td></tr>`).join("")}</table></div>`;
  } else {
    if(r.excesso){
      app().innerHTML = statusBox(false,"Esbeltez acima do limite","λ > 140 não é permitido.")+`<div class="card">${svgEscala(r.lam,[[0,40,"#2e7d4f",""],[40,140,"#c98a12",""],[140,200,"#b3261e","proibido"]],"λ")}</div><button class="btn sec" onclick="history.back()">‹ Alterar dados</button>`; return;
    }
    h+=statusBox(r.ok, r.ok?"O pilar atende às verificações":"O pilar NÃO atende", r.ok?"Todas as verificações foram satisfeitas.":(r.fora?"λ > 90: exige consideração da fluência (fora do escopo).":"Aumente a seção ou o perfil, reduza o comprimento de flambagem ou trave o pilar."));
    if(m==="madeira") h+=kpis([["Resistência",fmt(r.NRd/1000,1),"N<sub>Rd</sub> kN"],["Momento",fmt(r.Md/1e6,2),"M<sub>d</sub> kN·m"],["Excentric.",fmt(r.kpi.u/10,2),"cm (e<sub>i</sub>)"]]);
    if(m==="concreto") h+=kpis([["Resistência",fmt(r.kpi.R/1e6,2),`M<sub>Rd,${r.kpi.dir}</sub> kN·m`],["Momento",fmt(r.kpi.M/1e6,2),`M<sub>d,tot,${r.kpi.dir}</sub> kN·m`],["Flecha 2ª ord.",fmt(r.kpi.u/10,2),"cm (e₂)"]]);
    if(m==="aco") h+=kpis([["Resistência",fmt(r.NcRd/1000,0),"N<sub>c,Rd</sub> kN"],["Momento",fmt(r.Md/1e6,2),"M<sub>Sd</sub> kN·m"],["Desloc. 2ª ord.",fmt(r.kpi.u,1),"mm"]]);
    h+=`<div class="card"><h2>Verificações</h2>${r.chk.map(barra).join("")}</div>`;
    if(m==="madeira") h+=`<div class="card"><h2>Esbeltez λ</h2>${svgEscala(r.lam,[[0,40,"#2e7d4f","pouco esbelto"],[40,140,"#c98a12","estabilidade via k<tspan>c</tspan>"],[140,180,"#b3261e","proibido"]].map(f=>[f[0],f[1],f[2],f[3].replace(/<\/?tspan>/g,"")]),"λ")}<p class="note">λ<sub>rel,x</sub> = ${fmt(r.lrx,2)} (k<sub>c</sub> = ${fmt(r.kcx,3)}) · λ<sub>rel,y</sub> = ${fmt(r.lry,2)} (k<sub>c</sub> = ${fmt(r.kcy,3)})</p></div>`;
    if(m==="concreto") h+=`<div class="card"><h2>Esbeltez λ (maior direção)</h2>${svgEscala(r.lam,[[0,35,"#2e7d4f","sem 2ª ordem"],[35,90,"#c98a12","pilar-padrão"],[90,140,"#d0611f","fluência"],[140,200,"#b3261e","método geral"]],"λ")}</div>
       <div class="card"><h2>Armadura do pilar</h2><div class="row ac"><div style="flex:1.1">${svgSecaoPilarConcreto(num(st.b),num(st.h),r.bars,r.mc.cob)}</div><div style="flex:1;font-size:13px;line-height:1.6">
       <b style="color:#b3261e">Longitudinal</b><br>${r.bars?`${r.bars.n} φ ${fmt(r.bars.phi,r.bars.phi%1?1:0)} mm<br><span class="note">${fmt(r.bars.area/100,2)} cm² (nec. ${fmt(Math.max(r.AsNec,r.Asmin)/100,2)})</span>`:"seção insuficiente"}<br>
       <b style="color:#1f5f8b">Estribos</b><br>φ ${fmt(r.phiT,1)} c/ ${fmt(Math.floor(r.sT/10),0)} cm<br><span class="note">N<sub>d</sub> = ${fmt(r.Nd/1000,0)} kN</span></div></div></div>`;
    if(m==="aco") h+=`<div class="card"><h2>Esbeltez KL/r</h2>${svgEscala(r.lam,[[0,100,"#2e7d4f",""],[100,200,"#c98a12","esbelto"],[200,250,"#b3261e","proibido"]],"KL/r")}<p class="note">λ₀ = ${fmt(r.l0,3)} · χ = ${fmt(r.chi,3)} · Q = ${fmt(r.Q,3)}</p></div>
       <div class="card"><h2>Perfil</h2><div class="row ac"><div style="flex:1">${svgPerfilI(r.p)}</div><div style="flex:1">${tabelaPerfil(r.p)}</div></div></div>`;
    const et = m==="concreto"? `e₂ = ${fmt(r.kpi.u/10,2)} cm` : m==="aco"? `N<sub>Rd</sub> = ${fmt(r.NcRd/1000,0)} kN` : `e = ${fmt(r.kpi.u/10,2)} cm`;
    h+=`<div class="card"><h2>Deformada de flambagem</h2><div class="row ac"><div style="flex:1">${svgPilarDeformado(m,st.vinc,r.Nd,et.replace(/<\/?sub>/g,""))}</div><div style="flex:1;font-size:13px;line-height:1.7">
       <b>${VINC_NOME[st.vinc]}</b><br>L = ${fmt(num(st.L),2)} m<br>K = ${fmt(Kde(m,st.vinc),2)}<br>L<sub>e</sub> = ${fmt(Kde(m,st.vinc)*num(st.L),2)} m<br>N<sub>d</sub> = ${fmt(r.Nd/1000,1)} kN</div></div></div>`;
  }
  h+=`<details class="memwrap"><summary>📐 Memória de cálculo</summary><div class="mem">${memResumo(r.mem)}
     <button class="btn sec sm" onclick="go('#passos/${m}/${el}')">🔍 Ver todas as contas passo a passo</button></div></details>
   <button class="btn" onclick="go('#rel/${m}/${el}/resumo')">📄 Exportar PDF da memória de cálculo</button>
   <div class="row"><button class="btn sec" onclick="history.back()">‹ Alterar dados</button><button class="btn sec" onclick="go('#home')">⌂ Início</button></div>
   <p class="note">${notaHipoteses(m,el)}</p>`;
  app().innerHTML=h;
}
function notaHipoteses(m,el){
  if(el==="barra") return "Barra de treliça biarticulada (K = 1), esforço axial obtido da análise com nós articulados e cargas nos nós. "+(m==="aco"?"NBR 8800: tração por escoamento/ruptura (γa1 = 1,10; γa2 = 1,35); compressão com χ e Q. Verifique ligações, chapas de nó e excentricidades.":m==="madeira"?"NBR 7190-1:2022: tração com área líquida e compressão com kc. Verifique as ligações (pregos, parafusos, cavilhas).":"NBR 6118:2023: compressão como pilar biarticulado; tração como tirante (sem verificação de fissuração).");
  if(el==="sapata") return "Sapata isolada rígida de concreto armado sob pilar retangular centrado. Geotecnia: NBR 6122:2022 (σ<sub>máx</sub> ≤ σ<sub>adm</sub>, área comprimida ≥ 2/3, lado ≥ 60 cm). Estrutura: NBR 6118:2023 (rigidez, CEB-70, punção no contorno C, ancoragem). A tensão admissível deve vir de investigação geotécnica. Não verifica tombamento/deslizamento por forças horizontais nem recalques.";
  const base = el==="viga"? "Análise elástica linear (método da rigidez). Vigas contínuas: envoltória com alternância das cargas variáveis (cada vão carregado isoladamente e somado onde é desfavorável); cargas permanentes em todos os vãos. " : "";
  if(m==="madeira") return base+"NBR 7190-1:2022: k<sub>mod</sub> = k<sub>mod1</sub>·k<sub>mod2</sub>, γ<sub>wc</sub> = γ<sub>wt</sub> = 1,4, γ<sub>wv</sub> = 1,8, f<sub>md</sub> = f<sub>c0,d</sub>. Verifique ligações e compressão normal às fibras nos apoios.";
  if(m==="concreto") return base+"NBR 6118:2023 (incl. Emenda 1:2026): diagrama retangular (λ = 0,8; α<sub>c</sub> = 0,85·η<sub>c</sub>), x/d ≤ 0,45 com d real das camadas adotadas, Modelo I para cisalhamento (V<sub>Rd2</sub> e V<sub>Rd3</sub>), fissuração na combinação frequente (w<sub>k</sub>), flecha por Branson com fluência, ancoragem e comprimento das barras negativas com decalagem a<sub>l</sub>. Não inclui: mesa colaborante (viga T), torção, armadura de pele (h > 60 cm) e emendas por traspasse.";
  return base+"NBR 8800 (Anexos E, F e G: perfis I/H, U e tubos retangulares; γ<sub>a1</sub> = 1,10). Propriedades de U, tubos e perfis compostos calculadas pela geometria de chapas. Verifique ligações, enrijecedores e, no perfil U, a torção quando a carga não passa pelo centro de torção.";
}

/* ---------------- tabela de perfis ---------------- */
function telaPerfis(){
  setHeader("Perfis de aço","W/HP · U · tubos · cantoneiras",true,"aco");
  app().innerHTML=`<div class="card"><p class="note" style="margin:0 0 8px">Propriedades geométricas dos perfis estruturais Gerdau (aço ASTM A572 Gr. 50). (H) = perfis de abas largas, indicados para pilares. C<sub>w</sub> calculado por I<sub>y</sub>(d − t<sub>f</sub>)²/4.</p>
   <div class="tbl"><table class="perfis"><thead><tr><th>Perfil</th><th>kg/m</th><th>d</th><th>b<sub>f</sub></th><th>t<sub>w</sub></th><th>t<sub>f</sub></th><th>A cm²</th><th>I<sub>x</sub> cm⁴</th><th>W<sub>x</sub> cm³</th><th>Z<sub>x</sub> cm³</th><th>I<sub>y</sub> cm⁴</th><th>r<sub>y</sub> cm</th><th>I<sub>t</sub> cm⁴</th></tr></thead>
   <tbody>${PERFIS.map(p=>`<tr class="${p.H?"hh":""}"><td>${p.nome.replace(" (H)","")}${p.H?" <b>H</b>":""}</td><td>${fmt(p.m,1)}</td><td>${p.d}</td><td>${p.bf}</td><td>${fmt(p.tw,1)}</td><td>${fmt(p.tf,1)}</td><td>${fmt(p.A/100,1)}</td><td>${fmt(p.Ix/1e4,0)}</td><td>${fmt(p.Wx/1e3,1)}</td><td>${fmt(p.Zx/1e3,1)}</td><td>${fmt(p.Iy/1e4,0)}</td><td>${fmt(p.ry/10,2)}</td><td>${fmt(p.It/1e4,2)}</td></tr>`).join("")}</tbody></table></div>
   <p class="note">Dimensões em mm. ${PERFIS.length} perfis.</p></div>
   <div class="card"><h2>Perfis U laminados</h2><p class="note" style="margin:0 0 8px">Série americana (padrão Gerdau, ASTM A36/A572). Propriedades calculadas com a espessura média da mesa; CT = centro de torção a "e" da alma.</p>
   <div class="tbl"><table class="perfis"><thead><tr><th>Perfil</th><th>d</th><th>b<sub>f</sub></th><th>t<sub>w</sub></th><th>t<sub>f</sub></th><th>A cm²</th><th>I<sub>x</sub> cm⁴</th><th>W<sub>x</sub> cm³</th><th>I<sub>y</sub> cm⁴</th><th>r<sub>y</sub> cm</th><th>e mm</th></tr></thead>
   <tbody>${PERFIS_U.map(u=>secaoU(u)).map(p=>`<tr><td>${esc(p.nome)}</td><td>${fmt(p.d,1)}</td><td>${fmt(p.bf,1)}</td><td>${fmt(p.tw,1)}</td><td>${fmt(p.tf,1)}</td><td>${fmt(p.A/100,2)}</td><td>${fmt(p.Ix/1e4,0)}</td><td>${fmt(p.Wx/1e3,1)}</td><td>${fmt(p.Iy/1e4,1)}</td><td>${fmt(p.ry/10,2)}</td><td>${fmt(p.e,1)}</td></tr>`).join("")}</tbody></table></div></div>
   <div class="card"><h2>Tubos retangulares e quadrados</h2><p class="note" style="margin:0 0 8px">Dimensões usuais H × B × t (mm). Propriedades com cantos vivos. No dimensionamento também é possível informar um tubo personalizado.</p>
   <div class="tbl"><table class="perfis"><thead><tr><th>Tubo</th><th>kg/m</th><th>A cm²</th><th>I<sub>x</sub> cm⁴</th><th>W<sub>x</sub> cm³</th><th>Z<sub>x</sub> cm³</th><th>I<sub>y</sub> cm⁴</th><th>r<sub>y</sub> cm</th><th>I<sub>t</sub> cm⁴</th></tr></thead>
   <tbody>${TUBOS.map(t=>secaoTubo(t.H,t.B,t.t)).map(p=>`<tr><td>${p.nome.replace("Tubo ","")}</td><td>${fmt(p.m,1)}</td><td>${fmt(p.A/100,2)}</td><td>${fmt(p.Ix/1e4,0)}</td><td>${fmt(p.Wx/1e3,1)}</td><td>${fmt(p.Zx/1e3,1)}</td><td>${fmt(p.Iy/1e4,0)}</td><td>${fmt(p.ry/10,2)}</td><td>${fmt(p.It/1e4,0)}</td></tr>`).join("")}</tbody></table></div></div>
   <div class="card"><h2>Cantoneiras de abas iguais</h2>
   <div class="tbl"><table class="perfis"><thead><tr><th>Cantoneira</th><th>kg/m</th><th>A cm²</th><th>I<sub>x</sub> cm⁴</th><th>r<sub>x</sub> cm</th><th>r<sub>mín</sub> cm</th><th>x<sub>g</sub> cm</th></tr></thead>
   <tbody>${CANTONEIRAS.map(c=>`<tr><td>${esc(c.nome)}</td><td>${fmt(c.m,2)}</td><td>${fmt(c.A/100,2)}</td><td>${fmt(c.Ix/1e4,2)}</td><td>${fmt(c.rx/10,2)}</td><td>${fmt(c.rv/10,2)}</td><td>${fmt(c.cx/10,2)}</td></tr>`).join("")}</tbody></table></div></div>`;
}
function telaNormas(){
  setHeader("Normas utilizadas","Resumo dos critérios",true);
  app().innerHTML=`
  <div class="card mat-concreto"><h2>🧱 Concreto – ABNT NBR 6118:2023 (+ Emenda 1:2026)</h2><div class="mem" style="padding:0">
   <div class="eq">γ<sub>c</sub> = 1,4 · γ<sub>s</sub> = 1,15 · γ<sub>f</sub> = 1,4 · CA-50 (f<sub>yd</sub> = 434,8 MPa)</div>
   <div class="eq">σ<sub>cd</sub> = 0,85·η<sub>c</sub>·f<sub>cd</sub>, η<sub>c</sub> = (40/f<sub>ck</sub>)<sup>1/3</sup> ≤ 1 · λ = 0,8 · x/d ≤ 0,45</div>
   <div class="eq">A<sub>s,mín</sub> (Tab. 17.3) · cobrimentos por CAA (Tab. 7.2) · E<sub>cs</sub> = α<sub>i</sub>·α<sub>E</sub>·5600√f<sub>ck</sub></div>
   <div class="eq">Cisalhamento Modelo I: V<sub>Rd2</sub> = 0,27·α<sub>v2</sub>·f<sub>cd</sub>·b<sub>w</sub>·d · V<sub>c</sub> = 0,6·f<sub>ctd</sub>·b<sub>w</sub>·d</div>
   <div class="eq">Flecha: Branson (M<sub>r</sub> = 1,5·f<sub>ct,m</sub>·I<sub>c</sub>/y<sub>t</sub>) × (1 + α<sub>f</sub>) ≤ L/250</div>
   <div class="eq">Pilares: M<sub>1d,mín</sub> = N<sub>d</sub>(0,015 + 0,03h) · λ₁ ≥ 35 · pilar-padrão com curvatura aproximada até λ = 90 · γ<sub>n</sub> para b &lt; 19 cm</div></div></div>
  <div class="card mat-aco"><h2>🔩 Aço – ABNT NBR 8800</h2><div class="mem" style="padding:0">
   <div class="eq">γ<sub>a1</sub> = 1,10 · E = 200 GPa · ações: γ<sub>g</sub> = 1,4 (geral) e γ<sub>q</sub> = 1,5</div>
   <div class="eq">Compressão: N<sub>c,Rd</sub> = χ·Q·A<sub>g</sub>·f<sub>y</sub>/γ<sub>a1</sub>, χ = 0,658<sup>λ₀²</sup> (λ₀ ≤ 1,5) ou 0,877/λ₀²</div>
   <div class="eq">Flexão: menor de FLA, FLM e FLT (com C<sub>b</sub>) · M<sub>pl</sub> = Z·f<sub>y</sub> ≤ 1,5·W·f<sub>y</sub></div>
   <div class="eq">Cortante: V<sub>pl</sub> = 0,6·A<sub>w</sub>·f<sub>y</sub>, k<sub>v</sub> = 5 · Flexocompressão: N/N<sub>Rd</sub> + 8/9·ΣM/M<sub>Rd</sub> ≤ 1</div>
   <div class="eq">Flechas (Anexo C): L/350 vigas de piso · L/250 cobertura · balanço com 2L</div>
   <div class="note">NBR 8800:2024: os antigos Anexos E e F (flambagem global e local) passaram ao corpo da norma e o C<sub>b</sub> deixou de ter o limite de 3,0 (aplicado no app). As expressões de FLT, os limites de flecha e outros parâmetros foram revisados; o app usa as expressões consolidadas para perfis I laminados – para projeto executivo, confira com o texto vigente.</div></div></div>
  <div class="card mat-madeira"><h2>🪵 Madeira – ABNT NBR 7190-1:2022</h2><div class="mem" style="padding:0">
   <div class="eq">k<sub>mod</sub> = k<sub>mod1</sub>·k<sub>mod2</sub> (o k<sub>mod3</sub> foi extinto) · γ<sub>wc</sub> = γ<sub>wt</sub> = 1,4 · γ<sub>wv</sub> = 1,8</div>
   <div class="eq">k<sub>mod1</sub>: 0,60 · 0,70 · 0,80 · 0,90 · 1,10 · k<sub>mod2</sub>: 1,0 · 0,9 · 0,8 · 0,7 (madeira serrada)</div>
   <div class="eq">Folhosas D20…D60: f<sub>c0,k</sub> 20…60 MPa · E<sub>c0,m</sub> 10 000…19 500 MPa</div>
   <div class="eq">Pilares: L₀ = K<sub>E</sub>·L (K<sub>E</sub> = 0,65 · 0,80 · 1,0 · 2,1) · λ<sub>rel</sub> = (λ/π)√(f<sub>c0,k</sub>/E<sub>0,05</sub>) · k<sub>c</sub> = 1/(k + √(k² − λ<sub>rel</sub>²)), β<sub>c</sub> = 0,2 · λ ≤ 140 (imperfeição L/300 já incluída em k<sub>c</sub>)</div>
   <div class="eq">Flechas com E<sub>0,m</sub>: u<sub>inst</sub> (G + Q) ≤ L/300 (balanço L/150) · u<sub>fin</sub> = (u<sub>G</sub> + ψ₂·u<sub>Q</sub>)(1+φ) ≤ L/150 · u<sub>net,fin</sub> (descontada a contraflecha) ≤ L/250 a L/350 · φ = 0,6 / 0,8 / 2,0</div>
   <div class="eq">Estabilidade lateral: L₁/b ≤ E<sub>0,ef</sub>/(β<sub>M</sub>·f<sub>md</sub>), β<sub>M</sub> tabelado (h/b = 1 → 6,0; 2 → 8,8; …; 20 → 74)</div>
   <div class="eq">f<sub>m,d</sub>/f<sub>c,d</sub> = f<sub>t,d</sub>/f<sub>c,d</sub> = 1,0 · τ<sub>d</sub> = 1,5·V<sub>d</sub>/A ≤ f<sub>v0,d</sub></div></div></div>
  <div class="card mat-concreto"><h2>🧱 Sapatas – NBR 6122:2022 + NBR 6118:2023</h2><div class="mem" style="padding:0">
   <div class="eq">Área: S = k<sub>maj</sub>·N<sub>k</sub>/σ<sub>adm</sub> · lados ≥ 60 cm · balanços iguais</div>
   <div class="eq">Cargas excêntricas: σ<sub>máx</sub> ≤ σ<sub>adm</sub> e área comprimida ≥ 2/3 da base (solo não resiste à tração)</div>
   <div class="eq">Sapata rígida: h ≥ (A − a<sub>p</sub>)/3 · ancoragem das barras do pilar: d ≥ ℓ<sub>b</sub> = (φ/4)(f<sub>yd</sub>/f<sub>bd</sub>)</div>
   <div class="eq">Flexão pelo CEB-70: seção S₁ a 0,15·a<sub>p</sub> · A<sub>s</sub> = M<sub>1d</sub>/(0,85·d·f<sub>yd</sub>) · 10 ≤ s ≤ 20 cm</div>
   <div class="eq">Punção (rígida): τ<sub>Sd</sub> no contorno C ≤ τ<sub>Rd2</sub> = 0,27·α<sub>v</sub>·f<sub>cd</sub> · cobrimento em contato com o solo (Tab. 7.2)</div></div></div>
  <div class="card"><h2>Combinações (NBR 8681)</h2><p class="note">ELU: γ<sub>g</sub>·G + γ<sub>q</sub>·Q. Quase permanente (flechas de concreto; flecha final da madeira com fluência): G + ψ₂·Q, com ψ₂ = 0,3 (residencial), 0,4 (comercial), 0,6 (bibliotecas/garagens) e 0 (vento). Rara (aço): G + Q.</p></div>`;
}


function previewSapata(){
  const st=S.concreto.sapata; let r; try{ r=calcSapata(st); }catch(e){ r={err:e.message}; }
  if(r.err) return `<div class="hint">${r.err}</div>`;
  return `${svgSapataPlanta(r.A,r.B,r.ap,r.bp,null,null)}<div class="hint" style="margin-top:4px">Pré-dimensionamento: <b>${fmt(r.A/10,0)} × ${fmt(r.B/10,0)} cm</b>, h = <b>${fmt(r.h/10,0)} cm</b> · σ<sub>máx</sub> = ${fmt(r.ts.smax*1000,0)} kPa</div>`;
}
function telaEntradaSapata(){
  const m="concreto", st=S.concreto.sapata; setHeader("Sapata isolada","Dados de entrada",true,m);
  app().innerHTML=`
   <div class="card"><h2><span class="n">1</span>Pilar apoiado</h2>
    <div class="row">${fld("ap","Lado a<sub>p</sub> (direção A)",st,{unit:"cm"})}${fld("bp","Lado b<sub>p</sub> (direção B)",st,{unit:"cm"})}</div>
    ${sel("phil","Bitola das barras do pilar (ancoragem)",st,[[10,"φ 10 mm"],[12.5,"φ 12,5 mm"],[16,"φ 16 mm"],[20,"φ 20 mm"],[25,"φ 25 mm"]])}
    <div id="esq">${previewSapata()}</div></div>
   <div class="card"><h2><span class="n">2</span>Cargas no topo da sapata (características)</h2>
    <div class="row">${fld("Ng","N<sub>g</sub> permanente",st,{unit:"kN"})}${fld("Nq","N<sub>q</sub> variável",st,{unit:"kN"})}</div>
    <div class="row">${fld("MA","Momento M<sub>A</sub>",st,{unit:"kN·m"})}${fld("MB","Momento M<sub>B</sub>",st,{unit:"kN·m"})}</div>
    <div class="hint">M<sub>A</sub> faz a tensão variar ao longo do lado A; M<sub>B</sub>, ao longo de B. Use 0 para carga centrada.</div>
    <div class="row">${fld("gg","γ<sub>g</sub>",st)}${fld("gq","γ<sub>q</sub>",st)}</div></div>
   <div class="card"><h2><span class="n">3</span>Solo</h2>
    <div class="row">${fld("sadm","Tensão admissível σ<sub>adm</sub>",st,{unit:"kPa"})}${fld("kmaj","k<sub>maj</sub> (peso próprio)",st)}</div>
    <div class="hint">1 kgf/cm² ≈ 98 kPa ≈ 0,1 MPa. A σ<sub>adm</sub> deve vir de sondagem/ensaios (NBR 6122). k<sub>maj</sub> = 1,05 a 1,10 cobre o peso da sapata e do solo.</div></div>
   <div class="card"><h2><span class="n">4</span>Dimensões (opcional)</h2>
    <div class="row">${fld("A","A",st,{unit:"cm",ph:"auto"})}${fld("B","B",st,{unit:"cm",ph:"auto"})}</div>
    <div class="row">${fld("h","Altura h",st,{unit:"cm",ph:"auto"})}${fld("h0","Borda h₀",st,{unit:"cm",ph:"auto"})}</div>
    <div class="hint">Deixe em branco para o app dimensionar (balanços iguais, múltiplos de 5 cm, mínimo 60 cm, sapata rígida).</div></div>
   <div class="card"><h2><span class="n">5</span>Concreto</h2><div id="matbox">
    <div class="row">${sel("fck","f<sub>ck</sub> (MPa)",st,CON.fcks.map(f=>[f,"C"+f]))}${sel("caa","Agressividade (CAA)",st,CON.caa.map(c=>[c[0],c[0]]))}</div>
    <div class="hint">Cobrimento para elementos em contato com o solo: ${CON.cobSolo[st.caa]} mm (NBR 6118, Tabela 7.2) · lastro de concreto magro ≥ 5 cm.</div></div></div>
   <div class="err" id="err"></div><button class="btn" onclick="calcular('concreto','sapata')">Calcular sapata →</button>`;
  bind(m,"sapata");
}

/* ---------------- memória: resumo expansível e passo a passo ---------------- */
function passoHTML(p,i){
  return `<div class="passo"><div class="pn">${i}</div><div class="pc">
    <div class="pd">${p.d}${p.ref?` <span class="ref">${p.ref}</span>`:""}</div>
    ${p.f?`<div class="pf">${p.f}</div>`:""}${p.s?`<div class="ps">${p.s}</div>`:""}${p.r?`<div class="pr">${p.r}</div>`:""}</div></div>`;
}
function memResumo(mem){
  return mem.map((sc,k)=>`<div class="msec"><h4>${sc.t}</h4>${sc.resumo}
    ${sc.passos.length?`<details class="pp"><summary>▸ ver passo a passo (${sc.passos.length})</summary><div class="passos">${sc.passos.map((p,i)=>passoHTML(p,i+1)).join("")}</div></details>`:""}</div>`).join("");
}
function memCompleta(mem){
  let n=0;
  return mem.map(sc=>`<div class="msec full"><h4>${sc.t}</h4><div class="passos">${sc.passos.map(p=>passoHTML(p,++n)).join("")}</div></div>`).join("");
}
function resultadoDe(m,el){ try{ return CALC[m][el](S[m][el]); }catch(e){ return {err:e.message}; } }
function telaPassos(m,el){
  const r=resultadoDe(m,el); if(r.err||!r.mem){ voltarEntrada(m,el); return; }
  setHeader("Passo a passo", `${el==="viga"?"Viga":el==="sapata"?"Sapata":el==="barra"?"Barra de treliça":"Pilar"} · ${MATS[m].nome} · ${MATS[m].norma}`, true, m);
  app().innerHTML=`<div class="card"><p class="note" style="margin:0">Cada passo mostra a <b>fórmula</b>, a <b>substituição dos valores</b> e o <b>resultado</b>, com a referência da norma quando aplicável.</p></div>
   <div class="card mem">${memCompleta(r.mem)}</div>
   <button class="btn" onclick="go('#rel/${m}/${el}/completo')">📄 Exportar este passo a passo em PDF</button>
   <button class="btn sec" onclick="history.back()">‹ Voltar</button>`;
}

/* ---------------- relatório (PDF) ---------------- */
function dadosEntrada(m,el,st,r){
  const L=[]; const add=(a,b)=>L.push([a,b]);
  if(el==="barra"){
    add("Barra",`B${st.trelBar+1} da treliça · L = ${esc(st.L)} m · K = 1,0`); add("Esforços",`N<sub>G</sub> = ${esc(st.NG)} kN · N<sub>Q</sub> = ${esc(st.NQ)} kN (tração +)`); add("Coeficientes",`γ<sub>g</sub> = ${esc(st.gg)} · γ<sub>q</sub> = ${esc(st.gq)}`);
    if(m==="aco") add("Seção", perfilDe(st).nome); if(m==="madeira") add("Seção", st.secao==="circ"?`roliça d = ${esc(st.d)} cm`:`${esc(st.b)} × ${esc(st.h)} cm · ${MAD.classes[st.cls].nome}`); if(m==="concreto") add("Seção",`${esc(st.b)} × ${esc(st.h)} cm · C${st.fck}`);
    return L;
  }
  if(el==="sapata"){
    add("Pilar",`a<sub>p</sub> = ${esc(st.ap)} cm · b<sub>p</sub> = ${esc(st.bp)} cm · barras φ ${esc(st.phil)} mm`);
    add("Cargas",`N<sub>g</sub> = ${esc(st.Ng)} kN · N<sub>q</sub> = ${esc(st.Nq)} kN · M<sub>A</sub> = ${esc(st.MA)} kN·m · M<sub>B</sub> = ${esc(st.MB)} kN·m`);
    add("Solo",`σ<sub>adm</sub> = ${esc(st.sadm)} kPa · k<sub>maj</sub> = ${esc(st.kmaj)}`);
    add("Dimensões",[["A",st.A],["B",st.B],["h",st.h],["h₀",st.h0]].map(([k,v])=>`${k} = ${num(v)>0?esc(v)+" cm":"automático"}`).join(" · "));
    add("Coeficientes",`γ<sub>g</sub> = ${esc(st.gg)} · γ<sub>q</sub> = ${esc(st.gq)}`);
    add("Concreto",`C${st.fck} · CAA ${st.caa} · cobrimento ${CON.cobSolo[st.caa]} mm · aço CA-50`);
    return L;
  }
  if(el==="viga"){
    add("Vínculos", st.apoios.map((a,j)=>`${j+1}: ${{apoio:"apoio",engaste:"engaste",livre:"livre"}[a]}`).join(" · "));
    add("Vãos", st.vaos.map(v=>`${esc(v)} m`).join(" + "));
    if(st.porVao&&st.vaos.length>1) syncCv(st).forEach((c,i)=>add(`Cargas vão ${i+1}`,`g = ${esc(c.g)} kN/m · q = ${esc(c.q)} kN/m`));
    else add("Cargas distribuídas", `g = ${esc(st.g)} kN/m · q = ${esc(st.q)} kN/m`);
    pontosDe(st).forEach((p,i)=>add(`Carga P${i+1}`,`vão ${p.v||1} · P<sub>g</sub> = ${esc(p.Pg)} kN · P<sub>q</sub> = ${esc(p.Pq)} kN · a = ${String(p.a).trim()!==""?esc(p.a)+" m":"meio do vão / ponta do balanço"}`));
    add("Peso próprio", st.pp?"incluído":"não incluído");
    add("Uso / ψ₂", (USO.find(u=>u[0]===st.uso)||USO[0])[1]+" – ψ₂ = "+fmt(usoDe(st.uso)[4],1));
    add("Limite de flecha", "L/"+st.flim);
  } else {
    add("Vínculos", VINC_NOME[st.vinc]); add("Comprimento", `L = ${esc(st.L)} m`); if(m==="aco"&&num(st.Ly)>0) add("Travamento eixo y", `${esc(st.Ly)} m`);
    add("Cargas", `N<sub>g</sub> = ${esc(st.Ng)} kN · N<sub>q</sub> = ${esc(st.Nq)} kN · e<sub>x</sub> = ${esc(st.ex)} cm · e<sub>y</sub> = ${esc(st.ey)} cm`);
  }
  add("Coeficientes", `γ<sub>g</sub> = ${esc(st.gg)} · γ<sub>q</sub> = ${esc(st.gq)}`);
  if(m==="madeira"){ add("Seção", st.secao==="circ"?`roliça, d = ${esc(st.d)} cm`:`${esc(st.b)} × ${esc(st.h)} cm`); if(el==="viga"&&st.telhado&&st.telhado!=="nao") add("Telhado", `${st.telhado==="terca"?"terça":"caibro"} · inclinação ${esc(st.incl)}%`); add("Madeira", `${MAD.classes[st.cls].nome} · k<sub>mod</sub> = ${fmt(matMadeira(st).kmod,3)}`); }
  if(m==="concreto"){ add("Seção", `${esc(st.b)} × ${esc(st.h)} cm`); add("Concreto", `C${st.fck} · CAA ${st.caa} · aço CA-50`); }
  if(m==="aco"){ add("Perfil", perfilDe(st).nome); add("Aço", matAco(st).nome); if(el==="viga") add("L<sub>b</sub>", num(st.Lb)>0?esc(st.Lb)+" m":"vão inteiro"); }
  return L;
}
S.rel = S.rel || {obra:"",elemento:"",resp:""};
function telaRelatorio(m,el,modo){
  const st=S[m][el]; const r=resultadoDe(m,el); if(r.err){ voltarEntrada(m,el); return; }
  setHeader("Relatório – PDF", modo==="completo"?"Memória passo a passo":"Memória resumida", true, m);
  const hoje=new Date().toLocaleDateString("pt-BR");
  const R=S.rel;
  let figs="";
  if(el==="barra"){ const rt=resolverTrelica(S.trelica); if(!rt.err) figs+=`<div class="rfig"><h3>Treliça – esforços de cálculo (barra B${st.trelBar+1} destacada)</h3>${svgTrelica(S.trelica,rt,st.trelBar)}</div>`; }
  else if(el==="sapata"){
    figs+=`<div class="rfig half">${svgSapataPlanta(r.A,r.B,r.ap,r.bp,r.barA,r.barB)}</div><div class="rfig half">${svgSapataCorte(r.A,r.h,r.h0,r.ap,r.ts,r.sadm)}</div>`;
  } else if(el==="viga"){
    figs+=`<div class="rfig"><h3>Esquema estrutural</h3>${svgVigaEsquema(st,m)}</div>`;
    figs+=`<div class="rfig"><h3>Momento fletor (ELU)</h3>${svgDiagrama(r.elu,"M")}</div><div class="rfig"><h3>Esforço cortante (ELU)</h3>${svgDiagrama(r.elu,"V")}</div>`;
    figs+=`<div class="rfig"><h3>Deformada (ELS)</h3>${svgDiagrama(r.els,"u",{umax:r.fl.u})}</div>`;
    figs+=`<div class="rfig half">${m==="concreto"?svgSecaoConcretoViga(num(st.b),num(st.h),r.sec):m==="aco"?svgPerfilI(r.p):svgSecaoMadeira(num(st.b),num(st.h))}</div>`;
    if(m==="concreto") figs+=`<div class="rfig"><h3>Elevação lateral – estribos por trecho</h3>${svgElevacaoViga(st,r)}</div>`;
  } else if(!r.excesso){
    figs+=`<div class="rfig half">${svgPilarEsquema(st,m,Kde(m,st.vinc))}</div>`;
    figs+=`<div class="rfig half">${m==="concreto"?svgSecaoPilarConcreto(num(st.b),num(st.h),r.bars,r.mc.cob):m==="aco"?svgPerfilI(r.p):(st.secao==="circ"?svgSecaoCirc(num(st.d)):svgSecaoMadeira(num(st.b),num(st.h)))}</div>`;
  }
  const kp = el==="barra"? [["Esforço de cálculo",`compressão ${kN(r.e.comp)} · tração ${kN(r.e.trac)}`],["Resistência",kN(r.kpi.R)],["Utilização máxima",fmt(r.kpi.u*100,0)+"%"]]
    : el==="sapata"? [["Dimensões",`A = ${fmt(r.A/10,0)} cm · B = ${fmt(r.B/10,0)} cm · h = ${fmt(r.h/10,0)} cm · h₀ = ${fmt(r.h0/10,0)} cm`],["Tensão no solo",`σ<sub>máx</sub> = ${fmt(r.ts.smax*1000,0)} kPa (σ<sub>adm</sub> = ${fmt(r.sadm*1000,0)} kPa)`],["Armaduras",`dir. A: ${r.barA?`${r.barA.n} φ ${fmt(r.barA.phi,1)} c/ ${fmt(r.barA.s/10,1)} cm`:"—"} · dir. B: ${r.barB?`${r.barB.n} φ ${fmt(r.barB.phi,1)} c/ ${fmt(r.barB.s/10,1)} cm`:"—"}`],["Concreto",`${fmt(r.V/1e9,2)} m³`]]
    : el==="viga"? [[`Resistência M<sub>Rd</sub>${r.kpi.face?` (momento ${r.kpi.face==="−"?"negativo":"positivo"} – seção que governa)`:""}`,kNm(r.kpi.R)],[`Momento M<sub>d</sub>${r.kpi.face?` (${r.kpi.face==="−"?"negativo":"positivo"})`:""}`,kNm(r.kpi.M)],["Flecha máxima",`${fmt(r.kpi.u,1)} mm (lim. ${fmt(r.kpi.ulim,1)})`]]
    : m==="aco"? [["N<sub>c,Rd</sub>",kN(r.NcRd)],["N<sub>Sd</sub>",kN(r.Nd)],["M<sub>Sd</sub>",kNm(r.Md)]]
    : m==="concreto"? [["N<sub>d</sub>",kN(r.Nd)],[`M<sub>d,tot</sub> × M<sub>Rd</sub> (direção ${r.kpi.dir}, a que governa)`,`${kNm(r.kpi.M)} × ${kNm(r.kpi.R)}`],["Armadura",r.bars?`${r.bars.n} φ ${fmt(r.bars.phi,r.bars.phi%1?1:0)} – estribos φ ${fmt(r.phiT,1)} c/ ${Math.floor(r.sT/10)} cm`:"insuficiente"]]
    : [["N<sub>Rd</sub>",kN(r.NRd||0)],["N<sub>d</sub>",kN(r.Nd||0)],["M<sub>d</sub>",kNm(r.Md||0)]];
  app().innerHTML=`
   <div class="card noprint"><h2>Dados do relatório</h2>
    ${["obra","elemento","resp"].map((k,i)=>`<label class="f"><span>${["Obra / projeto","Elemento (ex.: V1, P3)","Responsável técnico"][i]}</span><input data-rel="${k}" value="${esc(R[k])}"></label>`).join("")}
    <div class="seg"><button class="${modo==="resumo"?"on":""}" onclick="location.replace('#rel/${m}/${el}/resumo')">Memória resumida</button><button class="${modo==="completo"?"on":""}" onclick="location.replace('#rel/${m}/${el}/completo')">Passo a passo</button></div>
    <button class="btn" onclick="gerarPDF('${m}','${el}','${modo}')">📄 Gerar PDF</button>
    <div id="pdfmsg" class="pdfmsg"></div>
    <p class="note">${window.Android?"Abre a tela de impressão do Android: escolha <b>“Salvar como PDF”</b> como impressora e toque no ícone de PDF para salvar ou compartilhar.":"No computador, o PDF é gerado aqui mesmo e você confirma onde salvar."}</p></div>
   <div id="rel" class="rel">
    ${(()=>{ const e=emp()||{}; return (e.nome||e.logo)?`<div class="emp">${e.logo?`<img src="${e.logo}" alt="">`:""}<div><b>${esc(e.nome)}</b>${e.linha?`<br><small>${esc(e.linha)}</small>`:""}</div></div>`:""; })()}
    <div class="rhead"><div><div class="rt">MEMÓRIA DE CÁLCULO – ${el==="viga"?"VIGA":el==="sapata"?"SAPATA ISOLADA":el==="barra"?"BARRA B"+(st.trelBar+1)+" DE TRELIÇA":"PILAR"} DE ${m==="aco"?"AÇO":m==="concreto"?"CONCRETO ARMADO":"MADEIRA"}</div>
      <div class="rs">${el==="sapata"?"NBR 6122:2022 · NBR 6118:2023":MATS[m].norma}</div></div><div class="rd">${hoje}</div></div>
    <table class="rinfo"><tr><td>Obra</td><td id="r_obra">${esc(R.obra)||"—"}</td><td>Elemento</td><td id="r_elemento">${esc(R.elemento)||"—"}</td></tr>
     <tr><td>Responsável</td><td colspan="3" id="r_resp">${esc(R.resp)||"—"}</td></tr></table>
    <h3>1. Dados de entrada</h3><table class="rtab">${dadosEntrada(m,el,st,r).map(x=>`<tr><td>${x[0]}</td><td>${x[1]}</td></tr>`).join("")}</table>
    <h3>2. Resultado</h3>
    <div class="rstatus ${r.ok?"ok":"bad"}">${r.ok?"✓ ATENDE a todas as verificações":"✗ NÃO ATENDE – ver verificações"}</div>
    <table class="rtab">${kp.map(k=>`<tr><td>${k[0]}</td><td><b>${k[1]}</b></td></tr>`).join("")}</table>
    <table class="rtab chk"><tr><th>Verificação</th><th>Detalhe</th><th>Uso</th></tr>${(r.chk||[]).map(c=>`<tr><td>${c.t}</td><td>${c.det}</td><td class="${c.util<=1?"okc":"badc"}">${isFinite(c.util)?fmt(c.util*100,0)+"%":"—"}</td></tr>`).join("")}</table>
    <h3>3. Desenhos</h3><div class="rfigs">${figs}</div>
    <h3>4. Memória de cálculo ${modo==="completo"?"(passo a passo)":"(resumida)"}</h3>
    <div class="mem rmem">${modo==="completo"? memCompleta(r.mem) : r.mem.map(sc=>`<div class="msec"><h4>${sc.t}</h4>${sc.resumo}</div>`).join("")}</div>
    <p class="note rfoot">${notaHipoteses(m,el)}<br>Gerado pelo app HeGu Estruturas NBR em ${hoje}. Ferramenta de apoio – os resultados devem ser conferidos pelo responsável técnico.</p>
   </div>`;
  app().querySelectorAll("[data-rel]").forEach(inp=>inp.addEventListener("input",()=>{ R[inp.dataset.rel]=inp.value; $("#r_"+inp.dataset.rel).textContent=inp.value||"—"; salvar(); }));
}
let _h2p=null;
function carregarH2P(){
  if(window.html2pdf) return Promise.resolve();
  if(_h2p) return _h2p;
  _h2p=new Promise((ok,err)=>{ const sc=document.createElement("script"); sc.src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"; sc.onload=()=>ok(); sc.onerror=()=>{ _h2p=null; err(new Error("Não foi possível carregar o gerador de PDF (verifique a internet).")); }; document.head.appendChild(sc); });
  return _h2p;
}
function msgPDF(t,cls){ const e=$("#pdfmsg"); if(e){ e.textContent=t; e.className="pdfmsg "+(cls||""); } }
async function gerarPDF(m,el,modo){
  const nome=`Memoria_${el}_${m}${S.rel.elemento?"_"+S.rel.elemento.replace(/[^\w-]+/g,""):""}_${modo}`;
  if(window.Android && Android.imprimir){ document.title=nome; Android.imprimir(nome); return; }
  // versão web: gera o PDF na página e entrega pelo recurso de downloads do Claude
  let dl=null; try{ dl = window.claude && claude.use ? await claude.use("downloads") : null; }catch(e){ dl=null; }
  if(!dl){ document.title=nome; try{ window.print(); }catch(e){} msgPDF("Se a janela de impressão não abrir, abra esta página no navegador e use Ctrl+P → Salvar como PDF."); return; }
  try{
    msgPDF("Gerando o PDF…");
    await carregarH2P();
    const alvo=$("#rel");
    const blob = await html2pdf().set({margin:[10,8,12,8], image:{type:"jpeg",quality:0.95}, html2canvas:{scale:2,useCORS:true,backgroundColor:"#ffffff"}, jsPDF:{unit:"mm",format:"a4",orientation:"portrait"}, pagebreak:{mode:["css","legacy"],avoid:[".passo",".rfig","tr",".msec h4"]}}).from(alvo).outputPdf("blob");
    msgPDF("Confirme o salvamento do arquivo…");
    await dl.save({filename:nome+".pdf", data:blob});
    msgPDF("PDF salvo ✓","ok");
  }catch(e){
    if(e&&e.code==="declined") msgPDF("Salvamento cancelado.");
    else if(e&&e.code==="rate_limited") msgPDF("Aguarde um instante e tente de novo.");
    else msgPDF((e&&e.message)||"Não foi possível gerar o PDF.","bad");
  }
}

/* ---------------- roteador ---------------- */
function render(keep){
  const h=(location.hash||"#home").slice(1).split("/");
  if(!keep) window.scrollTo(0,0);
  if(h[0]==="m"&&MATS[h[1]]) return telaMaterial(h[1]);
  if(h[0]==="in"&&MATS[h[1]]) return h[2]==="sapata"?telaEntradaSapata():h[2]==="pilar"?telaEntradaPilar(h[1]):telaEntradaViga(h[1]);
  if(h[0]==="res"&&MATS[h[1]]) return telaResultado(h[1],h[2]);
  if(h[0]==="passos"&&MATS[h[1]]) return telaPassos(h[1],h[2]);
  if(h[0]==="rel"&&MATS[h[1]]) return telaRelatorio(h[1],h[2],h[3]||"resumo");
  if(h[0]==="trel") return telaTrelica();
  if(h[0]==="trel-res") return telaTrelicaRes();
  if(h[0]==="trel-barra") return telaTrelicaBarra(+h[1]||0);
  if(h[0]==="perfis") return telaPerfis();
  if(h[0]==="normas") return telaNormas();
  if(h[0]==="empresa") return telaEmpresa(false);
  if(!(emp()||{}).ok) return telaEmpresa(true);
  telaHome();
}
window.addEventListener("hashchange",()=>render());
atualizarLogo();
render();
