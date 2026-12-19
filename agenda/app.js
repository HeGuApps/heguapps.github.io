{
const KEY='hegu-agenda-v1';
const DIAS=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const DIASL=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
const MES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const ST={pendente:'A confirmar',confirmada:'Confirmada',concluida:'Concluída',cancelada:'Cancelada',faltou:'Não veio'};
const stLbl=r=>r.status==='pendente'&&r.proposta?'Aguardando cliente':ST[r.status];
const FORMAS=['Pix','Dinheiro','Cartão de débito','Cartão de crédito'];
const CORES=['#1aa7ec','#e63946','#7b4fd6','#d6338a','#1f9d55','#f08c00','#0f1e2a','#8a5a3b'];
const ICONS={
 agenda:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 tesoura:'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>',
 esmalte:'<path d="M10 2h4v5h-4z"/><path d="M8 9h8l1 11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z"/>',
 carro:'<path d="M5 17h14v-5l-2-5H7l-2 5z"/><circle cx="8" cy="17" r="2"/><circle cx="16" cy="17" r="2"/><path d="M5 12h14"/>',
 estrela:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
 folha:'<path d="M5 19c0-8 5-14 15-15-1 10-7 15-15 15z"/><path d="M5 19 13 11"/>',
 coracao:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
 cash:'<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>',
 users:'<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M17 4a4 4 0 0 1 0 8M22 21c0-3-1.5-5-4-5.6"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
 left:'<path d="m15 18-6-6 6-6"/>',right:'<path d="m9 18 6-6-6-6"/>',plus:'<path d="M12 5v14M5 12h14"/>',
 check:'<path d="M20 6 9 17l-5-5"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 chat:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',x:'<path d="M18 6 6 18M6 6l12 12"/>'
};
const LOGO_ICONS=['agenda','tesoura','esmalte','carro','estrela','folha','coracao'];
const ic=(n,s=20)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]||ICONS.agenda}</svg>`;
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const R=v=>(Number(v)||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const pd=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const addD=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ymd(d)};
const toM=h=>{if(!h)return null;const[a,b]=h.split(':').map(Number);return a*60+b};
const toH=m=>pad(Math.floor(m/60))+':'+pad(m%60);
const dExt=s=>{const d=pd(s);return `${DIAS[d.getDay()]}, ${d.getDate()} ${MES[d.getMonth()]}`};
const dBr=s=>{const[a,b,c]=s.split('-');return `${c}/${b}`};
const today=()=>ymd(new Date());
const uid=()=>{try{if(crypto.randomUUID)return crypto.randomUUID()}catch(e){}return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c==='x'?r:(r&3|8)).toString(16)})};
const code=()=>Array.from({length:5},()=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*31)]).join('');
const digits=s=>String(s||'').replace(/\D/g,'');
const waNum=s=>{const d=digits(s);return d.length<=11?'55'+d:d};
const slugify=s=>String(s||'meu-negocio').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'meu-negocio';

function horPadrao(){const h={};for(let i=0;i<7;i++)h[i]=i===0?{on:false,ini:'09:00',fim:'18:00',pi:'',pf:''}:i===6?{on:true,ini:'09:00',fim:'15:00',pi:'',pf:''}:{on:true,ini:'09:00',fim:'19:00',pi:'12:00',pf:'13:00'};return h}

const MSGS={
 proposta:'Olá, {nome}! Sobre o seu horário em {negocio} de {data_pedida} às {hora_pedida}: {motivo}. Posso te atender {data} às {hora} ({servico}) com {profissional}? Se estiver bom, responda SIM que eu confirmo.',
 cancelamento:'Olá, {nome}. Sua reserva em {negocio} para {data} às {hora} ({servico}) foi cancelada. {motivo} Pedimos desculpas. Se quiser marcar outro horário, é só escolher aqui: {link}',
 confirmacao:'Olá, {nome}! Sua reserva em {negocio} está confirmada: {data} às {hora} ({servico}) com {profissional}. Código {codigo}. Se precisar remarcar ou cancelar: {gerenciar}',
 lembrete:'Oi, {nome}! Passando para lembrar do seu horário em {negocio}: {data} às {hora}. Até lá! Se precisar remarcar: {gerenciar}',
 avaliacao:'Oi, {nome}! Obrigado pela visita ao {negocio}. Se gostou, deixa uma avaliação pra gente no Google? Leva um minutinho: {avaliacao}',
 espera:'Oi, {nome}! Abriu um horário em {negocio} no dia {data}. Quer reservar? É só escolher aqui: {link}',
 retorno:'Oi, {nome}! Já faz {dias} dias desde o seu último {ultimo_servico} aqui no {negocio}. Que tal agendar? Nesta semana tem 10% de desconto pra você: {link}',
 aniversario:'Feliz aniversário, {nome}! O {negocio} preparou um presente: 15% de desconto em qualquer serviço neste mês. Agende quando quiser: {link}'
};
const diff=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
function seed(){
 const s={v:2,negocio:{nome:'Studio Bella & Barba',segmento:'Cabelo, barba e unhas',whats:'11 98765-4321',insta:'studiobella',endereco:'Rua das Flores, 120 — Centro',cor:'#1aa7ec',cor2:'#e63946',icone:'tesoura',logo:null,modo:'confirmar',intervalo:30,antecedencia:2,diasFrente:21,avisoHora:'08:00',politica:'Cancelamentos com pelo menos 3 horas de antecedência, pelo WhatsApp. Tolerância de 10 minutos de atraso.',
  pix:{tipo:'Celular',chave:'+5511987654321',nome:'Studio Bella',cidade:'Sao Paulo',cobranca:'sinal',sinalPct:30},fidelidade:{on:true,n:10,premio:'1 corte grátis'},avaliacao:'',cancelarAte:3,clienteMexe:true,avisosOn:true},
  profissionais:[{id:'p1',nome:'Carla',cor:'#e63946',ativo:true,horarios:horPadrao(),folgas:[],comissao:40},{id:'p2',nome:'Diego',cor:'#1aa7ec',ativo:true,horarios:horPadrao(),folgas:[],comissao:50}],
  servicos:[
   {id:'s1',nome:'Corte masculino',duracao:30,preco:40,mostrar:true,profs:['p1','p2'],ativo:true,retorno:30},
   {id:'s2',nome:'Barba',duracao:30,preco:30,mostrar:true,profs:['p2'],ativo:true,retorno:15},
   {id:'s3',nome:'Corte feminino',duracao:60,preco:70,mostrar:true,profs:['p1'],ativo:true,retorno:60},
   {id:'s4',nome:'Escova',duracao:30,preco:55,mostrar:true,profs:['p1'],ativo:true,retorno:10},
   {id:'s5',nome:'Manicure',duracao:30,preco:35,mostrar:true,profs:['p1'],ativo:true,retorno:14},
   {id:'s6',nome:'Hidratação',duracao:30,preco:60,mostrar:false,profs:['p1'],ativo:true,retorno:30}],
  reservas:[],bloqueios:[],clientes:{},msgs:{...MSGS},envios:{},camp:{id:'',txt:'',pub:'todos'}};
 let sd=11;const rnd=()=>(sd=(sd*9301+49297)%233280)/233280;
 const t=today();
 const mk=(data,ini,pid,sids,status,nome,fone)=>{const sv=sids.map(id=>s.servicos.find(x=>x.id===id));const dur=sv.reduce((a,x)=>a+x.duracao,0),tot=sv.reduce((a,x)=>a+(x.preco||0),0);
  s.reservas.push({id:uid(),codigo:code(),profId:pid,servicos:sids,nomes:sv.map(x=>x.nome),data,ini,fim:toH(toM(ini)+dur),cliente:{nome,fone},obs:'',status,total:tot,sinal:0,sinalPago:false,valorFinal:status==='concluida'?tot:null,forma:status==='concluida'?FORMAS[Math.floor(rnd()*4)]:null,origem:'link',criado:Date.now()})};
 /* clientes fiéis: [nome, fone, serviços, ciclo em dias, profissional, dias de atraso hoje] */
 const fieis=[['Ana Souza','11991234567',['s3'],35,'p1',-6],['Bruno Lima','11992345678',['s1','s2'],21,'p2',-21],['Camila Rocha','11993456789',['s5'],14,'p1',0],['Diego Alves','11994567890',['s1'],28,'p2',4],
  ['Elaine Costa','11995678901',['s4'],10,'p1',-3],['Fábio Nunes','11996789012',['s1'],30,'p1',-6],['Gabi Martins','11997890123',['s3','s4'],45,'p1',30],['Heitor Dias','11998901234',['s2'],15,'p2',-5],
  ['Igor Ramos','11990123456',['s1'],25,'p2',-7],['Júlia Prado','11981234567',['s5','s6'],20,'p1',-1]];
 fieis.forEach(([nome,fone,sids,ciclo,pid,off],i)=>{let d=addD(t,-(ciclo+off));
  while(diff(d,t)<=150){let v=d;if(pd(v).getDay()===0)v=addD(v,-1);if(v<=t)mk(v,toH(540+(i%9)*60),pid,sids,'concluida',nome,fone);d=addD(d,-(ciclo+Math.round(rnd()*4-2)))}});
 const avulsos=[['Marcos Teixeira','11982345678'],['Paula Reis','11983456789'],['Rafael Melo','11984567890'],['Sônia Freitas','11985678901']];
 for(let b=40;b>=1;b-=3){const d=addD(t,-b);if(pd(d).getDay()===0)continue;const c=avulsos[b%4];mk(d,'18:00',b%2?'p1':'p2',[b%2?'s4':'s1'],rnd()<.15?'faltou':'concluida',c[0],c[1])}
 mk(t,'14:00','p1',['s3'],'confirmada','Ana Souza','11991234567');
 mk(t,'15:30','p2',['s1'],'confirmada','Igor Ramos','11990123456');
 mk(t,'17:00','p1',['s5'],'pendente','Elaine Costa','11995678901');
 mk(addD(t,1),'10:00','p1',['s3','s4'],'pendente','Lívia Castro','11986789012');
 s.clientes['11998901234']={nasc:t.slice(5)};s.clientes['11995678901']={nasc:addD(t,3).slice(5)};s.clientes['11993456789']={nasc:'03-21'};
 s.clientes['11991234567']={nome:'Ana Souza',fone:'11991234567',obs:'Prefere água sem gás. Cabelo cacheado.',pacotes:[{id:'k1',serv:'s4',nome:'Escova',sessoes:4,valor:180,forma:'Pix',data:addD(t,-10)}]};
 s.espera=[{id:'e1',nome:'Rita Gomes',fone:'11987770000',data:addD(t,1),periodo:'tarde',servicos:['s3'],nomes:['Corte feminino'],prof:null,avisado:false,criado:Date.now()}];
 return s;
}
const SEED_NAMES=new Set(['Ana Souza','Bruno Lima','Camila Rocha','Diego Alves','Elaine Costa','Fábio Nunes','Gabi Martins','Heitor Dias']);
let S=null,MODE='',SLUG='',PUB=null,CFG={},sb=null,USER=null;
const KEYR='hegu-agenda-real',KEYM='hegu-agenda-modo';
const MSGS_PROP_V120='Olá, {nome}! Sobre o seu pedido em {negocio} para {data_pedida} às {hora_pedida}: {motivo}. Posso te atender {data} às {hora} ({servico}) com {profissional}? Se estiver bom, responda SIM que eu confirmo.';
function normalize(){S.reservas=S.reservas||[];S.reservas.forEach(r=>{if(r&&r.proposta&&r.status!=='pendente')delete r.proposta});S.bloqueios=S.bloqueios||[];S.servicos=S.servicos||[];S.profissionais=S.profissionais||[];S.espera=S.espera||[];
 S.clientes=S.clientes||{};const n=S.negocio;n.fidelidade=n.fidelidade||{on:false,n:10,premio:'1 atendimento grátis'};if(n.avaliacao==null)n.avaliacao='';if(n.cancelarAte==null)n.cancelarAte=3;if(n.clienteMexe==null)n.clienteMexe=true;if(n.avisosOn==null)n.avisosOn=true;
 S.profissionais.forEach(p=>{if(p.comissao==null)p.comissao=0});S.msgs={...MSGS,...(S.msgs||{})};if(S.msgs.proposta===MSGS_PROP_V120)S.msgs.proposta=MSGS.proposta;S.envios=S.envios||{};S.camp=S.camp||{id:'',txt:'',pub:'todos'};S.negocio.avisoHora=S.negocio.avisoHora||'08:00';S.negocio.pix=S.negocio.pix||{tipo:'Celular',chave:'',nome:'',cidade:'',cobranca:'nenhuma',sinalPct:30};
 S.reservas.forEach(r=>{if(!r.nomes)r.nomes=r.servicos.map(id=>S.servicos.find(x=>x.id===id)?.nome||'Serviço')})}
function loadDemo(){S=null;try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
 if(!S||!S.negocio)S=seed();
 else if((S.v||1)<2){const f=seed();S.reservas=f.reservas.concat(S.reservas.filter(r=>!SEED_NAMES.has(r.cliente.nome)));S.clientes=f.clientes;S.v=2;
  S.servicos.forEach(x=>{if(x.retorno==null)x.retorno=f.servicos.find(y=>y.id===x.id)?.retorno||30})}
 normalize()}
const save=()=>{if(MODE==='demo'){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}else if(MODE==='real')sync()};
const N=()=>S.negocio;
const prof=id=>S.profissionais.find(p=>p.id===id);
const serv=id=>S.servicos.find(x=>x.id===id);
const servNomes=r=>(r.nomes&&r.nomes.length?r.nomes:r.servicos.map(id=>serv(id)?.nome||'Serviço')).join(' + ');
const first=n=>String(n||'').trim().split(/\s+/)[0];
const fill=(t,v)=>String(t||'').replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?v[k]:m);
const rv=r=>({nome:first(r.cliente.nome),negocio:N().nome,data:dExt(r.data),hora:r.ini,servico:servNomes(r),profissional:prof(r.profId)?.nome||'',codigo:r.codigo,link:link(),gerenciar:`${link()}&r=${r.codigo}`,avaliacao:N().avaliacao||''});
const rvP=r=>{const d=(r.proposta&&r.proposta.de)||{};return{...rv(r),motivo:String((r.proposta&&r.proposta.motivo)||'').trim().replace(/[\s.!;,]+$/,''),data_pedida:d.data?dExt(d.data):'',hora_pedida:d.ini||''}};
const msgCanc=(r,mot)=>{mot=String(mot||'').trim().replace(/[\s.!;,]+$/,'');return fill(S.msgs.cancelamento,{...rv(r),motivo:mot?(/^motivo/i.test(mot)?mot:'Motivo: '+mot)+'.':''}).replace(/ {2,}/g,' ').replace(/ ([.,!?])/g,'$1')};
const waHref=(fone,msg)=>`https://wa.me/${waNum(fone)}?text=${encodeURIComponent(msg)}`;
const chaveCli=(nome,fone)=>digits(fone)||String(nome||'').toLowerCase();
const fmtN=v=>(Math.round((Number(v)||0)*100)/100).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
/* planilha (CSV com ; para o Excel em português) */
function csv(linhas){const q=v=>{let t=String(v??'');if(/^[=+\-@\t\r]/.test(t))t="'"+t;return /[;"\n\r]/.test(t)?'"'+t.replace(/"/g,'""')+'"':t};return '\ufeff'+linhas.map(l=>l.map(q).join(';')).join('\r\n')+'\r\n'}
function baixar(nome,texto,mime){mime=mime||'text/csv';
 try{if(window.HeGu&&HeGu.salvarArquivo){HeGu.salvarArquivo(nome,mime,texto);return}}catch(e){}
 try{const b=new Blob([texto],{type:mime+';charset=utf-8'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=nome;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>{try{URL.revokeObjectURL(u)}catch(e){}},4000);toast('Arquivo baixado.')}catch(e){copy(texto,'Não consegui baixar; copiei o conteúdo.')}}
const durOf=ids=>ids.reduce((a,id)=>a+(serv(id)?.duracao||0),0);
const totOf=ids=>ids.reduce((a,id)=>a+(serv(id)?.preco||0),0);
const allPriced=ids=>ids.every(id=>serv(id)?.preco!=null&&serv(id)?.mostrar);
const SITE=()=>(CFG.site||location.origin+location.pathname.replace(/index\.html$/,'')).replace(/\/?$/,'/');
const link=()=>MODE==='demo'?`${SITE()}?s=${slugify(N().nome)}`:`${SITE()}?s=${SLUG}`;

function applyTheme(){const r=document.documentElement.style;r.setProperty('--pri',N().cor||'#1aa7ec');r.setProperty('--acc',N().cor2||'#e63946')}
function mark(sz=44){const n=N();return `<span class="mark" style="width:${sz}px;height:${sz}px">${n.logo?`<img src="${esc(n.logo)}" alt="">`:ic(n.icone,Math.round(sz*.55))}</span>`}
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2200)}
function copyAntigo(t){try{const a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(a);a.select();a.setSelectionRange(0,t.length);const ok=document.execCommand('copy');a.remove();return ok}catch(e){return false}}
function copy(t,msg){const ok=()=>toast(msg||'Copiado!'),manual=()=>sheet(`<h3>Copie o texto abaixo</h3><textarea readonly style="margin-top:10px;min-height:160px">${esc(t)}</textarea>`),velho=()=>copyAntigo(t)?ok():manual();try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok).catch(velho);else velho()}catch(e){velho()}}
function sheet(h){const s=$('#sheet');if(s.hidden)try{history.pushState({...(history.state||{}),sheet:1},'')}catch(e){}s.innerHTML=`<div class="sh-back" data-act="close"></div><div class="sh" role="dialog" aria-modal="true"><button class="ib x" data-act="close" aria-label="Fechar">${ic('x')}</button>${h}</div>`;s.hidden=false}
function closeSheet(){const s=$('#sheet');s.hidden=true;s.innerHTML=''}
function hideSheet(){if($('#sheet').hidden)return;if(history.state&&history.state.sheet)history.back();else closeSheet()}

/* ---------- horários livres ---------- */
function slots(pid,data,dur,ign){
 const p=prof(pid);if(!p||!p.ativo||!dur)return[];
 const t=today();if(data<t||data>addD(t,N().diasFrente))return[];
 if((p.folgas||[]).includes(data))return[];
 const h=p.horarios[pd(data).getDay()];if(!h||!h.on)return[];
 const hi=toM(h.ini),hf=toM(h.fim);if(hi==null||hf==null||hf<=hi)return[];
 let win=[[hi,hf]];const pi=toM(h.pi),pf=toM(h.pf);
 if(pi!=null&&pf!=null&&pf>pi&&pi<hf&&pf>hi)win=[[hi,Math.min(pi,hf)],[Math.max(pf,hi),hf]].filter(([a,b])=>b>a);
 const now=new Date();const cut=data===t?now.getHours()*60+now.getMinutes()+N().antecedencia*60:0;
 const busy=MODE==='cliente'?PUB.ocupado.filter(o=>(o.p===pid||o.p==='todos')&&o.d===data).map(o=>[toM(o.i),toM(o.f)]):S.reservas.filter(r=>r.id!==ign&&r.profId===pid&&r.data===data&&(r.status==='pendente'||r.status==='confirmada'||r.status==='concluida')).map(r=>[toM(r.ini),toM(r.fim)])
  .concat(S.bloqueios.filter(b=>(b.profId==='todos'||b.profId===pid)&&b.data===data).map(b=>[toM(b.ini),toM(b.fim)]));
 const out=[],st=Number(N().intervalo)||30;
 for(const[a,b]of win)for(let m=a;m+dur<=b;m+=st){if(m<cut)continue;if(busy.some(([x,y])=>m<y&&m+dur>x))continue;out.push(m)}
 return out;
}
const profsFor=ids=>S.profissionais.filter(p=>p.ativo&&ids.every(id=>serv(id)?.profs.includes(p.id)));

