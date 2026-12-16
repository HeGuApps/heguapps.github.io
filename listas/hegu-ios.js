/* HeGu Apps no iPhone: tela de chave (a mesma do Android, função hegu_ativar no servidor da HeGu Chaves),
   passo a passo para instalar na Tela de Início (no Safari) e cache para abrir sem internet.
   Configuração em window.HEGU_IOS = {nome, produto, livre()} antes deste arquivo. */
(function(){
 'use strict';
 var C=window.HEGU_IOS||{};
 if('serviceWorker' in navigator&&location.protocol==='https:'){window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})})}
 var ua0=navigator.userAgent||'';
 var ehIOS0=/iPhone|iPad|iPod/.test(ua0)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 /* Downloads (planilhas, PDFs, mundos salvos): no iPhone, em vez de abrir o arquivo numa tela sem volta,
    abre o Compartilhar (Salvar em Arquivos, WhatsApp, e-mail). */
 if(ehIOS0&&navigator.share&&navigator.canShare&&window.File){
  var blobs={},criar=URL.createObjectURL.bind(URL);
  URL.createObjectURL=function(b){var u=criar(b);try{if(b instanceof Blob)blobs[u]=b}catch(e){}return u};
  var dataParaBlob=function(d){var m=/^data:([^;,]*)(;base64)?,(.*)$/.exec(d);if(!m)return null;
   var dados=m[2]?atob(m[3]):decodeURIComponent(m[3]),a=new Uint8Array(dados.length);for(var i=0;i<dados.length;i++)a[i]=dados.charCodeAt(i)&255;return new Blob([a],{type:m[1]||'application/octet-stream'})};
  var clique=HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click=function(){
   try{var h=this.getAttribute('href')||'',nome=this.getAttribute('download');
    if(nome!==null&&(/^blob:/.test(h)||/^data:/.test(h))){
     var b=/^blob:/.test(h)?blobs[h]:dataParaBlob(h);
     if(b){var f=new File([b],nome||'arquivo',{type:b.type||'application/octet-stream'});
      if(navigator.canShare({files:[f]})){navigator.share({files:[f]}).catch(function(){});return}}}}catch(e){}
   return clique.apply(this,arguments)};
 }
 try{if(C.livre&&C.livre())return}catch(e){}
 var URL_ATIVAR='https://dffdtvgfdwglefnijezf.supabase.co/rest/v1/rpc/hegu_ativar';
 var CHAVE_API='sb_publishable_31Bw3JlwRffZCtzQpRxUkQ_vSgPehD4';
 var PRODUTO=C.produto; // o mesmo do Android: a mesma chave vale nos dois (até 2 aparelhos)
 var SITE='https://heguapps.github.io/',CONTATO='Heguapps@gmail.com',NOME=C.nome||'HeGu Apps';
 var RECONFERIR=12*60*60*1000,K='hegu_ativacao_'+PRODUTO;

 function ler(){try{return JSON.parse(localStorage.getItem(K)||'{}')||{}}catch(e){return {}}}
 function gravar(o){try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}}
 var ua=navigator.userAgent||'';
 var ehIOS=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 var instalado=window.navigator.standalone===true||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches);
 function modelo(){return (/iPad/.test(ua)?'iPad':/iPhone/.test(ua)?'iPhone':ehIOS?'iPad':/Android/.test(ua)?'Android':'Computador')+' (app web)'}

 function aparelho(){var o=ler();if(!o.aparelho){o.aparelho=(window.crypto&&crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(36).slice(2));gravar(o)}
  var txt=PRODUTO+':'+o.aparelho;
  if(!(window.crypto&&crypto.subtle))return Promise.resolve(o.aparelho.replace(/-/g,'').slice(0,32));
  return crypto.subtle.digest('SHA-256',new TextEncoder().encode(txt)).then(function(b){var a=new Uint8Array(b),s='';for(var i=0;i<16;i++)s+=('0'+a[i].toString(16)).slice(-2);return s})}

 function chamar(email,chave,registrar){return aparelho().then(function(ap){
  var ctl=window.AbortController?new AbortController():null;if(ctl)setTimeout(function(){ctl.abort()},20000);
  return fetch(URL_ATIVAR,{method:'POST',headers:{'Content-Type':'application/json','apikey':CHAVE_API},signal:ctl&&ctl.signal,
   body:JSON.stringify({p_email:email,p_chave:chave,p_produto:PRODUTO,p_aparelho:ap,p_modelo:modelo(),p_registrar:registrar})})
  .then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json()})})}

 function textoMotivo(m){
  if(m==='invalida')return 'Email ou chave não conferem. Use o mesmo email da compra e confira a chave.';
  if(m==='bloqueada')return 'Esta chave foi bloqueada. Fale com '+CONTATO+'.';
  if(m==='sem_app')return 'Esta chave não inclui o '+NOME+'. Fale com '+CONTATO+'.';
  if(m==='limite')return 'Esta chave já está em uso em 2 aparelhos. Para trocar de aparelho, fale com '+CONTATO+'.';
  if(m==='aparelho_removido')return 'Este aparelho foi desligado da sua chave. Digite o email e a chave para ativar de novo.';
  if(m==='espere')return 'Muitas tentativas. Espere 15 minutos e tente de novo.';
  if(m==='rede')return 'Sem conexão com a internet. Conecte e tente de novo.';
  return 'Não deu para ativar agora. Tente de novo em instantes.'}

 var css='.hg-cap{position:fixed;inset:0;top:0;left:0;right:0;bottom:0;z-index:2147483000;background:#0b1f3a;color:#fff;overflow:auto;-webkit-overflow-scrolling:touch;font-family:-apple-system,system-ui,"Segoe UI",Roboto,sans-serif;text-align:center;padding:calc(32px + env(safe-area-inset-top)) 24px calc(32px + env(safe-area-inset-bottom));box-sizing:border-box;-webkit-text-size-adjust:100%}'+
 '.hg-cap *{box-sizing:border-box}.hg-cap .col{max-width:420px;margin:0 auto;display:flex;flex-direction:column;align-items:stretch;min-height:100%;justify-content:center}'+
 '.hg-cap img{width:84px;height:84px;border-radius:20px;margin:0 auto}.hg-cap h2{font-size:23px;font-weight:800;margin:16px 0 0;line-height:1.2;color:#fff}'+
 '.hg-cap p{color:#c9d6e6;font-size:15px;margin:10px 0 0;line-height:1.45}.hg-cap small{display:block;color:#9fb3c8;font-size:13px;margin-top:14px;line-height:1.4}'+
 '.hg-cap input{display:block;width:100%;margin:12px 0 0;font:inherit;font-size:17px;color:#10233f;background:#fff;border:0;border-radius:12px;padding:13px 14px;min-height:48px;text-align:left;-webkit-appearance:none}.hg-cap input::placeholder{color:#7a8899}'+
 '.hg-cap .b{display:flex;align-items:center;justify-content:center;width:100%;border:0;border-radius:14px;min-height:50px;font:inherit;font-weight:800;font-size:18px;margin-top:18px;cursor:pointer;color:#fff;background:#e63946;text-decoration:none}.hg-cap .b:disabled{opacity:.6}'+
 '.hg-cap .b2{background:#4fa3e0;color:#0b1f3a;font-size:15px;margin-top:14px;min-height:46px}.hg-cap .lk{background:none;border:0;color:#9fb3c8;font:inherit;font-size:14px;text-decoration:underline;margin-top:16px;cursor:pointer}'+
 '.hg-cap .msg{color:#ffd166;min-height:1.4em}.hg-cap ol{text-align:left;margin:18px 0 0;padding-left:22px;color:#e6f0f7;font-size:16px;line-height:1.5}.hg-cap ol li{margin-top:10px}'+
 '.hg-cap .ic{display:inline-flex;align-items:center;justify-content:center;vertical-align:-6px;width:28px;height:28px;border-radius:8px;background:#1d3a63;margin:0 2px}'+
 '.hg-toast{position:fixed;left:50%;bottom:calc(30px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483001;background:#1f9d55;color:#fff;font:700 15px -apple-system,system-ui,sans-serif;padding:12px 18px;border-radius:14px;box-shadow:0 8px 24px rgba(0,0,0,.3)}';
 function estilo(){if(document.getElementById('hg-cap-css'))return;var s=document.createElement('style');s.id='hg-cap-css';s.textContent=css;document.head.appendChild(s)}
 var capa=null,htmlOverflow='';
 function abrir(html){estilo();if(!capa){capa=document.createElement('div');capa.className='hg-cap';capa.setAttribute('role','dialog');capa.setAttribute('aria-modal','true');document.body.appendChild(capa);htmlOverflow=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden'}
  capa.innerHTML='<div class="col">'+html+'</div>';return capa}
 function fechar(){if(capa){capa.remove();capa=null;document.documentElement.style.overflow=htmlOverflow}
  try{window.dispatchEvent(new Event('hegu-ativado'))}catch(e){}}

 var icCompart='<span class="ic" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg></span>';
 var icMais='<span class="ic" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg></span>';

 function telaInstalar(){abrir('<img src="apple-touch-icon.png" alt=""><h2>Instale o '+NOME+' no iPhone</h2>'+
  '<p>Assim ele fica com ícone na Tela de Início e abre em tela cheia, como um app.</p>'+
  '<ol><li>Toque em '+icCompart+' <b>Compartilhar</b>, na barra do Safari.</li><li>Role e toque em '+icMais+' <b>Adicionar à Tela de Início</b>.</li><li>Toque em <b>Adicionar</b> e abra o '+NOME+' pelo ícone novo.</li></ol>'+
  '<small>Use o Safari. Se o botão não aparecer, toque nos três pontinhos ao lado do endereço. Ative a chave já no app instalado: o que você faz aqui no navegador fica separado do app.</small>'+
  '<a class="b b2" href="instalar.html">Ver o passo a passo com imagens</a>'+
  '<button class="lk" type="button" id="hg-seguir">Usar aqui no navegador mesmo assim</button>');
  document.getElementById('hg-seguir').onclick=function(){try{sessionStorage.setItem('hg_nav','1')}catch(e){}if(ler().ativo)fechar();else telaAtivar()}}

 function telaAtivar(){var o=ler();
  abrir('<img src="apple-touch-icon.png" alt=""><h2>Ativar '+NOME+'</h2>'+
  '<p>'+(o.aviso||'Digite o email usado na compra e a chave que você recebeu da HeGu Apps.')+'</p>'+
  '<input id="hg-email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" placeholder="Seu email">'+
  '<input id="hg-chave" type="text" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Chave (ex.: ABCD-EFGH-JKLM)">'+
  '<button class="b" type="button" id="hg-ativar">Ativar</button><p class="msg" id="hg-msg" role="status" aria-live="polite"></p>'+
  '<small>Precisa de internet só nesta primeira vez. A chave vale para este app em até 2 aparelhos, contando iPhone e Android.</small>'+
  '<button class="b b2" type="button" id="hg-comprar">Ainda não tenho a chave</button>'+
  '<small>Comprou e não recebeu? Fale com '+CONTATO+'</small>');
  var em=document.getElementById('hg-email'),ch=document.getElementById('hg-chave'),bt=document.getElementById('hg-ativar'),msg=document.getElementById('hg-msg');
  em.value=o.email||'';
  document.getElementById('hg-comprar').onclick=function(){window.open(SITE,'_blank')||(location.href=SITE)};
  function acao(){var e=em.value.trim(),k=ch.value.trim();
   if(e.length<5||e.indexOf('@')<0){msg.textContent='Digite o email usado na compra.';return}
   if(k.length<6){msg.textContent='Digite a chave que você recebeu.';return}
   bt.disabled=true;msg.textContent='Conferindo a chave…';
   chamar(e,k,true).then(function(r){return r&&r.ok?'ok':(r&&r.motivo)||'erro'},function(){return 'rede'}).then(function(m){bt.disabled=false;
    if(m==='ok'){var x=ler();x.ativo=true;x.email=e;x.chave=k;x.conferido=Date.now();delete x.aviso;gravar(x);fechar();toastAtivo()}
    else msg.textContent=textoMotivo(m)})}
  bt.onclick=acao;ch.addEventListener('keydown',function(ev){if(ev.key==='Enter'){ev.preventDefault();acao()}})}

 function toastAtivo(){estilo();var t=document.createElement('div');t.className='hg-toast';t.setAttribute('role','status');t.textContent='Pronto! '+NOME+' ativado.';document.body.appendChild(t);setTimeout(function(){t.remove()},3500)}

 var conferindo=false;
 function conferirSePreciso(){var o=ler();if(!o.ativo||conferindo||Date.now()-(o.conferido||0)<RECONFERIR||navigator.onLine===false)return;conferindo=true;
  chamar(o.email||'',o.chave||'',false).then(function(r){return r&&r.ok?'ok':(r&&r.motivo)||''},function(){return null}).then(function(m){conferindo=false;
   if(m===null)return; var x=ler();
   if(m==='ok'){x.conferido=Date.now();gravar(x);return}
   if(m==='invalida'||m==='bloqueada'||m==='sem_app'||m==='aparelho_removido'){x.ativo=false;x.aviso=textoMotivo(m);gravar(x);telaAtivar()}})}

 window.HEGU_IOS_ATIVO=function(){return !!ler().ativo};
 function iniciar(){
  var o=ler(),noNavegador=false;try{noNavegador=sessionStorage.getItem('hg_nav')==='1'}catch(e){}
  if(ehIOS&&!instalado&&!noNavegador){telaInstalar();return}
  if(!o.ativo){telaAtivar();return}
  conferirSePreciso()}
 document.addEventListener('visibilitychange',function(){if(!document.hidden)conferirSePreciso()});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar();
})();
