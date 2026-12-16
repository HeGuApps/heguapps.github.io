/* HeGu Part no iPhone: guarda os dados quando o app vai para trás (no Android quem faz é a parte nativa). */
document.addEventListener('visibilitychange',function(){if(document.hidden&&window.salvaJa)try{salvaJa()}catch(e){}});
window.addEventListener('pagehide',function(){if(window.salvaJa)try{salvaJa()}catch(e){}});