/* ---------- Pix copia e cola ---------- */
function crc16(s){let c=0xFFFF;for(let i=0;i<s.length;i++){c^=s.charCodeAt(i)<<8;for(let j=0;j<8;j++)c=(c&0x8000)?((c<<1)^0x1021)&0xFFFF:(c<<1)&0xFFFF}return c.toString(16).toUpperCase().padStart(4,'0')}
function pixPayload(valor,txid){
 const P=N().pix,f=(id,v)=>id+pad(v.length)+v,norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^A-Za-z0-9 ]/g,'').toUpperCase().trim();
 let p=f('00','01')+f('26',f('00','br.gov.bcb.pix')+f('01',String(P.chave).trim()))+f('52','0000')+f('53','986');
 if(valor>0)p+=f('54',valor.toFixed(2));
 p+=f('58','BR')+f('59',norm(P.nome).slice(0,25)||'RECEBEDOR')+f('60',norm(P.cidade).slice(0,15)||'SAO PAULO')+f('62',f('05',String(txid||'***').replace(/[^A-Za-z0-9]/g,'').slice(0,25)||'***'))+'6304';
 return p+crc16(p);
}
function payNow(total){const P=N().pix;if(!P.chave||!total)return 0;if(P.cobranca==='total')return total;if(P.cobranca==='sinal')return Math.round(total*(Number(P.sinalPct)||0))/100;return 0}

/* ---------- PAINEL ---------- */
let tab='agenda',fProf='todos',per='mes',busca='';
/* data escolhida no painel: fonte unica de verdade; 'hoje' so como padrao inicial ou botao explicito */
let dia=(()=>{try{const d=sessionStorage.getItem('hegu-agenda-dia');return /^\d{4}-\d{2}-\d{2}$/.test(d||'')?d:today()}catch(e){return today()}})();
const setDia=d=>{dia=d;try{sessionStorage.setItem('hegu-agenda-dia',d)}catch(e){}};
const openSet=new Set(['link']);const op=id=>openSet.has(id)?' open':'';
document.addEventListener('toggle',e=>{const d=e.target;if(d.dataset&&d.dataset.id){d.open?openSet.add(d.dataset.id):openSet.delete(d.dataset.id)}},true);
function renderPainel(){
 const pend=S.reservas.filter(r=>r.status==='pendente'&&r.data>=today()).length;
 const tabs=[['agenda','Agenda','agenda'],['vendas','Vendas','cash'],['clientes','Clientes','users'],['ajustes','Ajustes','gear']];
 $('#app').innerHTML=`<header class="top"><div class="wrap">${mark()}<div class="grow"><h1>${esc(N().nome)}</h1><small id="stx">HeGu Agenda${sincTxt()}</small></div>${MODE==='demo'?'<a class="btn" href="#agendar">Página do cliente</a>':`<a class="btn" href="${esc(link())}" target="_blank" rel="noopener">Página do cliente</a>`}</div></header>${MODE==='demo'?'<div class="demo wrap"><span class="grow">Demonstração: dados de exemplo, só neste aparelho.</span><button class="btn sm" data-act="sairdemo">Criar minha agenda</button></div>':''}
 <main class="wrap" id="pv">${({agenda:vAgenda,vendas:vVendas,clientes:vClientes,ajustes:vAjustes})[tab]()}</main>
 <nav class="nav" aria-label="Seções"><div class="wrap">${tabs.map(([k,l,i])=>`<button data-act="tab" data-v="${k}" aria-current="${tab===k}">${ic(i,22)}${l}${k==='agenda'&&pend?`<span class="badge">${pend}</span>`:''}</button>`).join('')}</div></nav>`;
}
function resCard(r){const p=prof(r.profId);return `<button class="res ${r.status==='cancelada'?'off':''}" style="--c:${esc(p?.cor||'')}" data-act="open" data-v="${r.id}"><span class="hr">${r.ini}</span><span><b>${esc(r.cliente.nome)}</b><small>${esc(servNomes(r))} · ${esc(p?.nome||'—')}</small></span><span class="pill st-${r.status}">${stLbl(r)}</span></button>`}
function vAgenda(){
 const t=today();
 const pend=S.reservas.filter(r=>r.status==='pendente'&&r.data>=t).sort((a,b)=>(a.data+a.ini).localeCompare(b.data+b.ini));
 const day=S.reservas.filter(r=>r.data===dia&&(fProf==='todos'||r.profId===fProf)).sort((a,b)=>a.ini.localeCompare(b.ini));
 const bl=S.bloqueios.map((b,i)=>({...b,i})).filter(b=>b.data===dia&&(fProf==='todos'||b.profId==='todos'||b.profId===fProf));
 const prev=day.filter(r=>r.status==='confirmada'||r.status==='pendente').reduce((a,r)=>a+r.total,0);
 return `${pend.length?`<section class="pend"><h3>Aguardando sua confirmação (${pend.length})</h3>${pend.map(r=>`<div class="li"><div class="grow"><b>${esc(r.cliente.nome)}</b><br><small class="mute">${dExt(r.data)} · ${r.ini} · ${esc(servNomes(r))}${r.proposta?' · novo horário, aguardando o cliente':''}</small></div>${r.proposta?'':`<button class="btn sm" data-act="conf" data-v="${r.id}">Confirmar</button>`}<button class="btn sm out" data-act="open" data-v="${r.id}">Ver</button></div>`).join('')}</section>`:''}
${(()=>{const n=avisos(clientes()).length;return n?`<section class="tip row"><div class="grow"><b>${n} mensage${n>1?'ns':'m'} sugerida${n>1?'s':''} para hoje</b><br><small class="mute">Clientes na época de voltar e aniversariantes.</small></div><button class="btn sm" data-act="tab" data-v="clientes">Ver</button></section>`:''})()}
 ${secLembretes()}${secEspera()}
 <div class="dnav"><button class="ib" data-act="dprev" aria-label="Dia anterior">${ic('left')}</button><div class="lbl">${dia===t?'Hoje, ':''}${dExt(dia)}</div><button class="ib" data-act="dnext" aria-label="Próximo dia">${ic('right')}</button></div>
 <div class="row" style="justify-content:center;margin-top:6px">${dia!==t?`<button class="btn sm out" data-act="dhoje">Voltar para hoje</button>`:''}<input type="date" id="dpick" value="${dia}" style="width:auto;min-height:36px;padding:5px 10px" aria-label="Escolher data"></div>
 <div class="chips">${[['todos','Todos']].concat(S.profissionais.map(p=>[p.id,p.nome])).map(([id,n])=>`<button class="chip" data-act="fprof" data-v="${id}" aria-pressed="${fProf===id}">${esc(n)}</button>`).join('')}</div>
 ${day.length?day.map(resCard).join(''):`<div class="empty">Nenhum horário marcado neste dia.</div>`}
 ${bl.map(b=>`<div class="res off" style="--c:#999;cursor:default"><span class="hr">${b.ini}</span><span><b>Bloqueado até ${b.fim}</b><small>${esc(b.motivo||'Sem motivo')} · ${b.profId==='todos'?'Todos':esc(prof(b.profId)?.nome)}</small></span><button class="btn sm out" data-act="bdel" data-v="${b.i}">Liberar</button></div>`).join('')}
 ${prev?`<p class="mute" style="text-align:right">Previsto para o dia: <b>${R(prev)}</b></p>`:''}
 <div class="acts"><button class="btn" data-act="novo">${ic('plus')}Agendar cliente</button><button class="btn out" data-act="bloq">${ic('clock')}Bloquear horário</button></div>`;
}
/* fidelidade e pacotes (A7) */
const resDoCli=k=>S.reservas.filter(r=>chaveCli(r.cliente.nome,r.cliente.fone)===k).sort((a,b)=>(a.data+a.ini).localeCompare(b.data+b.ini));
function fidOf(k){const F=N().fidelidade;if(!F||!F.on)return null;const n=Math.max(2,Math.round(+F.n)||10);let c=0;resDoCli(k).forEach(r=>{if(r.status!=='concluida')return;if(r.premio)c=Math.max(0,c-n);else c++});return{n,c,tem:c>=n,premio:F.premio||'um prêmio'}}
function pacotesDe(k){const P=(S.clientes[k]&&S.clientes[k].pacotes)||[];return P.map(p=>{const us=S.reservas.filter(r=>r.status==='concluida'&&r.pacote===p.id).length;return{...p,usadas:us,resta:Math.max(0,(+p.sessoes||0)-us)}})}
const pacotesVendidos=(a,b)=>Object.entries(S.clientes).flatMap(([k,c])=>(c.pacotes||[]).map(p=>({...p,k,cli:c.nome||k}))).filter(p=>p.data>=a&&p.data<=b);
/* lembretes de amanhã (A1) */
function lembretesAmanha(){const a=addD(today(),1);return S.reservas.filter(r=>r.data===a&&(r.status==='confirmada'||r.status==='pendente')&&digits(r.cliente.fone).length>=10).sort((x,y)=>x.ini.localeCompare(y.ini))}
function secLembretes(){const L=lembretesAmanha();if(!L.length)return '';const f=L.filter(r=>!S.envios['lem:'+r.id]).length;
 return `<section class="tip row"><div class="grow"><b>Lembretes de amanhã: ${f?`${f} para enviar`:'todos enviados'}</b><br><small class="mute">${L.length} cliente${L.length>1?'s':''} para ${dExt(addD(today(),1))}. Um toque por cliente no WhatsApp.</small></div><button class="btn sm" data-act="lembretes">Ver</button></section>`}
function openLembretes(){const L=lembretesAmanha();
 sheet(`<h2>Lembretes de amanhã</h2><p class="mute">Toque em Enviar: o WhatsApp abre com a mensagem pronta para cada cliente. O texto muda em Ajustes, Mensagens do WhatsApp.</p>${L.map(r=>`<div class="li"><div class="grow"><b>${esc(r.cliente.nome)}</b><br><small class="mute">${r.ini} · ${esc(servNomes(r))}${r.status==='pendente'?' · a confirmar':''}</small></div>${S.envios['lem:'+r.id]?'<span class="sent">Enviado</span>':`<a class="btn wa sm" target="_blank" rel="noopener" data-act="lemok" data-v="${r.id}" href="${esc(waHref(r.cliente.fone,fill(S.msgs.lembrete,rv(r))))}">${ic('chat',16)}Enviar</a>`}</div>`).join('')||'<p class="empty">Ninguém marcado para amanhã.</p>'}`)}
/* lista de espera (A5) */
let ESPOK=false;
const PER={qualquer:'qualquer horário',manha:'manhã',tarde:'tarde',noite:'noite'};
const esperaDe=d=>(S.espera||[]).filter(e=>e.data===d);
function espLi(e){const msg=fill(S.msgs.espera,{nome:first(e.nome),negocio:N().nome,data:dExt(e.data),link:link()});
 return `<div class="li"><div class="grow"><b>${esc(e.nome)}</b>${e.avisado?' <small class="mute">(avisado)</small>':''}<br><small class="mute">${dExt(e.data)} · ${PER[e.periodo]||PER.qualquer}${e.nomes&&e.nomes.length?' · '+esc(e.nomes.join(' + ')):''}</small></div><a class="btn wa sm" target="_blank" rel="noopener" data-act="espav" data-v="${esc(e.id)}" href="${esc(waHref(e.fone,msg))}">${ic('chat',16)}Avisar</a><button class="btn sm out" data-act="espdel" data-v="${esc(e.id)}">Tirar</button></div>`}
function secEspera(){const L=(S.espera||[]).filter(e=>e.data>=today());if(!L.length)return '';const hd=esperaDe(dia);
 return `<section class="card sec"><div class="row"><h3 class="grow">Lista de espera (${L.length})</h3><button class="btn sm out" data-act="espera">Ver todos</button></div>${hd.length?hd.map(espLi).join(''):`<p class="mute" style="margin:6px 0 0"><small>Ninguém esperando para ${dia===today()?'hoje':'este dia'}.</small></p>`}</section>`}
function openEspera(){const L=(S.espera||[]).filter(e=>e.data>=today());sheet(`<h2>Lista de espera</h2><p class="mute">Clientes que pediram para ser avisados se abrir um horário. Quando alguém cancelar, avise por aqui.</p>${L.map(espLi).join('')||'<p class="empty">Ninguém na lista.</p>'}`)}
function espAtualiza(id,acao){if(MODE==='real'&&ESPOK&&sb)sb.rpc('agenda_espera_atualizar',{p_id:id,p_acao:acao}).then(r=>{if(r.error)toast(erroPt(r.error))},()=>{})}
function openRes(id){
 const r=S.reservas.find(x=>x.id===id);if(!r)return;const p=prof(r.profId),n=N(),k=chaveCli(r.cliente.nome,r.cliente.fone),fid=fidOf(k),pk=pacotesDe(k).filter(x=>x.resta>0&&r.servicos.includes(x.serv));
 const msgC=fill(S.msgs.confirmacao,rv(r));
 const msgL=fill(S.msgs.lembrete,rv(r));
 const a=[];
 if(r.status==='pendente'&&!r.proposta)a.push(`<button class="btn" data-act="conf" data-v="${r.id}">${ic('check')}Confirmar</button><button class="btn out" data-act="mudar" data-v="${r.id}">${ic('clock')}Mudar horário</button><button class="btn red" data-act="recusar" data-v="${r.id}">Recusar e avisar</button>`);
 if(r.status==='pendente'&&r.proposta)a.push(`<button class="btn full" data-act="propok" data-v="${r.id}">${ic('check')}Cliente aceitou, confirmar</button>${digits(r.cliente.fone).length>=10?`<a class="btn wa" target="_blank" rel="noopener" href="${esc(waHref(r.cliente.fone,fill(S.msgs.proposta,rvP(r))))}">${ic('chat')}Reenviar pedido</a>`:''}<button class="btn out" data-act="mudar" data-v="${r.id}">Outro horário</button><button class="btn out" data-act="propvolta" data-v="${r.id}">${(r.proposta.de||{}).status==='confirmada'?'Voltar ao horário marcado antes':'Voltar ao horário pedido'}</button><button class="btn red" data-act="${(r.proposta.de||{}).status==='confirmada'?'cancelar':'recusar'}" data-v="${r.id}">${(r.proposta.de||{}).status==='confirmada'?'Cancelar e avisar':'Recusar e avisar'}</button>`);
 if(r.status==='confirmada')a.push(`<button class="btn full" data-act="concluir" data-v="${r.id}">${ic('check')}Atendimento concluído</button><button class="btn out" data-act="mudar" data-v="${r.id}">${ic('clock')}Mudar horário</button><button class="btn out" data-act="faltou" data-v="${r.id}">Não veio</button><button class="btn red" data-act="cancelar" data-v="${r.id}">Cancelar e avisar</button>`);
 if(r.serie&&(r.status==='confirmada'||r.status==='pendente'))a.push(`<button class="btn out full" data-act="cancserie" data-v="${r.id}">Cancelar esta e as próximas do horário fixo</button>`);
 if(r.status==='concluida'&&n.avaliacao&&digits(r.cliente.fone).length>=10&&!S.envios['aval:'+r.id])a.push(`<a class="btn wa full" target="_blank" rel="noopener" data-act="avalok" data-v="${r.id}" href="${esc(waHref(r.cliente.fone,fill(S.msgs.avaliacao,rv(r))))}">${ic('estrela')}Pedir avaliação no Google</a>`);
 if(['concluida','faltou','cancelada'].includes(r.status))a.push(`<button class="btn out full" data-act="reabrir" data-v="${r.id}">Reabrir reserva</button>`);
 if(r.sinal&&!r.sinalPago&&r.status!=='cancelada')a.push(`<button class="btn out full" data-act="pixok" data-v="${r.id}">Marcar Pix antecipado como recebido</button>`);
 sheet(`<span class="pill st-${r.status}">${stLbl(r)}</span><h2 style="margin-top:10px">${esc(r.cliente.nome)}</h2><p class="mute" style="margin:4px 0 12px">${esc(r.cliente.fone)} · código ${r.codigo}${r.origem==='painel'?' · lançado no painel':' · pelo link'}</p>
 <div class="kv"><span>Quando</span><b>${dExt(r.data)}, ${r.ini}–${r.fim}</b></div>
 ${r.proposta&&r.status==='pendente'?(()=>{const d=r.proposta.de||{};return `<section class="tip"><b>Novo horário sugerido ao cliente</b><br><small class="mute">${d.status==='confirmada'?'Estava marcado para':'Ele pediu'} ${d.data?dExt(d.data):''} às ${esc(d.ini||'')}${d.profId&&d.profId!==r.profId?' com '+esc(prof(d.profId)?.nome||''):''}. Motivo: ${esc(String(r.proposta.motivo||'').trim().replace(/[\s.!;,]+$/,''))}. Quando ele responder SIM, toque em "Cliente aceitou".</small></section>`})():''}
 <div class="kv"><span>Profissional</span><b>${esc(p?.nome||'—')}</b></div>
 ${r.servicos.map(id=>`<div class="kv"><span>${esc(serv(id)?.nome)}</span><b>${serv(id)?.preco!=null?R(serv(id).preco):'a combinar'}</b></div>`).join('')}
 <div class="kv"><span>Total</span><b>${R(r.total)}</b></div>
 ${r.sinal?`<div class="kv"><span>Pix antecipado</span><b>${R(r.sinal)} · ${r.sinalPago?'recebido':'aguardando'}</b></div>`:''}
 ${r.status==='concluida'?`<div class="kv"><span>Recebido</span><b>${R(r.valorFinal)} · ${esc(r.forma)}${r.premio?' · prêmio da fidelidade':''}${r.pacote?' · sessão do pacote':''}</b></div>`:''}
 ${fid?`<div class="kv"><span>Cartão fidelidade</span><b>${Math.min(fid.c,fid.n)} de ${fid.n}${fid.tem?' · prêmio disponível':''}</b></div>`:''}
 ${pk.map(x=>`<div class="kv"><span>Pacote ${esc(x.nome)}</span><b>restam ${x.resta} de ${x.sessoes}</b></div>`).join('')}
 ${r.serie?`<p class="mute" style="margin:8px 0 0">Horário fixo: ${r.repete===7?'toda semana':`a cada ${Math.round(r.repete/7)} semanas`}.</p>`:''}
 ${r.status==='cancelada'&&r.canceladoCliente?`<p class="err">O cliente cancelou pelo link.</p>`:''}
 ${r.obs?`<p><b>Obs. do cliente:</b> ${esc(r.obs)}</p>`:''}
 <div class="acts">${a.join('')}
 ${r.status!=='pendente'&&r.status!=='confirmada'||r.proposta?'':`<a class="btn wa" href="https://wa.me/${waNum(r.cliente.fone)}?text=${encodeURIComponent(msgC)}" target="_blank" rel="noopener">${ic('chat')}Confirmação</a>`}${r.status==='pendente'||r.status==='confirmada'?`<a class="btn wa" href="https://wa.me/${waNum(r.cliente.fone)}?text=${encodeURIComponent(msgL)}" target="_blank" rel="noopener">${ic('chat')}Lembrete</a>`:''}${r.status==='cancelada'&&!r.canceladoCliente&&digits(r.cliente.fone).length>=10?`<a class="btn wa full" href="${esc(waHref(r.cliente.fone,msgCanc(r,r.motivoCanc)))}" target="_blank" rel="noopener">${ic('chat')}Avisar o cliente do cancelamento</a>`:''}
 <button class="btn out full" data-act="cedit" data-v="${esc(k)}">${ic('users')}Ficha do cliente</button></div>`);
}
function openConcluir(id){const r=S.reservas.find(x=>x.id===id);const k=chaveCli(r.cliente.nome,r.cliente.fone),fid=fidOf(k),pk=pacotesDe(k).filter(x=>x.resta>0&&r.servicos.includes(x.serv));
 sheet(`<h2>Concluir atendimento</h2><p class="mute">${esc(r.cliente.nome)} · ${esc(servNomes(r))}</p>
 ${fid&&fid.tem?`<label class="chk"><input type="checkbox" id="cpr">Usar o prêmio da fidelidade: ${esc(fid.premio)}</label>`:''}
 ${pk.length?`<label class="f"><span>Pacote</span><select id="cpk"><option value="">Não usar pacote</option>${pk.map(x=>`<option value="${esc(x.id)}">Usar 1 sessão de ${esc(x.nome)} (restam ${x.resta})</option>`).join('')}</select></label>`:''}
 <label class="f"><span>Valor recebido (R$)</span><input id="vf" type="number" inputmode="decimal" step="0.01" min="0" value="${r.total||''}" data-tot="${r.total||''}"></label>
 ${r.sinal?`<p class="mute">Inclua o Pix antecipado de ${R(r.sinal)} no total, se já foi pago.</p>`:''}
 <label class="f"><span>Forma de pagamento</span><select id="ff">${FORMAS.map(f=>`<option>${f}</option>`).join('')}<option>Misto</option></select></label>
 <div class="acts"><button class="btn full" data-act="concok" data-v="${r.id}">${ic('check')}Salvar na conta de vendas</button></div>`)}
