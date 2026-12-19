(()=>{'use strict';
  const search=document.querySelector('#catalog-search,#search');
  if(!search)return;
  const cards=[...document.querySelectorAll('article[data-catalog-id]')];
  const buttons=[...document.querySelectorAll('[data-filter]')];
  const count=document.querySelector('#catalog-count,#visible-count');
  const empty=document.querySelector('#catalog-empty,#no-results');
  const platform=document.querySelector('#catalog-platform');
  const clear=document.querySelector('#catalog-clear');
  let filter='all';
  const normal=s=>(s||'').toLocaleLowerCase().replace(/ł/g,'l').replace(/đ/g,'d').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  cards.forEach(card=>card._search=normal(card.dataset.search||card.textContent));
  function update(){
    const terms=normal(search.value.trim()).split(/\s+/).filter(Boolean);
    const device=platform?.value||'all';const visible=new Set();
    for(const card of cards){
      card.hidden=!((filter==='all'||card.dataset.kind===filter)&&(device==='all'||card.dataset.platforms.split(' ').includes(device))&&terms.every(t=>card._search.includes(t)));
      if(!card.hidden)visible.add(card.dataset.catalogId);
    }
    for(const section of document.querySelectorAll('[data-catalog-section]'))section.hidden=![...section.querySelectorAll('article[data-catalog-id]')].some(c=>!c.hidden);
    for(const divider of document.querySelectorAll('[data-catalog-divider]'))divider.hidden=!cards.some(c=>!c.hidden&&c.dataset.available===divider.dataset.catalogDivider);
    if(count)count.textContent=String(visible.size);
    if(empty)empty.hidden=visible.size!==0;
    if(clear)clear.hidden=!search.value;
    for(const button of buttons){const active=button.dataset.filter===filter;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));}
  }
  search.addEventListener('input',update);
  search.addEventListener('keydown',e=>{if(e.key==='Escape'){search.value='';update();}});
  clear?.addEventListener('click',()=>{search.value='';search.focus();update();});
  platform?.addEventListener('change',update);
  buttons.forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;update();}));
  document.querySelectorAll('[data-go-filter]').forEach(a=>a.addEventListener('click',()=>{filter=a.dataset.goFilter;update();}));
  const language=document.querySelector('#language');language?.addEventListener('change',()=>{location.href=language.value;});
  update();
})();
