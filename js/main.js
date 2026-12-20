(function(){
  const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
  const CORREO='cottolengoriocuarto@consolacion.org', CORREO_DIR='direccion.cottolengoriocuarto@consolacion.org';

  // Iconos
  if(window.lucide) lucide.createIcons();

  const anio=$('#anio'); if(anio) anio.textContent=new Date().getFullYear();

  // Scroll: cabecera, progreso, botón arriba
  const cab=$('#cab'), arriba=$('#arriba'), prog=$('#progreso');
  function alScroll(){
    const h=document.documentElement, max=h.scrollHeight-h.clientHeight, p=max>0?h.scrollTop/max*100:0;
    if(prog) prog.style.width=p+'%';
    if(cab) cab.classList.toggle('scrolled',scrollY>40);
    if(arriba) arriba.classList.toggle('ver',scrollY>700);
  }
  addEventListener('scroll',alScroll,{passive:true}); alScroll();
  if(arriba) arriba.onclick=()=>scrollTo({top:0,behavior:'smooth'});

  // Menú móvil
  const hamb=$('#hamb'), menu=$('#menu'), velo=$('#velo');
  function menuToggle(f){const a=menu.classList.toggle('abierto',f);hamb.classList.toggle('abierto',a);velo.classList.toggle('ver',a);hamb.setAttribute('aria-expanded',a);hamb.setAttribute('aria-label',a?'Cerrar menú':'Abrir menú');document.body.classList.toggle('menu-abierto',a)}
  if(hamb&&menu&&velo){
    hamb.onclick=()=>menuToggle(); velo.onclick=()=>menuToggle(false);
    $$('#menu a').forEach(a=>a.addEventListener('click',()=>menuToggle(false)));
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('abierto')){menuToggle(false);hamb.focus()}});
    matchMedia('(min-width:1241px)').addEventListener('change',e=>{if(e.matches)menuToggle(false)});
  }

  // Revelar al hacer scroll
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('ver');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -50px 0px'});
  $$('.rv').forEach(el=>io.observe(el));

  // Contadores
  const ioC=new IntersectionObserver(es=>es.forEach(e=>{
    if(!e.isIntersecting)return; const el=e.target,fin=parseFloat(el.dataset.fin),dec=+el.dataset.dec||0,t0=performance.now(),dur=2000;
    (function paso(t){const p=Math.min((t-t0)/dur,1),v=fin*(1-Math.pow(1-p,4));el.textContent=v.toFixed(dec).replace('.',',');if(p<1)requestAnimationFrame(paso)})(t0);
    ioC.unobserve(el);
  }),{threshold:.6});
  $$('.cont').forEach(el=>ioC.observe(el));

  // Pestañas (página Sumate). Se pueden abrir con un enlace: sumate.html#voluntariado
  function abrir(id){
    if(!document.getElementById(id)||!document.getElementById(id).classList.contains('panel'))return false;
    $$('.tab').forEach(b=>b.classList.toggle('activa',b.dataset.panel===id));
    $$('.panel').forEach(p=>p.classList.toggle('activo',p.id===id));
    return true;
  }
  $$('.tab').forEach(b=>b.onclick=()=>abrir(b.dataset.panel));
  function desdeHash(){
    const id=location.hash.slice(1);
    if(id&&abrir(id)){const t=$('.tabs');if(t)setTimeout(()=>t.scrollIntoView({behavior:'smooth'}),50)}
  }
  addEventListener('hashchange',desdeHash); desdeHash();

  // Toast
  let tt; function aviso(m){const t=$('#toast');if(!t)return;t.querySelector('span').textContent=m;t.classList.add('ver');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('ver'),2800)}

  // Copiar alias
  $$('[data-copiar]').forEach(b=>b.onclick=()=>{const v=b.dataset.copiar;(navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).then(()=>aviso('Alias copiado: '+v)).catch(()=>aviso('Alias: '+v))});

  // Visita virtual: el vídeo de YouTube solo se carga al pulsar (sin cookies hasta entonces)
  const btnVisita=$('#btnVisita');
  if(btnVisita) btnVisita.onclick=()=>{
    const v=btnVisita.closest('.visor');
    v.classList.add('reproduciendo');
    v.innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/x7-MBwFae8c?autoplay=1&rel=0" title="Visita virtual del Pequeño Cottolengo Don Orione" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
  };

  // Vídeos de YouTube que solo se cargan al pulsar (modo sin cookies)
  $$('.yt-play').forEach(b=>b.addEventListener('click',()=>{
    const w=b.parentElement;
    w.innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+b.dataset.yt+'?autoplay=1&rel=0" title="'+(b.dataset.titulo||'Vídeo')+'" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
  }));

  // Formularios → se envían a Google Forms (las respuestas llegan a la cuenta del Cottolengo)
  const fC=$('#formContacto');
  if(fC){
    const motivo=new URLSearchParams(location.search).get('motivo');
    if(motivo){const sel=$('#cMotivo');if([...sel.options].some(o=>o.value===motivo))sel.value=motivo}
  }
  document.querySelectorAll('form[data-gform]').forEach(f=>{
    const est=f.querySelector('.gf-estado'), btn=f.querySelector('[type=submit]');
    f.addEventListener('submit',async e=>{
      e.preventDefault();
      if(!f.checkValidity()){f.reportValidity();return}
      const datos=new URLSearchParams();
      new FormData(f).forEach((v,n)=>{if(n.startsWith('entry.')&&String(v).trim()!=='')datos.append(n,v)});
      btn.disabled=true; est.className='gf-estado'; est.textContent='Enviando…';
      try{
        await fetch(f.dataset.gform,{method:'POST',mode:'no-cors',body:datos});
        f.reset(); est.className='gf-estado ok'; est.textContent='¡Gracias! Recibimos tu mensaje y nos pondremos en contacto con vos.';
        aviso('Mensaje enviado. ¡Gracias!');
      }catch(err){
        est.className='gf-estado error'; est.textContent='No pudimos enviar el formulario. Probá de nuevo o escribinos a '+CORREO+'.';
      }finally{btn.disabled=false}
    });
  });
})();

