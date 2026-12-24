try {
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
    const closeButton=el.querySelector('.close'); if(closeButton) closeButton.onclick = () => el.close();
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
  const featured=$('.features');
  if(featured)featured.addEventListener('click',e=>{const a=e.target.closest('.open');if(!a||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||e.button)return;e.preventDefault();open(a.closest('article'))});

  for(const a of Array.from(document.querySelectorAll('.open')).filter(a=>!a.closest('.features'))) a.addEventListener('click',e=>{
    if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||e.button)return;
    e.preventDefault();open(a.closest('article'));
  });
})();

/* Studio share control */

} catch (error) { console.error('Studio feature initialization', error); }

try {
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

} catch (error) { console.error('Studio feature initialization', error); }

try {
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
const d=document.createElement('dialog');d.id='studioWorld';const h=document.createElement('h2');h.textContent=title;d.setAttribute('aria-label',title);
const ns='http://www.w3.org/2000/svg';const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 1000 500');svg.setAttribute('aria-hidden','true');
svg.innerHTML='<defs><pattern id="worldGrid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" stroke="#351017" stroke-width=".6"/></pattern><filter id="worldGlow"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><rect width="1000" height="500" fill="url(#worldGrid)"/><g fill="#4a1018" stroke="#ed3949" stroke-width="1.5" stroke-linejoin="round"><path d="M55 93L110 52 178 59 210 42 280 72 309 110 275 133 250 177 218 185 210 220 184 207 164 174 125 165 99 128 65 124Z"/><path d="M210 219L249 224 279 249 322 270 315 309 287 350 267 399 244 438 226 411 231 364 211 328 199 279Z"/><path d="M300 42L354 23 388 45 365 86 326 95Z"/><path d="M450 116L472 88 505 91 520 59 549 75 564 112 543 142 515 153 485 142 463 154Z"/><path d="M456 166L502 151 549 174 570 222 548 258 530 308 502 350 477 322 467 267 439 225Z"/><path d="M550 102L588 65 649 61 696 39 761 63 818 58 883 91 923 118 899 145 854 150 827 184 797 184 777 226 750 213 727 180 698 187 674 235 648 217 630 179 593 166 564 140Z"/><path d="M748 235L773 251 802 245 829 268 866 271 855 284 805 282 769 270Z"/><path d="M800 335L834 307 887 317 919 353 900 385 854 393 812 374Z"/><path d="M944 385L955 369 963 392 950 414Z"/><path d="M566 303L576 284 583 308 569 332Z"/></g><g fill="none" stroke="#ff3448" stroke-width="1.4" opacity=".8" filter="url(#worldGlow)"><path class="arc" d="M510 130Q330 15 170 130M510 130Q400 120 270 300M510 130Q570 70 730 155M510 130Q760 100 860 350M510 130Q470 190 500 250M730 155Q870 110 860 350"/></g>';
for(const [x,y] of [[170,130],[270,300],[510,130],[730,155],[860,350],[500,250],[820,165],[120,115]]){const g=document.createElementNS(ns,'g');g.innerHTML='<circle class="signal" cx="'+x+'" cy="'+y+'" r="9" fill="none" stroke="#ff4455" stroke-width="2"/><circle cx="'+x+'" cy="'+y+'" r="3.5" fill="#ffb5b5" filter="url(#worldGlow)"/>';svg.append(g)}
d.append(svg);const c=document.createElement('button');c.textContent=close;c.onclick=()=>d.close();d.append(c);document.body.append(d);b.onclick=()=>d.showModal();
})();

/* High fidelity geographic hologram */

} catch (error) { console.error('Studio feature initialization', error); }

