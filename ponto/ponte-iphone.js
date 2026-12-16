/* HeGu Ponto no iPhone: no Android quem fala com o Apps Script é a parte nativa; aqui é o próprio navegador. */
window.HeGuNativo={enviar:function(id,url,corpo){
 if(!/^https:\/\/script\.google\.com\/(a\/[^\/]+\/)?macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url)){setTimeout(function(){window.__heguResposta(id,false,'')},0);return}
 fetch(url,{method:'POST',body:corpo,headers:{'Content-Type':'text/plain;charset=utf-8'},redirect:'follow'})
  .then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.text()})
  .then(function(t){window.__heguResposta(id,true,t)},function(){window.__heguResposta(id,false,'')});
}};