// Visor de fotos de la galería
(function(){
  const dlg=document.getElementById('visorFoto'); if(!dlg||!dlg.showModal) return;
  const enlaces=[...document.querySelectorAll('[data-galeria]')]; let i=0, origen=null;
  const img=dlg.querySelector('img'), cap=dlg.querySelector('figcaption');
  function mostrar(n){i=(n+enlaces.length)%enlaces.length;const a=enlaces[i],m=a.querySelector('img');img.src=a.href;img.alt=m.alt;cap.textContent=m.alt+' ('+(i+1)+' de '+enlaces.length+')'}
  enlaces.forEach((a,n)=>a.addEventListener('click',e=>{e.preventDefault();origen=a;mostrar(n);dlg.showModal()}));
  dlg.querySelector('.vf-cerrar').onclick=()=>dlg.close();
  dlg.querySelector('.vf-ant').onclick=()=>mostrar(i-1);
  dlg.querySelector('.vf-sig').onclick=()=>mostrar(i+1);
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  dlg.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')mostrar(i-1);if(e.key==='ArrowRight')mostrar(i+1)});
  dlg.addEventListener('close',()=>{if(origen)origen.focus()});
})();

/* Carrusel de fotos de portada */
(function(){
  var cont=document.getElementById('heroFondos');
  if(!cont) return;
  var fotos=cont.querySelectorAll('.fondo'), ctrl=document.querySelector('.hero-ctrl');
  var puntos=ctrl.querySelectorAll('.hp'), btn=ctrl.querySelector('.hp-pausa');
  var i=0, t=null, parado=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ir(n){
    fotos[i].classList.remove('ver'); puntos[i].classList.remove('activo'); puntos[i].removeAttribute('aria-current');
    i=(n+fotos.length)%fotos.length;
    void fotos[i].offsetWidth;
    fotos[i].classList.add('ver'); puntos[i].classList.add('activo'); puntos[i].setAttribute('aria-current','true');
  }
  function arrancar(){ clearInterval(t); if(!parado) t=setInterval(function(){ ir(i+1); },6000); }
  function estado(){
    ctrl.classList.toggle('parado',parado);
    btn.setAttribute('aria-label',parado?'Reanudar el pase de fotos':'Pausar el pase de fotos');
  }
  puntos.forEach(function(p,n){ p.addEventListener('click',function(){ ir(n); arrancar(); }); });
  btn.addEventListener('click',function(){ parado=!parado; estado(); arrancar(); });
  document.addEventListener('visibilitychange',function(){ if(document.hidden) clearInterval(t); else arrancar(); });
  estado(); arrancar();
})();

