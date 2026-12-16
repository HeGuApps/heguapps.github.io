/* HeGu Agenda para iPhone: faz no navegador o que a parte nativa do Android faz
   (window.HeGu: salvarArquivo, configurarAvisos, pedirPermissao).
   - Planilhas: abre o "Compartilhar" do iPhone (Salvar em Arquivos, WhatsApp, e-mail…).
   - Avisos: o iPhone não deixa um app web rodar escondido, então a conferência
     (a mesma do Android, rpc agenda_avisos) é feita toda vez que o app abre ou volta para a tela. */
(function(){
 'use strict';
 if(new URLSearchParams(location.search).get('s'))return; // página de reserva do cliente: não precisa
 var K='hegu_avisos_web';
 function ler(){try{return JSON.parse(localStorage.getItem(K)||'{}')||{}}catch(e){return {}}}
 function gravar(o){try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}}
 function hojeISO(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
 function horaAgora(){var d=new Date();return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)}
 function minutos(h){var p=String(h||'').split(':');return (+p[0]||0)*60+(+p[1]||0)}

 /* aviso dentro do app, no lugar da notificação do Android */
 var fila=[],mostrando=false;
 function aviso(titulo,texto){fila.push([titulo,texto]);if(!mostrando)proximo()}
 function proximo(){var a=fila.shift();if(!a){mostrando=false;return}mostrando=true;
  var el=document.createElement('div');el.className='hegu-aviso';el.setAttribute('role','alert');
  el.innerHTML='<b></b><span></span><button type="button" aria-label="Fechar aviso">×</button>';
  el.querySelector('b').textContent=a[0];el.querySelector('span').textContent=a[1];
  var fechar=function(){if(!el.parentNode)return;el.classList.remove('on');setTimeout(function(){el.remove();proximo()},250)};
  el.querySelector('button').onclick=fechar;el.onclick=function(e){if(e.target.tagName!=='BUTTON')fechar()};
  document.body.appendChild(el);requestAnimationFrame(function(){el.classList.add('on')});setTimeout(fechar,9000)}

 var conferindo=false;
 function conferir(){var p=ler();if(!p.token||!p.url||!p.chave||!/^https:\/\//.test(p.url)||conferindo||document.hidden)return;
  if(navigator.onLine===false)return;conferindo=true;
  var desde=p.desde||Date.now();
  fetch(p.url.replace(/\/+$/,'')+'/rest/v1/rpc/agenda_avisos',{method:'POST',headers:{'apikey':p.chave,'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({p_chave:p.token,p_desde:desde})})
  .then(function(r){return r.ok?r.text():''}).then(function(t){conferindo=false;t=(t||'').trim();if(!t||t==='null')return;var j=JSON.parse(t);p=ler();if(!p.token)return;
   var novas=+j.novas||0,canc=+j.canceladas||0,esp=+j.espera||0,nome=p.nome||'HeGu Agenda';
   if(novas+canc+esp>0){var titulo=novas>1?novas+' reservas novas':novas===1?'Reserva nova':canc>0?'Cancelamento pelo link':'Lista de espera',s=[];
    if(novas===1&&j.ultima)s.push(j.ultima);else if(novas>1&&j.ultima)s.push('A mais recente: '+j.ultima);
    if(canc>0)s.push(canc===1?'1 cliente cancelou pelo link':canc+' clientes cancelaram pelo link');
    if(esp>0)s.push(esp===1?'1 pessoa entrou na lista de espera':esp+' pessoas entraram na lista de espera');
    aviso(titulo+' · '+nome,s.join('. '))}
   if(j.agora)p.desde=+j.agora;
   var hoje=hojeISO(),hora=horaAgora(),alvo=p.hora||'08:00';
   if(alvo.length===5&&hora>=alvo&&p.diaResumo!==hoje){var hj=+j.hoje||0,am=+j.amanha||0;
    aviso('Seu dia · '+nome,(hj===0?'Nenhum horário hoje':hj===1?'1 horário hoje':hj+' horários hoje')+(am>0?'. Amanhã: '+am+(am===1?' cliente. Mande o lembrete pela agenda.':' clientes. Mande os lembretes pela agenda.'):'. Veja as mensagens sugeridas do dia.'));
    p.diaResumo=hoje}
   gravar(p)}).catch(function(){conferindo=false})}

 window.HeGu={
  salvarArquivo:function(nome,mime,texto){
   var tipo=(mime||'text/csv')+';charset=utf-8',f=null;
   try{f=new File([texto],nome,{type:tipo})}catch(e){}
   if(f&&navigator.canShare&&navigator.share){try{if(navigator.canShare({files:[f]})){navigator.share({files:[f],title:nome}).catch(function(e){if(e&&e.name!=='AbortError')baixarComum(nome,texto,tipo)});return}}catch(e){}}
   baixarComum(nome,texto,tipo)},
  configurarAvisos:function(json){
   if(!json){var p=ler();gravar({desde:p.desde,diaResumo:p.diaResumo});return}
   var c={};try{c=JSON.parse(json)}catch(e){return}var p=ler();
   var novo=p.token!==c.token;
   gravar({url:c.url,chave:c.chave,token:c.token,hora:c.hora||'08:00',nome:c.nome||'HeGu Agenda',desde:novo?Date.now():(p.desde||Date.now()),diaResumo:p.diaResumo||''});
   setTimeout(conferir,1500)},
  pedirPermissao:function(){}
 };
 function baixarComum(nome,texto,tipo){try{var b=new Blob([texto],{type:tipo}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=nome;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){try{URL.revokeObjectURL(u)}catch(e){}},4000)}catch(e){}}

 document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(conferir,800)});
 window.addEventListener('online',function(){setTimeout(conferir,800)});
 setInterval(conferir,5*60*1000); // com o app aberto na tela, confere a cada 5 minutos
})();
