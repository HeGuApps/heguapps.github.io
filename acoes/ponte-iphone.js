/* HeGu Ações no iPhone. 1) O iPhone não deixa o app buscar as cotações direto no Yahoo; elas passam pelo
   repasse da HeGu Apps (só cotações, nada é guardado). 2) Sem o serviço de fundo do Android, os alertas de
   preço são conferidos enquanto o app está aberto, com o mesmo texto do aviso do Android. */
(function(){
 var REPASSE='https://dffdtvgfdwglefnijezf.supabase.co/functions/v1/acoes-cotacoes?u=';
 var YH=/^https:\/\/query[12]\.finance\.yahoo\.com(\/.*)$/;
 var abrir=XMLHttpRequest.prototype.open;
 XMLHttpRequest.prototype.open=function(m,url){var a=[].slice.call(arguments);var x=YH.exec(String(url));if(x)a[1]=REPASSE+encodeURIComponent(x[1]);return abrir.apply(this,a)};
 function ler(){try{var j=JSON.parse(localStorage.getItem('hgacoes_alertas')||'{"lista":[]}');j.lista=j.lista||[];return j}catch(e){return {lista:[]}}}
 function nf(v){return v.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})}
 function preco(sym){return fetch(REPASSE+encodeURIComponent('/v8/finance/chart/'+encodeURIComponent(sym)+'?range=1d&interval=1d')).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json()})
  .then(function(j){var p=j.chart.result[0].meta.regularMarketPrice;if(!(p>0))throw new Error('sem preço');return p})}
 var ocupado=false,ultima=0;
 function conferir(){if(ocupado||document.hidden||navigator.onLine===false)return;var cfg=ler(),pend=cfg.lista.filter(function(a){return a.ativo!==false&&!a.disparou});
  if(!pend.length||Date.now()-ultima<5*60000)return;ocupado=true;ultima=Date.now();
  var avisos=[],feitos={};
  Promise.all(pend.map(function(a){return preco(a.sym).then(function(p){feitos[a.id]={p:p}},function(){})})).then(function(){
   var atual=ler();
   atual.lista.forEach(function(a){var f=feitos[a.id];if(!f||a.disparou||a.ativo===false)return;var p=f.p,v=+a.valor,acima=a.tipo==='acima';
    a.ultimo=p;a.conferido=Date.now();
    if(acima?p>=v:p<=v){a.disparou=Date.now();a.preco=p;var nome=String(a.sym).replace('.SA','').replace('^BVSP','IBOV');
     avisos.push({sym:a.sym,t:nome+' '+(acima?'subiu para ':'caiu para ')+nf(p),x:'Seu alerta: '+(acima?'acima de ':'abaixo de ')+nf(v)+'. Cotação com atraso de até 15 min.'})}});
   try{localStorage.setItem('hgacoes_alertas',JSON.stringify(atual))}catch(e){}
   ocupado=false;
   avisos.forEach(function(w,i){setTimeout(function(){if(navigator.vibrate)navigator.vibrate([200,100,200]);
    if(confirm('🔔 '+w.t+'\n\n'+w.x+'\n\nVer o gráfico agora?')&&window.abrirDoAlerta)window.abrirDoAlerta(w.sym)},i*300)})
  },function(){ocupado=false})}
 window.addEventListener('load',function(){setTimeout(conferir,4000);setInterval(conferir,60000)});
 document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(conferir,1500)});
})();