try {
(()=>{
const b=document.getElementById('studioGlobe'),d=document.getElementById('studioWorld');if(!b||!d)return;
const old=d.querySelector('svg');if(!old)return;
const ns='http://www.w3.org/2000/svg', make=(tag,attrs={})=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n};
const css=document.createElement('style');css.textContent=`
#studioWorld{width:min(96vw,1200px);background:radial-gradient(ellipse at 50% 40%,#23070e,#050509 75%);border:1px solid #a93c4a;box-shadow:0 0 70px #780c28, inset 0 0 30px #340b16}
#studioWorld .geo-stage{position:relative;overflow:hidden;border:1px solid #783344;border-radius:12px;background:radial-gradient(ellipse,#230d19,#030408 80%)}
#studioWorld .geo-stage svg{border:0;background:transparent;touch-action:pan-y}
#studioWorld .geo-stage:after{content:'';position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,transparent 0 4px,#ff224409 5px 6px)}
#studioWorld .geo-country{fill:url(#geoLand);stroke:#fa6376;stroke-width:.55;vector-effect:non-scaling-stroke}
#studioWorld .geo-country:hover{fill:#8a263c;stroke:#fff}
#studioWorld .geo-pulse{animation:geoPulse 3s infinite;transform-box:fill-box;transform-origin:center}
@keyframes geoPulse{0%{opacity:.9;transform:scale(.4)}100%{opacity:0;transform:scale(2.7)}}
#studioWorld .geo-flow{stroke-dasharray:3 12;animation:geoFlow 5s linear infinite}@keyframes geoFlow{to{stroke-dashoffset:-150}}
#studioWorld .geo-toolbar{display:flex;justify-content:flex-end;gap:8px;margin:10px 0}
#studioWorld .geo-toolbar button{min-width:42px}
@media(prefers-reduced-motion:reduce){#studioWorld .geo-flow,#studioWorld .geo-pulse{animation:none}}
`;document.head.append(css);
const stage=document.createElement('div');stage.className='geo-stage';old.after(stage);
const canvas=make('svg',{viewBox:'0 0 1200 650',role:'img','aria-label':d.getAttribute('aria-label')||'World map'});stage.append(canvas);
const status=document.createElement('div');status.style.cssText='padding:20px;text-align:center;color:#ff8899';status.textContent='…';stage.append(status);
let loaded=false,loading=false;
async function load(){if(loaded||loading)return;loading=true;stage.hidden=false;try{
const [geo,topo,world]=await Promise.all([import('https://cdn.jsdelivr.net/npm/d3-geo@3/+esm'),import('https://cdn.jsdelivr.net/npm/topojson-client@3/+esm'),fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()})]);
const features=topo.feature(world,world.objects.countries),projection=geo.geoNaturalEarth1().fitExtent([[25,25],[1175,625]],{type:'Sphere'}),path=geo.geoPath(projection);
canvas.innerHTML='<defs><linearGradient id="geoLand" x2="0" y2="1"><stop stop-color="#6e192d"/><stop offset="1" stop-color="#210a16"/></linearGradient><filter id="geoHalo" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><pattern id="geoDots" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".65" fill="#ff6379" opacity=".65"/></pattern><clipPath id="geoClip"></clipPath></defs>';
canvas.querySelector('#geoClip').append(make('path',{d:path(features)}));
canvas.append(make('path',{d:path(geo.geoGraticule10()),fill:'none',stroke:'#602135','stroke-width':'.6',opacity:'.6'}));
const land=make('g');canvas.append(land);for(const f of features.features){const p=make('path',{d:path(f),class:'geo-country'});const t=make('title');t.textContent=f.properties.name; p.append(t);land.append(p)}
canvas.append(make('rect',{width:1200,height:650,fill:'url(#geoDots)','clip-path':'url(#geoClip)','pointer-events':'none'}));
// Every endpoint belongs to a real country polygon.
const nodes=features.features.filter(f=>f.properties.name!=='Antarctica').map(f=>{
 const polys=f.geometry.type==='MultiPolygon'?f.geometry.coordinates:[f.geometry.coordinates];
 const largest=polys.map(coordinates=>({type:'Polygon',coordinates})).sort((a,b)=>geo.geoArea(b)-geo.geoArea(a))[0];
 let coord=geo.geoCentroid(largest);
 if(!geo.geoContains(largest,coord)){const bounds=geo.geoBounds(largest);let found=false;for(let j=1;j<30&&!found;j++)for(let k=1;k<30&&!found;k++){const p=[bounds[0][0]+(bounds[1][0]-bounds[0][0])*j/30,bounds[0][1]+(bounds[1][1]-bounds[0][1])*k/30];if(geo.geoContains(largest,p)){coord=p;found=true}}if(!found)coord=largest.coordinates[0][0]}
 return {name:f.properties.name,point:projection(coord)};
}).filter(n=>n.point&&n.point.every(Number.isFinite));
const network=make('g',{'pointer-events':'none',fill:'none'});canvas.append(network);
let seed=241226;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const groups=Array.from({length:20},()=>[]),used=new Set();
for(let i=0;i<nodes.length;i++){for(let j=0;j<8;j++){let k=Math.floor(rand()*nodes.length),tries=0;while((k===i||used.has([i,k].sort((a,b)=>a-b).join(':')))&&tries++<100)k=Math.floor(rand()*nodes.length);if(k===i)continue;used.add([i,k].sort((a,b)=>a-b).join(':'));const a=nodes[i].point,b=nodes[k].point,dx=Math.abs(a[0]-b[0]);const lift=8+Math.min(150,dx*(.08+rand()*.16));groups[(i+j)%20].push('M'+a.join(',')+' Q'+((a[0]+b[0])/2)+','+(Math.min(a[1],b[1])-lift)+' '+b.join(','))}}
groups.forEach((g,i)=>{const p=make('path',{d:g.join(' '),stroke:i%4===0?'#ff9aaa':'#ff3153','stroke-width':i%4===0?'.9':'.55',opacity:i%4===0?'.4':'.22',class:'geo-flow'});p.style.animationDuration=(3+i%7)+'s';p.style.animationDelay=(-i*.43)+'s';network.append(p)});
const dots=make('g');canvas.append(dots);nodes.forEach((n,i)=>{const [x,y]=n.point;const g=make('g');const title=make('title');title.textContent=n.name;g.append(title);const ring=make('circle',{cx:x,cy:y,r:4,fill:'none',stroke:'#ff5675',class:'geo-pulse'});ring.style.animationDelay=(-i*.17)+'s';g.append(ring,make('circle',{cx:x,cy:y,r:2.5,fill:'#fff0f2',stroke:'#ff3153','stroke-width':'.7',filter:'url(#geoHalo)'}));dots.append(g)});
status.remove();old.remove();loaded=true;
const icon=b.querySelector('svg');if(icon){const gp=geo.geoOrthographic().scale(17).translate([20,20]).rotate([0,-15]);const pp=geo.geoPath(gp);icon.replaceChildren(make('circle',{cx:20,cy:20,r:17,fill:'#190611',stroke:'#ff667b'}));const g=make('path',{fill:'#e54c66',stroke:'#ff9ca9','stroke-width':'.15'});icon.append(g);const grid=make('path',{fill:'none',stroke:'#ff7a91','stroke-width':'.25'});icon.append(grid);let last=0;function frame(t){if(t-last>80){last=t;gp.rotate([t*.018,-15]);g.setAttribute('d',pp(features));grid.setAttribute('d',pp(geo.geoGraticule10()))}requestAnimationFrame(frame)}if(matchMedia('(prefers-reduced-motion: reduce)').matches){g.setAttribute('d',pp(features));grid.setAttribute('d',pp(geo.geoGraticule10()))}else requestAnimationFrame(frame)}
}catch(e){stage.hidden=true;old.hidden=false;status.textContent='⚠ '+(document.documentElement.lang.startsWith('pl')?'Nie udało się wczytać mapy.':'Map could not be loaded.');}finally{loading=false}}
b.addEventListener('click',load);load();
})();

} catch (error) { console.error('Studio feature initialization', error); }

