"use strict";
/* HeGu Ações 1.2 — brapi como fonte principal (com chave), alertas de preço, carteira com preço médio e imposto,
   modo iniciante, aviso de atraso, comparação de dois ativos, proventos e calendário, tela cheia deitada,
   dados de fundos imobiliários e compartilhar imagem do gráfico. Carregado depois do script principal. */
const AND = window.Android || null;
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const nomeSym = s => s === "^BVSP" ? "IBOV" : prettySym(s);
const brl = v => "R$ " + fmt(v);
const dkey = t => { const d = new Date(t); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const dataBR = t => new Date(t).toLocaleDateString("pt-BR");
const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

/* ---------- 44: brapi como fonte principal quando há chave; Yahoo de reserva ---------- */
let ULT = null; // último resultado baixado (fonte e proventos)
const _fetchYahoo = fetchYahoo;
fetchYahoo = async function (sym, range, interval) { const r = await _fetchYahoo(sym, range, interval); r.src = "Yahoo"; return r; };
fetchQuote = async function (sym, range, interval) {
  const tok = lsGet("brapi", "").trim(); let r;
  if (isB3(sym) && tok) {
    try { r = await fetchBrapi(sym, range, interval); if (r.data.length < 30) throw new Error("histórico curto no plano da brapi"); r.src = "brapi.dev"; }
    catch (e) {
      try { r = await fetchYahoo(sym, range, interval); r.src = "Yahoo (reserva: a brapi falhou)"; }
      catch (e2) { throw new Error("brapi: " + e.message + " / Yahoo: " + e2.message); }
    }
  } else r = await fetchYahoo(sym, range, interval);
  ULT = { sym, src: r.src }; lsSet("src", r.src); return r;
};
const _setData = setData;
setData = function (sym, name, data, cur) {
  S.src = ULT && ULT.sym === sym ? ULT.src : (sym === "DEMO" || sym === "CSV" ? "" : lsGet("src", "Yahoo"));
  if (S.cmp) S.cmp.al = null;
  _setData(sym, name, data, cur);
  if (S.cmp && (S.cmp.range !== S.range || S.cmp.interval !== S.interval) && sym !== "DEMO" && sym !== "CSV") baixarCmp(S.cmp.sym, true);
  if (sym !== "DEMO" && sym !== "CSV" && ehFII()) pegarProventos(sym).then(() => { if (S.sym === sym && (S.current === "sum" || S.current === "prov")) show(S.current); }).catch(() => { });
};

/* ---------- 48: aviso de atraso e fonte ---------- */
const _updInfo = updInfo;
updInfo = function () {
  _updInfo();
  if (!S.sym || S.sym === "DEMO" || S.sym === "CSV") return;
  const cripto = /-(USD|BRL|EUR)$/.test(S.sym);
  $("isub").textContent += " · " + (S.src || "Yahoo") + (cripto ? "" : " · cotação com atraso de até 15 min");
};

/* ---------- 47: modo iniciante / completo ---------- */
if (!lsGet("modo", "")) lsSet("modo", lsGet("welcome", "") ? "completo" : "ini");
const BASICOS = ["sum", "prov", "ma", "rsi", "macd", "bb", "sr"];
const modoIni = () => lsGet("modo", "ini") === "ini";
BTN.splice(2, 0, ["prov", "Proventos", "dividendos"]);
buildSide = function () {
  const sd = $("side"), ini = modoIni(); let grp = null;
  const itens = BTN.filter(b => b[0] === "grp" || !ini || BASICOS.includes(b[0]));
  let h = `<div class="grp">Mercado</div><button class="ab sum" id="rkside"><b>▲▼</b><span>altas e quedas</span></button>`;
  itens.forEach((b, i) => {
    if (b[0] === "grp") { const prox = itens[i + 1]; if (prox && prox[0] !== "grp") h += `<div class="grp">${b[1]}</div>`; return; }
    h += `<button class="ab ${b[0] === "sum" ? "sum" : ""}" data-a="${b[0]}"><b>${b[1]}</b><span>${b[2]}</span></button>`;
  });
  h += `<button class="ab clr" id="clr"><b>Limpar</b><span>gráfico</span></button>`;
  h += `<button class="ab modo" id="modob"><b>${ini ? "Ver todas" : "Modo iniciante"}</b><span>${ini ? "17 análises" : "6 análises"}</span></button>`;
  sd.innerHTML = h;
  $("rkside").onclick = openRank;
  sd.querySelectorAll(".ab[data-a]").forEach(el => el.onclick = () => toggle(el.dataset.a));
  $("clr").onclick = () => { S.overlays.clear(); S.sub = null; S.mc = null; S.cross = null; draw(); show("sum"); };
  $("modob").onclick = () => trocarModo(!ini);
  syncBtns();
};
function trocarModo(ini) {
  lsSet("modo", ini ? "ini" : "completo");
  if (ini) {
    for (const k in A) { if (!BASICOS.includes(k)) { if (A[k].ov) S.overlays.delete(A[k].ov); if (A[k].sub && S.sub === A[k].sub) S.sub = null; } }
    if (!BASICOS.includes(S.current)) S.current = "sum"; S.mc = null;
  }
  buildSide(); draw(); if (S.data.length) show(S.current);
  toast(ini ? "Modo iniciante: as 6 análises mais usadas" : "Modo completo: todas as 17 análises", 2600);
}

/* ---------- 50 e 52: proventos e fundos imobiliários ---------- */
const PROV = {}; // sym -> {at, lista:[{t, v, pag, tipo}], fonte}
async function pegarProventos(sym, forcar) {
  const c = PROV[sym]; if (c && !forcar && Date.now() - c.at < 6 * 3600e3) return c;
  if (pegarProventos.busy[sym]) return pegarProventos.busy[sym];
  const p = (async () => {
    const tok = lsGet("brapi", "").trim(); let lista = null, fonte = "Yahoo";
    if (isB3(sym) && sym !== "^BVSP" && tok) {
      try {
        const t = sym.replace(/\.SA$/, "");
        const j = JSON.parse(await xhr(`https://brapi.dev/api/quote/${encodeURIComponent(t)}?dividends=true&token=${encodeURIComponent(tok)}`, 20000));
        const r = j.results && j.results[0], cd = r && r.dividendsData && r.dividendsData.cashDividends;
        if (cd && cd.length) {
          lista = cd.map(x => ({ t: Date.parse(x.lastDatePrior || x.approvedOn || x.paymentDate), pag: x.paymentDate ? Date.parse(x.paymentDate) : null, v: +x.rate, tipo: x.label || "" }))
            .filter(x => isFinite(x.t) && x.v > 0); fonte = "brapi.dev";
        }
      } catch (e) { }
    }
    if (!lista) {
      let txt, err;
      for (const h of ["https://query1.finance.yahoo.com", "https://query2.finance.yahoo.com"]) { try { txt = await xhr(`${h}/v8/finance/chart/${encodeURIComponent(sym)}?range=5y&interval=1mo&events=div`); break; } catch (e) { err = e; } }
      if (!txt) throw err;
      const j = JSON.parse(txt), r = j.chart && j.chart.result && j.chart.result[0], dv = r && r.events && r.events.dividends;
      lista = dv ? Object.values(dv).map(x => ({ t: x.date * 1000, v: +x.amount, pag: null, tipo: "" })).filter(x => x.v > 0) : [];
    }
    lista.sort((a, b) => b.t - a.t);
    return PROV[sym] = { at: Date.now(), lista, fonte };
  })();
  pegarProventos.busy[sym] = p;
  try { return await p; } finally { delete pegarProventos.busy[sym]; }
}
pegarProventos.busy = {};
function ehFII(sym, name) {
  sym = prettySym(sym || S.sym || ""); name = name == null ? S.name || "" : name;
  if (!/^[A-Z]{4}11$/.test(sym)) return false;
  if (/\bFII\b|FDO|FUNDO|IMOB|FIAGRO|FI-INFRA|INFRA/i.test(name)) return true;
  return carteiraOps().some(o => o.sym === sym && o.cls === "fii");
}
function resumoProv(sym) {
  const c = PROV[sym], p = S.data.length ? S.data[S.data.length - 1].c : null; if (!c) return null;
  const ano = Date.now() - 365 * 864e5, l12 = c.lista.filter(x => x.t >= ano), tot = l12.reduce((s, x) => s + x.v, 0);
  const meses = [...new Set(l12.map(x => new Date(x.t).getMonth()))].sort((a, b) => a - b);
  return { c, p, l12, tot, dy: p ? tot / p : null, meses, ult: c.lista[0] || null };
}
function liquidezMedia() { const d = S.data.slice(-21); return d.length ? d.reduce((s, k) => s + k.c * k.v, 0) / d.length : null; }
function htmlFII(r) {
  const liq = liquidezMedia(), d = S.data, i12 = d.findIndex(k => k.t >= Date.now() - 365 * 864e5), v12 = i12 >= 0 ? d[d.length - 1].c / d[i12].c - 1 : null;
  const ult = r.ult, dyUlt = ult && r.p ? ult.v / r.p : null;
  return `<h4>Fundo imobiliário</h4>` + kv([
    ["Último rendimento", ult ? `${brl(ult.v)} por cota (${dataBR(ult.t)})` : "—"],
    ["Rendimento do último mês", dyUlt != null ? pctu(dyUlt) + ` (≈ ${pctu(dyUlt * 12, 1)} ao ano)` : "—"],
    ["Dividend yield 12 meses", r.dy != null ? pctu(r.dy) : "—"],
    ["Média mensal 12 meses", r.l12.length ? brl(r.tot / 12) + " por cota" : "—"],
    ["Meses com pagamento", r.l12.length + " de 12"],
    ["Liquidez média diária", liq ? "R$ " + fmt(liq / 1e6, 1) + " milhões" : "—"],
    ["Variação da cota 12 m", v12 != null ? pct(v12) : "—"]
  ]) + `<p class="mini">Rendimento de FII para pessoa física costuma ser isento de IR (fundo com 100+ cotistas, cotas na bolsa). P/VP, vacância e inquilinos não vêm nas cotações gratuitas: veja o relatório gerencial do fundo. Pagamentos passados não garantem os futuros.</p>`;
}
A.prov = {
  t: "Proventos (dividendos, JCP e rendimentos)", run() {
    const sym = S.sym;
    if (sym === "DEMO" || sym === "CSV") return "<p>Proventos só aparecem para ativos carregados da internet.</p>";
    const r = resumoProv(sym);
    if (!r) { pegarProventos(sym).then(() => { if (S.sym === sym && S.current === "prov") show("prov"); }).catch(e => { if (S.sym === sym && S.current === "prov") $("sbody").innerHTML = "<p>Não consegui baixar os proventos agora (" + esc(e.message) + ").</p>"; }); return "<p>Baixando proventos...</p>"; }
    if (!r.c.lista.length) return `<p>Nenhum provento registrado para ${esc(prettySym(sym))} nos últimos anos (fonte ${r.c.fonte}).</p>`;
    const lin = r.c.lista.slice(0, 16).map(x => `<tr><td>${dataBR(x.t)}</td><td>${x.pag ? dataBR(x.pag) : "—"}</td><td>${esc(x.tipo || "")}</td><td>${fmt(x.v, 4).replace(/0{1,2}$/, "")}</td></tr>`).join("");
    return (ehFII() ? htmlFII(r) : "") +
      `<h4>Últimos 12 meses</h4>` + kv([["Total por ação/cota", brl(r.tot)], ["Dividend yield", r.dy != null ? pctu(r.dy) : "—"], ["Meses que pagou", r.meses.map(m => MESES[m]).join(", ") || "—"], ["Fonte", r.c.fonte]]) +
      `<h4>Histórico</h4><table class="tb"><tr><th>Data-com</th><th>Pagamento</th><th>Tipo</th><th>Valor</th></tr>${lin}</table>` +
      `<p class="mini">${r.c.fonte === "Yahoo" ? "O Yahoo informa a data em que a ação passa a ser negociada sem o direito (data ex), não a data de pagamento. Com a chave da brapi.dev aparecem as datas de pagamento." : "Datas e valores da brapi.dev."} Valores brutos (o JCP tem 15% de IR na fonte).</p>` +
      `<div class="row"><button class="btn" onclick="telaCalendario()">📅 Calendário da carteira e favoritos</button></div>` + disc;
  }
};
const _sumRun = A.sum.run;
A.sum.run = function () {
  let h = _sumRun.call(this);
  if (ehFII()) { const r = resumoProv(S.sym); h = (r ? htmlFII(r) : "<p class='mini'>Fundo imobiliário: baixando rendimentos...</p>") + h; }
  return h;
};
async function telaCalendario() {
  const ativos = [...new Set([...posicoes().map(p => p.sym), ...favList()])].filter(s => /^[A-Z]{4}\d{1,2}$/.test(s));
  if (!ativos.length) { modal(`<h3>Calendário de proventos</h3><p>Adicione ativos da B3 aos favoritos ou à carteira para ver o calendário.</p><div class="row"><button class="btn pri" onclick="closeModal()">OK</button></div>`); return; }
  modal(`<h3>Calendário de proventos</h3><p id="calst" class="mini">Baixando ${ativos.length} ativos...</p><div id="calb"></div>`);
  const res = {};
  await pool(ativos, 4, async s => { try { res[s] = await pegarProventos(normSym(s)); } catch (e) { } if ($("calst")) $("calst").textContent = "Baixando... " + Object.keys(res).length + "/" + ativos.length; });
  if (!$("calb")) return;
  const agora = Date.now(), ano = agora - 365 * 864e5, qtd = {}; posicoes().forEach(p => qtd[p.sym] = p.qtd);
  const futuros = [], recentes = [], prev = {};
  for (const s in res) {
    const l = res[s].lista;
    l.filter(x => (x.pag || 0) > agora).forEach(x => futuros.push({ s, x }));
    l.filter(x => x.t >= agora - 60 * 864e5).forEach(x => recentes.push({ s, x }));
    l.filter(x => x.t >= ano).forEach(x => { const m = new Date(x.t).getMonth(); (prev[m] = prev[m] || {})[s] = ((prev[m] || {})[s] || 0) + x.v; });
  }
  const val = (s, v) => qtd[s] ? ` · ${qtd[s]} × = <b>${brl(qtd[s] * v)}</b>` : "";
  let h = "";
  if (futuros.length) h += `<h4 style="color:var(--brand)">Pagamentos já anunciados</h4><div class="lst">${futuros.sort((a, b) => a.x.pag - b.x.pag).map(({ s, x }) => `<div><span><b>${s}</b> ${esc(x.tipo)} ${brl(x.v)}${val(s, x.v)}<br><span class="mini">paga em ${dataBR(x.pag)} · data-com ${dataBR(x.t)}</span></span></div>`).join("")}</div>`;
  if (recentes.length) h += `<h4 style="color:var(--brand)">Últimos 60 dias</h4><div class="lst">${recentes.sort((a, b) => b.x.t - a.x.t).map(({ s, x }) => `<div><span><b>${s}</b> ${brl(x.v)}${val(s, x.v)}<br><span class="mini">${x.pag ? "pagamento " + dataBR(x.pag) : "data ex " + dataBR(x.t)}</span></span></div>`).join("")}</div>`;
  const m0 = new Date().getMonth();
  const linhas = []; for (let k = 1; k <= 12; k++) { const m = (m0 + k) % 12, o = prev[m]; if (o) linhas.push(`<div><span><b>${MESES[m]}</b><br><span class="mini">${Object.keys(o).map(s => s + " ≈ " + brl(o[s]) + (qtd[s] ? " (" + brl(o[s] * qtd[s]) + ")" : "")).join(" · ")}</span></span></div>`); }
  h += `<h4 style="color:var(--brand)">Próximos 12 meses — previsão pelo histórico</h4>` + (linhas.length ? `<div class="lst">${linhas.join("")}</div>` : `<p class="mini">Sem pagamentos nos últimos 12 meses.</p>`) +
    `<p class="mini">A previsão repete os meses em que cada ativo pagou no último ano. A empresa pode mudar valores e datas. Entre parênteses, o total pelas quantidades da sua carteira.</p><div class="row"><button class="btn pri" onclick="closeModal()">Fechar</button></div>`;
  $("calst").textContent = Object.keys(res).length + " de " + ativos.length + " ativos baixados" + (Object.keys(res).length < ativos.length ? " (alguns falharam)" : "");
  $("calb").innerHTML = h;
}

/* ---------- 45: alertas de preço ---------- */
function alertasLer() { try { const j = JSON.parse(AND && AND.alertasLer ? AND.alertasLer() : lsGet("alertas", '{"lista":[]}')); j.lista = j.lista || []; return j; } catch (e) { return { lista: [] }; } }
function alertasSalvar(lista) {
  const j = JSON.stringify({ brapi: lsGet("brapi", "").trim(), lista });
  if (AND && AND.alertasSalvar) AND.alertasSalvar(j); else lsSet("alertas", j);
}
function telaAlertas(msg) {
  const L = alertasLer().lista, p = S.data.length && S.sym !== "DEMO" && S.sym !== "CSV" ? S.data[S.data.length - 1].c : null;
  const sug = p ? +(p * 1.05).toFixed(p < 10 ? 2 : 1) : "";
  const itens = L.map((a, i) => `<div><span><b>${esc(prettySym(a.sym))}</b> ${a.tipo === "acima" ? "acima de" : "abaixo de"} ${fmt(a.valor)}<br><span class="mini">${a.disparou ? "🔔 avisou em " + new Date(a.disparou).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) + " (" + fmt(a.preco) + ")" : "aguardando" + (a.ultimo ? " · último preço " + fmt(a.ultimo) + " às " + new Date(a.conferido).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : "")}</span></span>${a.disparou ? `<button class="ic" data-re="${i}">Reativar</button>` : ""}<button class="ic" data-rm="${i}">✕</button></div>`).join("");
  modal(`<h3>🔔 Alertas de preço</h3>${msg ? `<p style="color:var(--brand)">${msg}</p>` : ""}
    ${L.length ? `<div class="lst">${itens}</div>` : `<p class="mini">Nenhum alerta ainda.</p>`}
    <div class="g2"><div><label>Ativo</label><input id="alS" value="${esc(S.sym && S.sym !== "DEMO" && S.sym !== "CSV" ? prettySym(S.sym) : "")}" placeholder="PETR4" style="text-transform:uppercase"></div>
    <div><label>Quando passar</label><select id="alT"><option value="acima">acima de</option><option value="abaixo">abaixo de</option></select></div></div>
    <label>Valor${p ? " (agora " + fmt(p) + ")" : ""}</label><input id="alV" type="text" inputmode="decimal" step="0.01" value="${sug}">
    <p class="mini">No iPhone, o app confere os alertas enquanto está aberto, a cada 5 minutos, e avisa uma vez na tela. A cotação da B3 tem atraso de até 15 min. Precisa de internet.</p>
    <div class="row"><button class="btn" onclick="closeModal()">Fechar</button><button class="btn pri" id="alOk">Criar alerta</button></div>`);
  if (p) $("alT").value = "acima";
  $("alT").onchange = () => { if (p && S.sym && prettySym(S.sym) === $("alS").value.trim().toUpperCase()) $("alV").value = +(p * ($("alT").value === "acima" ? 1.05 : 0.95)).toFixed(p < 10 ? 2 : 1); };
  document.querySelectorAll("#mbox [data-rm]").forEach(b => b.onclick = () => { const l = alertasLer().lista; l.splice(+b.dataset.rm, 1); alertasSalvar(l); telaAlertas(); });
  document.querySelectorAll("#mbox [data-re]").forEach(b => b.onclick = () => { const l = alertasLer().lista, a = l[+b.dataset.re]; delete a.disparou; delete a.preco; alertasSalvar(l); telaAlertas("Alerta reativado"); });
  $("alOk").onclick = () => {
    const raw = $("alS").value.trim().toUpperCase(), v = parseFloat(String($("alV").value).replace(",", "."));
    if (!/^[\^A-Z0-9.=\-]{2,15}$/.test(raw)) { toast("Digite o código do ativo (ex.: PETR4)"); return; }
    if (!(v > 0)) { toast("Digite o valor do alerta"); return; }
    const l = alertasLer().lista; if (l.length >= 20) { toast("Máximo de 20 alertas"); return; }
    l.push({ id: Math.floor(Date.now() % 1e9), sym: normSym(raw), tipo: $("alT").value, valor: v, ativo: true, criado: Date.now() });
    alertasSalvar(l);
    if (AND && AND.notifPerm && !AND.notifPerm()) { AND.askNotifPerm(); }
    telaAlertas("Alerta criado para " + prettySym(normSym(raw)));
  };
}
window.onNotifPerm = ok => { if (!ok) toast("Sem permissão de notificação os alertas não aparecem.", 5000); };
window.abrirDoAlerta = sym => { if (sym) { closeModal(); $("sym").value = prettySym(sym); load(sym); } };

/* ---------- 46: carteira com preço médio e imposto do mês ---------- */
const CLASSES = { acao: "Ação / unit", fii: "Fundo imobiliário", etf: "ETF", bdr: "BDR" };
function carteiraOps() { try { const a = JSON.parse(lsGet("carteira", "[]")); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function carteiraSalvar(a) { lsSet("carteira", JSON.stringify(a)); }
function classePadrao(sym) {
  if (/3[2-5]$/.test(sym)) return "bdr"; if (!/11$/.test(sym)) return "acao";
  const nm = S.sym && prettySym(S.sym) === sym ? String(S.name || "") : "";
  if (/\bFII\b|FDO|FUNDO|IMOB|FIAGRO/i.test(nm)) return "fii"; if (/ETF|ISHARES|INDEX|ÍNDICE/i.test(nm)) return "etf"; if (nm) return "acao";
  return "fii";
}
function calcCarteira() {
  const ops = carteiraOps().slice().sort((a, b) => a.data < b.data ? -1 : a.data > b.data ? 1 : a.id - b.id);
  const pos = {}, meses = {}, avisos = [];
  for (const o of ops) {
    const p = pos[o.sym] || (pos[o.sym] = { sym: o.sym, cls: o.cls, qtd: 0, custo: 0 }); p.cls = o.cls;
    if (o.tipo === "C") { p.custo += o.qtd * o.preco + (o.custos || 0); p.qtd += o.qtd; continue; }
    if (o.qtd > p.qtd + 1e-9) { avisos.push(`Venda de ${o.qtd} ${o.sym} em ${o.data.split("-").reverse().join("/")} maior que a quantidade em carteira (${p.qtd}). Confira os lançamentos.`); }
    const q = Math.min(o.qtd, p.qtd), pm = p.qtd ? p.custo / p.qtd : 0;
    const venda = q * o.preco - (o.custos || 0) * (o.qtd ? q / o.qtd : 0), lucro = venda - pm * q;
    p.custo -= pm * q; p.qtd -= q; if (p.qtd < 1e-9) { p.qtd = 0; p.custo = 0; }
    const m = o.data.slice(0, 7), M_ = meses[m] || (meses[m] = { m, vendasAcao: 0, lAcao: 0, lOutros: 0, lFii: 0, vendas: 0 });
    M_.vendas += q * o.preco;
    if (o.cls === "acao") { M_.vendasAcao += q * o.preco; M_.lAcao += lucro; } else if (o.cls === "fii") M_.lFii += lucro; else M_.lOutros += lucro;
  }
  let prejC = 0, prejF = 0, acum = 0; const lista = Object.values(meses).sort((a, b) => a.m < b.m ? -1 : 1);
  for (const M_ of lista) {
    M_.isento = M_.vendasAcao <= 20000 && M_.lAcao > 0;
    let base = (M_.isento ? 0 : M_.lAcao) + M_.lOutros;
    if (base > 0) { const c = Math.min(base, prejC); base -= c; prejC -= c; M_.impC = base * 0.15; } else { prejC += -base; M_.impC = 0; }
    let bf = M_.lFii;
    if (bf > 0) { const c = Math.min(bf, prejF); bf -= c; prejF -= c; M_.impF = bf * 0.20; } else { prejF += -bf; M_.impF = 0; }
    M_.prejC = prejC; M_.prejF = prejF;
    const tot = M_.impC + M_.impF + acum;
    if (tot > 0 && tot < 10) { M_.darf = 0; acum = tot; M_.acum = tot; } else { M_.darf = tot; acum = 0; }
    const [y, mm] = M_.m.split("-").map(Number), d = new Date(y, mm + 1, 0); while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() - 1); M_.venc = d.getTime();
  }
  return { pos: Object.values(pos).filter(p => p.qtd > 0), meses: lista.reverse(), avisos, prejC, prejF };
}
function posicoes() { try { return calcCarteira().pos; } catch (e) { return []; } }
function telaCarteira(aba) {
  aba = aba || "pos"; const r = calcCarteira(), pr = JSON.parse(lsGet("cartPrecos", "{}") || "{}");
  let h = `<h3>💼 Minha carteira</h3><div class="row" style="justify-content:flex-start;margin-top:0">${[["pos", "Posição"], ["ir", "Imposto do mês"], ["ops", "Lançamentos"]].map(([k, t]) => `<span class="chip ${aba === k ? "on" : ""}" data-ab="${k}">${t}</span>`).join("")}</div>`;
  if (r.avisos.length) h += `<p style="color:var(--or);font-size:12px">${r.avisos.map(esc).join("<br>")}</p>`;
  if (aba === "pos") {
    let tc = 0, tv = 0, faltou = false;
    const lin = r.pos.map(p => { const pm = p.custo / p.qtd, at = pr.p && pr.p[p.sym]; tc += p.custo; if (at) tv += at * p.qtd; else faltou = true;
      return `<tr><td><b>${p.sym}</b><br><span class="mini">${CLASSES[p.cls] || ""}</span></td><td>${fmt(p.qtd, 0)}</td><td>${fmt(pm)}</td><td>${at ? fmt(at) + `<br><span class="${at >= pm ? "up" : "dn"}">${pct(at / pm - 1, 1)}</span>` : "—"}</td></tr>`; }).join("");
    h += r.pos.length ? `<table class="tb"><tr><th>Ativo</th><th>Qtd</th><th>Preço médio</th><th>Agora</th></tr>${lin}</table>` + kv([["Custo total", brl(tc)], ["Valor de mercado", faltou ? "—" : brl(tv)], ["Resultado", faltou ? "toque em Atualizar" : `<span class="${tv >= tc ? "up" : "dn"}">${brl(tv - tc)} (${pct(tv / tc - 1, 1)})</span>`]]) +
      `<p class="mini">${pr.at ? "Cotações de " + new Date(pr.at).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) + ", com atraso de até 15 min." : ""} O preço médio inclui corretagem e taxas lançadas nas compras.</p>`
      : `<p class="mini">Lance suas compras e vendas em “Lançamentos” para ver preço médio, resultado e o imposto de cada mês.</p>`;
    h += `<div class="row"><button class="btn" onclick="closeModal()">Fechar</button>${r.pos.length ? `<button class="btn" id="cpAt">⟳ Atualizar cotações</button>` : ""}<button class="btn pri" id="cpNovo">+ Lançar operação</button></div>`;
  } else if (aba === "ir") {
    h += r.meses.length ? `<table class="tb"><tr><th>Mês</th><th>Vendas</th><th>Lucro</th><th>DARF</th></tr>${r.meses.map(m => { const l = m.lAcao + m.lOutros + m.lFii, atual = m.m === new Date().toISOString().slice(0, 7);
      return `<tr><td>${MESES[+m.m.slice(5) - 1]}/${m.m.slice(2, 4)}${atual ? "<br><span class='mini'>parcial</span>" : ""}</td><td>${fmt(m.vendas, 0)}</td><td class="${l >= 0 ? "up" : "dn"}">${fmt(l)}${m.isento ? "<br><span class='mini'>ações isentas</span>" : ""}</td><td>${m.darf ? "<b>" + fmt(m.darf) + "</b><br><span class='mini'>até " + dataBR(m.venc) + "</span>" : m.acum ? "<span class='mini'>" + fmt(m.acum) + " fica p/ o mês seguinte</span>" : "—"}</td></tr>`; }).join("")}</table>` +
      kv([["Prejuízo a compensar — ações, ETF, BDR", brl(r.prejC)], ["Prejuízo a compensar — FII", brl(r.prejF)]])
      : `<p class="mini">Sem vendas lançadas.</p>`;
    h += `<p class="mini" style="line-height:1.45">Regras usadas (operações comuns, não day trade): ações com vendas até R$ 20 mil no mês têm lucro isento; acima disso, 15%. ETF e BDR: 15% sem isenção. FII: 20% sem isenção. Prejuízos são compensados com lucros futuros do mesmo grupo. DARF código 6015, até o último dia útil do mês seguinte (feriados não contados); valor abaixo de R$ 10 soma com o mês seguinte. O 0,005% retido na fonte (“dedo-duro”) pode ser abatido e não está no cálculo. É uma estimativa: confira com um contador ou o programa da Receita.</p><div class="row"><button class="btn pri" onclick="closeModal()">Fechar</button></div>`;
  } else {
    const ops = carteiraOps().slice().sort((a, b) => a.data > b.data ? -1 : 1);
    h += ops.length ? `<div class="lst">${ops.map(o => `<div><span><b>${o.tipo === "C" ? "Compra" : "Venda"} ${o.sym}</b> ${fmt(o.qtd, 0)} × ${fmt(o.preco)}<br><span class="mini">${o.data.split("-").reverse().join("/")} · ${CLASSES[o.cls]}${o.custos ? " · custos " + fmt(o.custos) : ""}</span></span><button class="ic" data-ed="${o.id}">✎</button></div>`).join("")}</div>` : `<p class="mini">Nenhuma operação lançada.</p>`;
    h += `<p class="mini">Os dados ficam só neste celular. Se desinstalar o app, eles se perdem: use “Copiar backup” e guarde o texto.</p><div class="row"><button class="btn" id="cpBk">Copiar backup</button><button class="btn" id="cpRs">Restaurar</button><button class="btn pri" id="cpNovo">+ Lançar operação</button></div>`;
  }
  modal(h);
  document.querySelectorAll("#mbox [data-ab]").forEach(b => b.onclick = () => telaCarteira(b.dataset.ab));
  document.querySelectorAll("#mbox [data-ed]").forEach(b => b.onclick = () => editarOp(carteiraOps().find(o => String(o.id) === b.dataset.ed)));
  if ($("cpNovo")) $("cpNovo").onclick = () => editarOp(null);
  if ($("cpAt")) $("cpAt").onclick = async () => {
    $("cpAt").textContent = "Baixando..."; const syms = r.pos.map(p => p.sym), out = {};
    try { for (let i = 0; i < syms.length; i += 10) { const b = await sparkBatch(syms.slice(i, i + 10)); for (const s in b) out[s] = b[s].c[b[s].c.length - 1]; } } catch (e) { }
    if (!Object.keys(out).length) { toast("Não consegui baixar as cotações agora"); telaCarteira("pos"); return; }
    lsSet("cartPrecos", JSON.stringify({ at: Date.now(), p: out })); telaCarteira("pos");
  };
  if ($("cpBk")) $("cpBk").onclick = () => { const t = lsGet("carteira", "[]"); if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => toast("Backup copiado: cole num e-mail ou nota"), () => toast("Não consegui copiar")); else toast("Não consegui copiar"); };
  if ($("cpRs")) $("cpRs").onclick = () => { modal(`<h3>Restaurar carteira</h3><p class="mini">Cole o texto do backup. Os lançamentos atuais serão substituídos.</p><textarea id="rsT"></textarea><div class="row"><button class="btn" onclick="telaCarteira('ops')">Cancelar</button><button class="btn pri" id="rsOk">Restaurar</button></div>`);
    $("rsOk").onclick = () => { try { const a = JSON.parse($("rsT").value); if (!Array.isArray(a) || a.some(o => !o.sym || !o.data || !(o.qtd > 0))) throw 0; carteiraSalvar(a); toast(a.length + " lançamentos restaurados"); telaCarteira("pos"); } catch (e) { toast("Texto de backup inválido"); } }; };
}
function editarOp(o) {
  const novo = !o; const hoje = dkey(Date.now());
  o = o || { tipo: "C", sym: S.sym && S.sym !== "DEMO" && S.sym !== "CSV" && isB3(S.sym) ? prettySym(S.sym) : "", data: hoje, qtd: "", preco: S.data.length && isB3(S.sym) ? +S.data[S.data.length - 1].c.toFixed(2) : "", custos: "" };
  if (!o.cls) o.cls = o.sym ? classePadrao(o.sym) : "acao";
  modal(`<h3>${novo ? "Lançar operação" : "Editar operação"}</h3>
    <div class="g2"><div><label>Tipo</label><select id="opT"><option value="C">Compra</option><option value="V">Venda</option></select></div><div><label>Data</label><input id="opD" type="date" value="${o.data}" max="${hoje}"></div></div>
    <div class="g2"><div><label>Ativo (B3)</label><input id="opS" value="${esc(o.sym)}" placeholder="PETR4" style="text-transform:uppercase"></div><div><label>Classe</label><select id="opC">${Object.keys(CLASSES).map(k => `<option value="${k}">${CLASSES[k]}</option>`).join("")}</select></div></div>
    <div class="g2"><div><label>Quantidade</label><input id="opQ" type="number" inputmode="numeric" min="1" step="1" value="${o.qtd}"></div><div><label>Preço unitário (R$)</label><input id="opP" type="text" inputmode="decimal" step="0.01" value="${o.preco}"></div></div>
    <label>Corretagem e taxas da nota (R$, opcional)</label><input id="opX" type="text" inputmode="decimal" step="0.01" value="${o.custos || ""}">
    <p class="mini">Ações que terminam em 11 podem ser FII, ETF ou unit: confira a classe. Day trade (compra e venda no mesmo dia) tem outra regra de imposto e não entra no cálculo.</p>
    <div class="row">${novo ? "" : `<button class="btn" id="opDel" style="color:var(--dn)">Excluir</button>`}<button class="btn" onclick="telaCarteira('ops')">Cancelar</button><button class="btn pri" id="opOk">Salvar</button></div>`);
  $("opT").value = o.tipo; $("opC").value = o.cls;
  $("opS").onchange = () => { const s = $("opS").value.trim().toUpperCase(); if (s) $("opC").value = classePadrao(s); };
  $("opOk").onclick = () => {
    const s = $("opS").value.trim().toUpperCase().replace(/\.SA$/, ""), q = Math.round(+$("opQ").value), p = parseFloat(String($("opP").value).replace(",", ".")), x = parseFloat(String($("opX").value || "0").replace(",", ".")) || 0, d = $("opD").value;
    if (!/^[A-Z]{4}\d{1,2}F?$/.test(s)) { toast("Use o código da B3 (ex.: PETR4, HGLG11)"); return; }
    if (!(q > 0)) { toast("Quantidade inválida"); return; } if (!(p > 0)) { toast("Preço inválido"); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || d > hoje) { toast("Data inválida"); return; }
    const a = carteiraOps(), reg = { id: novo ? Date.now() : o.id, tipo: $("opT").value, sym: s.replace(/F$/, ""), cls: $("opC").value, data: d, qtd: q, preco: p, custos: x };
    if (novo) a.push(reg); else a.splice(a.findIndex(z => z.id === o.id), 1, reg);
    carteiraSalvar(a); toast("Operação salva"); telaCarteira(reg.tipo === "V" ? "ir" : "pos");
  };
  if ($("opDel")) $("opDel").onclick = () => { if (!confirm("Excluir esta operação?")) return; carteiraSalvar(carteiraOps().filter(z => z.id !== o.id)); telaCarteira("ops"); };
}

/* ---------- 49: comparar dois ativos ---------- */
async function baixarCmp(raw, silencioso) {
  const sym = normSym(raw); if (!S.data.length || S.sym === "DEMO" || S.sym === "CSV") { toast("Carregue um ativo da internet primeiro"); return; }
  if (sym === S.sym) { toast("Escolha um ativo diferente do atual"); return; }
  $("loading").style.display = "flex";
  try {
    const r = await fetchYahoo(sym, S.range, S.interval);
    const mp = new Map(); r.data.forEach(k => mp.set(dkey(k.t), k.c));
    S.cmp = { sym, name: r.name, mp, range: S.range, interval: S.interval, al: null };
    document.body.classList.add("cmp"); S.cross = null; draw(); show("cmp");
  } catch (e) { if (!silencioso) toast("Não consegui carregar " + prettySym(sym) + ": " + e.message, 4000); else sairCmp(); }
  $("loading").style.display = "none";
}
function alinharCmp() {
  if (!S.cmp) return null; if (S.cmp.al && S.cmp.al.n === S.data.length) return S.cmp.al.a;
  let ult = null; const a = S.data.map(k => { const v = S.cmp.mp.get(dkey(k.t)); if (v != null) ult = v; return v != null ? v : ult; });
  S.cmp.al = { n: S.data.length, a }; return a;
}
function sairCmp() { S.cmp = null; document.body.classList.remove("cmp"); draw(); if (S.current === "cmp") show("sum"); }
function telaComparar() {
  modal(`<h3>⇄ Comparar com outro ativo</h3><p class="mini">As duas linhas começam do zero no início da área visível e mostram quanto cada um subiu ou caiu (%).</p>
    <label>Comparar ${esc(prettySym(S.sym))} com</label><input id="cmS" placeholder="IBOV, VALE3, BOVA11..." style="text-transform:uppercase" value="${S.sym === "^BVSP" ? "" : "IBOV"}">
    <div class="row">${S.cmp ? `<button class="btn" id="cmOff">Parar de comparar</button>` : ""}<button class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri" id="cmOk">Comparar</button></div>`);
  $("cmOk").onclick = () => { const v = $("cmS").value.trim(); if (!v) { toast("Digite um código"); return; } closeModal(); baixarCmp(v); };
  if ($("cmOff")) $("cmOff").onclick = () => { closeModal(); sairCmp(); };
}
function serieRet(arr, s, e) { const r = []; for (let i = s + 1; i <= e; i++) if (arr[i] != null && arr[i - 1] != null) r.push(Math.log(arr[i] / arr[i - 1])); return r; }
function maxDD(arr, s, e) { let pk = -Infinity, dd = 0; for (let i = s; i <= e; i++) { if (arr[i] == null) continue; pk = Math.max(pk, arr[i]); dd = Math.min(dd, arr[i] / pk - 1); } return dd; }
A.cmp = {
  t: "Comparação", run() {
    const b = alinharCmp(); if (!b) return "<p>Toque em ⇄ Comparar.</p>";
    const [s0, e] = visRange(); let s = s0; while (s < e && b[s] == null) s++;
    const a = I.c, ra = serieRet(a, s, e), rb = [], ra2 = [];
    for (let i = s + 1; i <= e; i++) if (b[i] != null && b[i - 1] != null) { rb.push(Math.log(b[i] / b[i - 1])); ra2.push(Math.log(a[i] / a[i - 1])); }
    const ma = M.mean(ra2), mb = M.mean(rb); let cov = 0, va = 0, vb = 0; for (let i = 0; i < rb.length; i++) { cov += (ra2[i] - ma) * (rb[i] - mb); va += (ra2[i] - ma) ** 2; vb += (rb[i] - mb) ** 2; }
    const corr = cov / Math.sqrt(va * vb), beta = cov / vb, P = per();
    const na = nomeSym(S.sym), nb = nomeSym(S.cmp.sym), reta = a[e] / a[s] - 1, retb = b[e] / b[s] - 1;
    const linha = (n, r, arr, rr) => [n, `${pct(r)} · vol. ${pctu(M.sd(rr) * Math.sqrt(P), 1)} a.a. · queda máx. ${pct(maxDD(arr, s, e), 1)}`];
    return `<p>De ${dataBR(S.data[s].t)} a ${dataBR(S.data[e].t)} (área visível do gráfico):</p>` +
      kv([linha(na, reta, a, ra), linha(nb, retb, b, rb), ["Diferença", pct(reta - retb)], ["Correlação", isFinite(corr) ? fmt(corr) : "—"], ["Beta de " + na + " contra " + nb, isFinite(beta) ? fmt(beta) : "—"]]) +
      `<p>${reta > retb ? `<b>${esc(na)}</b> foi melhor que <b>${esc(nb)}</b>` : `<b>${esc(nb)}</b> foi melhor que <b>${esc(na)}</b>`} no período, por ${pctu(Math.abs(reta - retb), 1)}. ` +
      (isFinite(corr) ? (corr > 0.7 ? "Os dois andam muito juntos." : corr > 0.3 ? "Andam parecido em parte do tempo." : corr > -0.3 ? "Quase não têm relação no dia a dia." : "Costumam andar em direções opostas.") : "") +
      (isFinite(beta) ? ` Beta ${fmt(beta)}: quando ${esc(nb)} varia 1%, ${esc(na)} variou em média ${fmt(beta, 2)}%.` : "") + `</p>` +
      `<p class="mini">Proventos não incluídos (só a variação do preço). Arraste ou dê zoom para escolher o período.</p>` + disc;
  }
};
const _draw = draw;
draw = function () {
  const b = S.cmp && S.data.length ? alinharCmp() : null;
  if (!b) return _draw();
  ctx.clearRect(0, 0, W, H); const d = S.data;
  const [s0, e] = visRange(); let s = s0; while (s < e && b[s] == null) s++;
  const AX = 56, slots = (e - s0 + 1) + 2, cw = (W - AX - 4) / slots, top = 40, bot = H - 20;
  const ra = i => d[i].c / d[s].c - 1, rb = i => b[i] == null ? null : b[i] / b[s] - 1;
  let lo = 0, hi = 0; for (let i = s; i <= e; i++) { lo = Math.min(lo, ra(i), rb(i) ?? 0); hi = Math.max(hi, ra(i), rb(i) ?? 0); }
  const pd = (hi - lo) * 0.08 || 0.01; lo -= pd; hi += pd;
  const y = v => top + (hi - v) / (hi - lo) * (bot - top);
  geo = { s: s0, e, cw, AX, top, mainB: bot, subH: 0, x: i => (i - s0 + 0.5) * cw + 2, y, yi: py => hi - (py - top) / (bot - top) * (hi - lo), lo, hi };
  ctx.font = "10.5px system-ui"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; const st = niceStep(hi - lo, 5);
  for (let v = Math.ceil(lo / st) * st; v <= hi; v += st) { const yy = Math.round(y(v)) + .5; ctx.strokeStyle = Math.abs(v) < st / 2 ? "#3a4a63" : C.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W - AX, yy); ctx.stroke(); ctx.fillStyle = C.txt; ctx.fillText(pct(v, 0), W - AX + 4, yy); }
  ctx.textAlign = "center"; ctx.textBaseline = "top"; const every = Math.max(1, Math.ceil(70 / cw));
  for (let i = s0; i <= e; i += every) { const xx = geo.x(i); ctx.fillStyle = C.txt; ctx.fillText(new Date(d[i].t).toLocaleDateString("pt-BR", e - s0 > 200 ? { month: "short", year: "2-digit" } : { day: "2-digit", month: "2-digit" }), xx, bot + 3); }
  const linha = (f, col) => { ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); let ok = false; for (let i = s; i <= e; i++) { const v = f(i); if (v == null) { ok = false; continue; } ok ? ctx.lineTo(geo.x(i), y(v)) : ctx.moveTo(geo.x(i), y(v)); ok = true; } ctx.stroke(); };
  linha(rb, C.or); linha(ra, "#4fc3f7");
  ctx.font = "bold 12px system-ui"; ctx.textAlign = "left"; ctx.textBaseline = "top";
  ctx.fillStyle = "#4fc3f7"; ctx.fillText("━ " + nomeSym(S.sym) + " " + pct(ra(e), 1), 8, 12);
  ctx.fillStyle = C.or; ctx.fillText("━ " + nomeSym(S.cmp.sym) + " " + pct(rb(e) ?? 0, 1), 8 + ctx.measureText("━ " + nomeSym(S.sym) + " " + pct(ra(e), 1)).width + 18, 12);
  if (S.cross != null && S.cross >= s && S.cross <= e) {
    const i = S.cross, xx = geo.x(i); ctx.strokeStyle = "rgba(230,237,243,.45)"; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(xx, top); ctx.lineTo(xx, bot); ctx.stroke(); ctx.setLineDash([]);
    const t = [dataBR(d[i].t), nomeSym(S.sym) + " " + pct(ra(i), 1), nomeSym(S.cmp.sym) + " " + pct(rb(i) ?? 0, 1)];
    ctx.font = "11px system-ui"; const bw = Math.max(...t.map(l => ctx.measureText(l).width)) + 14; let bx = xx + 10; if (bx + bw > W - AX) bx = xx - bw - 10;
    ctx.fillStyle = "rgba(18,27,44,.95)"; ctx.fillRect(bx, top + 4, bw, t.length * 15 + 8); ctx.fillStyle = C.wh; t.forEach((l, k) => ctx.fillText(l, bx + 7, top + 8 + k * 15));
  }
};

