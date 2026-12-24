// Verzamelmap en woorduitleg. De map staat in deze browser.
{
const K='middeleeuws-leven-map';let geheugen={p:{},l:[]};
const lees=()=>{try{const m=JSON.parse(localStorage.getItem(K));if(m&&Array.isArray(m.l))geheugen={p:m.p||{},l:m.l}}catch{}return geheugen};
const schrijf=m=>{geheugen=m;tel();try{localStorage.setItem(K,JSON.stringify(m));return true}catch{return false}};
const el=(t,o={},...k)=>{const e=document.createElement(t);for(const[a,b]of Object.entries(o))a==='class'?e.className=b:a in e?e[a]=b:e.setAttribute(a,b);e.append(...k);return e};
const tel=()=>{const s=document.querySelector('.mt');if(s)s.textContent=geheugen.l.length?' ('+geheugen.l.length+')':''};
const melding=t=>{let m=document.querySelector('.meld');if(!m){m=el('p',{class:'meld',role:'status'});document.body.append(m)}m.textContent=t;m.classList.add('aan');clearTimeout(m.t);m.t=setTimeout(()=>m.classList.remove('aan'),4000)};
lees();tel();

// Bewaar-knoppen
const u=(document.querySelector('.pad')||{}).dataset?.pagina||'',naam=document.querySelector('.pad')?.dataset.naam||'';
const klein=img=>{const s=Math.min(1,520/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(img.naturalWidth*s);c.height=Math.round(img.naturalHeight*s);
  const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.72)};
const knoppen=[...document.querySelectorAll('.bew')];
const ververs=()=>knoppen.forEach(b=>{const in_=geheugen.l.some(x=>x.id===b.dataset.id);b.textContent=in_?'Bewaard':'Bewaar';b.setAttribute('aria-pressed',in_)});
knoppen.forEach((b,i)=>{b.dataset.id=u+'#'+(i+1);const img=b.closest('figure').querySelector('img');b.setAttribute('aria-label','Bewaar in je map: '+img.alt);
  b.addEventListener('click',async()=>{const m=lees(),j=m.l.findIndex(x=>x.id===b.dataset.id);
    if(j>=0){const x=m.l[j];if((x.zie||x.lees||x.schrijf)){melding('Dit plaatje heeft al tekst. Verwijder het in je verzamelmap.');return}
      m.l.splice(j,1);schrijf(m);ververs();melding('Uit je verzamelmap gehaald.');return}
    try{await img.decode()}catch{}
    m.l.push({id:b.dataset.id,u,p:naam,b:img.alt,i:klein(img),zie:'',lees:'',schrijf:''});
    const ok=schrijf(m);ververs();melding(ok?'Bewaard. Je hebt '+m.l.length+(m.l.length===1?' plaatje.':' plaatjes.'):'Je browser kan dit niet onthouden. Sla je map op als bestand.')})});
ververs();
addEventListener('storage',()=>{lees();tel();ververs()});

// Woorduitleg
document.addEventListener('click',e=>{const w=e.target.closest('.wrd');if(!w)return;const open=w.getAttribute('aria-expanded')==='true';
  if(open)w.nextElementSibling?.remove();else w.after(el('span',{class:'uit'},' ('+w.dataset.u+')'));w.setAttribute('aria-expanded',!open)});

// De verzamelmap zelf
const map=document.getElementById('map');
if(map){
  const V=[['zie','Ik zie','Wat staat er op het plaatje? Alleen beschrijven.'],['lees','Ik lees','Wat vertelt de tekst op de pagina erover?'],['schrijf','Ik schrijf','Wat bewijst dit over jouw persoon?']];
  let wacht;const later=()=>{clearTimeout(wacht);wacht=setTimeout(()=>{if(!schrijf(geheugen))melding('Je browser kan dit niet onthouden. Sla je map op als bestand.')},300)};
  addEventListener('pagehide',()=>schrijf(geheugen));
  const groei=t=>{t.style.height='auto';t.style.height=t.scrollHeight+2+'px'};
  const knop=(t,f,o={})=>{const b=el('button',{type:'button',class:'tk',...o},t);b.addEventListener('click',f);return b};
  const teken=()=>{const m=geheugen;map.replaceChildren();
    const wie=el('div',{class:'wie'});
    for(const[k,l]of[['naam','Jouw naam'],['klas','Klas'],['persoon','Mijn middeleeuwer']]){const i=el('input',{type:'text',value:m.p[k]||'',id:'w-'+k});i.addEventListener('input',()=>{m.p[k]=i.value;later()});wie.append(el('label',{htmlFor:'w-'+k},l,i))}
    const kies=el('input',{type:'file',accept:'.json,application/json',hidden:true});
    kies.addEventListener('change',async()=>{try{const n=JSON.parse(await kies.files[0].text());if(!Array.isArray(n.l))throw 0;
      const l=n.l.filter(x=>x&&typeof x.id==='string'&&/^data:image\/jpeg;base64,[\w+/=]+$/.test(x.i)&&/^[a-z0-9-]+\.html$/.test(x.u)).map(x=>({id:x.id,u:x.u,p:String(x.p||''),b:String(x.b||''),i:x.i,zie:String(x.zie||''),lees:String(x.lees||''),schrijf:String(x.schrijf||'')}));
      if(m.l.length&&!confirm('Je map op dit apparaat wordt vervangen door het bestand. Doorgaan?'))return;
      const p={};for(const k of['naam','klas','persoon'])p[k]=String(n.p?.[k]||'');schrijf({p,l});teken();melding('Je map is geopend.')}catch{melding('Dit is geen bestand van je verzamelmap.')}});
    const op=()=>{const a=el('a',{href:URL.createObjectURL(new Blob([JSON.stringify(geheugen)],{type:'application/json'})),download:'verzamelmap'+(m.p.naam?'-'+m.p.naam.toLowerCase().replace(/[^a-z0-9]+/g,'-'):'')+'.json'});document.body.append(a);a.click();a.remove()};
    map.append(wie,el('div',{class:'balk'},el('span',{class:'stand'},m.l.length+' van de 10 plaatjes'),knop('Afdrukken',()=>print()),knop('Opslaan als bestand',op),knop('Bestand openen',()=>kies.click()),kies));
    if(!m.l.length)map.append(el('p',{class:'leeg'},'Je map is nog leeg. Kies een stand in het menu bovenaan en ga plaatjes zoeken.'));
    m.l.forEach((x,i)=>{const velden=el('div',{class:'velden'});
      for(const[k,l,h]of V){const t=el('textarea',{rows:2,id:'v-'+i+k,value:x[k]});t.addEventListener('input',()=>{x[k]=t.value;groei(t);later()});velden.append(el('label',{htmlFor:'v-'+i+k},el('b',{},l),el('small',{},h)),t)}
      const wissel=n=>()=>{[m.l[i],m.l[i+n]]=[m.l[i+n],m.l[i]];schrijf(m);teken()};
      map.append(el('article',{class:'stuk'},el('div',{},el('img',{src:x.i,alt:x.b}),el('p',{class:'bs'},x.b),el('p',{class:'pg'},'Pagina: ',el('a',{href:x.u},x.p)),
        el('div',{class:'doe'},...(i?[knop('Omhoog',wissel(-1))]:[]),...(i<m.l.length-1?[knop('Omlaag',wissel(1))]:[]),knop('Verwijder',()=>{if((x.zie||x.lees||x.schrijf)&&!confirm('Plaatje en tekst verwijderen?'))return;m.l.splice(i,1);schrijf(m);teken()}))),
        el('div',{},el('h2',{},String(i+1)),velden)))});
    map.querySelectorAll('textarea').forEach(groei)};
  teken();
}
}