;(()=>{
  // Rotate featured games on every navigation, preserving all catalog cards.
  const featured=document.querySelector('.features');
  const original=featured?[...featured.querySelectorAll('article')].map(a=>a.cloneNode(true)):[];
  const pool=[...new Map([...original,...document.querySelectorAll('.collection article[data-kind="games"][data-available="true"]')].filter(a=>a.dataset.available==='true'&&a.querySelector('.play')).map(a=>[a.dataset.catalogId,a])).values()];
  function rotateFeatured(){
    if(!featured||pool.length<3)return;
    const key='studio-featured-v2:'+location.pathname.split('/').slice(0,-1).join('/');
    let previous=original.map(a=>a.dataset.catalogId);try{previous=JSON.parse(localStorage.getItem(key)||JSON.stringify(previous))}catch(e){}
    const shuffled=pool.slice();for(let i=shuffled.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]}
    const fresh=shuffled.filter(a=>!previous.includes(a.dataset.catalogId));
    const selected=[...fresh,...shuffled.filter(a=>previous.includes(a.dataset.catalogId))].slice(0,3);
    try{localStorage.setItem(key,JSON.stringify(selected.map(a=>a.dataset.catalogId)))}catch(e){}
    featured.replaceChildren(...selected.map((a,i)=>{const tile=a.cloneNode(true);tile.hidden=false;const desc=tile.querySelector('p[id]');const link=tile.querySelector('.open');if(desc&&link){desc.id='studio-feature-desc-'+i;link.setAttribute('aria-describedby',desc.id)}const img=tile.querySelector('img');if(img){img.removeAttribute('loading');img.setAttribute('fetchpriority','high')}return tile}));
  }
  rotateFeatured();

window.addEventListener('pageshow',e=>{if(e.persisted)rotateFeatured()});
})();