/* ---------- 51: gráfico em tela cheia deitado ---------- */
function telaCheia(on) {
  document.body.classList.toggle("fs", on);
  if (AND && AND.telaCheia) AND.telaCheia(on);
  else if (on && document.documentElement.requestFullscreen) { document.documentElement.requestFullscreen().catch(() => { }); try { screen.orientation.lock("landscape").catch(() => { }); } catch (e) { } }
  else if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => { });
  setTimeout(resize, 120); setTimeout(resize, 500);
  if (on) toast("Arraste para mover e use dois dedos para o zoom", 2200);
}
$("fsb").onclick = () => { if (!S.data.length) { toast("Carregue um ativo primeiro"); return; } telaCheia(true); };
$("fsx").onclick = () => telaCheia(false);
$("cmpb").onclick = () => { if (!S.data.length || S.sym === "DEMO" || S.sym === "CSV") { toast("Carregue um ativo da internet primeiro"); return; } telaComparar(); };
$("cmpx").onclick = sairCmp;

/* ---------- 53: compartilhar imagem do gráfico com a análise ---------- */
function quebrar(c, txt, larg) { const out = []; for (const par of txt.split("\n")) { let l = ""; for (const w of par.split(/\s+/)) { if (!w) continue; const t = l ? l + " " + w : w; if (c.measureText(t).width > larg && l) { out.push(l); l = w; } else l = t; } if (l) out.push(l); } return out; }
function compartilhar() {
  if (!S.data.length) { toast("Carregue um ativo primeiro"); return; }
  try {
    const k = DPR, w = cv.width, cab = Math.round(52 * k), pad = Math.round(12 * k);
    const im = document.createElement("canvas"), c = im.getContext("2d");
    c.font = `${Math.round(13 * k)}px system-ui`;
    const titulo = $("stitle").textContent, corpo = ($("sbody").innerText || "").replace(/Análise estatística\/educacional[\s\S]*$/, "").replace(/\n{2,}/g, "\n").trim();
    let linhas = quebrar(c, corpo, w - 2 * pad).slice(0, 9); if (linhas.length === 9) linhas[8] += " …";
    const lh = Math.round(18 * k), rod = Math.round(44 * k);
    im.width = w; im.height = cab + cv.height + pad + Math.round(22 * k) + linhas.length * lh + rod;
    c.fillStyle = "#0b1220"; c.fillRect(0, 0, im.width, im.height);
    const L = S.data[S.data.length - 1], P = S.data[S.data.length - 2] || L, ch = L.c / P.c - 1;
    c.textBaseline = "top"; c.fillStyle = "#e6edf3"; c.font = `bold ${Math.round(18 * k)}px system-ui`; c.fillText(nomeSym(S.sym) + "  " + fmt(L.c), pad, pad);
    const lw = c.measureText(nomeSym(S.sym) + "  " + fmt(L.c) + "  ").width; c.fillStyle = ch >= 0 ? "#26a69a" : "#e53935"; c.font = `bold ${Math.round(14 * k)}px system-ui`; c.fillText(pct(ch), pad + lw, pad + 3 * k);
    c.fillStyle = "#8b98a8"; c.font = `${Math.round(11 * k)}px system-ui`; c.fillText(String(S.name || "").slice(0, 60) + " · " + dataBR(L.t), pad, pad + 24 * k);
    c.drawImage(cv, 0, cab);
    let yy = cab + cv.height + pad; c.fillStyle = "#4fc3f7"; c.font = `bold ${Math.round(14 * k)}px system-ui`; c.fillText(titulo, pad, yy); yy += Math.round(22 * k);
    c.fillStyle = "#c9d6e3"; c.font = `${Math.round(13 * k)}px system-ui`; linhas.forEach(l => { c.fillText(l, pad, yy); yy += lh; });
    c.fillStyle = "#8b98a8"; c.font = `${Math.round(10.5 * k)}px system-ui`;
    c.fillText("Análise estatística sobre o passado, para estudo. Não é recomendação de investimento.", pad, im.height - rod + 6 * k);
    c.fillStyle = "#4fc3f7"; c.fillText("Feito com o HeGu Ações · HeGu Apps", pad, im.height - rod + 22 * k);
    const url = im.toDataURL("image/png"), texto = titulo + "\nAnálise estatística, não é recomendação de investimento.\nFeito com o HeGu Ações";
    if (AND && AND.compartilharImagem) { if (!AND.compartilharImagem(url, texto)) toast("Não consegui compartilhar"); }
    else { const a = document.createElement("a"); a.href = url; a.download = "hegu-acoes-" + prettySym(S.sym) + ".png"; a.click(); }
  } catch (e) { toast("Não consegui montar a imagem: " + e.message); }
}
$("shr").onclick = compartilhar;