function openAval(r,msg){sheet(`<h2>Atendimento lançado</h2><p class="mute">${esc(msg)}</p><p>Quer pedir para ${esc(first(r.cliente.nome))} avaliar ${esc(N().nome)} no Google?</p>
 <div class="acts"><a class="btn wa full" target="_blank" rel="noopener" data-act="avalok" data-v="${r.id}" href="${esc(waHref(r.cliente.fone,fill(S.msgs.avaliacao,rv(r))))}">${ic('chat')}Pedir avaliação no WhatsApp</a><button class="btn out full" data-act="close">Agora não</button></div>`)}
function openNovo(pre){pre=pre||{};const sv=S.servicos.filter(s=>s.ativo);
 sheet(`<h2>Agendar cliente</h2><p class="mute">Para clientes que marcaram por telefone ou chegaram na hora. Já entra como confirmada.</p>
 <label class="f"><span>Nome</span><input id="nn" autocomplete="off" value="${esc(pre.nome||'')}"></label><label class="f"><span>WhatsApp</span><input id="nf" inputmode="tel" value="${esc(pre.fone||'')}"></label>
 <label class="f"><span>Serviços</span></label>${sv.map(s=>`<label class="chk"><input type="checkbox" class="ns" value="${s.id}">${esc(s.nome)} <small class="mute">${s.duracao} min</small></label>`).join('')}
 <label class="f"><span>Profissional</span><select id="np">${S.profissionais.map(p=>`<option value="${p.id}" ${fProf===p.id?'selected':''}>${esc(p.nome)}</option>`).join('')}</select></label>
 <div class="row"><label class="f grow"><span>Data</span><input id="nd" type="date" value="${dia}"></label><label class="f grow"><span>Hora</span><input id="nh" type="time" value="09:00" step="300"></label></div>
 <div class="row"><label class="f grow"><span>Horário fixo</span><select id="nrep"><option value="0">Só esta vez</option><option value="7">Toda semana</option><option value="14">A cada 2 semanas</option><option value="28">A cada 4 semanas</option></select></label><label class="f grow"><span>Quantas vezes</span><select id="nvez">${[4,8,12,26].map(v=>`<option value="${v}">${v} vezes</option>`).join('')}</select></label></div>
 <div id="nerr" class="err"></div><div class="acts"><button class="btn full" data-act="novook">Salvar agendamento</button></div>`)}
let mud=null;
function openMudar(id){const r=S.reservas.find(x=>x.id===id);if(!r)return;mud={id};const de=(r.proposta&&r.proposta.de)||{data:r.data,ini:r.ini,profId:r.profId};
 const ps=profsFor(r.servicos),lista=ps.some(p=>p.id===r.profId)||!prof(r.profId)?ps:ps.concat(prof(r.profId));
 sheet(`<h2>Mudar horário</h2><p class="mute">${esc(r.cliente.nome)} ${(de.status||r.status)==='confirmada'?'tem horário marcado para':'pediu'} ${dExt(de.data)} às ${esc(de.ini)}. Escolha outro horário e escreva o motivo. A mensagem vai pelo seu WhatsApp e o novo horário fica guardado até o cliente responder.</p>
 <label class="f"><span>Profissional</span><select id="mp">${lista.map(p=>`<option value="${p.id}" ${p.id===r.profId?'selected':''}>${esc(p.nome)}</option>`).join('')}</select></label>
 <label class="f"><span>Data</span><input id="md" type="date" value="${r.data}"></label>
 <div id="mslots" class="slots"></div>
 <label class="f"><span>Ou digite a hora</span><input id="mh" type="time" step="300" value=""></label>
 <label class="f"><span>Motivo (vai na mensagem)</span><textarea id="mm" placeholder="Ex.: nesse horário já tenho outro cliente">${esc((r.proposta&&r.proposta.motivo)||'')}</textarea></label>
 <div id="mprev" class="mute" style="white-space:pre-wrap;font-size:.9em;margin:6px 0"></div><div id="merr" class="err"></div>
 <div class="acts"><a id="menv" class="btn wa full" target="_blank" rel="noopener" data-act="mudok" data-v="${r.id}">${ic('chat')}Enviar no WhatsApp</a></div>`);
 mudarUpd()}
function mudarUpd(){const r=mud&&S.reservas.find(x=>x.id===mud.id);if(!r||!$('#md'))return;
 const pid=$('#mp').value,data=$('#md').value,dur=toM(r.fim)-toM(r.ini),h=$('#mh').value||'';
 const sl=data?slots(pid,data,dur,r.id):[];
 $('#mslots').innerHTML=data?(sl.length?sl.map(m=>`<button class="slot" data-act="mhora" data-v="${toH(m)}" aria-pressed="${toH(m)===h}">${toH(m)}</button>`).join(''):'<small class="mute">Sem horário livre nesse dia para essa duração. Pode digitar a hora assim mesmo.</small>'):'';
 const mot=$('#mm').value.trim(),fone=digits(r.cliente.fone).length>=10;let err='';
 if(!data||!h)err='Escolha o dia e a hora.';else if(data===r.data&&h===r.ini&&pid===r.profId)err='Escolha um horário diferente do atual.';else if(!mot)err='Escreva o motivo da mudança.';
 const fora=!err&&!sl.includes(toM(h));
 const novo={...r,data:data||r.data,ini:h||r.ini,profId:pid,proposta:{de:(r.proposta&&r.proposta.de)||{data:r.data,ini:r.ini,fim:r.fim,profId:r.profId,status:r.status},motivo:mot}};
 const msg=fill(S.msgs.proposta,rvP(novo));
 $('#mprev').textContent=err?'':msg;
 $('#merr').textContent=err||(fora?'Atenção: esse horário não está livre na agenda. Se enviar assim mesmo, ele fica marcado.':'');
 const b=$('#menv');b.dataset.ok=err?'':'1';
 if(!err&&fone)b.setAttribute('href',waHref(r.cliente.fone,msg));else b.removeAttribute('href');
 if(!fone){b.classList.remove('wa');b.textContent='Salvar novo horário (cliente sem WhatsApp)'}}
let canc=null;
function openCanc(id,rec){const r=S.reservas.find(x=>x.id===id);if(!r)return;canc={id};const fone=digits(r.cliente.fone).length>=10;
 sheet(`<h2>${rec?'Recusar':'Cancelar'} reserva</h2><p class="mute">${esc(r.cliente.nome)} · ${dExt(r.data)} às ${r.ini}. ${fone?'Escreva o motivo e o aviso vai pronto para o WhatsApp do cliente.':'Este cliente não tem WhatsApp cadastrado, então avise por outro meio.'}</p>
 <label class="f"><span>Motivo (vai na mensagem)</span><textarea id="xm" placeholder="Ex.: imprevisto com a profissional"></textarea></label>
 <div id="xprev" class="mute" style="white-space:pre-wrap;font-size:.9em;margin:6px 0"></div>
 <div class="acts">${fone?`<a id="xenv" class="btn wa full" target="_blank" rel="noopener" data-act="cancok" data-v="${r.id}">${ic('chat')}${rec?'Recusar':'Cancelar'} e avisar no WhatsApp</a>`:''}<button class="btn ${fone?'out':'red'} full" data-act="cancok" data-v="${r.id}">${fone?(rec?'Recusar':'Cancelar')+' sem avisar':(rec?'Recusar':'Cancelar')+' reserva'}</button><button class="btn out full" data-act="open" data-v="${r.id}">Voltar</button></div>`);
 cancUpd()}
function cancUpd(){const r=canc&&S.reservas.find(x=>x.id===canc.id);if(!r||!$('#xm'))return;const msg=msgCanc(r,$('#xm').value);if($('#xprev'))$('#xprev').textContent=$('#xenv')?msg:'';const b=$('#xenv');if(b)b.setAttribute('href',waHref(r.cliente.fone,msg))}
function openBloq(){
 sheet(`<h2>Bloquear horário</h2><p class="mute">O período some da página de reservas (almoço, compromisso, feriado).</p>
 <label class="f"><span>Quem</span><select id="bp"><option value="todos">Todos</option>${S.profissionais.map(p=>`<option value="${p.id}">${esc(p.nome)}</option>`).join('')}</select></label>
 <label class="f"><span>Data</span><input id="bd" type="date" value="${dia}"></label>
 <div class="row"><label class="f grow"><span>Das</span><input id="bi" type="time" value="12:00"></label><label class="f grow"><span>Até</span><input id="bf" type="time" value="13:00"></label></div>
 <label class="f"><span>Motivo (só você vê)</span><input id="bm"></label><div class="acts"><button class="btn full" data-act="bloqok">Bloquear</button></div>`)}

const ini1=d=>d.slice(0,8)+'01',fimMes=d=>addD(ini1(addD(ini1(d),32)),-1),mesAnt=d=>ini1(addD(ini1(d),-1));
const MESL=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const nomeMes=d=>MESL[+d.slice(5,7)-1];
function range(){const t=today();if(per==='hoje')return[t,t];if(per==='7d')return[addD(t,-6),t];if(per==='mes')return[ini1(t),t];if(per==='mesant'){const a=mesAnt(t);return[a,fimMes(a)]}return['0000','9999']}
/* números de um período (A3 e A4) */
function numeros(a,b){const inR=r=>r.data>=a&&r.data<=b,c=S.reservas.filter(r=>r.status==='concluida'&&inR(r)),pv=pacotesVendidos(a,b);
 const atend=c.reduce((x,r)=>x+(r.valorFinal||0),0),pac=pv.reduce((x,p)=>x+(+p.valor||0),0);
 const falt=S.reservas.filter(r=>r.status==='faltou'&&inR(r)),canc=S.reservas.filter(r=>r.status==='cancelada'&&inR(r));
 const prim={};S.reservas.filter(r=>r.status==='concluida').forEach(r=>{const k=chaveCli(r.cliente.nome,r.cliente.fone);if(!prim[k]||r.data<prim[k])prim[k]=r.data});
 const novos=Object.values(prim).filter(d=>d>=a&&d<=b).length;
 const profs=S.profissionais.map(p=>{const m=c.filter(r=>r.profId===p.id),f=m.reduce((x,r)=>x+(r.valorFinal||0),0);return{p,n:m.length,fat:f,falt:falt.filter(r=>r.profId===p.id).length,com:f*(+p.comissao||0)/100}});
 return{c,pv,atend,pac,fat:atend+pac,n:c.length,falt:falt.length,canc:canc.length,cancCli:canc.filter(r=>r.canceladoCliente).length,novos,profs}}
function vVendas(){
 const[a,b]=range();const X=numeros(a,b),c=X.c,fat=X.fat,n=X.n,falt=X.falt;
 const fut=S.reservas.filter(r=>(r.status==='confirmada'||r.status==='pendente')&&r.data>=today());
 const by=(fn)=>{const m={};c.forEach(r=>fn(r).forEach(([k,v])=>m[k]=(m[k]||0)+v));return Object.entries(m).sort((x,y)=>y[1]-x[1])};
 const bS=by(r=>{const tot=totOf(r.servicos);return r.servicos.map(id=>[serv(id)?.nome||'Serviço',tot?(r.valorFinal||0)*(serv(id)?.preco||0)/tot:(r.valorFinal||0)/r.servicos.length])});
 const bP=by(r=>[[prof(r.profId)?.nome||'—',r.valorFinal||0]]),bF=by(r=>[[r.forma||'—',r.valorFinal||0]]);
 const addB=(l,k,v)=>{if(!v)return;const x=l.find(y=>y[0]===k);x?x[1]+=v:l.push([k,v]);l.sort((p,q)=>q[1]-p[1])};
 if(X.pac){addB(bS,'Pacotes vendidos',X.pac);X.pv.forEach(p=>addB(bF,p.forma||'—',+p.valor||0))}
 const bars=l=>{const mx=Math.max(1,...l.map(x=>x[1]));return l.length?l.map(([k,v])=>`<div class="bar"><span>${esc(k)}</span><i style="width:${Math.max(2,v/mx*100)}%"></i><b>${R(v)}</b></div>`).join(''):'<p class="mute">Sem vendas no período.</p>'};
 let colsH='';if(per!=='hoje'&&per!=='tudo'){const days=[];for(let d=a;d<=b;d=addD(d,1))days.push(d);const v=days.map(d=>c.filter(r=>r.data===d).reduce((s,r)=>s+(r.valorFinal||0),0));const mx=Math.max(1,...v);
  colsH=`<section class="card sec"><h3>Faturamento por dia</h3><div class="cols">${v.map((x,i)=>`<div class="${x?'':'z'}" style="height:${x?Math.max(3,x/mx*100):2}%" title="${dBr(days[i])}: ${R(x)}"></div>`).join('')}</div><div class="row mute" style="justify-content:space-between"><small>${dBr(a)}</small><small>${dBr(b)}</small></div></section>`}
 const lbl={hoje:'hoje',['7d']:'nos últimos 7 dias',mes:'neste mês',mesant:'no mês passado',tudo:'no total'}[per];
 const tm=n?X.atend/n:0,com=X.profs.filter(x=>x.com>0);
 const resumo=`${N().nome} — vendas ${lbl}\nFaturado: ${R(fat)}\nAtendimentos: ${n}\nTicket médio: ${R(tm)}\nNão vieram: ${falt}\n`+bS.map(([k,v])=>`${k}: ${R(v)}`).join('\n')+(com.length?'\n\nComissões:\n'+com.map(x=>`${x.p.nome} (${x.p.comissao}%): ${R(x.com)}`).join('\n'):'');
 let relH='';if(per==='mes'||per==='mesant'){const pa=mesAnt(a),pb=per==='mes'?addD(pa,Math.min(diff(a,b),diff(pa,fimMes(pa)))):fimMes(pa),Y=numeros(pa,pb),vr=Y.fat?Math.round((fat-Y.fat)/Y.fat*100):null;
  const tf=n+falt?Math.round(falt/(n+falt)*100):0;
  const txt=`Relatório de ${nomeMes(a)} — ${N().nome}\nFaturado: ${R(fat)}${vr!=null?` (${vr>=0?'+':''}${vr}% sobre ${nomeMes(pa)})`:''}\nAtendimentos: ${n} · ticket médio ${R(tm)}\nNão vieram: ${falt} (${tf}%)\nCancelamentos: ${X.canc}${X.cancCli?` (${X.cancCli} pelo cliente)`:''}\nClientes novos: ${X.novos}\n`+X.profs.map(x=>`${x.p.nome}: ${x.n} atendimentos, ${R(x.fat)}${x.falt?`, ${x.falt} faltas`:''}${x.p.comissao?`, comissão ${R(x.com)}`:''}`).join('\n');
  relH=`<section class="card sec"><div class="row"><h3 class="grow">Relatório de ${nomeMes(a)}</h3></div>
  <div class="kv"><span>Faturado</span><b>${R(fat)}${vr!=null?` <small class="${vr>=0?'':'mute'}">(${vr>=0?'+':''}${vr}% sobre ${nomeMes(pa)}${per==='mes'?' no mesmo período':''})</small>`:''}</b></div>
  <div class="kv"><span>Atendimentos</span><b>${n}</b></div><div class="kv"><span>Não vieram</span><b>${falt} (${tf}% dos horários)</b></div>
  <div class="kv"><span>Cancelamentos</span><b>${X.canc}${X.cancCli?` · ${X.cancCli} pelo cliente`:''}</b></div><div class="kv"><span>Clientes novos</span><b>${X.novos}</b></div>
  ${X.pac?`<div class="kv"><span>Pacotes vendidos</span><b>${X.pv.length} · ${R(X.pac)}</b></div>`:''}
  <h3 style="margin-top:12px">Por profissional</h3>${X.profs.map(x=>`<div class="li"><div class="grow"><b>${esc(x.p.nome)}</b><br><small class="mute">${x.n} atendimento${x.n===1?'':'s'}${x.falt?` · ${x.falt} falta${x.falt>1?'s':''}`:''}</small></div><b style="white-space:nowrap">${R(x.fat)}</b></div>`).join('')}
  <div class="acts"><button class="btn sm out" data-act="copy" data-t="${esc(txt)}">Copiar relatório</button><a class="btn wa sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt)}">${ic('chat',16)}Mandar no WhatsApp</a></div></section>`}
 const comH=`<section class="card sec"><h3>Comissões ${lbl}</h3>${X.profs.map(x=>`<div class="li"><div class="grow"><b>${esc(x.p.nome)}</b><br><small class="mute">${x.p.comissao?`${x.p.comissao}% de ${R(x.fat)}`:'Sem comissão (defina em Ajustes, Profissionais)'}</small></div><b style="white-space:nowrap">${R(x.com)}</b></div>`).join('')}<p class="mute" style="margin:6px 0 0"><small>Calculada sobre o valor recebido nos atendimentos concluídos. Pacotes vendidos e prêmios da fidelidade não entram.</small></p></section>`;
 const list=c.slice().sort((x,y)=>(y.data+y.ini).localeCompare(x.data+x.ini)).slice(0,40);
 return `<div class="chips" style="margin-top:12px">${[['hoje','Hoje'],['7d','7 dias'],['mes','Este mês'],['mesant','Mês passado'],['tudo','Tudo']].map(([k,l])=>`<button class="chip" data-act="per" data-v="${k}" aria-pressed="${per===k}">${l}</button>`).join('')}</div>
 <div class="kpis"><div class="kpi big"><small>Faturado ${lbl}</small><b>${R(fat)}</b><small>atendimentos concluídos e conferidos por você${X.pac?', mais pacotes vendidos':''}</small></div>
 <div class="kpi"><small class="mute">Atendimentos</small><b>${n}</b></div><div class="kpi"><small class="mute">Ticket médio</small><b>${R(tm)}</b></div>
 <div class="kpi"><small class="mute">A receber (agendado)</small><b>${R(fut.reduce((s,r)=>s+r.total,0))}</b><small class="mute">${fut.length} reservas futuras</small></div><div class="kpi"><small class="mute">Não vieram</small><b>${falt}</b></div></div>
 ${relH}${colsH}
 <section class="card sec"><h3>Por serviço</h3>${bars(bS)}</section>
 <section class="card sec"><h3>Por profissional</h3>${bars(bP)}</section>
 <section class="card sec"><h3>Por forma de pagamento</h3>${bars(bF)}</section>${comH}
 <section class="card sec"><div class="row"><h3 class="grow">Atendimentos concluídos</h3><button class="btn sm out" data-act="copy" data-t="${esc(resumo)}">Copiar resumo</button></div>
 ${list.length?list.map(r=>`<div class="li"><div class="grow"><b>${esc(r.cliente.nome)}</b><br><small class="mute">${dBr(r.data)} ${r.ini} · ${esc(servNomes(r))} · ${esc(r.forma||'')}</small></div><b style="white-space:nowrap">${R(r.valorFinal)}</b></div>`).join(''):'<p class="mute">Nada por aqui ainda.</p>'}</section>`;
}
function clientes(){
 const t=today(),m={};
 const get=(k,nome,fone)=>m[k]||(m[k]={k,nome,fone,vis:[],tot:0,falt:0,fut:false,ultServ:'',ultIds:null,nasc:'',obs:'',optout:false});
 S.reservas.slice().sort((a,b)=>(a.data+a.ini).localeCompare(b.data+b.ini)).forEach(r=>{const c=get(digits(r.cliente.fone)||r.cliente.nome.toLowerCase(),r.cliente.nome,r.cliente.fone);c.nome=r.cliente.nome;if(r.cliente.fone)c.fone=r.cliente.fone;
  if(r.cliente.nasc&&!c.nasc)c.nasc=r.cliente.nasc;if(r.status==='concluida'){c.vis.push(r.data);c.tot+=r.valorFinal||0;c.ultServ=servNomes(r);c.ultIds=r.servicos}
  if(r.status==='faltou')c.falt++;if((r.status==='pendente'||r.status==='confirmada')&&r.data>=t)c.fut=true});
 Object.entries(S.clientes).forEach(([k,x])=>{const c=get(k,x.nome||'',x.fone||k);if(x.nome)c.nome=x.nome;if(x.nasc!=null)c.nasc=x.nasc;c.obs=x.obs||'';c.optout=!!x.optout});
 return Object.values(m).filter(c=>c.nome).map(c=>{const v=[...new Set(c.vis)];c.ult=v[v.length-1]||'';c.nv=v.length;
  if(v.length>=2){let s2=0;for(let i=1;i<v.length;i++)s2+=diff(v[i-1],v[i]);c.ciclo=Math.round(s2/(v.length-1));c.fonte='rotina'}
  else if(c.ultIds){const rs=c.ultIds.map(id=>serv(id)?.retorno).filter(Boolean);if(rs.length){c.ciclo=Math.min(...rs);c.fonte='servico'}}
  if(c.ult){c.desde=diff(c.ult,t);if(c.ciclo)c.prox=addD(c.ult,c.ciclo)}return c});
}
const cv=c=>({nome:first(c.nome),negocio:N().nome,link:link(),dias:c.desde??'',ultimo_servico:(c.ultServ||'atendimento').toLowerCase()});
function avisos(L){const t=today(),out=[];
 L.forEach(c=>{if(c.optout||digits(c.fone).length<10)return;
  if(c.nasc===t.slice(5)&&(S.envios['aniv:'+c.k]||'').slice(0,4)!==t.slice(0,4))out.push({key:'aniv:'+c.k,c,motivo:'Faz aniversário hoje',msg:fill(S.msgs.aniversario,cv(c))});
  if(c.prox&&!c.fut){const late=diff(c.prox,t),last=S.envios['ret:'+c.k];if(late>=-2&&late<=21&&(!last||diff(last,t)>=14))out.push({key:'ret:'+c.k,c,motivo:`${c.fonte==='rotina'?`Costuma vir a cada ${c.ciclo} dias`:`Retorno sugerido do serviço: ${c.ciclo} dias`} · última vez há ${c.desde} dias`,msg:fill(S.msgs.retorno,cv(c))})}});
 return out}