;(()=>{
function initClock(){
 const stats=document.getElementById('siteStats');if(!stats||document.getElementById('studioClock'))return;
 const style=document.createElement('style');style.textContent=`
 #siteStats:has(#studioClock){grid-template-columns:repeat(3,minmax(0,1fr)) auto auto auto!important}
 #studioClock{display:flex;flex-direction:column;align-items:flex-end;justify-content:center;white-space:nowrap;border-left:1px solid #783238;padding:0 clamp(5px,1.3vw,20px);min-width:0;line-height:1.15}
 #studioClock time{color:#ff5555;font-size:clamp(12px,1.6vw,23px);font-weight:700;font-variant-numeric:tabular-nums;letter-spacing:.04em;text-shadow:0 0 9px #f445}
 #studioClock .clock-date{font-size:clamp(9px,1vw,12px);color:inherit;opacity:.8;font-variant-numeric:tabular-nums}
 #studioClock .clock-colon{animation:studioClockBlink 1s steps(1,end) infinite}
 @keyframes studioClockBlink{50%{opacity:.35}}
 @media(max-width:480px){#studioClock{padding-inline:4px}#studioClock time{font-size:11px}#studioClock .clock-date{font-size:9px}#siteStats:has(#studioClock){column-gap:2px!important}#siteStats .studio-globe-cell,#siteStats .studio-share-cell{padding-inline:3px}}
 @media(prefers-reduced-motion:reduce){#studioClock .clock-colon{animation:none}}
 `;document.head.append(style);
 const cell=document.createElement('div');cell.id='studioClock';cell.className='site-stat';
 const time=document.createElement('time'),date=document.createElement('span');date.className='clock-date';cell.append(time,date);stats.append(cell);
 const locale=document.documentElement.lang||navigator.language;
 let tf,df;try{tf=new Intl.DateTimeFormat(locale,{hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});df=new Intl.DateTimeFormat(locale,{day:'2-digit',month:'2-digit',year:'numeric'})}catch(e){tf=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});df=new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'2-digit',year:'numeric'})}
 function tick(){const n=new Date();time.dateTime=n.toISOString();time.replaceChildren(...tf.formatToParts(n).map(p=>{const el=document.createElement('span');el.textContent=p.value;if(p.type==='literal'&&p.value.includes(':'))el.className='clock-colon';return el}));date.textContent=df.format(n)}
 tick();setInterval(tick,1000);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initClock,{once:true});else initClock();
})();