/* Carrusel "Conoce a nuestros Residentes" */
(function(){
  const cv=document.getElementById('cv'); if(!cv) return;
  const items=[...cv.querySelectorAll('.cv-item')], n=items.length;
  const pista=document.getElementById('cvPista'), puntos=document.getElementById('cvPuntos');
  const estado=document.getElementById('cvEstado'), pausaBtn=document.getElementById('cvPausa');
  const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  let cur=0, timer=null, pausado=reduce, manual=false;
  items.forEach((_,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Ir a la foto '+(i+1));b.onclick=()=>{ir(i);manual=true;parar()};puntos.appendChild(b)});
  function pinta(){
    items.forEach((it,i)=>{
      let o=i-cur; if(o>n/2)o-=n; if(o<-n/2)o+=n;
      const a=Math.abs(o), vis=a<=2;
      it.style.setProperty('--o',vis?o:(o>0?3:-3));
      it.style.setProperty('--a',Math.min(a,3));
      it.classList.toggle('act',o===0);
      it.style.visibility=vis?'visible':'hidden';
      it.setAttribute('aria-hidden',o===0?'false':'true');
    });
    [...puntos.children].forEach((b,i)=>b.setAttribute('aria-current',i===cur?'true':'false'));
  }
  function ir(i){cur=(i+n)%n;pinta();estado.textContent=items[cur].querySelector('img').alt+' ('+(cur+1)+' de '+n+')'}
  function parar(){clearInterval(timer);timer=null}
  function arranca(){parar();if(pausado||manual)return;timer=setInterval(()=>ir(cur+1),5000)}
  function actualizaPausa(){pausaBtn.innerHTML='<i data-lucide="'+(pausado?'play':'pause')+'"></i>';pausaBtn.setAttribute('aria-label',pausado?'Reanudar el avance automático':'Pausar el avance automático');window.lucide&&lucide.createIcons()}
  cv.querySelector('.cv-prev').onclick=()=>{ir(cur-1);manual=true;parar()};
  cv.querySelector('.cv-next').onclick=()=>{ir(cur+1);manual=true;parar()};
  pausaBtn.onclick=()=>{pausado=!pausado;manual=false;actualizaPausa();pausado?parar():arranca()};
  items.forEach((it,i)=>it.addEventListener('click',()=>{if(i!==cur&&!moved){ir(i);manual=true;parar()}}));
  cv.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){ir(cur-1);manual=true;parar()}else if(e.key==='ArrowRight'){ir(cur+1);manual=true;parar()}});
  cv.tabIndex=0;
  let x0=null,moved=false;
  pista.addEventListener('pointerdown',e=>{x0=e.clientX;moved=false});
  pista.addEventListener('pointermove',e=>{if(x0!==null&&Math.abs(e.clientX-x0)>8)moved=true});
  const fin=e=>{if(x0===null)return;const d=e.clientX-x0;x0=null;if(Math.abs(d)>45){ir(cur+(d<0?1:-1));manual=true;parar()}setTimeout(()=>moved=false,0)};
  pista.addEventListener('pointerup',fin);pista.addEventListener('pointercancel',()=>{x0=null});
  cv.addEventListener('mouseenter',parar);cv.addEventListener('mouseleave',arranca);
  if('IntersectionObserver' in window){new IntersectionObserver(es=>es[0].isIntersecting?arranca():parar(),{threshold:.3}).observe(cv)}else arranca();
  pinta();actualizaPausa();
})();

/* Donar: montos y enlaces de pago.
   Cuando existan los links de Mercado Pago, pegarlos aquí (uno por importe).
   Mientras estén vacíos, "Donar ahora" lleva a la transferencia por alias. */