/* ---------- Menu, configurações e voltar ---------- */
$("more").onclick = () => {
  const ns = alertasLer().lista.filter(a => !a.disparou).length, pos = posicoes().length;
  modal(`<h3>Menu</h3>
  <div class="row" style="justify-content:stretch;flex-direction:column">
  <button class="btn" id="m_fav">★ ${favList().includes(prettySym(S.sym)) ? "Remover" : "Adicionar"} ${prettySym(S.sym) || "ativo"} dos favoritos</button>
  <button class="btn" id="m_al">🔔 Alertas de preço${ns ? " (" + ns + ")" : ""}</button>
  <button class="btn" id="m_cart">💼 Carteira e imposto${pos ? " (" + pos + ")" : ""}</button>
  <button class="btn" id="m_cal">📅 Calendário de proventos</button>
  <button class="btn" id="m_cmp">⇄ Comparar com outro ativo</button>
  <button class="btn" id="m_shr">⤴ Compartilhar gráfico e análise</button>
  <button class="btn" id="m_demo">Dados de demonstração (offline)</button>
  <button class="btn" id="m_csv">Colar dados CSV</button>
  <button class="btn" id="m_cfg">Configurações</button>
  <button class="btn" id="m_help">Como usar</button>
  <button class="btn" id="m_about">Sobre o HeGu Ações</button>
  <button class="btn" onclick="closeModal()">Fechar</button></div>
  <div class="foot">HeGu Apps — Aplicativos para festas, família e seu negócio</div>`);
  bindMenu();
  $("m_al").onclick = () => telaAlertas();
  $("m_cart").onclick = () => telaCarteira("pos");
  $("m_cal").onclick = () => telaCalendario();
  $("m_cmp").onclick = () => { if (!S.data.length || S.sym === "DEMO" || S.sym === "CSV") { toast("Carregue um ativo da internet primeiro"); return; } telaComparar(); };
  $("m_shr").onclick = () => { closeModal(); compartilhar(); };
  $("m_cfg").onclick = () => {
    modal(`<h3>Configurações</h3>
    <label>Análises na barra lateral</label><select id="cfmd"><option value="ini">Modo iniciante (6 mais usadas + proventos)</option><option value="completo">Modo completo (todas as 17)</option></select>
    <label>Taxa livre de risco — CDI/Selic (% a.a.) para Sharpe/Sortino</label><input id="cfrf" type="number" step="0.1" value="${S.rf}">
    <label>Horizonte da projeção Monte Carlo (períodos)</label><input id="cfhz" type="number" min="5" max="252" value="${S.horizon}">
    <label>Chave (token) da brapi.dev — opcional</label><input id="cfbr" type="text" autocomplete="off" spellcheck="false" placeholder="cole aqui o seu token" value="${esc(lsGet("brapi", ""))}">
    <p class="mini" style="line-height:1.4;margin:6px 0 0">Sem chave, as cotações vêm do Yahoo Finance (serviço gratuito, não oficial, que pode mudar sem aviso). Com a sua chave, a <b>brapi.dev</b> (serviço brasileiro) vira a fonte principal das ações da B3 e mostra as datas de pagamento dos proventos; o Yahoo fica de reserva. Para conseguir: crie uma conta grátis no site brapi.dev, entre no painel e copie o token. O plano grátis pode limitar o período de histórico.</p>
    <div class="row"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri" id="cfok">Salvar</button></div>`);
    $("cfmd").value = modoIni() ? "ini" : "completo";
    $("cfok").onclick = () => {
      S.rf = parseFloat($("cfrf").value) || 0; S.horizon = Math.max(5, Math.min(252, parseInt($("cfhz").value) || 21)); lsSet("rf", S.rf); lsSet("hz", S.horizon);
      const tokAnt = lsGet("brapi", ""); lsSet("brapi", $("cfbr").value.trim());
      if (tokAnt !== lsGet("brapi", "")) { alertasSalvar(alertasLer().lista); for (const k in PROV) delete PROV[k]; }
      if (S.overlays.has("mc")) runMC(); closeModal();
      if (($("cfmd") ? $("cfmd").value : "ini") === "ini" !== modoIni()) trocarModo(!modoIni()); else { draw(); show(S.current); }
    };
  };
  $("m_help").onclick = () => modal(`<h3>Como usar</h3><p style="font-size:13px;line-height:1.5">• Digite o código (PETR4, VALE3, IBOV, AAPL, BTC-USD) e toque <b>Carregar</b>. Ativos da B3 recebem “.SA” automaticamente. A cotação da B3 tem <b>atraso de até 15 minutos</b>.<br>
  • <b>Gráfico</b>: arraste para mover, pinça para zoom, toque num candle para ver valores, toque duplo para resetar. <b>⛶ Tela cheia</b> deita o celular e esconde o resto.<br>
  • <b>Botões laterais</b>: ligam/desligam o indicador e mostram a explicação embaixo. O modo iniciante mostra 6 análises; “Ver todas” mostra as 17.<br>
  • <b>Proventos</b>: dividendos, JCP e rendimentos de FII, com dividend yield. Para fundos imobiliários o Resumo mostra rendimento, DY e liquidez.<br>
  • <b>⇄ Comparar</b>: duas linhas em % no mesmo gráfico, com correlação e beta.<br>
  • ⋮ → <b>Alertas de preço</b>: avisa por notificação quando o ativo passar do valor (confere a cada 30 min, mais ou menos).<br>
  • ⋮ → <b>Carteira</b>: lance compras e vendas para ver preço médio, resultado e o DARF estimado de cada mês.<br>
  • ⤴ no painel: compartilha a imagem do gráfico com a análise.<br>
  • As análises são estatísticas sobre o passado, para estudo — não são recomendação de investimento.</p><div class="row"><button class="btn pri" onclick="closeModal()">OK</button></div>`);
};
const _back = window.heguBack;
window.heguBack = function () {
  if ($("modal").classList.contains("show")) { closeModal(); return true; }
  if (document.body.classList.contains("fs")) { telaCheia(false); return true; }
  if (S.cmp) { sairCmp(); return true; }
  return _back();
};
window.onResumeApp = function () { if ($("modal").classList.contains("show") && $("mbox").textContent.indexOf("Alertas de preço") >= 0) telaAlertas(); };

heguInit();
if (AND && AND.pegarAbrir) { const s = AND.pegarAbrir(); if (s) setTimeout(() => abrirDoAlerta(s), 400); }