;(()=>{
function initDevices(){
 const hero=document.querySelector('.hero'),heading=hero?.querySelector('h1');if(!heading||document.getElementById('studioDevices'))return;
 const css=document.createElement('style');css.textContent=`
 #siteStats:has(#studioClock){grid-template-columns:repeat(3,minmax(0,1fr)) auto auto max-content!important}
 #siteStats #studioClock{justify-self:end;box-sizing:border-box;width:max-content;min-width:100px;padding:4px 12px!important;overflow:visible;transform:none!important;align-items:flex-end}
 #studioClock time,#studioClock .clock-date{display:block;white-space:nowrap;line-height:1.25;transform:none!important}
 .studio-hero-left{min-width:0;display:flex;flex-direction:column;justify-content:center;gap:12px}
 .studio-hero-left h1{margin-bottom:0}
 #studioDevices{position:relative;display:flex;align-items:center;justify-content:center;gap:12%;height:clamp(100px,13vw,230px);perspective:700px;isolation:isolate;overflow:hidden;text-decoration:none}
 #studioDevices:before{content:'';position:absolute;inset:10% 0 0;background:radial-gradient(ellipse at 50% 85%,#ff15372c,transparent 65%);z-index:-1}
 .sd-platform{position:absolute;bottom:5%;left:5%;width:90%;height:23%;border:1px solid #f34;border-radius:50%;box-shadow:0 0 12px #f34,inset 0 0 16px #f344;transform:rotateX(35deg);background:repeating-radial-gradient(ellipse,transparent 0 7px,#f343 8px 9px)}
 .sd-device{position:relative;display:grid;place-items:center;transform-style:preserve-3d;animation:sdFloat 7s ease-in-out infinite;filter:drop-shadow(0 0 8px #f34a)}
 .sd-watch{width:32%;aspect-ratio:1;border:3px solid #9a6b70;border-radius:50%;background:linear-gradient(130deg,#a8a0a1,#15151a 35%,#5a3037);box-shadow:3px 4px 0 #411820,5px 5px 0 #1a1015}
 .sd-watch:before,.sd-watch:after{content:'';position:absolute;width:52%;height:65%;left:24%;background:repeating-linear-gradient(0deg,#25232a 0 5px,#3c3037 6px 7px);border:1px solid #8a414d;border-radius:6px;z-index:-1;transform:translateZ(-5px)}
 .sd-watch:before{bottom:83%}.sd-watch:after{top:83%}
 .sd-phone{width:29%;aspect-ratio: .51;border:3px solid #98757b;border-radius:12%;background:#151015;box-shadow:4px 3px 0 #5e2934,6px 5px 0 #211016;animation-delay:-2s}
 .sd-screen{position:absolute;inset:5%;overflow:hidden;background:#100509;border:1px solid #ff465d;border-radius:inherit}
 .sd-screen img{width:100%;height:100%;object-fit:cover;display:block}
 .sd-screen:after{content:'';position:absolute;inset:0;background:linear-gradient(transparent 45%,#ff496944 50%,transparent 55%);background-size:100% 200%;animation:sdScan 3s linear infinite;pointer-events:none}
 @keyframes sdFloat{0%,100%{transform:translateY(-5%) rotateY(-24deg) rotateZ(-5deg)}50%{transform:translateY(3%) rotateY(24deg) rotateZ(5deg)}}
 @keyframes sdScan{to{background-position:0 200%}}
 @media(max-width:600px){#siteStats #studioClock{min-width:72px;padding:3px 5px!important}#studioClock time{font-size:11px!important}#studioClock .clock-date{font-size:8px!important}.studio-hero-left{gap:4px}#studioDevices{height:clamp(80px,25vw,145px)}.studio-hero-left h1{margin-top:0!important}}
 @media(prefers-reduced-motion:reduce){.sd-device,.sd-screen:after{animation:none}}
 `;document.head.append(css);
 const left=document.createElement('div');left.className='studio-hero-left';heading.before(left);left.append(heading);
 const a=document.createElement('a');a.id='studioDevices';a.innerHTML='<span class="sd-platform"></span><span class="sd-device sd-watch"><span class="sd-screen"><img alt=""></span></span><span class="sd-device sd-phone"><span class="sd-screen"><img alt=""></span></span>';left.append(a);
 const pool=Array.from(document.querySelectorAll('article[data-kind="games"][data-available="true"]')).filter(x=>x.querySelector('.open img')&&x.dataset.platforms?.includes('watch')&&x.dataset.platforms?.includes('phone'));
 if(!pool.length){a.remove();return}
 let i=Math.floor(Math.random()*pool.length);
 function change(){const tile=pool[i++%pool.length],link=tile.querySelector('.open'),img=link.querySelector('img');a.href=link.href;a.setAttribute('aria-label',tile.dataset.title||link.textContent.trim());for(const screen of a.querySelectorAll('img'))screen.src=img.currentSrc||img.src}
 change();setInterval(change,8000);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initDevices,{once:true});else initDevices();
})();

