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

/* Studio share control */
(() => {
 const heart=document.getElementById('heartButton'); if(!heart||document.getElementById('studioShare'))return;
 const words={en:['Share','Copy link','More apps','Copied','Close'],pl:['Udostępnij','Kopiuj link','Więcej aplikacji','Skopiowano','Zamknij'],de:['Teilen','Link kopieren','Weitere Apps','Kopiert','Schließen'],fr:['Partager','Copier le lien','Autres applications','Copié','Fermer'],es:['Compartir','Copiar enlace','Más aplicaciones','Copiado','Cerrar'],it:['Condividi','Copia link','Altre app','Copiato','Chiudi'],pt:['Compartilhar','Copiar link','Mais aplicativos','Copiado','Fechar'],ja:['共有','リンクをコピー','その他のアプリ','コピーしました','閉じる'],ko:['공유','링크 복사','다른 앱','복사됨','닫기'],zh:['分享','复制链接','更多应用','已复制','关闭'],tr:['Paylaş','Bağlantıyı kopyala','Diğer uygulamalar','Kopyalandı','Kapat'],id:['Bagikan','Salin tautan','Aplikasi lainnya','Disalin','Tutup'],ru:['Поделиться','Копировать ссылку','Другие приложения','Скопировано','Закрыть'],uk:['Поділитися','Копіювати посилання','Інші додатки','Скопійовано','Закрити']};
 const [share,copy,more,copied,close]=words[(document.documentElement.lang||'en').toLowerCase().split('-')[0]]||words.en;
 const style=document.createElement('style');style.textContent=`
 #siteStats:has(.studio-share-cell){grid-template-columns:repeat(3,minmax(0,1fr)) auto}
 #siteStats .studio-share-cell{display:flex;align-items:center;justify-content:center;padding-inline:clamp(10px,2.4vw,48px)}
 #studioShare{display:inline-grid;place-items:center;flex:0 0 auto;width:36px;height:36px;padding:0;border:1px solid #ff5555;border-radius:10px;background:linear-gradient(145deg,#aaa,#333 25%,#111 70%,#777);cursor:pointer;animation:studioSharePulse 2.4s infinite}
 #studioShare svg{width:30px;height:30px;display:block}#studioShare:hover{filter:brightness(1.35);transform:scale(1.08)}#studioShare:focus-visible{outline:2px solid white;outline-offset:3px}
 @keyframes studioSharePulse{0%,100%{box-shadow:0 0 3px #f33}50%{box-shadow:0 0 12px #f33, inset 0 0 5px #f33}}
 #studioShareDialog{box-sizing:border-box;width:min(92vw,420px);max-height:85vh;overflow:auto;background:#171313;color:#fff;border:1px solid #e44;border-radius:16px;padding:20px;box-shadow:0 0 24px #a22;margin:auto;position:fixed;inset:0}
 #studioShareDialog::backdrop{background:#000b}#studioShareDialog .share-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:16px}
 #studioShareDialog button,#studioShareDialog a{font:inherit;color:#fff;background:#302525;border:1px solid #754040;border-radius:8px;padding:10px;text-align:center;text-decoration:none;cursor:pointer;overflow-wrap:anywhere}
 #studioShareDialog h2{margin:0;color:#fff}#studioShareDialog input{width:100%;box-sizing:border-box;margin-top:12px;padding:8px;color:#fff;background:#222;border:1px solid #777}
 @media(prefers-reduced-motion:reduce){#studioShare{animation:none}}@media(max-width:420px){#studioShare{width:30px;height:30px}#studioShare svg{width:25px;height:25px}}
 `;document.head.append(style);
 const button=document.createElement('button');button.id='studioShare';button.type='button';button.title=share;button.setAttribute('aria-label',share);button.setAttribute('aria-haspopup','dialog');
 button.innerHTML='<svg aria-hidden="true" viewBox="0 0 40 40"><defs><radialGradient id="studioShareRed" cx=".3" cy=".2"><stop stop-color="#ffcccc"/><stop offset=".45" stop-color="#ff4444"/><stop offset="1" stop-color="#a00000"/></radialGradient></defs><rect x="1" y="1" width="38" height="38" rx="8" fill="#171717" stroke="#777"/><path d="M12 20L28 10M12 20L28 30" stroke="#ff5555" stroke-width="4" stroke-linecap="round"/><g fill="url(#studioShareRed)" stroke="#ffaaaa"><circle cx="12" cy="20" r="5.5"/><circle cx="28" cy="10" r="5.5"/><circle cx="28" cy="30" r="5.5"/></g></svg>';
 const shareCell=document.createElement('div');shareCell.className='site-stat studio-share-cell';shareCell.append(button);heart.after(shareCell);
 const dialog=document.createElement('dialog');dialog.id='studioShareDialog';dialog.setAttribute('aria-labelledby','studioShareTitle');document.body.append(dialog);
 function openShare(url,title){
 dialog.replaceChildren();const h=document.createElement('h2');h.id='studioShareTitle';h.textContent=share;dialog.append(h);
 const input=document.createElement('input');input.readOnly=true;input.value=url;input.setAttribute('aria-label','URL');dialog.append(input);
 const grid=document.createElement('div');grid.className='share-grid';dialog.append(grid);
 const u=encodeURIComponent(url),t=encodeURIComponent(title);
 function link(name,href){const a=document.createElement('a');a.textContent=name;a.href=href;a.target='_blank';a.rel='noopener noreferrer';grid.append(a)}
 function action(name,fn){const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>fn(b);grid.append(b)}
 if(navigator.share)action(more,async()=>{try{await navigator.share({title,url})}catch(e){if(e.name!=='AbortError')input.select()}});
 action(copy,async b=>{try{await navigator.clipboard.writeText(url);b.textContent=copied}catch(e){input.select();if(document.execCommand('copy'))b.textContent=copied}});
 link('Facebook','https://www.facebook.com/sharer/sharer.php?u='+u);link('WhatsApp','https://wa.me/?text='+t+'%20'+u);link('Telegram','https://t.me/share/url?url='+u+'&text='+t);link('X','https://twitter.com/intent/tweet?url='+u+'&text='+t);link('Reddit','https://www.reddit.com/submit?url='+u+'&title='+t);link('LinkedIn','https://www.linkedin.com/sharing/share-offsite/?url='+u);link('E-mail','mailto:?subject='+t+'&body='+u);link('SMS','sms:?body='+u);action(close,()=>dialog.close());
 dialog.showModal();
 }
 button.onclick=()=>openShare(location.href,document.title);
 const detail=document.getElementById('detail'),target=document.getElementById('more');if(detail&&target){const b=document.createElement('button');b.type='button';b.textContent='↗ '+share;b.onclick=()=>openShare(target.href,document.getElementById('title').textContent);target.after(b)}
})();