function nth(y,m,wd,n){const d=new Date(y,m,1);let c=0;for(;;){if(d.getDay()===wd&&++c===n)return ymd(d);d.setDate(d.getDate()+1)}}
function datas(){const y=+today().slice(0,4),L=[];[y,y+1].forEach(a=>L.push(
 {id:'mulher',nome:'Dia da Mulher',data:`${a}-03-08`,txt:'Oi, {nome}! Feliz Dia da Mulher! Nesta semana o {negocio} tem um mimo especial pra você. Agende: {link}'},
 {id:'maes',nome:'Dia das Mães',data:nth(a,4,0,2),txt:'Oi, {nome}! O Dia das Mães está chegando. Que tal se cuidar ou dar de presente um serviço do {negocio}? Agende: {link}'},
 {id:'namorados',nome:'Dia dos Namorados',data:`${a}-06-12`,txt:'Oi, {nome}! Dia dos Namorados chegando: fique pronto(a) para a data com a gente no {negocio}. Agende: {link}'},
 {id:'pais',nome:'Dia dos Pais',data:nth(a,7,0,2),txt:'Oi, {nome}! Dia dos Pais está aí. Traga o seu pai ou venha se cuidar no {negocio}. Agende: {link}'},
 {id:'cliente',nome:'Dia do Cliente',data:`${a}-09-15`,txt:'Oi, {nome}! Hoje é Dia do Cliente e o {negocio} quer agradecer: 10% de desconto até sábado. Agende: {link}'},
 {id:'black',nome:'Black Friday',data:addD(nth(a,10,4,4),1),txt:'Oi, {nome}! Black Friday no {negocio}: preços especiais só nesta semana. Garanta seu horário: {link}'},
 {id:'natal',nome:'Natal',data:`${a}-12-25`,txt:'Oi, {nome}! Fim de ano chegando e a agenda do {negocio} está enchendo. Garanta seu horário para as festas: {link}'},
 {id:'ano',nome:'Ano Novo',data:`${a}-12-31`,txt:'Oi, {nome}! O {negocio} deseja um feliz Ano Novo! Obrigado por estar com a gente. Já pode agendar seu primeiro horário do ano: {link}'}));
 return L.filter(x=>x.data>=today()).sort((a,b)=>a.data.localeCompare(b.data)).slice(0,5)}