;(()=>{
async function upgrade(){
const host=document.getElementById('studioDevices');if(!host)return;
const css=document.createElement('style');css.textContent=`

#siteStats #studioClock{flex:0 0 auto!important;margin-left:auto!important;padding:5px 12px!important;min-width:0!important;width:auto!important;box-sizing:border-box!important;transform:none!important;overflow:visible!important}
#siteStats #studioClock:before,#siteStats #studioClock:after{display:none!important}
#studioClock time,#studioClock .clock-date{font-variant-numeric:tabular-nums;white-space:nowrap!important;line-height:1.35!important}
#studioDevices{height:clamp(125px,17vw,280px)!important;overflow:hidden}
#studioDevices canvas{width:100%;height:100%;display:block}
@media(max-width:600px){#siteStats #studioClock{padding:3px 6px!important}#siteStats #studioClock time{font-size:11px!important}#studioDevices{height:clamp(95px,28vw,170px)!important}}
`;document.head.append(css);
try{
const T=await import('https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js');
const renderer=new T.WebGLRenderer({alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setClearColor(0,0);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.6;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.1,100);camera.position.set(0,2.1,9);camera.lookAt(0,.1,0);
scene.add(new T.HemisphereLight(0xffe6eb,0x33101b,2.5));for(const [x,y,z,c,p] of [[-4,5,4,0xffffff,55],[4,2,-3,0xff153e,75],[0,-2,3,0xff4260,20]]){const l=new T.PointLight(c,p);l.position.set(x,y,z);scene.add(l)}
const metal=new T.MeshStandardMaterial({color:0x77747c,metalness:.85,roughness:.25}),dark=new T.MeshStandardMaterial({color:0x16161d,metalness:.55,roughness:.32}),red=new T.MeshStandardMaterial({color:0x7d1428,emissive:0xff1538,emissiveIntensity:1.8});
const rounded=(w,h,r,depth,mat)=>{const s=new T.Shape();s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);return new T.Mesh(new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:3,steps:1,curveSegments:18}),mat)};
const watch=new T.Group(),phone=new T.Group();scene.add(watch,phone);watch.position.x=-1.02;phone.position.x=.92;
const disk=(r,d,mat)=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,d,80),mat);m.rotation.x=Math.PI/2;return m};
watch.add(disk(.69,.24,metal));const bezel=disk(.64,.27,dark);watch.add(bezel);
for(const y of [-.99,.99]){const strap=rounded(.65,.85,.14,.12,dark);strap.position.set(0,y,-.15);watch.add(strap);for(let j=0;j<5;j++){const ridge=rounded(.56,.035,.01,.015,metal);ridge.position.set(0,y-.25+j*.11,-.005);watch.add(ridge)}}
for(const y of [-.19,.22]){const button=rounded(.12,.22,.04,.13,metal);button.position.set(.68,y,-.04);watch.add(button)}
phone.add(rounded(1.12,2.28,.13,.16,metal));const back=rounded(1.04,2.2,.11,.025,dark);back.position.z=-.035;phone.add(back);
for(let j=0;j<3;j++){const lens=disk(.115,.055,metal);lens.position.set(-.31,.79-j*.29,-.09);phone.add(lens);const glass=disk(.085,.06,dark);glass.position.copy(lens.position);glass.position.z=-.13;phone.add(glass)}
const screenMat1=new T.MeshBasicMaterial({color:0xffffff}),screenMat2=screenMat1.clone();const wg=new T.CircleGeometry(.59,80);const ws=new T.Mesh(wg,screenMat1);ws.position.z=.15;watch.add(ws);const ps=new T.Mesh(new T.PlaneGeometry(1.025,2.12),screenMat2);ps.position.z=.22;phone.add(ps);
const dot=disk(.035,.01,dark);dot.position.set(0,.99,.23);phone.add(dot);
const ringGroup=new T.Group();ringGroup.position.y=-1.43;for(let j=0;j<5;j++){const ring=new T.Mesh(new T.TorusGeometry(.65+j*.25,.008,8,100),new T.MeshBasicMaterial({color:0xff294c,transparent:true,opacity:.8-j*.1}));ring.rotation.x=Math.PI/2;ringGroup.add(ring)}
const points=[];for(let j=0;j<90;j++){const a=j*2.39996;points.push(Math.cos(a)*(1+j%5*.23),-1.3+(j%17)*.12,Math.sin(a)*(1+j%5*.23))}const pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(points,3));scene.add(new T.Points(pg,new T.PointsMaterial({color:0xff4260,size:.022,transparent:true,opacity:.65})));
const source=host.querySelector('img');let last='';const loader=new T.TextureLoader();function texture(){if(!source||source.src===last)return;last=source.src;loader.load(last,tex=>{tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=renderer.capabilities.getMaxAnisotropy();for(const m of [screenMat1,screenMat2]){m.map=tex;m.needsUpdate=true}})}
host.append(renderer.domElement);for(const el of Array.from(host.children))if(el!==renderer.domElement)el.style.display='none';
function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.z=Math.max(6.6,7.4/camera.aspect);camera.updateProjectionMatrix()}new ResizeObserver(resize).observe(host);resize();
renderer.setAnimationLoop(ms=>{if(document.hidden)return;texture();const t=ms*.001;watch.rotation.y=t*.65;phone.rotation.y=t*.65+.5;watch.position.y=Math.sin(t*1.5)*.09;phone.position.y=Math.sin(t*1.5+1)*.09;ringGroup.rotation.y=t*.4;renderer.render(scene,camera)});
}catch(e){console.error('Studio WebGL devices',e)}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',upgrade,{once:true});else upgrade();
})();

