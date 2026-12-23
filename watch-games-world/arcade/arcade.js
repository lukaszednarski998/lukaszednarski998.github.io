(() => {
  'use strict';
  const $ = sel => document.querySelector(sel);
  const $$ = sel => [...document.querySelectorAll(sel)];
  const lang = document.body.dataset.locale;
  const search = $('#search'), genre = $('#genre'), platform = $('#catalog-platform'), sort = $('#sort');
  const sections = $$('.collection').map(section => ({
    section, grid: section.querySelector('.grid'), cards: [...section.querySelectorAll('article')]
  }));
  function normalize(value) {
    return value.toLocaleLowerCase(lang).normalize('NFD').replace(/[\u0300-\u036f.]/g,'').replace(/ł/g,'l').replace(/[-_–]/g,' ').replace(/\s+/g,' ').trim();
  }
  function filter() {
    const words = normalize(search.value).split(' ');
    let count = 0;
    for (const {section, grid, cards} of sections) {
      let found = 0;
      for (const tile of cards) {
        const d = tile.dataset;
        const haystack = normalize(d.title+' '+d.catalogId+' '+d.short);
        tile.hidden = !(words.every(w=>haystack.includes(w)) &&
          (genre.value === '0' || d.genre === genre.value) &&
          (platform.value==='all' || d.platforms.split(' ').includes(platform.value)));
        if (!tile.hidden) found++;
      }
      section.hidden = !found;
      count += found;
      if (grid.dataset.order !== sort.value) {
        const sorted = cards.slice();
        if (sort.value) sorted.sort((a,b)=>a.dataset.title.localeCompare(b.dataset.title,lang)*(sort.value==='az'?1:-1));
        grid.append(...sorted);
        grid.dataset.order = sort.value;
      }
    }
    $('#filters').hidden = !(search.value || genre.selectedIndex || platform.selectedIndex || sort.selectedIndex);
    $('output').textContent = count + ' / ' + $$('.grid article').length;
    $('#empty').hidden = !!count;
  }
  function reset() {
    search.value = ''; genre.selectedIndex = platform.selectedIndex = sort.selectedIndex = 0;
    filter();
  }
  search.addEventListener('input',filter);
  for (const element of [genre,platform,sort]) element.addEventListener('change',filter);
  $('#reset').onclick = reset;
  window.addEventListener('pageshow',filter);
  const languages = $('#languages'), menu = $('#menu'), detail = $('#detail');
  $('#burger').onclick = () => menu.showModal();
  $('#lang-open').onclick = () => { menu.close(); languages.open=true; languages.querySelector('summary').focus(); };
  document.addEventListener('click',event=>{
    if(!languages.contains(event.target) && !event.target.closest('#lang-open')) languages.open=false;
  });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape') languages.open=false; });
  for (const el of $$('dialog')) {
    el.querySelector('.close').onclick = () => el.close();
    el.addEventListener('click',e=>{
      const r=el.getBoundingClientRect();
      if(e.target===el && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)) el.close();
    });
  }
  const extraContact = document.createElement('p');
  const extraEmail = document.createElement('a');
  extraContact.hidden = true;
  extraContact.appendChild(extraEmail);
  $('#email').after(extraContact);
  for(const name of ['trial','support','contact']) {
    for(const trigger of $$('[data-'+name+']')) trigger.onclick=()=>{
      menu.close();
      if(name==='contact') {
        $('video').pause();
        $('#email').hidden=true; extraContact.hidden=true; $('#reveal').hidden=false;
      }
      $('#'+name).showModal();
    };
  }
  $('#reveal').onclick=()=>{
    const email=$('#email');
    email.textContent=['lukaszbednarski998','interia.pl'].join('@');
    email.href='mailto:'+email.textContent;
    extraEmail.textContent=['lukaszbednarski99899','gmail.com'].join('@');
    extraEmail.href='mailto:'+extraEmail.textContent;
    email.hidden=false; extraContact.hidden=false; $('#reveal').hidden=true; email.focus();
  };
  function route(hash) {
    if (['#watch-apps','#phone-apps','#watch-games','#phone-games','#games','#apps'].includes(hash)) {
      reset();
      if(hash.includes('-')) { platform.value=hash.split('-')[0].slice(1); filter(); }
      const target=$(hash.endsWith('apps')?'#apps':'#games');
      target.scrollIntoView();
    }
    if(hash==='#watch-models'||hash==='#promise') {
      $('.extras details').open=true;
      const el=$(hash); if(el) { if(el.tagName==='DETAILS') el.open=true; el.scrollIntoView(); }
    }
  }
  for (const a of $$('a[href^="#"]')) a.addEventListener('click',()=>{menu.close();route(a.hash)});
  window.addEventListener('hashchange',()=>route(location.hash));
  if(location.hash) route(location.hash);
  const strip=$('#strip'), video=$('video'), photo=$('#photo'), full=$('#fullsize'), videos=$('#videos');
  let list=[], current=0, generation=0, manifest;
  function stopVideo(){
    video.pause();
    if(video.hasAttribute('src')){video.removeAttribute('src'); video.load();}
    video.hidden=true;
  }
  function show(n){
    if(!list.length) return;
    current=(n+list.length)%list.length;
    const [url,thumbnail,movie]=list[current];
    stopVideo();
    full.hidden=!!movie;
    if(movie){
      video.hidden=false; video.poster=thumbnail; video.src=url;
    }else{
      photo.src=url; full.href=url;
    }
    for(const [index,b] of [...strip.children].entries()) b.setAttribute('aria-pressed',String(index===current));
    const b=strip.children[current];
    strip.scrollLeft=b.offsetLeft - strip.clientWidth/2 + b.offsetWidth/2;
  }
  $('.prev').onclick=()=>show(current-1);
  $('.next').onclick=()=>show(current+1);
  detail.addEventListener('keydown',e=>{
    if(e.target===video)return;
    if(e.key==='ArrowRight')show(current+1);
    if(e.key==='ArrowLeft')show(current-1);
  });
  detail.onclose=()=>{generation++; stopVideo(); list=[]; strip.replaceChildren();};
  async function open(tile){
    const token=++generation,d=tile.dataset;
    const target=tile.querySelector('.open'), store=tile.querySelector('.play');
    $('#title').innerHTML=tile.querySelector('h3').innerHTML;
    $('.copy .badge').textContent=tile.querySelector('.badge').textContent;
    $('#store').hidden=!store;
    if(store) $('#store').href=store.href; else $('#store').removeAttribute('href');
    $('.desc').textContent=d.short;
    $('#more').href=target.href; $('#more').textContent=d.info;
    $('#privacy').hidden=!d.privacy;
    if(d.privacy) $('#privacy').href=d.privacy;
    photo.alt=d.title;
    photo.src=full.href=tile.querySelector('img').src;
    strip.replaceChildren(); full.hidden=false; videos.hidden=true;
    detail.showModal(); detail.scrollTop=0; $('.copy').scrollTop=0;
    try{
      manifest ||= fetch('arcade/media.json?v=20261224-new-games').then(r=>{if(!r.ok)throw Error(r.status);return r.json()});
      const data=await manifest;
      if(token!==generation||!detail.open)return;
      list=data[d.catalogId];
      const films=list.filter(entry=>entry[2]);
      const firstImage=list.find(entry=>!entry[2]);
      list=[firstImage,...films,...list.filter(entry=>!entry[2]&&entry!==firstImage)];
      list.forEach(([url,thumb,movie],index)=>{
        const btn=document.createElement('button'),img=new Image();
        btn.setAttribute('aria-label',(movie?videos.textContent:d.title)+' '+(index+1));
        img.alt=''; img.loading='lazy'; img.src=thumb;
        if(!movie) img.onerror=()=>{img.onerror=null;img.src=url};
        btn.append(img);
        if(movie)btn.className='movie';
        btn.onclick=()=>show(index); strip.append(btn);
      });
      videos.hidden=!films.length;
      videos.querySelector('span').textContent='('+films.length+')';
      videos.onclick=()=>show(current>=1&&current<films.length?current+1:1);
      show(0);
    }catch(error){
      manifest=null;
      if(token===generation)location.assign(target.href);
    }
  }
  for(const a of $$('.open')) a.addEventListener('click',e=>{
    if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||e.button)return;
    e.preventDefault();open(a.closest('article'));
  });
})();