const PUBLICOS={todos:'Todos os clientes',sumidos:'Quem não vem há 60 dias ou mais',aniv:'Aniversariantes do mês',fieis:'Clientes com 3 visitas ou mais'};
function vClientes(){
 const t=today(),L=clientes(),av=avisos(L),C=S.camp;
 const prox=L.filter(c=>c.nasc).map(c=>{let d=t.slice(0,4)+'-'+c.nasc;if(d<t)d=(+t.slice(0,4)+1)+'-'+c.nasc;return{c,d,em:diff(t,d)}}).filter(x=>x.em>0&&x.em<=30).sort((a,b)=>a.em-b.em);
 const alvo=L.filter(c=>!c.optout&&digits(c.fone).length>=10&&(C.pub==='todos'||(C.pub==='sumidos'&&c.desde>=60)||(C.pub==='aniv'&&c.nasc&&c.nasc.slice(0,2)===t.slice(5,7))||(C.pub==='fieis'&&c.nv>=3)));
 const ck=c=>`camp:${C.id}:${c.k}`,env=alvo.filter(c=>S.envios[ck(c)]).length;
 const q=busca.toLowerCase(),lista=L.filter(c=>!q||c.nome.toLowerCase().includes(q)||(digits(q)&&digits(c.fone).includes(digits(q)))).sort((a,b)=>(b.ult||'').localeCompare(a.ult||''));
 const wa=(c,msg,key)=>`<a class="btn wa sm" target="_blank" rel="noopener" data-act="sent" data-v="${esc(key)}" href="https://wa.me/${waNum(c.fone)}?text=${encodeURIComponent(msg)}">${ic('chat',16)}Enviar</a>`;
 return `<section class="tip"><h3>Mensagens sugeridas para hoje (${av.length})</h3><p class="mute" style="margin:4px 0 0"><small>O app olha a rotina de cada cliente e os aniversários.${avisosAtivos()?` Depois das ${esc(N().avisoHora)}, ao abrir o app, aparece o resumo do dia.`:''}</small></p>
 ${av.length?av.map(x=>`<div class="li"><div class="grow"><b>${esc(x.c.nome)}</b><br><small class="mute">${esc(x.motivo)}</small></div>${wa(x.c,x.msg,x.key)}<button class="btn sm out" data-act="sent" data-v="${esc(x.key)}">Pular</button></div>`).join(''):'<p class="mute">Nenhuma sugestão hoje. Tudo em dia!</p>'}</section>
 ${prox.length?`<section class="card sec"><h3>Próximos aniversários</h3>${prox.slice(0,6).map(x=>`<div class="li"><span class="grow"><b>${esc(x.c.nome)}</b></span><small class="mute">${dExt(x.d)} · em ${x.em} dia${x.em>1?'s':''}</small></div>`).join('')}</section>`:''}
 <details class="cfg" data-id="camp"${op('camp')}><summary>Datas especiais e campanhas</summary><div>
 <p class="mute" style="margin:0"><small>Escolha a data, ajuste o texto e envie um por um pelo WhatsApp. Quem pediu para não receber fica de fora.</small></p>
 <div class="chips">${datas().map(d=>`<button class="chip" data-act="camp" data-v="${d.id}|${d.data}" aria-pressed="${C.id===d.id+'-'+d.data.slice(0,4)}">${d.nome} · ${dBr(d.data)}</button>`).join('')}<button class="chip" data-act="camp" data-v="livre|${t}" aria-pressed="${C.id.startsWith('livre')}">Mensagem livre</button></div>
 ${C.id?`<label class="f"><span>Mensagem</span><textarea data-k="camp.txt">${esc(C.txt)}</textarea></label><p class="tags">Pode usar <code>{nome}</code> <code>{negocio}</code> <code>{link}</code></p>
 <label class="f"><span>Para quem</span><select data-k="camp.pub">${Object.entries(PUBLICOS).map(([k,l])=>`<option value="${k}" ${C.pub===k?'selected':''}>${l}</option>`).join('')}</select></label>
 <p style="margin:12px 0 0"><b>${env} de ${alvo.length} enviados</b></p><div class="prog"><i style="width:${alvo.length?env/alvo.length*100:0}%"></i></div>
 ${alvo.map(c=>`<div class="li"><span class="grow"><b>${esc(c.nome)}</b><br><small class="mute">${esc(c.fone)}</small></span>${S.envios[ck(c)]?`<span class="sent">Enviado</span>`:wa(c,fill(C.txt,cv(c)),ck(c))}</div>`).join('')||'<p class="mute">Ninguém nesse grupo.</p>'}`:'<p class="mute">Toque numa data acima para começar.</p>'}</div></details>
 <h2 style="margin-top:22px">Clientes <small class="mute">(${lista.length})</small></h2><input id="busca" type="search" placeholder="Buscar por nome ou telefone" value="${esc(busca)}" style="margin-top:10px">
 <div class="card sec" style="padding-block:4px" id="clist">${cl(lista)}</div>`;
}
function cl(lista){return lista.map(c=>`<div class="li"><button class="grow" style="background:none;border:0;text-align:left;padding:0;cursor:pointer" data-act="cedit" data-v="${esc(c.k)}"><b>${esc(c.nome)}</b>${c.optout?' <small class="mute">(sem promoções)</small>':''}<br><small class="mute">${c.nv} visita${c.nv===1?'':'s'}${c.ult?` · última ${dBr(c.ult)}`:''}${c.ciclo&&c.fonte==='rotina'?` · vem a cada ~${c.ciclo} dias`:''}${c.nasc?` · aniv. ${c.nasc.slice(3)}/${c.nasc.slice(0,2)}`:''}${c.falt?` · faltou ${c.falt}x`:''}</small></button><b style="white-space:nowrap">${R(c.tot)}</b><a class="ib" style="color:#1f9d55" href="https://wa.me/${waNum(c.fone)}" target="_blank" rel="noopener" aria-label="WhatsApp de ${esc(c.nome)}">${ic('chat')}</a></div>`).join('')||'<p class="empty">Nenhum cliente encontrado.</p>'}
const bdaySel=(d,m,a1,a2)=>`<div class="bday"><select ${a1} aria-label="Dia"><option value="">Dia</option>${Array.from({length:31},(_,i)=>`<option ${+d===i+1?'selected':''} value="${pad(i+1)}">${i+1}</option>`).join('')}</select><select ${a2} aria-label="Mês"><option value="">Mês</option>${MES.map((x,i)=>`<option ${+m===i+1?'selected':''} value="${pad(i+1)}">${x}</option>`).join('')}</select></div>`;
function openCliente(k,pk){const c=clientes().find(x=>x.k===k);if(!c)return;const[m,d]=(c.nasc||'-').split('-');
 const H=resDoCli(k).reverse(),fid=fidOf(k),P=pacotesDe(k),t=today(),fut=H.filter(r=>r.data>=t&&(r.status==='pendente'||r.status==='confirmada')).reverse(),pas=H.filter(r=>!(r.data>=t&&(r.status==='pendente'||r.status==='confirmada')));
 const sv=S.servicos.filter(x=>x.ativo);
 sheet(`<h2>${esc(c.nome)}</h2><p class="mute">${esc(c.fone)} · ${c.nv} visita${c.nv===1?'':'s'} · ${R(c.tot)} gastos${c.ciclo?` · ${c.fonte==='rotina'?'vem a cada':'retorno sugerido de'} ~${c.ciclo} dias`:''}${c.falt?` · faltou ${c.falt}x`:''}</p>
 <div class="acts"><button class="btn" data-act="cagendar" data-v="${esc(k)}">${ic('plus')}Agendar</button>${digits(c.fone).length>=10?`<a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/${waNum(c.fone)}">${ic('chat')}WhatsApp</a>`:''}</div>
 ${c.obs?`<p style="margin:12px 0 0"><b>Anotações:</b> ${esc(c.obs)}</p>`:''}
 ${fid?`<div class="kv"><span>Cartão fidelidade</span><b>${Math.min(fid.c,fid.n)} de ${fid.n}${fid.tem?` · ganhou ${esc(fid.premio)}`:''}</b></div><div class="prog"><i style="width:${Math.min(100,fid.c/fid.n*100)}%"></i></div>`:''}
 <h3 style="margin-top:16px">Pacotes</h3>${P.length?P.map(x=>`<div class="li"><div class="grow"><b>${esc(x.nome)}</b><br><small class="mute">${x.usadas} de ${x.sessoes} usadas · pago ${R(x.valor)} em ${dBr(x.data)}</small></div><b>${x.resta?`restam ${x.resta}`:'acabou'}</b><button class="btn sm out" data-act="pacdel" data-v="${esc(k)}|${esc(x.id)}" aria-label="Apagar pacote">${ic('x',16)}</button></div>`).join(''):'<p class="mute" style="margin:4px 0">Nenhum pacote.</p>'}
 ${pk?`<div class="card" style="margin-top:8px"><label class="f"><span>Serviço do pacote</span><select id="kserv">${sv.map(x=>`<option value="${x.id}">${esc(x.nome)}</option>`).join('')}</select></label>
  <div class="row"><label class="f grow"><span>Sessões</span><input id="kses" type="number" min="1" max="100" value="4"></label><label class="f grow"><span>Valor pago (R$)</span><input id="kval" type="number" inputmode="decimal" min="0" step="0.01"></label></div>
  <label class="f"><span>Forma de pagamento</span><select id="kfor">${FORMAS.map(f=>`<option>${f}</option>`).join('')}</select></label><div id="kerr" class="err"></div>
  <div class="acts"><button class="btn full" data-act="pacok" data-v="${esc(k)}">Salvar pacote</button></div></div>`:`<button class="btn sm out" data-act="pacnovo" data-v="${esc(k)}">${ic('plus')}Vender pacote</button>`}
 ${fut.length?`<h3 style="margin-top:16px">Próximos horários</h3>${fut.map(r=>`<div class="li"><span class="grow">${dExt(r.data)} · ${r.ini}<br><small class="mute">${esc(servNomes(r))} · ${esc(prof(r.profId)?.nome||'')}</small></span><span class="pill st-${r.status}">${stLbl(r)}</span></div>`).join('')}`:''}
 <h3 style="margin-top:16px">Histórico</h3>${pas.slice(0,30).map(r=>`<div class="li"><span class="grow">${dBr(r.data)}/${r.data.slice(2,4)} · ${esc(servNomes(r))}<br><small class="mute">${esc(prof(r.profId)?.nome||'')} · ${ST[r.status]}${r.premio?' · prêmio':''}${r.pacote?' · pacote':''}</small></span><b style="white-space:nowrap">${r.status==='concluida'?R(r.valorFinal):''}</b></div>`).join('')||'<p class="mute" style="margin:4px 0">Ainda sem atendimentos.</p>'}${pas.length>30?`<p class="mute"><small>Mostrando os 30 mais recentes. A planilha de reservas tem todos.</small></p>`:''}
 <h3 style="margin-top:18px">Dados do cliente</h3>
 <label class="f"><span>Nome</span><input id="cn" value="${esc(c.nome)}"></label>
 <label class="f"><span>Aniversário</span></label>${bdaySel(d,m,'id="cbd"','id="cbm"')}
 <label class="f"><span>Anotações (só você vê)</span><textarea id="co" placeholder="Ex.: prefere máquina 2, alergia a esmalte X">${esc(c.obs)}</textarea></label>
 <label class="chk"><input type="checkbox" id="cx" ${c.optout?'checked':''}>Não quer receber promoções</label>
 <div class="acts"><button class="btn full" data-act="cok2" data-v="${esc(k)}">Salvar</button></div>`)}
/* planilhas (A10) */
function planClientes(){const L=clientes().sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'));
 return csv([['Nome','WhatsApp','Aniversário','Visitas','Total gasto (R$)','Última visita','Faltas','Volta a cada (dias)','Cartão fidelidade','Pacotes','Não quer promoções','Anotações']].concat(L.map(c=>{const f=fidOf(c.k),pk=pacotesDe(c.k);
  return[c.nome,c.fone,c.nasc?c.nasc.slice(3)+'/'+c.nasc.slice(0,2):'',c.nv,fmtN(c.tot),c.ult?dBr(c.ult)+'/'+c.ult.slice(0,4):'',c.falt,c.ciclo||'',f?`${Math.min(f.c,f.n)} de ${f.n}`:'',pk.map(x=>`${x.nome}: restam ${x.resta} de ${x.sessoes}`).join(' | '),c.optout?'sim':'',c.obs]})))}
function planReservas(){const L=S.reservas.slice().sort((a,b)=>(a.data+a.ini).localeCompare(b.data+b.ini));
 return csv([['Data','Início','Fim','Cliente','WhatsApp','Serviços','Profissional','Situação','Total (R$)','Recebido (R$)','Forma','Pix antecipado (R$)','Origem','Código','Observação']].concat(L.map(r=>[dBr(r.data)+'/'+r.data.slice(0,4),r.ini,r.fim,r.cliente.nome,r.cliente.fone,servNomes(r),prof(r.profId)?.nome||'',ST[r.status]+(r.canceladoCliente&&r.status==='cancelada'?' (pelo cliente)':''),fmtN(r.total),r.status==='concluida'?fmtN(r.valorFinal):'',r.forma||'',r.sinal?fmtN(r.sinal):'',r.origem==='painel'?'Painel':'Link',r.codigo,r.obs||''])))}
const nomeArq=t=>`${slugify(N().nome)}-${t}-${today()}.csv`;
const fld=(k,l,v,t='text',x='')=>`<label class="f"><span>${l}</span><input data-k="${k}" type="${t}" value="${esc(v)}" ${x}></label>`;
function vAjustes(){
 const n=N(),P=n.pix,u=link();
 return `<h2 style="margin-top:18px">Ajustes</h2>
 <details class="cfg" data-id="link"${op('link')}><summary>Seu link de agendamento</summary><div><p class="mute" style="margin:0">Coloque na bio do Instagram e mande no WhatsApp. O cliente abre, escolhe e reserva.</p>
 ${MODE==='real'?`<label class="f"><span>Final do link</span><div class="row"><input id="slugIn" class="grow" value="${esc(SLUG)}" autocapitalize="off" spellcheck="false"><button class="btn sm out" data-act="slugok">Salvar</button></div></label>`:''}
 <div class="linkbox">${esc(u)}</div><div class="acts"><button class="btn" data-act="copy" data-t="${esc(u)}">Copiar link</button><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`Agende seu horário em ${n.nome} pelo link: ${u}`)}">${ic('chat')}Mandar no WhatsApp</a>
 <button class="btn out full" data-act="copy" data-t="${esc(`Agende online: ${u}`)}">Copiar texto para a bio do Instagram</button></div>
 ${MODE==='real'?'<p class="mute"><small>Quem abre o link vê na hora os horários livres e o que você mudar aqui.</small></p>':'<p class="mute"><small>Na demonstração o link não abre para outras pessoas. Crie sua agenda para ter o seu.</small></p>'}</div></details>
 <details class="cfg" data-id="visual"${op('visual')}><summary>Negócio e visual</summary><div>
 ${fld('negocio.nome','Nome do negócio',n.nome,'text','data-rr="1"')}${fld('negocio.segmento','O que você faz',n.segmento)}${fld('negocio.whats','WhatsApp do negócio',n.whats,'tel')}${fld('negocio.insta','Instagram (sem @)',n.insta)}${fld('negocio.endereco','Endereço',n.endereco)}${fld('negocio.avaliacao','Link de avaliação no Google (opcional)',n.avaliacao,'url','placeholder="https://g.page/r/.../review" autocapitalize="off" spellcheck="false"')}
 <p class="mute" style="margin:4px 0 0"><small>No Perfil da Empresa no Google, toque em “Pedir avaliações” e copie o link. Depois de cada atendimento concluído, o app oferece mandar esse link ao cliente.</small></p>
 <label class="f"><span>Logo</span></label><div class="row">${mark(56)}<label class="btn out sm" style="cursor:pointer">Enviar imagem<input id="logoIn" type="file" accept="image/*" hidden></label>${n.logo?`<button class="btn sm out" data-act="logodel">Remover</button>`:''}</div>
 <label class="f"><span>Ícone (quando não há logo)</span></label><div class="sw icons">${LOGO_ICONS.map(i=>`<button data-act="icone" data-v="${i}" aria-pressed="${n.icone===i}" aria-label="${i}">${ic(i)}</button>`).join('')}</div>
 <label class="f"><span>Cor principal</span></label><div class="sw">${CORES.map(c=>`<button data-act="cor" data-v="${c}" style="background:${c}" aria-pressed="${n.cor===c}" aria-label="Cor ${c}"></button>`).join('')}<input type="color" data-k="negocio.cor" data-rr="1" value="${esc(n.cor)}" style="width:52px;padding:2px" aria-label="Outra cor"></div>
 <label class="f"><span>Cor de destaque</span></label><div class="sw">${CORES.map(c=>`<button data-act="cor2" data-v="${c}" style="background:${c}" aria-pressed="${n.cor2===c}" aria-label="Destaque ${c}"></button>`).join('')}<input type="color" data-k="negocio.cor2" data-rr="1" value="${esc(n.cor2)}" style="width:52px;padding:2px" aria-label="Outra cor de destaque"></div></div></details>
 <details class="cfg" data-id="regras"${op('regras')}><summary>Regras das reservas</summary><div>
 <label class="chk"><input type="radio" name="modo" data-k="negocio.modo" value="auto" ${n.modo==='auto'?'checked':''}><span><b>Reserva garantida na hora</b><br><small class="mute">O horário fica confirmado assim que o cliente reserva.</small></span></label>
 <label class="chk"><input type="radio" name="modo" data-k="negocio.modo" value="confirmar" ${n.modo==='confirmar'?'checked':''}><span><b>Eu confirmo cada reserva</b><br><small class="mute">Fica “a confirmar” até você aprovar; o horário já fica segurado.</small></span></label>
 <label class="f"><span>Intervalo entre horários oferecidos</span><select data-k="negocio.intervalo" data-num="1">${[15,20,30,45,60].map(v=>`<option value="${v}" ${+n.intervalo===v?'selected':''}>${v} minutos</option>`).join('')}</select></label>
 ${fld('negocio.antecedencia','Antecedência mínima (horas)',n.antecedencia,'number','data-num="1" min="0"')}${fld('negocio.diasFrente','Abrir agenda para quantos dias à frente',n.diasFrente,'number','data-num="1" min="1" max="90"')}
 <label class="chk"><input type="checkbox" id="cmexe" ${n.clienteMexe?'checked':''}><span><b>Cliente pode remarcar ou cancelar pelo link</b><br><small class="mute">Com o código da reserva e o WhatsApp usado. O horário volta a ficar livre na hora.</small></span></label>
 ${n.clienteMexe?fld('negocio.cancelarAte','Até quantas horas antes do horário',n.cancelarAte,'number','data-num="1" min="0" max="72"'):''}
 <label class="f"><span>Política (aparece para o cliente)</span><textarea data-k="negocio.politica">${esc(n.politica)}</textarea></label></div></details>
 <details class="cfg" data-id="fid"${op('fid')}><summary>Fidelidade e pacotes</summary><div>
 <label class="chk"><input type="checkbox" id="fidon" ${n.fidelidade.on?'checked':''}><span><b>Cartão fidelidade</b><br><small class="mute">O app conta os atendimentos concluídos de cada cliente.</small></span></label>
 ${n.fidelidade.on?fld('negocio.fidelidade.n','A cada quantos atendimentos',n.fidelidade.n,'number','data-num="1" min="2" max="50"')+fld('negocio.fidelidade.premio','O cliente ganha',n.fidelidade.premio,'text','placeholder="Ex.: 1 corte grátis"'):''}
 <p class="mute" style="margin:8px 0 0"><small>Pacotes (ex.: 4 lavagens pagas de uma vez): venda na ficha do cliente, na aba Clientes. Ao concluir o atendimento, o app oferece usar uma sessão do pacote.</small></p></div></details>
 <details class="cfg" data-id="pix"${op('pix')}><summary>Pagamento por Pix</summary><div>
 <label class="f"><span>Tipo de chave</span><select data-k="negocio.pix.tipo">${['Celular','CPF/CNPJ','E-mail','Aleatória'].map(v=>`<option ${P.tipo===v?'selected':''}>${v}</option>`).join('')}</select></label>
 ${fld('negocio.pix.chave','Chave Pix (celular no formato +5511…)',P.chave)}${fld('negocio.pix.nome','Nome do recebedor',P.nome)}${fld('negocio.pix.cidade','Cidade',P.cidade)}
 <label class="f"><span>Quando o cliente paga</span><select data-k="negocio.pix.cobranca">${[['nenhuma','No dia (só mostra os dados do Pix e o total)'],['sinal','Sinal na reserva + resto no dia'],['total','Tudo na reserva']].map(([v,l])=>`<option value="${v}" ${P.cobranca===v?'selected':''}>${l}</option>`).join('')}</select></label>
 ${fld('negocio.pix.sinalPct','Sinal (% do total)',P.sinalPct,'number','data-num="1" min="1" max="100"')}
 <p class="mute"><small>O app gera o QR Code e o “Pix copia e cola” com o valor certo. O cliente envia o comprovante pelo WhatsApp e você marca como recebido na reserva.</small></p></div></details>
 <details class="cfg" data-id="servicos"${op('servicos')}><summary>Serviços (${S.servicos.length})</summary><div>${S.servicos.map(s=>`<div class="li"><div class="grow"><b>${esc(s.nome)}</b>${s.ativo?'':' <small class="mute">(oculto)</small>'}<br><small class="mute">${s.duracao} min · ${s.preco==null?'sem preço':R(s.preco)}${s.preco!=null&&!s.mostrar?' (não mostra ao cliente)':''} · ${s.profs.map(id=>prof(id)?.nome).filter(Boolean).join(', ')||'ninguém'}</small></div><button class="btn sm out" data-act="sedit" data-v="${s.id}">Editar</button></div>`).join('')}
 <button class="btn sm" data-act="sedit" data-v="">${ic('plus')}Novo serviço</button></div></details>
 <details class="cfg" data-id="profs"${op('profs')}><summary>Profissionais e horários (${S.profissionais.length})</summary><div>${S.profissionais.map(p=>`<div class="li"><span style="width:14px;height:14px;border-radius:50%;background:${esc(p.cor)}"></span><div class="grow"><b>${esc(p.nome)}</b>${p.ativo?'':' <small class="mute">(pausado)</small>'}<br><small class="mute">${[1,2,3,4,5,6,0].filter(d=>p.horarios[d]?.on).map(d=>DIAS[d]).join(', ')}</small></div><button class="btn sm out" data-act="pedit" data-v="${p.id}">Editar</button></div>`).join('')}
 <button class="btn sm" data-act="pedit" data-v="">${ic('plus')}Novo profissional</button></div></details>
 <details class="cfg" data-id="msgs"${op('msgs')}><summary>Mensagens do WhatsApp</summary><div><p class="mute" style="margin:0">Escreva do seu jeito. O app troca as palavras entre chaves pelos dados de cada cliente.</p>
 ${[['confirmacao','Confirmação da reserva'],['proposta','Novo horário sugerido ao cliente'],['cancelamento','Aviso de cancelamento ao cliente'],['lembrete','Lembrete do horário'],['retorno','Convite de retorno (rotina do cliente)'],['aniversario','Aniversário'],['avaliacao','Pedido de avaliação no Google'],['espera','Aviso para quem está na lista de espera']].map(([k,l])=>`<label class="f"><span>${l}</span><textarea data-k="msgs.${k}">${esc(S.msgs[k])}</textarea></label>`).join('')}
 <p class="tags">Pode usar: <code>{nome}</code> <code>{negocio}</code> <code>{data}</code> <code>{hora}</code> <code>{servico}</code> <code>{profissional}</code> <code>{codigo}</code> <code>{link}</code> <code>{gerenciar}</code> (link para o cliente remarcar ou cancelar) <code>{avaliacao}</code> · no retorno também <code>{dias}</code> <code>{ultimo_servico}</code> · no cancelamento e no novo horário sugerido também <code>{motivo}</code> <code>{data_pedida}</code> <code>{hora_pedida}</code></p>
 
 <button class="btn sm out" style="margin-top:10px" data-act="msgreset">Voltar aos textos padrão</button></div></details>
 <details class="cfg" data-id="avisos"${op('avisos')}><summary>Avisos no celular</summary><div>
 ${MODE!=='real'?'<p class="mute" style="margin:0">Na demonstração não chegam avisos. Na sua agenda, o celular avisa quando chega reserva nova, quando um cliente cancela e, uma vez por dia, lembra dos lembretes de amanhã e das mensagens sugeridas.</p>'
 :!temPonte()?'<p class="mute" style="margin:0">Os avisos aparecem no app HeGu Agenda instalado no celular.</p>'
 :`<label class="chk"><input type="checkbox" id="avon" ${n.avisosOn?'checked':''}><span><b>Avisar no celular</b><br><small class="mute">Reserva nova, cancelamento pelo cliente e lista de espera. No iPhone, o aviso aparece no alto da tela sempre que você abre o app (e a cada 5 minutos com ele aberto).</small></span></label>
 <label class="f"><span>Resumo do dia (lembretes de amanhã e mensagens sugeridas)</span><input type="time" data-k="negocio.avisoHora" value="${esc(n.avisoHora)}"></label>
 <p class="mute" style="margin:6px 0 0"><small>${AVST}</small></p>`}</div></details>
 <details class="cfg" data-id="dados"${op('dados')}><summary>Conta e dados</summary><div>${MODE==='real'?`<p style="margin:0">Conectado como <b>${esc(USER?.email||'')}</b>.</p>`:''}<p class="mute" style="margin:6px 0 0"><small>Planilhas para abrir no Excel ou no Google Planilhas.</small></p><div class="acts"><button class="btn out" data-act="csvcli">Baixar planilha de clientes</button><button class="btn out" data-act="csvres">Baixar planilha de reservas</button>${MODE==='demo'?'<button class="btn red" data-act="reset">Voltar ao exemplo</button><button class="btn out full" data-act="sairdemo">Sair da demonstração</button>':'<button class="btn red" data-act="sair">Sair da conta</button>'}</div></div></details>
 <p class="mute" style="text-align:center;margin-top:20px"><small>HeGu Agenda · Aplicativos para festas, família e seu negócio</small></p>`;
}
let ep=null;
function openServ(id){const s=id?serv(id):{id:'',nome:'',duracao:30,preco:null,retorno:30,mostrar:true,profs:S.profissionais.map(p=>p.id),ativo:true};
 sheet(`<h2>${id?'Editar':'Novo'} serviço</h2><label class="f"><span>Nome</span><input id="sn" value="${esc(s.nome)}" placeholder="Ex.: Lavagem completa"></label>
 <div class="row"><label class="f grow"><span>Duração (min)</span><input id="sd" type="number" min="5" step="5" value="${s.duracao}"></label><label class="f grow"><span>Preço (R$, opcional)</span><input id="sp" type="number" min="0" step="0.01" value="${s.preco??''}"></label></div>
 <label class="f"><span>Retorno sugerido (dias)</span><input id="sr" type="number" min="0" value="${s.retorno??''}" placeholder="Ex.: 30 para corte"></label><small class="mute">Usado para lembrar o cliente enquanto o app ainda não conhece a rotina dele.</small>
 <label class="chk"><input type="checkbox" id="sm" ${s.mostrar?'checked':''}>Mostrar o preço para o cliente</label><label class="chk"><input type="checkbox" id="sa" ${s.ativo?'checked':''}>Disponível para reserva</label>
 <label class="f"><span>Quem faz</span></label>${S.profissionais.map(p=>`<label class="chk"><input type="checkbox" class="spf" value="${p.id}" ${s.profs.includes(p.id)?'checked':''}>${esc(p.nome)}</label>`).join('')}
 <div id="serr" class="err"></div><div class="acts"><button class="btn ${id?'':'full'}" data-act="sok" data-v="${id}">Salvar</button>${id?`<button class="btn red" data-act="sdel" data-v="${id}">Excluir</button>`:''}</div>`)}
function openProf(id,keep){if(!keep)ep=JSON.parse(JSON.stringify(id?prof(id):{id:'',nome:'',cor:'#1aa7ec',ativo:true,horarios:horPadrao(),folgas:[]}));
 sheet(`<h2>${ep.id?'Editar':'Novo'} profissional</h2><p class="mute">Cada profissional tem a própria agenda.</p><label class="f"><span>Nome</span><input id="pn" value="${esc(ep.nome)}"></label>
 <div class="row"><label class="f"><span>Cor</span><input id="pc" type="color" value="${esc(ep.cor)}" style="width:64px;padding:2px"></label><label class="chk" style="margin-top:28px"><input type="checkbox" id="pa" ${ep.ativo?'checked':''}>Recebendo reservas</label></div>
 <label class="f"><span>Comissão (% do valor recebido)</span><input id="pcm" type="number" inputmode="decimal" min="0" max="100" step="0.5" value="${+ep.comissao||0}"></label>
 <h3 style="margin-top:16px">Horário de atendimento</h3>${[1,2,3,4,5,6,0].map(d=>{const h=ep.horarios[d];return `<div class="hrow"><label class="chk"><input type="checkbox" class="hon" data-d="${d}" ${h.on?'checked':''}>${DIAS[d]}</label><input type="time" class="hi" data-d="${d}" value="${h.ini}" aria-label="${DIASL[d]} início"><input type="time" class="hf" data-d="${d}" value="${h.fim}" aria-label="${DIASL[d]} fim"><div class="pz"><span class="mute">pausa</span><input type="time" class="hpi" data-d="${d}" value="${h.pi}" aria-label="Pausa início"><input type="time" class="hpf" data-d="${d}" value="${h.pf}" aria-label="Pausa fim"></div></div>`}).join('')}
 <h3 style="margin-top:16px">Folgas e férias</h3>${ep.folgas.length?ep.folgas.sort().map((f,i)=>`<div class="li"><span class="grow">${dExt(f)}</span><button class="btn sm out" data-act="fdel" data-v="${i}">Tirar</button></div>`).join(''):'<p class="mute">Nenhuma folga marcada.</p>'}
 <div class="row"><input type="date" id="fnew" class="grow" aria-label="Data da folga"><button class="btn sm out" data-act="fadd">Adicionar</button></div>
 <div id="perr" class="err"></div><div class="acts"><button class="btn ${ep.id?'':'full'}" data-act="pok">Salvar</button>${ep.id?`<button class="btn red" data-act="pdel">Excluir</button>`:''}</div>`)}
function readProf(){ep.nome=$('#pn').value.trim();ep.cor=$('#pc').value;ep.ativo=$('#pa').checked;ep.comissao=Math.min(100,Math.max(0,parseFloat(String($('#pcm').value).replace(',','.'))||0));
 document.querySelectorAll('.hon').forEach(e=>{const d=e.dataset.d,h=ep.horarios[d];h.on=e.checked;h.ini=$(`.hi[data-d="${d}"]`).value||'09:00';h.fim=$(`.hf[data-d="${d}"]`).value||'18:00';h.pi=$(`.hpi[data-d="${d}"]`).value;h.pf=$(`.hpf[data-d="${d}"]`).value})}

/* ---------- PÁGINA DO CLIENTE ---------- */
let cs={step:1,servs:[],prof:'any',data:null,hora:null,nome:'',fone:'',nd:'',nm:'',obs:'',err:'',done:null};
/* cliente: salvar na agenda do celular (A1), remarcar/cancelar (A6), lista de espera (A5) */
function calHtml(r){const n=N(),dt=r.data.replace(/-/g,''),a=r.ini.replace(':','')+'00',b=(r.fim||r.ini).replace(':','')+'00';
 const g=`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`${servNomes(r)} · ${n.nome}`)}&dates=${dt}T${a}/${dt}T${b}&details=${encodeURIComponent(`Código ${r.codigo}. Com ${prof(r.profId)?.nome||''}.`)}&location=${encodeURIComponent(n.endereco||'')}`;
 return `<p class="mute" style="margin:14px 0 0"><small>Salve no seu celular para receber o lembrete:</small></p><a class="btn out full" target="_blank" rel="noopener" href="${esc(g)}">${ic('agenda')}Google Agenda</a><button class="btn out full" data-act="cics">${ic('agenda')}Agenda do iPhone ou outra</button>`}
function icsDe(r){const n=N(),dt=r.data.replace(/-/g,''),a=r.ini.replace(':','')+'00',b=(r.fim||r.ini).replace(':','')+'00',e=v=>String(v||'').replace(/([,;\\])/g,'\\$1').replace(/\n/g,'\\n');
 const st=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//HeGu Agenda//PT-BR','BEGIN:VEVENT',`UID:${r.codigo}-${dt}@heguagenda`,`DTSTAMP:${st}`,`DTSTART:${dt}T${a}`,`DTEND:${dt}T${b}`,`SUMMARY:${e(servNomes(r)+' · '+n.nome)}`,`LOCATION:${e(n.endereco)}`,`DESCRIPTION:${e('Código '+r.codigo+'. Com '+(prof(r.profId)?.nome||'')+'.')}`,
  'BEGIN:VALARM','TRIGGER:-P1D','ACTION:DISPLAY','DESCRIPTION:Lembrete do horário','END:VALARM','BEGIN:VALARM','TRIGGER:-PT2H','ACTION:DISPLAY','DESCRIPTION:Lembrete do horário','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n')+'\r\n'}
const podeMexer=r=>{const h=+N().cancelarAte||0,d=pd(r.data),[hh,mm]=r.ini.split(':').map(Number);d.setHours(hh,mm,0,0);return d-Date.now()>=h*3600e3};
function viewGer(){const n=N(),g=cs.ger;
 if(cs.cancelada)return `<div class="card" style="text-align:center"><div class="ok-ic" style="background:#1f9d55">${ic('check',38)}</div><h2>Reserva cancelada</h2><p class="mute">O horário ficou livre. Obrigado por avisar!</p><div class="acts"><button class="btn full" data-act="cnovo">Fazer nova reserva</button></div></div>`;
 if(g)return `<div class="card"><h2>Sua reserva</h2><div class="kv"><span>Quando</span><b>${dExt(g.data)}, ${g.ini}</b></div><div class="kv"><span>Serviço</span><b>${esc((g.nomes||[]).join(' + '))}</b></div><div class="kv"><span>Com</span><b>${esc(prof(g.profId)?.nome||'')}</b></div><div class="kv"><span>Situação</span><b>${ST[g.status]||''}</b></div>
  ${cs.err?`<p class="err">${esc(cs.err)}</p>`:''}<div class="acts"><button class="btn full" data-act="cgrem">Escolher outro dia ou horário</button><button class="btn red full" data-act="cgcanc">Cancelar reserva</button><button class="btn out full" data-act="cback">Voltar</button></div>
  <p class="mute"><small>${n.cancelarAte?`Dá para mudar por aqui até ${n.cancelarAte} hora${+n.cancelarAte===1?'':'s'} antes do horário.`:''} ${esc(n.politica||'')}</small></p></div>`;
 return `<div class="card"><h2>Remarcar ou cancelar</h2><p class="mute" style="margin:4px 0 0">Use o código que veio na confirmação e o WhatsApp que você usou na reserva.</p>
  <label class="f"><span>Código da reserva</span><input data-c="gcod" value="${esc(cs.gcod||'')}" autocapitalize="characters" autocomplete="off" maxlength="8"></label>
  <label class="f"><span>WhatsApp</span><input data-c="fone" value="${esc(cs.fone)}" inputmode="tel" autocomplete="tel" placeholder="(11) 90000-0000"></label>
  ${cs.err?`<p class="err">${esc(cs.err)}</p>`:''}<div class="foot row"><button class="btn out" data-act="cback">Voltar</button><span class="grow"></span><button class="btn" data-act="cgbusca">Buscar reserva</button></div></div>`}
function viewEsp(days){if(cs.espOk)return `<div class="card" style="text-align:center"><div class="ok-ic" style="background:#1f9d55">${ic('check',38)}</div><h2>Você está na lista de espera</h2><p class="mute">Se abrir um horário em ${dExt(cs.espOk)}, ${esc(N().nome)} chama você no WhatsApp.</p><div class="acts"><button class="btn out full" data-act="cnovo">Voltar ao início</button></div></div>`;
 const d0=cs.ed||cs.data||days[0];
 return `<div class="card"><h2>Lista de espera</h2><p class="mute" style="margin:4px 0 0">Se alguém desmarcar, você é avisado pelo WhatsApp. Ainda não é uma reserva.</p>
  <label class="f"><span>Dia</span><select data-c="ed">${days.map(d=>`<option value="${d}" ${d===d0?'selected':''}>${dExt(d)}</option>`).join('')}</select></label>
  <label class="f"><span>Período</span><select data-c="ep">${Object.entries(PER).map(([k,l])=>`<option value="${k}" ${(cs.ep||'qualquer')===k?'selected':''}>${l[0].toUpperCase()+l.slice(1)}</option>`).join('')}</select></label>
  <label class="f"><span>Nome</span><input data-c="nome" value="${esc(cs.nome)}" autocomplete="name"></label><label class="f"><span>WhatsApp</span><input data-c="fone" value="${esc(cs.fone)}" inputmode="tel" autocomplete="tel" placeholder="(11) 90000-0000"></label>
  ${cs.err?`<p class="err">${esc(cs.err)}</p>`:''}<div class="foot row"><button class="btn out" data-act="cback">Voltar</button><span class="grow"></span><button class="btn" data-act="cespok">Entrar na lista</button></div></div>`}
function clientSlots(data){const dur=durOf(cs.servs);const ps=cs.prof==='any'?profsFor(cs.servs):[prof(cs.prof)].filter(Boolean);const m=new Map();ps.forEach(p=>slots(p.id,data,dur).forEach(t=>{if(!m.has(t))m.set(t,p.id)}));return new Map([...m].sort((a,b)=>a[0]-b[0]))}
function renderCliente(){
 const n=N(),sv=S.servicos.filter(s=>s.ativo),eleg=profsFor(cs.servs),tot=totOf(cs.servs),dur=durOf(cs.servs);
 let body='';
 if(cs.done){const r=cs.done,ok=r.status==='confirmada',pay=r.sinal;
  const msg=`Olá! Fiz uma reserva pelo link: ${servNomes(r)} — ${dExt(r.data)} às ${r.ini} com ${prof(r.profId)?.nome}. Nome: ${r.cliente.nome}. Código ${r.codigo}.${pay?` Segue o comprovante do Pix de ${R(pay)}.`:''}`;
  body=`<div class="card" style="text-align:center"><div class="ok-ic" style="background:${ok?'#1f9d55':'#f2a900'}">${ic(ok?'check':'clock',38)}</div>
  <h2>${ok?'Reserva confirmada!':'Reserva enviada!'}</h2><p class="mute">${ok?'Seu horário está garantido.':`Seu horário fica segurado até ${esc(n.nome)} confirmar. Você recebe a confirmação pelo WhatsApp.`}</p>
  <div style="text-align:left"><div class="kv"><span>Quando</span><b>${dExt(r.data)}, ${r.ini}</b></div><div class="kv"><span>Com</span><b>${esc(prof(r.profId)?.nome)}</b></div><div class="kv"><span>Serviço</span><b>${esc(servNomes(r))}</b></div>${r.total?`<div class="kv"><span>Total</span><b>${R(r.total)}</b></div>`:''}<div class="kv"><span>Código</span><b>${r.codigo}</b></div></div>
  ${pay?`<p><b>Pague ${R(pay)} pelo Pix</b> e envie o comprovante:</p>${pixBox(pay,r.codigo)}`:''}
  <div class="acts"><a class="btn wa full" target="_blank" rel="noopener" href="https://wa.me/${waNum(n.whats)}?text=${encodeURIComponent(msg)}">${ic('chat')}Avisar ${esc(n.nome)} no WhatsApp</a>${calHtml(r)}<button class="btn out full" data-act="cnovo">Fazer outra reserva</button></div>
  ${n.clienteMexe!==false?`<p class="mute"><small>Para remarcar ou cancelar depois, guarde o código <b>${r.codigo}</b>.</small></p>`:''}</div>`;
 }else if(cs.step==='ger'){body=viewGer();
 }else if(cs.step==='esp'){const t=today(),days=[];for(let i=0;i<=n.diasFrente;i++)days.push(addD(t,i));body=viewEsp(days);
 }else if(cs.step===1){
  body=`<div class="card"><h2>Escolha o serviço</h2><p class="mute" style="margin:4px 0 4px">Pode marcar mais de um.</p>${sv.map(s=>{const on=cs.servs.includes(s.id);return `<button class="opt" data-act="cserv" data-v="${s.id}" aria-pressed="${on}"><b>${esc(s.nome)}</b><span class="pr">${s.preco!=null&&s.mostrar?R(s.preco):'<small class="mute">a combinar</small>'}</span><small class="mute">${s.duracao} min</small></button>`}).join('')||'<p class="empty">Nenhum serviço disponível.</p>'}
  ${cs.servs.length&&!eleg.length?`<p class="err">Esses serviços são feitos por profissionais diferentes. Reserve um de cada vez.</p>`:''}
  <div class="foot row"><div class="grow"><b>${cs.servs.length?(allPriced(cs.servs)?R(tot):tot?`a partir de ${R(tot)}`:'Valor a combinar'):'Nada escolhido'}</b><br><small class="mute">${dur?dur+' min':''}</small></div><button class="btn" data-act="cnext" ${cs.servs.length&&eleg.length?'':'disabled'}>Continuar</button></div></div>
  ${n.clienteMexe!==false&&!cs.rem?`<p style="text-align:center"><button class="btn out sm" data-act="cger">Já tem reserva? Remarcar ou cancelar</button></p>`:''}`;
 }else if(cs.step===2){
  body=`<div class="card"><h2>Com quem?</h2><button class="opt" data-act="cprof" data-v="any" aria-pressed="${cs.prof==='any'}"><b>Sem preferência</b><span></span><small class="mute">Mostra mais horários</small></button>${eleg.map(p=>`<button class="opt" data-act="cprof" data-v="${p.id}" aria-pressed="${cs.prof===p.id}" style="border-left:6px solid ${esc(p.cor)}"><b>${esc(p.nome)}</b><span></span></button>`).join('')}
  <div class="foot row"><button class="btn out" data-act="cback">Voltar</button><span class="grow"></span><button class="btn" data-act="cnext">Continuar</button></div></div>`;
 }else if(cs.step===3){
  const t=today(),days=[];for(let i=0;i<=n.diasFrente;i++)days.push(addD(t,i));
  const has=days.map(d=>clientSlots(d).size>0);if(!cs.data||!days.includes(cs.data))cs.data=days[has.indexOf(true)]||null; /* data escolhida nao volta para hoje/primeiro dia livre no re-render, mesmo se ficar sem horarios */
  const sl=cs.data?clientSlots(cs.data):new Map();
  body=`<div class="card"><h2>Escolha o dia e o horário</h2><div class="days" style="margin-top:12px">${days.map((d,i)=>{const dd=pd(d);return `<button class="day" data-act="cdia" data-v="${d}" aria-pressed="${cs.data===d}" ${has[i]?'':'disabled'}><small>${i===0?'Hoje':DIAS[dd.getDay()]}</small><b>${dd.getDate()}</b><small>${MES[dd.getMonth()]}</small></button>`}).join('')}</div>
  ${cs.data?`<h3 style="margin-top:10px">${DIASL[pd(cs.data).getDay()]}, ${pd(cs.data).getDate()} de ${MES[pd(cs.data).getMonth()]}</h3>${sl.size?`<div class="slots">${[...sl.keys()].map(m=>`<button class="slot" data-act="chora" data-v="${m}" aria-pressed="${cs.hora===m}">${toH(m)}</button>`).join('')}</div>`:'<p class="empty">Sem horários livres neste dia. Escolha outro dia acima ou entre na lista de espera.</p>'}`:'<p class="empty">Não há horários livres nos próximos dias. Chame no WhatsApp.</p>'}
  <div class="foot row"><button class="btn out" data-act="cback">Voltar</button><span class="grow"></span><button class="btn" data-act="cnext" ${cs.hora!=null&&sl.has(cs.hora)?'':'disabled'}>Continuar</button></div></div>
  ${!cs.rem&&(MODE!=='cliente'||PUB.espera!==false)?`<p style="text-align:center"><button class="btn out sm" data-act="cesp">Não achou um bom horário? Entrar na lista de espera</button></p>`:''}`;
 }else{
  const pay=payNow(tot),P=n.pix;
  body=`<div class="card"><h2>${cs.rem?'Confirme a nova data':'Seus dados'}</h2>
  ${cs.rem?`<p class="mute" style="margin:4px 0 0">${esc(cs.rem.nome)}, a reserva de ${dExt(cs.rem.data)} às ${cs.rem.ini} será trocada por esta.</p>`:`<label class="f"><span>Nome</span><input data-c="nome" value="${esc(cs.nome)}" autocomplete="name"></label><label class="f"><span>WhatsApp</span><input data-c="fone" value="${esc(cs.fone)}" inputmode="tel" autocomplete="tel" placeholder="(11) 90000-0000"></label>
  <label class="f"><span>Aniversário (opcional)</span></label>${bdaySel(cs.nd,cs.nm,'data-c="nd"','data-c="nm"')}<small class="mute">Para ganhar um mimo no seu aniversário.</small>
  <label class="f"><span>Observação (opcional)</span><input data-c="obs" value="${esc(cs.obs)}" placeholder="Ex.: cabelo comprido, carro SUV"></label>`}
  <h3 style="margin-top:18px">Resumo</h3><div class="kv"><span>Quando</span><b>${dExt(cs.data)}, ${toH(cs.hora)}</b></div><div class="kv"><span>Serviço</span><b>${esc(cs.servs.map(id=>serv(id).nome).join(' + '))}</b></div>
  ${tot&&allPriced(cs.servs)?`<div class="kv"><span>Total</span><b>${R(tot)}</b></div>`:''}
  ${pay?`<div class="kv"><span>${P.cobranca==='total'?'Pagar agora (Pix)':`Sinal agora (${P.sinalPct}%)`}</span><b>${R(pay)}</b></div>${P.cobranca==='sinal'?`<div class="kv"><span>Restante no dia</span><b>${R(tot-pay)}</b></div>`:''}<p class="mute"><small>O código do Pix aparece depois de reservar.</small></p>`
   :P.chave?`<p class="mute"><small>Pagamento no dia. Aceita Pix: ${esc(P.tipo)} ${esc(P.chave)} (${esc(P.nome)}).</small></p>`:''}
  ${n.politica?`<p class="mute"><small>${esc(n.politica)}</small></p>`:''}${cs.err?`<p class="err">${esc(cs.err)}</p>`:''}
  <div class="foot row"><button class="btn out" data-act="cback">Voltar</button><span class="grow"></span><button class="btn red" data-act="cok">${cs.rem?'Trocar horário':n.modo==='auto'?'Reservar':'Pedir reserva'}</button></div></div>`;
 }
 if(cs.rem&&!cs.done&&typeof cs.step==='number')body=`<p class="tip" style="margin:0 0 10px">Remarcando a reserva de ${dExt(cs.rem.data)} às ${cs.rem.ini}. <button class="btn sm out" data-act="cremx">Desistir</button></p>`+body;
 const stp=cs.done?4:typeof cs.step==='number'?Math.min(cs.step,4):0;
 const dv0=$('#app .days'),dsx=dv0?dv0.scrollLeft:null;
 $('#app').innerHTML=`<header class="cl-top"><div class="wrap">${mark(64)}<div class="grow"><h1>${esc(n.nome)}</h1><div>${esc(n.segmento)}</div><small>${esc(n.endereco)}${n.insta?` · <a href="https://instagram.com/${encodeURIComponent(n.insta)}" target="_blank" rel="noopener">@${esc(n.insta)}</a>`:''}</small></div></div></header>
 <main class="wrap cl-body"><div class="steps">${[1,2,3,4].map(i=>`<i class="${i<=stp?'on':''}"></i>`).join('')}</div>${body}<p class="mute" style="text-align:center"><small>Agenda feita com HeGu Agenda</small></p></main>
 ${MODE==='demo'?'<a class="btn out proto" href="#painel" style="background:var(--card)">← Voltar ao painel (demonstração)</a>':''}`;
 const dv=$('#app .days');if(dv){const posiciona=()=>{if(dsx!=null)dv.scrollLeft=dsx;const sel=dv.querySelector('.day[aria-pressed="true"]');
   if(sel&&(dsx==null||sel.offsetLeft<dv.scrollLeft||sel.offsetLeft+sel.offsetWidth>dv.scrollLeft+dv.clientWidth))dv.scrollLeft=Math.max(0,sel.offsetLeft-(dv.clientWidth-sel.offsetWidth)/2)};
  posiciona();requestAnimationFrame(posiciona)} /* sem isto a faixa reconstruida volta para hoje a cada toque num dia futuro */
 drawQR();
}
function pixBox(v,tx){const p=pixPayload(v,tx);return `<div class="pix"><div id="qr" data-p="${esc(p)}"></div><div><b>Pix copia e cola</b><div class="code">${esc(p)}</div><button class="btn sm" style="margin-top:8px" data-act="copy" data-t="${esc(p)}">Copiar código</button><p class="mute" style="margin:6px 0 0"><small>${esc(N().pix.nome)} · chave ${esc(N().pix.chave)}</small></p></div></div>`}
function drawQR(){const e=$('#qr');if(!e)return;try{const q=qrcode(0,'M');q.addData(e.dataset.p);q.make();e.innerHTML=q.createImgTag(4,0,'QR Code do Pix')}catch(x){e.innerHTML='<small>Use o código ao lado</small>'}}

/* ---------- eventos ---------- */
let toTop=false;
function render(){const y=window.scrollY;if(MODE!=='entrar'&&MODE!=='novo'&&MODE!=='erro'&&S)applyTheme();
 if(MODE==='cliente'||(MODE==='demo'&&location.hash==='#agendar'))renderCliente();else if(MODE==='real'||MODE==='demo')renderPainel();else if(MODE==='novo')renderNovo();else if(MODE==='erro')renderErro();else renderEntrar();
 window.scrollTo(0,toTop?0:y);toTop=false}
function act(a,v,el){
 const r=S&&S.reservas?S.reservas.find(x=>x.id===v):null;const t=today();
 switch(a){
 case 'close':hideSheet();return;
 case 'tab':if(tab===v)return;tab=v;try{history.pushState({tab:v},'')}catch(e){}toTop=true;break;
 case 'open':openRes(v);return;
 case 'mudar':openMudar(v);return;
 case 'mhora':$('#mh').value=v;mudarUpd();return;
 case 'mudok':{if(!r)return;if(!el.dataset.ok){mudarUpd();toast($('#merr').textContent||'Confira os dados.');return}
  const pid=$('#mp').value,data=$('#md').value,h=$('#mh').value,dur=toM(r.fim)-toM(r.ini),fone=digits(r.cliente.fone).length>=10;
  r.proposta={de:(r.proposta&&r.proposta.de)||{data:r.data,ini:r.ini,fim:r.fim,profId:r.profId,status:r.status},motivo:$('#mm').value.trim(),em:Date.now()};
  r.data=data;r.ini=h;r.fim=toH(toM(h)+dur);r.profId=pid;r.status='pendente';mud=null;save();
  toast(fone?'Mensagem pronta no WhatsApp. Quando o cliente responder SIM, toque em "Cliente aceitou".':'Novo horário guardado. Avise o cliente e confirme quando ele aceitar.');setTimeout(()=>{render();openRes(v)},300);return}
 case 'propok':if(!r)return;r.status='confirmada';delete r.proposta;toast('Reserva confirmada no novo horário. Avise o cliente pelo WhatsApp.');save();render();openRes(v);return;
 case 'propvolta':{const de=r&&r.proposta&&r.proposta.de;if(!de)return;const dur=toM(r.fim)-toM(r.ini);
  if(!slots(de.profId,de.data,dur,r.id).includes(toM(de.ini))&&!el.dataset.sure){el.dataset.sure=1;el.textContent='O horário pedido não está livre. Toque de novo para voltar assim mesmo';return}
  r.data=de.data;r.ini=de.ini;r.fim=de.fim||toH(toM(de.ini)+dur);r.profId=de.profId||r.profId;const vst=de.status==='confirmada'?'confirmada':'pendente';r.status=vst;delete r.proposta;toast(vst==='confirmada'?'Voltou ao horário marcado antes, que continua confirmado.':'Voltou ao horário que o cliente pediu. Ainda falta confirmar.');save();render();openRes(v);return}
 case 'conf':r.status='confirmada';delete r.proposta;toast('Reserva confirmada. Avise o cliente pelo WhatsApp.');save();render();openRes(v);return;
 case 'recusar':case 'cancelar':openCanc(v,a==='recusar');return;
 case 'cancok':{if(!r)return;r.status='cancelada';delete r.proposta;r.motivoCanc=($('#xm')&&$('#xm').value.trim())||'';canc=null;const ne=esperaDe(r.data).filter(e=>!e.avisado).length;toast(ne?`Reserva cancelada. Tem ${ne} na lista de espera para esse dia.`:'Reserva cancelada; o horário voltou a ficar livre.');save();setTimeout(()=>{hideSheet();render()},300);return}
 case 'lembretes':openLembretes();return;
 case 'lemok':S.envios['lem:'+v]=t;save();setTimeout(()=>{if(!$('#sheet').hidden)openLembretes();render()},300);return;
 case 'espera':openEspera();return;
 case 'espav':{const e=(S.espera||[]).find(x=>x.id===v);if(e){e.avisado=true;espAtualiza(v,'avisado')}save();setTimeout(()=>{if(!$('#sheet').hidden)openEspera();render()},300);return}
 case 'espdel':S.espera=(S.espera||[]).filter(x=>x.id!==v);espAtualiza(v,'remover');save();if(!$('#sheet').hidden)openEspera();render();return;
 case 'faltou':r.status='faltou';hideSheet();break;
 case 'reabrir':r.status='confirmada';r.valorFinal=null;r.forma=null;hideSheet();break;
 case 'pixok':r.sinalPago=true;save();openRes(v);render();return;
 case 'concluir':openConcluir(v);return;
 case 'sent':S.envios[v]=t;save();toast('Marcado como enviado.');setTimeout(render,350);return;
 case 'camp':{const[id,d]=v.split('|'),p=datas().find(x=>x.id===id&&x.data===d);S.camp.id=id+'-'+d.slice(0,4);S.camp.txt=p?p.txt:'Oi, {nome}! Passando para dar um oi do {negocio}. Agende seu horário: {link}';openSet.add('camp');break}
 case 'cedit':openCliente(v);return;
 case 'cagendar':{const c=clientes().find(x=>x.k===v);hideSheet();setTimeout(()=>openNovo(c?{nome:c.nome,fone:c.fone}:{}),60);return}
 case 'pacnovo':openCliente(v,true);return;
 case 'pacok':{const ses=parseInt($('#kses').value),val=parseFloat(String($('#kval').value).replace(',','.')),sid=$('#kserv').value;
  if(!sid||!(ses>=1)){$('#kerr').textContent='Escolha o serviço e o número de sessões.';return}if(!(val>=0)){$('#kerr').textContent='Informe o valor pago.';return}
  const c=clientes().find(x=>x.k===v),o=S.clientes[v]||(S.clientes[v]={});if(c){o.nome=o.nome||c.nome;o.fone=o.fone||c.fone}
  (o.pacotes=o.pacotes||[]).push({id:'k'+uid().slice(0,8),serv:sid,nome:serv(sid)?.nome||'Serviço',sessoes:ses,valor:Math.round(val*100)/100,forma:$('#kfor').value,data:t});save();toast(`Pacote salvo: ${R(val)} entra nas vendas de hoje.`);openCliente(v);render();return}
 case 'pacdel':{const[k,id]=v.split('|');if(!el.dataset.sure){el.dataset.sure=1;el.innerHTML='Apagar?';return}const o=S.clientes[k];if(o&&o.pacotes)o.pacotes=o.pacotes.filter(x=>x.id!==id);S.reservas.forEach(r=>{if(r.pacote===id)r.pacote=null});save();openCliente(k);render();return}
 case 'csvcli':baixar(nomeArq('clientes'),planClientes());return;
 case 'csvres':baixar(nomeArq('reservas'),planReservas());return;
 case 'cok2':{const o=S.clientes[v]||{},d=$('#cbd').value,m=$('#cbm').value;o.nome=$('#cn').value.trim()||o.nome;o.obs=$('#co').value.trim();o.optout=$('#cx').checked;o.nasc=d&&m?m+'-'+d:'';
  const c=clientes().find(x=>x.k===v);if(c){o.fone=c.fone;S.reservas.forEach(r=>{if((digits(r.cliente.fone)||r.cliente.nome.toLowerCase())===v&&o.nome)r.cliente.nome=o.nome})}S.clientes[v]=o;hideSheet();toast('Cliente salvo.');break}
 case 'msgreset':S.msgs={...MSGS};toast('Textos padrão restaurados.');break;
 case 'concok':{const k=chaveCli(r.cliente.nome,r.cliente.fone),antes=fidOf(k);r.status='concluida';r.valorFinal=Math.max(0,parseFloat($('#vf').value)||0);r.forma=$('#ff').value;
  r.premio=!!($('#cpr')&&$('#cpr').checked);r.pacote=($('#cpk')&&$('#cpk').value)||null;if(r.pacote)r.forma='Pacote';else if(r.premio&&!r.valorFinal)r.forma='Prêmio';
  const dep=fidOf(k),ganhou=dep&&antes&&dep.tem&&!antes.tem,msg=`${R(r.valorFinal)} lançado em vendas.${ganhou?` ${first(r.cliente.nome)} completou o cartão fidelidade!`:''}`;
  if(N().avaliacao&&digits(r.cliente.fone).length>=10){openAval(r,msg);save();render();return}hideSheet();toast(msg);break}
 case 'avalok':S.envios['aval:'+v]=t;save();setTimeout(()=>{hideSheet();render()},300);return;
 case 'cancserie':if(!el.dataset.sure){el.dataset.sure=1;el.textContent='Toque de novo para cancelar todas as próximas';return}
  {let q=0;S.reservas.forEach(x=>{if(x.serie===r.serie&&x.data>=r.data&&(x.status==='confirmada'||x.status==='pendente')){x.status='cancelada';q++}});hideSheet();toast(`${q} horário${q>1?'s':''} cancelado${q>1?'s':''}.`)}break;
 case 'dprev':setDia(addD(dia,-1));break;case 'dnext':setDia(addD(dia,1));break;case 'dhoje':setDia(t);break;
 case 'fprof':fProf=v;break;case 'per':per=v;break;
 case 'novo':openNovo();return;
 case 'novook':{const ids=[...document.querySelectorAll('.ns:checked')].map(e=>e.value),nm=$('#nn').value.trim(),d=$('#nd').value,h=$('#nh').value,pid=$('#np').value;
  if(!nm||!ids.length||!d||!h){$('#nerr').textContent='Preencha nome, serviço, data e hora.';return}
  const dur=durOf(ids),ini=toM(h),bate=dd=>S.reservas.some(x=>x.profId===pid&&x.data===dd&&['pendente','confirmada'].includes(x.status)&&ini<toM(x.fim)&&ini+dur>toM(x.ini));
  const rep=+(($('#nrep')||{}).value||0),vez=rep?Math.min(52,+$('#nvez').value||4):1,serie=rep?uid():null,fora=[];let ok=0;
  if(bate(d)&&!el.dataset.force){$('#nerr').textContent=rep?'A primeira data já tem reserva nesse horário. Toque de novo para encaixar mesmo assim (as outras datas com conflito ficam de fora).':'Já existe reserva nesse horário. Toque de novo para encaixar mesmo assim.';el.dataset.force=1;return}
  for(let i=0;i<vez;i++){const dd=addD(d,i*rep);if(i>0&&bate(dd)){fora.push(dd);continue}
   const nr={id:uid(),codigo:code(),profId:pid,servicos:ids,nomes:ids.map(id=>serv(id).nome),data:dd,ini:h,fim:toH(ini+dur),cliente:{nome:nm,fone:$('#nf').value.trim()},obs:'',status:'confirmada',total:totOf(ids),sinal:0,sinalPago:false,valorFinal:null,forma:null,origem:'painel',criado:Date.now()};
   if(serie){nr.serie=serie;nr.repete=rep}S.reservas.push(nr);ok++}
  setDia(d);hideSheet();toast(rep?`Horário fixo criado: ${ok} data${ok>1?'s':''}.${fora.length?` Ficaram de fora por conflito: ${fora.map(dBr).join(', ')}.`:''}`:'Agendado.');break}
 case 'bloq':openBloq();return;
 case 'bloqok':{const i=$('#bi').value,f=$('#bf').value;if(!i||!f||toM(f)<=toM(i))return;S.bloqueios.push({profId:$('#bp').value,data:$('#bd').value,ini:i,fim:f,motivo:$('#bm').value.trim()});hideSheet();toast('Horário bloqueado.');break}
 case 'bdel':S.bloqueios.splice(+v,1);break;
 case 'copy':copy(el.dataset.t);return;
 case 'logodel':N().logo=null;break;
 case 'icone':N().icone=v;break;case 'cor':N().cor=v;break;case 'cor2':N().cor2=v;break;
 case 'sair':sairConta();return;
 case 'recarregar':location.reload();return;
 case 'sairdemo':try{localStorage.removeItem(KEYM)}catch(e){}MODE='';S=null;boot();return;
 case 'demo':try{localStorage.setItem(KEYM,'demo')}catch(e){}loadDemo();MODE='demo';tab='agenda';toTop=true;break;
 case 'esqueci':renderEsqueci();return;  case 'mandarcodigo':mandarCodigo(el);return;  case 'novasenha':novaSenha(el);return;  case 'voltarentrar':renderEntrar();return;  case 'entrar':case 'criarconta':entrar(a==='criarconta',el);return;
 case 'criar':criarAgenda(el);return;
 case 'slugok':trocarSlug(el);return;
 case 'reset':if(el.dataset.sure){S=seed();setDia(t);toast('Dados de exemplo restaurados.')}else{el.dataset.sure=1;el.textContent='Toque de novo para apagar tudo';return}break;
 case 'sedit':openServ(v);return;
 case 'sok':{const nm=$('#sn').value.trim(),pf=[...document.querySelectorAll('.spf:checked')].map(e=>e.value);if(!nm||!pf.length){$('#serr').textContent='Dê um nome e escolha quem faz o serviço.';return}
  const pv=$('#sp').value,o={nome:nm,duracao:Math.max(5,parseInt($('#sd').value)||30),preco:pv===''?null:Math.max(0,parseFloat(pv)),mostrar:$('#sm').checked,ativo:$('#sa').checked,profs:pf,retorno:parseInt($('#sr').value)||null};
  if(v)Object.assign(serv(v),o);else S.servicos.push({id:'s'+uid(),...o});hideSheet();break}
 case 'sdel':if(el.dataset.sure){S.servicos=S.servicos.filter(s=>s.id!==v);hideSheet()}else{el.dataset.sure=1;el.textContent='Confirmar exclusão';return}break;
 case 'pedit':openProf(v);return;
 case 'fadd':readProf();{const d=$('#fnew').value;if(d&&!ep.folgas.includes(d))ep.folgas.push(d)}openProf(null,true);return;
 case 'fdel':readProf();ep.folgas.sort().splice(+v,1);openProf(null,true);return;
 case 'pok':readProf();if(!ep.nome){$('#perr').textContent='Informe o nome.';return}
  {const ruim=[1,2,3,4,5,6,0].find(d=>{const h=ep.horarios[d];if(!h.on)return false;const a=toM(h.ini),b=toM(h.fim),x=toM(h.pi),y=toM(h.pf);if(a==null||b==null||b<=a)return true;if(x==null&&y==null)return false;return x==null||y==null||y<=x||x<a||y>b});
   if(ruim!=null){$('#perr').textContent=`Confira o horário de ${DIASL[ruim]}: o fim precisa ser depois do início, e a pausa precisa ficar dentro do horário de atendimento (ou deixe a pausa em branco).`;return}}
  if(ep.id)Object.assign(prof(ep.id),ep);else{ep.id='p'+uid();S.profissionais.push(ep);S.servicos.forEach(s=>s.profs.push(ep.id))}hideSheet();break;
 case 'pdel':if(S.profissionais.length<2){$('#perr').textContent='Precisa ter pelo menos um profissional.';return}
  if(el.dataset.sure){const id=ep.id;S.profissionais=S.profissionais.filter(p=>p.id!==id);S.servicos.forEach(s=>s.profs=s.profs.filter(x=>x!==id));hideSheet()}else{el.dataset.sure=1;el.textContent='Confirmar exclusão';return}break;
 /* cliente */
 case 'cserv':cs.servs=cs.servs.includes(v)?cs.servs.filter(x=>x!==v):cs.servs.concat(v);cs.hora=null;break;
 case 'cprof':cs.prof=v;cs.hora=null;break;
 case 'cdia':cs.data=v;cs.hora=null;break;
 case 'chora':cs.hora=+v;break;
 case 'cger':cs.step='ger';cs.ger=null;cs.err='';toTop=true;break;
 case 'cgbusca':{cs.err='';const cod=String(cs.gcod||'').trim().toUpperCase();if(cod.length<4){cs.err='Digite o código da reserva.';break}if(digits(cs.fone).length<10){cs.err='Informe o WhatsApp com DDD.';break}
  if(MODE==='cliente'){buscaMinha(cod,el);return}
  const r=S.reservas.find(x=>x.codigo===cod&&digits(x.cliente.fone)===digits(cs.fone)&&(x.status==='pendente'||x.status==='confirmada')&&x.data>=t);
  if(!r){cs.err='Não achei essa reserva. Confira o código e o WhatsApp usado na reserva.';break}
  cs.ger={codigo:r.codigo,profId:r.profId,servicos:r.servicos,nomes:servNomes(r).split(' + '),data:r.data,ini:r.ini,fim:r.fim,status:r.status,nome:r.cliente.nome};break}
 case 'cgcanc':{const g=cs.ger;if(!g)break;if(!el.dataset.sure){el.dataset.sure=1;el.textContent='Toque de novo para cancelar';return}
  if(MODE==='cliente'){cancelarOnline(el);return}
  if(!podeMexer(g)){cs.err='Falta pouco para o horário. Para mudar agora, fale com o estabelecimento pelo WhatsApp.';break}
  const r=S.reservas.find(x=>x.codigo===g.codigo&&x.data===g.data);if(r){r.status='cancelada';r.canceladoCliente=true}cs.cancelada=true;cs.ger=null;break}
 case 'cgrem':{const g=cs.ger;if(!g)break;if(MODE!=='cliente'&&!podeMexer(g)){cs.err='Falta pouco para o horário. Para mudar agora, fale com o estabelecimento pelo WhatsApp.';break}
  const sv=(g.servicos||[]).filter(id=>serv(id)&&serv(id).ativo);if(!sv.length){cs.err='Esse serviço não está mais disponível. Fale com o estabelecimento.';break}
  cs.rem={codigo:g.codigo,fone:cs.fone,data:g.data,ini:g.ini,nome:g.nome};cs.servs=sv;const e=profsFor(sv);cs.prof=e.some(p=>p.id===g.profId)&&e.length>1?g.profId:'any';cs.data=null;cs.hora=null;cs.ger=null;cs.err='';cs.step=3;toTop=true;break}
 case 'cremx':cs.rem=null;cs.step=1;cs.servs=[];cs.err='';toTop=true;break;
 case 'cesp':cs.step='esp';cs.err='';cs.ed=cs.data;toTop=true;break;
 case 'cespok':{cs.err='';if(cs.nome.trim().length<2){cs.err='Informe seu nome.';break}if(digits(cs.fone).length<10){cs.err='Informe um WhatsApp com DDD.';break}
  const e={nome:cs.nome.trim(),fone:digits(cs.fone),data:cs.ed||cs.data||today(),periodo:cs.ep||'qualquer',servicos:cs.servs.slice(),prof:cs.prof};
  if(MODE==='cliente'){entrarEspera(e,el);return}
  if((S.espera||[]).filter(x=>x.fone===e.fone&&x.data>=t).length>=3){cs.err='Você já está na lista de espera. Aguarde o contato pelo WhatsApp.';break}
  S.espera.push({id:'e'+uid().slice(0,8),...e,prof:e.prof==='any'?null:e.prof,nomes:e.servicos.map(id=>serv(id)?.nome||'Serviço'),avisado:false,criado:Date.now()});cs.espOk=e.data;break}
 case 'cics':{const r=cs.done;if(r)baixar(`reserva-${r.codigo}.ics`,icsDe(r),'text/calendar');return}
 case 'cback':cs.err='';if(cs.step==='ger'){if(cs.ger){cs.ger=null;break}cs.step=1;break}if(cs.step==='esp'){cs.step=3;break}if(history.state&&history.state.step>1){history.back();return}cs.step--;if(cs.step===2&&profsFor(cs.servs).length<2)cs.step=1;toTop=true;break;
 case 'cnext':cs.step++;if(cs.step===2){const e=profsFor(cs.servs);if(e.length<2){cs.prof=e[0]?.id||'any';cs.step=3}else if(cs.prof!=='any'&&!e.some(p=>p.id===cs.prof))cs.prof='any'}try{history.pushState({step:cs.step},'')}catch(e){}toTop=true;break;
 case 'cok':{if(!cs.rem){if(cs.nome.trim().length<2){cs.err='Informe seu nome.';break}if(digits(cs.fone).length<10){cs.err='Informe um WhatsApp com DDD.';break}}
  const sl=clientSlots(cs.data);if(!sl.has(cs.hora)){cs.err='Esse horário acabou de ser ocupado. Escolha outro.';cs.step=3;break}
  if(MODE==='cliente'){reservarOnline(sl.get(cs.hora),el);return}
  if(cs.rem){const o=S.reservas.find(x=>x.codigo===cs.rem.codigo&&x.data===cs.rem.data);if(o){cs.nome=o.cliente.nome;cs.fone=o.cliente.fone;cs.obs=`Remarcou (era ${dBr(o.data)} ${o.ini}). ${o.obs||''}`.trim();o.status='cancelada';o.canceladoCliente=true}}
  const tot=totOf(cs.servs),dur=durOf(cs.servs);
  const nr={id:uid(),codigo:code(),profId:sl.get(cs.hora),servicos:cs.servs.slice(),nomes:cs.servs.map(id=>serv(id).nome),data:cs.data,ini:toH(cs.hora),fim:toH(cs.hora+dur),cliente:{nome:cs.nome.trim(),fone:cs.fone.trim()},obs:cs.obs.trim(),status:N().modo==='auto'?'confirmada':'pendente',total:tot,sinal:payNow(tot),sinalPago:false,valorFinal:null,forma:null,origem:'link',criado:Date.now()};
  S.reservas.push(nr);{const k=digits(nr.cliente.fone),o=S.clientes[k]||{};o.nome=nr.cliente.nome;o.fone=nr.cliente.fone;if(cs.nd&&cs.nm)o.nasc=cs.nm+'-'+cs.nd;S.clientes[k]=o}cs.done=nr;cs.rem=null;try{history.replaceState({step:5},'')}catch(e){}cs.err='';window.scrollTo(0,0);break}
 case 'cnovo':cs={step:1,servs:[],prof:'any',data:null,hora:null,nome:cs.nome,fone:cs.fone,nd:cs.nd,nm:cs.nm,obs:'',err:'',done:null,rem:null,ger:null,espOk:null,cancelada:false};try{history.replaceState({},'')}catch(e){}toTop=true;break;
 }
 if(S)save();render();
}

/* ---------- servidor (Supabase) ---------- */
const MODELOS={
 barbearia:{nome:'Barbearia',icone:'tesoura',s:[['Corte masculino',30,40,30],['Barba',30,30,15],['Corte + barba',60,65,30],['Pezinho',15,15,15]]},
 salao:{nome:'Salão de beleza',icone:'estrela',s:[['Corte feminino',60,70,60],['Escova',45,55,10],['Hidratação',45,60,30],['Coloração',120,150,45]]},
 manicure:{nome:'Manicure e pedicure',icone:'esmalte',s:[['Manicure',45,35,14],['Pedicure',60,40,21],['Pé e mão',90,70,14],['Esmaltação em gel',60,80,21]]},
 lavarapido:{nome:'Lava-rápido',icone:'carro',s:[['Lavagem simples',45,50,15],['Lavagem completa',90,90,30],['Higienização interna',120,180,90],['Polimento',180,250,120]]},
 outro:{nome:'Outro tipo de negócio',icone:'agenda',s:[['Atendimento',60,null,30]]}
};
function novoNegocio(nome,tipo,eu,whats){const m=MODELOS[tipo]||MODELOS.outro,pid='p'+uid().slice(0,8);
 return{v:2,negocio:{nome,segmento:m.nome,whats,insta:'',endereco:'',cor:'#1aa7ec',cor2:'#e63946',icone:m.icone,logo:null,modo:'confirmar',intervalo:30,antecedencia:2,diasFrente:30,avisoHora:'08:00',
  politica:'Se precisar desmarcar, avise pelo WhatsApp com pelo menos 3 horas de antecedência.',pix:{tipo:'Celular',chave:'',nome,cidade:'',cobranca:'nenhuma',sinalPct:30}},
  profissionais:[{id:pid,nome:eu||'Eu',cor:'#1aa7ec',ativo:true,horarios:horPadrao(),folgas:[]}],
  servicos:m.s.map(([n,d,p,r])=>({id:'s'+uid().slice(0,8),nome:n,duracao:d,preco:p,mostrar:p!=null,profs:[pid],ativo:true,retorno:r})),
  reservas:[],bloqueios:[],clientes:{},msgs:{...MSGS},envios:{},camp:{id:'',txt:'',pub:'todos'}}}
const dadosDe=x=>{const{reservas,espera,...d}=x;return d};
/* avisos no celular (A2): a parte nativa do app pergunta ao servidor a cada ~15 min */
const temPonte=()=>{try{return !!(window.HeGu&&HeGu.configurarAvisos)}catch(e){return false}};
const avisosAtivos=()=>MODE==='real'&&temPonte()&&N().avisosOn&&AVOK;
let AVOK=false,AVST='Ligando os avisos…';
async function ativarAvisos(){if(!temPonte())return;
 if(MODE!=='real'||!N().avisosOn){try{HeGu.configurarAvisos('')}catch(e){}AVOK=false;AVST='Avisos desligados.';return}
 try{const{data,error}=await sb.rpc('agenda_chave_aviso');if(error||!data)throw error||new Error('sem chave');
  HeGu.configurarAvisos(JSON.stringify({url:CFG.url,chave:CFG.chave,token:data,hora:N().avisoHora||'08:00',nome:N().nome}));AVOK=true;AVST='Avisos ligados neste celular.';
  try{HeGu.pedirPermissao()}catch(e){}}
 catch(e){AVOK=false;AVST=/fetch|network/i.test(String(e&&e.message))?'Sem internet agora; tento de novo quando abrir o app.':'Os avisos ainda não estão disponíveis no servidor.'}}
async function buscaEspera(){if(!sb)return;try{const{data,error}=await sb.rpc('agenda_espera');if(error)throw error;S.espera=data||[];ESPOK=true}catch(e){ESPOK=false}}
const erroPt=e=>{const m=String(e&&(e.message||e.error_description)||e||'');
 if(/Invalid login/i.test(m))return 'E-mail ou senha incorretos.';if(/already registered|already exists/i.test(m))return 'Esse e-mail já tem conta. Toque em Entrar.';
 if(/Password should be|at least 6/i.test(m))return 'A senha precisa ter pelo menos 6 caracteres.';if(/valid email|invalid format/i.test(m))return 'Confira o e-mail.';
 if(/Failed to fetch|NetworkError|network/i.test(m))return 'Sem internet. Tente de novo.';if(/Email not confirmed/i.test(m))return 'Confirme o e-mail que o sistema enviou e tente de novo.';return m||'Algo deu errado. Tente de novo.'};
let tSync=null,lastDados='',synced={},salvando=false,falhou=false,tPoll=null;
const sincTxt=()=>MODE==='demo'?' · demonstração':MODE==='real'?(falhou?' · sem conexão, vou tentar de novo':salvando||tSync?' · salvando…':' · tudo salvo'):'';
function mostraSinc(){const e=$('#stx');if(e)e.textContent='HeGu Agenda'+sincTxt()}
function cacheReal(){try{localStorage.setItem(KEYR,JSON.stringify({uid:USER?.id,slug:SLUG,S}))}catch(e){}}
function sync(){cacheReal();clearTimeout(tSync);tSync=setTimeout(flush,700);mostraSinc()}
async function flush(){tSync=null;if(salvando){tSync=setTimeout(flush,800);return}salvando=true;mostraSinc();
 try{const d=dadosDe(S),j=JSON.stringify(d);
  if(j!==lastDados){const{error}=await sb.rpc('agenda_salvar',{p_slug:SLUG,p_dados:d});if(error)throw error;lastDados=j}
  for(const r of S.reservas){const k=JSON.stringify(r);if(synced[r.id]!==k){const{error}=await sb.rpc('agenda_salvar_reserva',{p:r});if(error)throw error;synced[r.id]=k}}
  falhou=false}
 catch(e){falhou=true;if(!/fetch|network/i.test(String(e.message)))toast(erroPt(e));clearTimeout(tSync);tSync=setTimeout(flush,15000)}
 salvando=false;mostraSinc()}
async function buscaReservas(){const{data,error}=await sb.rpc('agenda_reservas');if(error)throw error;return data||[]}
async function poll(){if(MODE!=='real'||document.hidden||tSync||salvando)return;
 try{const L=await buscaReservas();if(MODE!=='real'||tSync||salvando)return;const ids=new Set(S.reservas.map(r=>r.id));
  const novas=L.filter(r=>!ids.has(r.id)),antes=new Map(S.reservas.map(r=>[r.id,r.status]));
  const cancCli=L.filter(r=>r.canceladoCliente&&r.status==='cancelada'&&antes.has(r.id)&&antes.get(r.id)!=='cancelada');
  const ne0=(S.espera||[]).length;await buscaEspera();const ne=(S.espera||[]).length-ne0;if(MODE!=='real'||tSync||salvando)return;
  const mudou=JSON.stringify(L)!==JSON.stringify(S.reservas);
  S.reservas=L;normalize();synced={};L.forEach(r=>synced[r.id]=JSON.stringify(r));cacheReal();falhou=false;
  if(novas.length){const r=novas[novas.length-1];toast(novas.length>1?`${novas.length} reservas novas!`:`Nova reserva: ${first(r.cliente.nome)}, ${dExt(r.data)} às ${r.ini}`);try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}}
  else if(cancCli.length){const r=cancCli[0];toast(`${first(r.cliente.nome)} cancelou pelo link (${dBr(r.data)} às ${r.ini}).`)}
  else if(ne>0)toast(ne>1?`${ne} pessoas entraram na lista de espera.`:'Alguém entrou na lista de espera.');
  if((mudou||ne)&&$('#sheet').hidden)render()}catch(e){}}
async function loadReal(){
 let c=null;try{c=JSON.parse(localStorage.getItem(KEYR))}catch(e){}
 if(c&&c.uid===USER.id&&c.S&&c.S.negocio){S=c.S;SLUG=c.slug;normalize();MODE='real';render()}else{MODE='espera';$('#app').innerHTML=telaEspera('Abrindo sua agenda…')}
 try{const{data,error}=await sb.rpc('agenda_meu');if(error)throw error;
  if(!data){MODE='novo';S=null;render();return}
  const L=await buscaReservas();S={...data.dados,reservas:L};SLUG=data.slug;normalize();
  lastDados=JSON.stringify(dadosDe(S));synced={};L.forEach(r=>synced[r.id]=JSON.stringify(r));
  await buscaEspera();
  MODE='real';cacheReal();render();clearInterval(tPoll);tPoll=setInterval(poll,40000);ativarAvisos()}
 catch(e){if(MODE!=='real'){MODE='erro';ERRO=erroPt(e);render()}else{falhou=true;mostraSinc()}}}
let ERRO='';
const telaEspera=t=>`<main class="wrap" style="padding-top:30vh;text-align:center"><div class="mark" style="width:64px;height:64px;margin:0 auto 14px;background:var(--pri);color:#fff">${ic('agenda',36)}</div><p class="mute">${esc(t)}</p></main>`;
function topoHeGu(t,sub){return `<header class="cl-top"><div class="wrap"><span class="mark" style="width:64px;height:64px">${ic('agenda',36)}</span><div class="grow"><h1>${esc(t)}</h1><div>${esc(sub)}</div></div></div></header>`}
function renderEntrar(){document.documentElement.style.setProperty('--pri','#1aa7ec');document.documentElement.style.setProperty('--acc','#e63946');
 $('#app').innerHTML=`${topoHeGu('HeGu Agenda','Sua agenda online, com link para os clientes')}<main class="wrap cl-body"><div class="card">
 <h2>Entre ou crie sua conta</h2><p class="mute" style="margin:4px 0 0">Só e-mail e senha. Não precisa se cadastrar em nenhum outro site.</p>
 <label class="f"><span>E-mail</span><input id="le" type="email" autocomplete="email" inputmode="email" autocapitalize="off"></label>
 <label class="f"><span>Senha</span><input id="lp" type="password" autocomplete="current-password" minlength="6"></label>
 <div id="lerr" class="err"></div>
 <div class="acts"><button class="btn" data-act="entrar">Entrar</button><button class="btn out" data-act="criarconta">Criar conta</button></div>
 <button class="btn out" style="width:100%;margin-top:10px" data-act="esqueci">Esqueci a senha</button>
 <p class="mute" style="text-align:center;margin:18px 0 6px"><small>Quer ver como funciona antes?</small></p><button class="btn out" style="width:100%" data-act="demo">Ver demonstração</button></div>
 <p class="mute" style="text-align:center"><small>HeGu Apps · Aplicativos para festas, família e seu negócio</small></p></main>`}
async function entrar(criar,el){const e=$('#le').value.trim(),p=$('#lp').value,err=$('#lerr');err.textContent='';
 if(!/^\S+@\S+\.\S+$/.test(e)){err.textContent='Confira o e-mail.';return}if(p.length<6){err.textContent='A senha precisa ter pelo menos 6 caracteres.';return}
 el.disabled=true;el.textContent=criar?'Criando…':'Entrando…';
 try{const r=criar?await sb.auth.signUp({email:e,password:p}):await sb.auth.signInWithPassword({email:e,password:p});if(r.error)throw r.error;
  if(!r.data.session){err.textContent='Enviamos um e-mail de confirmação. Confirme e depois toque em Entrar.';el.disabled=false;el.textContent=criar?'Criar conta':'Entrar';return}
  USER=r.data.session.user;await loadReal()}
 catch(x){err.textContent=erroPt(x);el.disabled=false;el.textContent=criar?'Criar conta':'Entrar'}}
function renderEsqueci(){const e0=($('#le')&&$('#le').value.trim())||'';
 $('#app').innerHTML=`${topoHeGu('Esqueci a senha','Vamos mandar um código para o seu e-mail')}<main class="wrap cl-body"><div class="card">
 <label class="f"><span>E-mail da conta</span><input id="xe" type="email" inputmode="email" autocapitalize="off" value="${esc(e0)}"></label>
 <div class="acts"><button class="btn" data-act="mandarcodigo">Mandar o código</button><button class="btn out" data-act="voltarentrar">Voltar</button></div>
 <div id="xpasso2" hidden><p class="mute" style="margin:14px 0 0">Veja o e-mail (confira também o spam) e digite o código com a senha nova.</p>
 <label class="f"><span>Código do e-mail</span><input id="xc" inputmode="numeric" autocomplete="one-time-code"></label>
 <label class="f"><span>Senha nova</span><input id="xp" type="password" autocomplete="new-password" minlength="6"></label>
 <label class="f"><span>Repita a senha nova</span><input id="xp2" type="password" autocomplete="new-password" minlength="6"></label>
 <div class="acts"><button class="btn" data-act="novasenha">Trocar a senha</button></div></div>
 <div id="xerr" class="err"></div></div></main>`}
async function mandarCodigo(el){const e=$('#xe').value.trim(),err=$('#xerr');err.textContent='';
 if(!/^\S+@\S+\.\S+$/.test(e)){err.textContent='Confira o e-mail.';return}
 el.disabled=true;el.textContent='Mandando…';
 try{const r=await sb.auth.resetPasswordForEmail(e,location.protocol==='https:'?{redirectTo:location.origin+location.pathname}:{});if(r.error)throw r.error;
  $('#xpasso2').hidden=false;el.textContent='Mandar de novo';toast('Código enviado para '+e)}
 catch(x){err.textContent=erroPt(x);el.textContent='Mandar o código'}
 el.disabled=false}
async function novaSenha(el){const e=$('#xe').value.trim(),c=$('#xc').value.replace(/\s/g,''),p=$('#xp').value,err=$('#xerr');err.textContent='';
 if(!c){err.textContent='Digite o código que chegou no e-mail.';return}
 if(p.length<6){err.textContent='A senha nova precisa ter pelo menos 6 caracteres.';return}if(p!==$('#xp2').value){err.textContent='As duas senhas estão diferentes.';return}
 el.disabled=true;el.textContent='Trocando…';
 try{const v=await sb.auth.verifyOtp({email:e,token:c,type:'recovery'});if(v.error)throw v.error;
  const u=await sb.auth.updateUser({password:p});if(u.error)throw u.error;
  USER=(v.data.session&&v.data.session.user)||(u.data&&u.data.user);toast('Senha trocada.');await loadReal()}
 catch(x){err.textContent=/expired|invalid|token/i.test(String(x&&x.message))?'Código errado ou vencido. Peça outro.':erroPt(x);el.disabled=false;el.textContent='Trocar a senha'}}
function renderNovo(){$('#app').innerHTML=`${topoHeGu('Vamos montar sua agenda','Leva um minuto. Dá para mudar tudo depois.')}<main class="wrap cl-body"><div class="card">
 <label class="f"><span>Nome do negócio</span><input id="nn1" placeholder="Ex.: Barbearia do Zé"></label>
 <label class="f"><span>Tipo</span><select id="nt1">${Object.entries(MODELOS).map(([k,m])=>`<option value="${k}">${m.nome}</option>`).join('')}</select></label>
 <label class="f"><span>Seu nome (quem atende)</span><input id="ne1" autocomplete="given-name"></label>
 <label class="f"><span>WhatsApp do negócio</span><input id="nw1" inputmode="tel" placeholder="(11) 90000-0000"></label>
 <p class="mute"><small>Já começamos com serviços comuns desse tipo de negócio. Você ajusta nomes, preços e horários em Ajustes.</small></p>
 <div id="nerr1" class="err"></div><div class="acts"><button class="btn full" data-act="criar">Criar minha agenda</button><button class="btn out full" data-act="sair">Sair da conta</button></div></div></main>`}
async function criarAgenda(el){const nome=$('#nn1').value.trim(),err=$('#nerr1');if(nome.length<2){err.textContent='Escreva o nome do negócio.';return}
 if(digits($('#nw1').value).length<10){err.textContent='Informe o WhatsApp com DDD.';return}
 el.disabled=true;el.textContent='Criando…';const d=novoNegocio(nome,$('#nt1').value,$('#ne1').value.trim(),$('#nw1').value.trim());
 let slug=slugify(nome).slice(0,32);if(slug.length<3)slug+='-agenda';
 for(let i=0;i<4;i++){const{data,error}=await sb.rpc('agenda_salvar',{p_slug:slug,p_dados:dadosDe(d)});
  if(!error){S=d;normalize();SLUG=data;lastDados=JSON.stringify(dadosDe(S));synced={};MODE='real';tab='ajustes';openSet.add('link');cacheReal();toTop=true;
   try{render()}catch(x){loadReal();return}toast('Agenda criada! Agora é só compartilhar o link.');clearInterval(tPoll);tPoll=setInterval(poll,40000);buscaEspera();ativarAvisos();return}
  if(!/outro negócio/.test(error.message)){err.textContent=erroPt(error);break}slug=slugify(nome).slice(0,30)+'-'+Math.floor(100+Math.random()*900)}
 el.disabled=false;el.textContent='Criar minha agenda'}
async function trocarSlug(el){const v=slugify($('#slugIn').value).slice(0,40);if(v.length<3){toast('Use pelo menos 3 letras.');return}if(v===SLUG)return;
 el.disabled=true;const{data,error}=await sb.rpc('agenda_salvar',{p_slug:v,p_dados:dadosDe(S)});el.disabled=false;
 if(error){toast(erroPt(error));$('#slugIn').value=SLUG;return}SLUG=data;lastDados=JSON.stringify(dadosDe(S));cacheReal();render();toast('Link atualizado. Mande o novo para os clientes.')}
async function sairConta(){clearInterval(tPoll);try{if(temPonte())HeGu.configurarAvisos('')}catch(e){}AVOK=false;if(tSync){clearTimeout(tSync);await flush()}try{await sb.auth.signOut()}catch(e){}try{localStorage.removeItem(KEYR)}catch(e){}
 USER=null;S=null;MODE='entrar';closeSheet();toTop=true;render()}
function renderErro(){$('#app').innerHTML=`${topoHeGu('HeGu Agenda','')}<main class="wrap cl-body"><div class="card"><h2>Não consegui abrir</h2><p>${esc(ERRO)}</p><div class="acts"><button class="btn full" data-act="recarregar">Tentar de novo</button></div></div></main>`}
async function loadPub(){$('#app').innerHTML=telaEspera('Abrindo a agenda…');
 try{const{data,error}=await sb.rpc('agenda_publica',{p_slug:SLUG});if(error)throw error;
  if(!data){MODE='erro';ERRO='Essa agenda não existe ou mudou de endereço. Peça o link novo ao estabelecimento.';render();return}
  PUB=data;S={negocio:data.negocio,servicos:data.servicos,profissionais:data.profissionais,reservas:[],bloqueios:[],clientes:{},msgs:{...MSGS},envios:{},camp:{}};
  try{normalize()}catch(x){}S.negocio.pix=S.negocio.pix||{};document.title=S.negocio.nome+' · agendar';MODE='cliente';render()}
 catch(e){MODE='erro';ERRO=erroPt(e);render()}}
async function buscaMinha(cod,el){el.disabled=true;el.textContent='Buscando…';
 const{data,error}=await sb.rpc('agenda_minha_reserva',{p_slug:SLUG,p_codigo:cod,p_fone:cs.fone});
 if(error)cs.err=/function|schema cache|404/i.test(error.message||'')?'Esse estabelecimento ainda não ativou a troca pelo link. Fale com ele pelo WhatsApp.':erroPt(error);else cs.ger=data;render()}
async function cancelarOnline(el){el.disabled=true;el.textContent='Cancelando…';
 const{error}=await sb.rpc('agenda_cancelar_cliente',{p_slug:SLUG,p_codigo:cs.ger.codigo,p_fone:cs.fone});
 if(error){cs.err=erroPt(error);render();return}const g=cs.ger;PUB.ocupado=PUB.ocupado.filter(o=>!(o.p===g.profId&&o.d===g.data&&o.i===g.ini));cs.cancelada=true;cs.ger=null;render()}
async function entrarEspera(e,el){el.disabled=true;el.textContent='Enviando…';
 const{error}=await sb.rpc('agenda_espera_entrar',{p_slug:SLUG,p:e});
 if(error){cs.err=/function|schema cache|404/i.test(error.message||'')?'A lista de espera ainda não está ativa. Chame no WhatsApp.':erroPt(error);render();return}cs.espOk=e.data;render()}
async function reservarOnline(pid,el){el.disabled=true;el.textContent=cs.rem?'Trocando…':'Reservando…';
 const p={servicos:cs.servs,prof:pid,data:cs.data,ini:toH(cs.hora),nome:cs.nome.trim(),fone:cs.fone.trim(),nasc:cs.nd&&cs.nm?cs.nm+'-'+cs.nd:'',obs:cs.obs.trim()};
 const{data,error}=cs.rem?await sb.rpc('agenda_remarcar',{p_slug:SLUG,p_codigo:cs.rem.codigo,p_fone:cs.rem.fone,p}):await sb.rpc('agenda_reservar',{p_slug:SLUG,p});
 if(error){cs.err=erroPt(error);if(/ocupado|bloqueado|passou/.test(cs.err)){const r=await sb.rpc('agenda_publica',{p_slug:SLUG});if(r.data)PUB=r.data;cs.hora=null;cs.step=3;try{history.replaceState({step:3},'')}catch(e){}}render();return}
 PUB.ocupado.push({p:pid,d:cs.data,i:p.ini,f:data.fim});
 if(cs.rem){PUB.ocupado=PUB.ocupado.filter(o=>!(o.d===cs.rem.data&&o.i===cs.rem.ini));p.nome=cs.rem.nome;p.fone=cs.rem.fone;cs.rem=null}
 cs.done={id:'',codigo:data.codigo,profId:pid,servicos:cs.servs.slice(),nomes:data.nomes,data:cs.data,ini:p.ini,fim:data.fim,cliente:{nome:p.nome,fone:p.fone},status:data.status,total:+data.total,sinal:+data.sinal};
 cs.err='';try{history.replaceState({step:5},'')}catch(e){}toTop=true;render()}
window.voltar=function(){if(!$('#sheet').hidden){hideSheet();return true}const st=history.state||{};
 if(st.sheet||(st.step>1&&st.step<5)||(st.tab&&st.tab!=='agenda')||(MODE==='demo'&&location.hash==='#agendar')){history.back();return true}
 if(MODE!=='cliente'&&(MODE==='real'||MODE==='demo')&&tab!=='agenda'){tab='agenda';toTop=true;render();return true}return false};
async function boot(){
 try{CFG=await fetch('config.json',{cache:'no-store'}).then(r=>r.json())}catch(e){CFG={}}
 try{if(CFG.url&&window.supabase)sb=supabase.createClient(CFG.url,CFG.chave,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}})}catch(e){}
 const s=new URLSearchParams(location.search).get('s');
 if(s){SLUG=s.toLowerCase();if(!sb){MODE='erro';ERRO='Servidor não configurado.';render();return}const rc=new URLSearchParams(location.search).get('r');if(rc){cs.step='ger';cs.gcod=rc.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8)}return loadPub()}
 let demo=false;try{demo=localStorage.getItem(KEYM)==='demo'}catch(e){}
 if(demo||!sb){loadDemo();MODE='demo';render();return}
 const{data}=await sb.auth.getSession();if(data&&data.session){USER=data.session.user;return loadReal()}
 MODE='entrar';render()}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)poll();else if(tSync){clearTimeout(tSync);flush()}});
window.addEventListener('online',()=>{if(MODE==='real'&&falhou)flush()});
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el)return;act(el.dataset.act,el.dataset.v,el)});
function setK(el){const path=el.dataset.k.split('.');let o=S;while(path.length>1)o=o[path.shift()];
 if(el.type==='radio'&&!el.checked)return;let v=el.value;if(el.dataset.num)v=Number(v)||0;o[path[0]]=v;save();if(el.dataset.rr){applyTheme()}}
document.addEventListener('input',e=>{const el=e.target;
 if(el.id==='md'||el.id==='mh'||el.id==='mm')mudarUpd();
 if(el.id==='xm')cancUpd();
 if(el.dataset.k){setK(el);if(el.dataset.k==='negocio.nome'){const h=$('.top h1');if(h)h.textContent=N().nome;const lb=$('.linkbox');if(lb)lb.textContent=link()}}
 if(el.dataset.c)cs[el.dataset.c]=el.value;
 if(el.id==='busca'){busca=el.value;const q=busca.toLowerCase();$('#clist').innerHTML=cl(clientes().filter(c=>!q||c.nome.toLowerCase().includes(q)||(digits(q)&&digits(c.fone).includes(digits(q)))).sort((a,b)=>(b.ult||'').localeCompare(a.ult||'')))}});
document.addEventListener('change',e=>{const el=e.target;
 if(el.id==='mp'||el.id==='md'||el.id==='mh')mudarUpd();
 if(el.id==='cmexe'&&S){N().clienteMexe=el.checked;save();render()}
 if(el.id==='fidon'&&S){N().fidelidade.on=el.checked;openSet.add('fid');save();render()}
 if(el.id==='avon'&&S){N().avisosOn=el.checked;save();ativarAvisos();render()}
 if(el.dataset&&el.dataset.k==='negocio.avisoHora'&&S)setTimeout(ativarAvisos,50);
 if((el.id==='cpr'||el.id==='cpk')&&$('#vf')){const z=($('#cpr')&&$('#cpr').checked)||($('#cpk')&&$('#cpk').value);$('#vf').value=z?0:$('#vf').dataset.tot}
 if(el.dataset.k){setK(el);if(el.type==='color'||el.type==='radio'||el.tagName==='SELECT')render()}
 if(el.id==='dpick'&&el.value){setDia(el.value);render()}
 if(el.id==='logoIn'&&el.files[0]){const f=el.files[0],img=new Image(),u=URL.createObjectURL(f);img.onload=()=>{const c=document.createElement('canvas'),s=Math.min(1,256/Math.max(img.width,img.height));c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);N().logo=c.toDataURL('image/webp',.9).startsWith('data:image/webp')?c.toDataURL('image/webp',.9):c.toDataURL('image/png');URL.revokeObjectURL(u);save();render();toast('Logo atualizado.')};img.onerror=()=>toast('Não consegui ler essa imagem.');img.src=u}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideSheet()});
window.addEventListener('hashchange',()=>{closeSheet();toTop=true;render()});
window.addEventListener('popstate',e=>{const st=e.state||{},was=!$('#sheet').hidden;if(st.sheet)return;closeSheet();
 if(MODE==='cliente'||location.hash==='#agendar'){const n=st.step||1;if(n<5){cs.done=null;cs.step=n}}else tab=st.tab||'agenda';
 if(!was)toTop=true;render()});
try{if(!history.state)history.replaceState({tab:'agenda'},'')}catch(e){}
boot();
}