;(()=>{
const style=document.createElement('style');style.textContent=`

#siteStats > #studioClock{position:relative!important;inset:auto!important;display:flex!important;flex-direction:column!important;justify-content:center!important;align-items:flex-end!important;justify-self:end!important;min-width:0!important;width:auto!important;padding:5px 16px!important;margin:0!important;border:0!important;border-left:1px solid #783238!important;clip-path:none!important;transform:none!important;overflow:visible!important}
#siteStats > #studioClock *{transform:none!important;white-space:nowrap!important;letter-spacing:0!important}
#studioClock time{font-size:clamp(12px,1.4vw,20px)!important}
#studioClock .clock-date{font-size:clamp(9px,.9vw,12px)!important}
.studio-hero-left{align-self:stretch;justify-content:center;min-width:0;overflow:visible!important}
#studioDevices{width:100%;margin-left:-5%;height:clamp(150px,19vw,300px)!important;overflow:visible!important;contain:layout}
#studioDevices canvas{position:relative;display:block;max-width:100%;max-height:100%}
@media(max-width:600px){#studioDevices{height:clamp(100px,32vw,180px)!important;margin-left:-3%}}
`;document.head.append(style);
function fix(){const c=document.getElementById('studioClock');if(c){c.classList.remove('site-stat');c.style.setProperty('clip-path','none','important')}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fix,{once:true});else fix();
})();

;(()=>{const s=document.createElement('style');s.textContent='#siteStats:has(#studioClock){grid-template-columns:repeat(3,minmax(0,1fr)) auto auto max-content!important}#studioClock{padding-inline:10px!important;justify-self:end!important}';document.head.append(s)})();

;(()=>{const s=document.createElement('style');s.textContent=`
#studioDevices{width:100%!important;margin-left:0!important;height:clamp(180px,23vw,360px)!important;overflow:hidden!important}
#studioDevices:before,.sd-platform{display:none!important}
#studioDevices canvas{width:100%!important;height:100%!important}
#siteStats > #studioClock{border-left:1px solid #783238!important;justify-self:end!important;padding:4px 10px!important}
#studioClock time,#studioClock .clock-date{white-space:nowrap!important}
@media(max-width:600px){#studioDevices{height:clamp(115px,36vw,210px)!important}#siteStats > #studioClock{padding:3px 5px!important}}
`;document.head.append(s);
async function refresh(){const host=document.getElementById('studioDevices');if(!host)return;const source=host.querySelector('img');if(!source)return;let last='';async function update(){const url=host.href;if(!url||url===last)return;last=url;try{const html=await fetch(url).then(r=>r.ok?r.text():Promise.reject());const doc=new DOMParser().parseFromString(html,'text/html');const links=[...doc.querySelectorAll('a[href]')].map(a=>a.href).filter(x=>/\.(png|jpe?g)(\?|$)/i.test(x));if(links.length&&host.href===url){const img=new Image();img.onload=()=>{if(host.href===url)source.src=img.src};img.src=links[0]}}catch(e){}}update();setInterval(update,500)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',refresh,{once:true});else refresh();
})();