/* Decorative holographic world */
(()=>{
const share=document.getElementById('studioShare');if(!share||document.getElementById('studioGlobe'))return;
const lang=(document.documentElement.lang||'en').split('-')[0];
const labels={en:['World map','Decorative visualization','Close'],pl:['Mapa świata','Wizualizacja dekoracyjna','Zamknij'],de:['Weltkarte','Dekorative Visualisierung','Schließen'],fr:['Carte du monde','Visualisation décorative','Fermer'],es:['Mapa mundial','Visualización decorativa','Cerrar'],it:['Mappa del mondo','Visualizzazione decorativa','Chiudi'],pt:['Mapa mundial','Visualização decorativa','Fechar'],ja:['世界地図','装飾用ビジュアル','閉じる'],ko:['세계 지도','장식용 시각화','닫기'],zh:['世界地图','装饰性可视化','关闭'],tr:['Dünya haritası','Dekoratif görselleştirme','Kapat'],id:['Peta dunia','Visualisasi dekoratif','Tutup'],ru:['Карта мира','Декоративная визуализация','Закрыть'],uk:['Карта світу','Декоративна візуалізація','Закрити']};
const [title,note,close]=labels[lang]||labels.en;
const css=document.createElement('style');css.textContent=`
#siteStats:has(.studio-globe-cell){grid-template-columns:repeat(3,minmax(0,1fr)) auto auto}
#siteStats .studio-globe-cell{display:flex;justify-content:center;align-items:center;padding-inline:clamp(7px,2vw,40px)}
#studioGlobe{width:36px;height:36px;display:grid;place-items:center;padding:0;border:1px solid #e44;border-radius:10px;background:#120406;color:#ff5050;cursor:pointer;box-shadow:0 0 9px #b11}
#studioGlobe svg{width:30px;height:30px;filter:drop-shadow(0 0 3px #f33)}
#studioGlobe .meridian{transform-origin:20px 20px;animation:globeSpin 2.8s linear infinite}
@keyframes globeSpin{0%{transform:scaleX(1)}50%{transform:scaleX(.05)}100%{transform:scaleX(1)}}
#studioWorld{position:fixed;inset:0;margin:auto;width:min(94vw,1000px);max-height:90vh;overflow:auto;box-sizing:border-box;background:#090507;color:white;border:1px solid #d22;border-radius:16px;padding:clamp(12px,3vw,30px);box-shadow:0 0 40px #a11}
#studioWorld::backdrop{background:#000c}#studioWorld h2{color:#ff6666;margin:0 0 10px}#studioWorld svg{display:block;width:100%;height:auto;background:#100609;border:1px solid #652026;border-radius:8px}#studioWorld button{color:white;background:#391217;border:1px solid #b33;border-radius:8px;padding:10px 20px;cursor:pointer}
#studioWorld .signal{transform-box:fill-box;transform-origin:center;animation:worldSignal 2s infinite}#studioWorld .arc{stroke-dasharray:8 12;animation:worldFlow 4s linear infinite}
@keyframes worldSignal{0%{opacity:1;transform:scale(.6)}100%{opacity:0;transform:scale(2.4)}}@keyframes worldFlow{to{stroke-dashoffset:-80}}
@media(max-width:420px){#studioGlobe{width:28px;height:28px}#studioGlobe svg{width:24px;height:24px}#siteStats .studio-globe-cell,#siteStats .studio-share-cell{padding-inline:5px}}
@media(prefers-reduced-motion:reduce){#studioGlobe .meridian,#studioWorld .signal,#studioWorld .arc{animation:none}}
`;document.head.append(css);
const b=document.createElement('button');b.id='studioGlobe';b.type='button';b.title=title;b.setAttribute('aria-label',title);b.innerHTML='<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.2"><circle cx="20" cy="20" r="17"/><ellipse class="meridian" cx="20" cy="20" rx="8" ry="17"/><ellipse cx="20" cy="20" rx="17" ry="8"/><path d="M3 20h34M20 3v34M7 10h26M7 30h26"/></svg>';
const cell=document.createElement('div');cell.className='site-stat studio-globe-cell';cell.append(b);(share.closest('.studio-share-cell')||share).after(cell);
const d=document.createElement('dialog');d.id='studioWorld';const h=document.createElement('h2');h.textContent=title;d.append(h);
const ns='http://www.w3.org/2000/svg';const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 1000 500');svg.setAttribute('aria-hidden','true');
svg.innerHTML='<defs><pattern id="worldGrid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" stroke="#351017" stroke-width=".6"/></pattern><filter id="worldGlow"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><rect width="1000" height="500" fill="url(#worldGrid)"/><g fill="#4a1018" stroke="#ed3949" stroke-width="1.5" stroke-linejoin="round"><path d="M55 93L110 52 178 59 210 42 280 72 309 110 275 133 250 177 218 185 210 220 184 207 164 174 125 165 99 128 65 124Z"/><path d="M210 219L249 224 279 249 322 270 315 309 287 350 267 399 244 438 226 411 231 364 211 328 199 279Z"/><path d="M300 42L354 23 388 45 365 86 326 95Z"/><path d="M450 116L472 88 505 91 520 59 549 75 564 112 543 142 515 153 485 142 463 154Z"/><path d="M456 166L502 151 549 174 570 222 548 258 530 308 502 350 477 322 467 267 439 225Z"/><path d="M550 102L588 65 649 61 696 39 761 63 818 58 883 91 923 118 899 145 854 150 827 184 797 184 777 226 750 213 727 180 698 187 674 235 648 217 630 179 593 166 564 140Z"/><path d="M748 235L773 251 802 245 829 268 866 271 855 284 805 282 769 270Z"/><path d="M800 335L834 307 887 317 919 353 900 385 854 393 812 374Z"/><path d="M944 385L955 369 963 392 950 414Z"/><path d="M566 303L576 284 583 308 569 332Z"/></g><g fill="none" stroke="#ff3448" stroke-width="1.4" opacity=".8" filter="url(#worldGlow)"><path class="arc" d="M510 130Q330 15 170 130M510 130Q400 120 270 300M510 130Q570 70 730 155M510 130Q760 100 860 350M510 130Q470 190 500 250M730 155Q870 110 860 350"/></g>';
for(const [x,y] of [[170,130],[270,300],[510,130],[730,155],[860,350],[500,250],[820,165],[120,115]]){const g=document.createElementNS(ns,'g');g.innerHTML='<circle class="signal" cx="'+x+'" cy="'+y+'" r="9" fill="none" stroke="#ff4455" stroke-width="2"/><circle cx="'+x+'" cy="'+y+'" r="3.5" fill="#ffb5b5" filter="url(#worldGlow)"/>';svg.append(g)}
d.append(svg);const p=document.createElement('p');p.textContent=note;d.append(p);const c=document.createElement('button');c.textContent=close;c.onclick=()=>d.close();d.append(c);document.body.append(d);b.onclick=()=>d.showModal();
})();
