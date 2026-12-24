// Vergroting van de plaatjes: klik, pijltjestoetsen, Esc om te sluiten.
{
const links=[...document.querySelectorAll('.beeld a')];
if(links.length&&window.HTMLDialogElement){
  const d=document.createElement('dialog');d.className='groot';d.setAttribute('aria-label','Vergroot plaatje');
  d.innerHTML='<div class="gb"><div><button data-s="-1">← Vorige</button><button data-s="1">Volgende →</button></div><button data-x>Sluiten</button></div><div class="gi"><img alt=""></div><p class="gc"><span></span><small></small></p>';
  document.body.append(d);
  const img=d.querySelector('img'),tekst=d.querySelector('span'),bron=d.querySelector('small'),[vorige,volgende]=d.querySelectorAll('[data-s]');
  let nu=0;
  const toon=i=>{nu=i;const k=links[i].querySelector('img');img.src=k.src;img.alt=k.alt;
    const max=Math.round(k.naturalWidth*1.4);img.style.width=k.naturalWidth?max+'px':'';
    tekst.textContent=k.alt;bron.textContent='Pagina: '+document.querySelector('.pad').dataset.naam;
    vorige.disabled=i===0;volgende.disabled=i===links.length-1};
  links.forEach((a,i)=>a.addEventListener('click',e=>{e.preventDefault();toon(i);d.showModal()}));
  const stap=n=>{if(links[nu+n])toon(nu+n)};
  d.addEventListener('click',e=>{const b=e.target.closest('button');
    if(b?.dataset.s)stap(+b.dataset.s);else if(b||e.target.classList.contains('gi'))d.close()});
  d.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')stap(-1);if(e.key==='ArrowRight')stap(1)});
  d.addEventListener('close',()=>links[nu].focus());
}
}