(function(){
  const f=document.getElementById('formDonar'); if(!f) return;
  const LINKS={ unica:{5000:'',10000:'',20000:'',50000:'',100000:'',otro:''}, mensual:'' };
  const est=document.getElementById('donEstado'), otro=document.getElementById('donOtro'), inp=document.getElementById('donOtroInput');
  const fmt=n=>'$'+Number(n).toLocaleString('es-AR');
  f.addEventListener('change',()=>{otro.hidden=f.monto.value!=='otro';if(!otro.hidden)inp.focus();est.textContent=''});
  f.addEventListener('submit',e=>{
    e.preventDefault();
    const m=f.monto.value, freq=f.freq.value;
    let monto=m;
    if(m==='otro'){monto=parseInt((inp.value||'').replace(/\D/g,''),10);if(!monto){est.textContent='Escribí el monto que querés donar.';inp.focus();return}}
    const url=freq==='mensual'?LINKS.mensual:(LINKS.unica[m]||'');
    if(url){window.open(url,'_blank','noopener');return}
    est.textContent='Gracias. Para donar '+fmt(monto)+(freq==='mensual'?' cada mes':'')+', por ahora usá la transferencia con el alias JEFA.BRONCE.DORADO o el código QR de más abajo.';
    document.getElementById('otras-formas').scrollIntoView({behavior:'smooth',block:'start'});
  });
})();


/* Visor de fotos (ventana con galería) */
(function(){
  var g=document.getElementById("galeria-navidad"); if(!g) return;
  var items=[].slice.call(g.querySelectorAll(".gal-item")), pie=g.querySelector(".gal-pie"), i=0, abre=null, x0=null;
  function mostrar(n){
    i=(n+items.length)%items.length;
    items.forEach(function(it,k){ it.hidden=(k!==i); });
    var im=items[i].querySelector("img"); if(!im.src) im.src=im.dataset.src;
    var sig=items[(i+1)%items.length].querySelector("img"); if(!sig.src) sig.src=sig.dataset.src;
    pie.textContent="Foto "+(i+1)+" de "+items.length+" · "+im.alt;
  }
  function abrir(b){ abre=b; g.hidden=false; document.body.style.overflow="hidden"; mostrar(0); g.querySelector(".gal-cerrar").focus(); }
  function cerrar(){ g.hidden=true; document.body.style.overflow=""; if(abre) abre.focus(); }
  [].forEach.call(document.querySelectorAll("[data-galeria=navidad]"),function(b){ b.addEventListener("click",function(){ abrir(b); }); });
  g.querySelector(".gal-cerrar").addEventListener("click",cerrar);
  g.querySelector(".gal-ant").addEventListener("click",function(){ mostrar(i-1); });
  g.querySelector(".gal-sig").addEventListener("click",function(){ mostrar(i+1); });
  g.addEventListener("click",function(e){ if(e.target===g) cerrar(); });
  document.addEventListener("keydown",function(e){ if(g.hidden) return; if(e.key==="Escape") cerrar(); else if(e.key==="ArrowLeft") mostrar(i-1); else if(e.key==="ArrowRight") mostrar(i+1); else if(e.key==="Tab"){ var f=g.querySelectorAll("button"); var p=f[0],u=f[f.length-1]; if(e.shiftKey&&document.activeElement===p){e.preventDefault();u.focus()} else if(!e.shiftKey&&document.activeElement===u){e.preventDefault();p.focus()} } });
  var v=g.querySelector(".gal-fotos");
  v.addEventListener("touchstart",function(e){ x0=e.touches[0].clientX; },{passive:true});
  v.addEventListener("touchend",function(e){ if(x0===null) return; var d=e.changedTouches[0].clientX-x0; if(Math.abs(d)>40) mostrar(i+(d<0?1:-1)); x0=null; });
})();


/* Botón "Compartir esta página" */
(function(){
  var bs=document.querySelectorAll("[data-compartir]"); if(!bs.length) return;
  function aviso(m){ var t=document.getElementById("toast"); if(!t) return; t.querySelector("span").textContent=m; t.classList.add("ver"); clearTimeout(aviso.t); aviso.t=setTimeout(function(){ t.classList.remove("ver"); },2800); }
  function copiar(u){ if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(u).then(function(){ aviso("Enlace copiado: ya puedes pegarlo donde quieras"); },function(){ aviso("Copia este enlace: "+u); }); } else aviso("Copia este enlace: "+u); }
  [].forEach.call(bs,function(b){ b.addEventListener("click",function(){
    var u=location.href.split("#")[0], d={title:document.title,text:"Pequeño Cottolengo Don Orione · Río Cuarto",url:u};
    if(navigator.share){ navigator.share(d).catch(function(e){ if(e&&e.name!=="AbortError") copiar(u); }); } else copiar(u);
  }); });
})();
