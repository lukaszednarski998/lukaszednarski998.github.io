(()=>{
'use strict';
const base='https://lukaszednarski998.github.io/privacy-policy.html/';
const logo=document.querySelector('#studio-logo');
function makeLogo(container,animated){if(!container)return;
 container.replaceChildren();
 const icon=document.createElement('span');icon.className='controller-logo';icon.setAttribute('aria-hidden','true');
 if(animated)icon.setAttribute('data-controller-logo','');
 const word=document.createElement('span');word.className='studio-wordmark';word.append(document.createTextNode('ŁUKASZ BEDNARSKI'),document.createElement('br'),document.createTextNode('STUDIO'));
 container.append(icon,word);
}
makeLogo(logo,true); document.querySelectorAll('.studio-foot-logo').forEach(x=>makeLogo(x,false));
if(logo){const script=document.createElement('script');script.type='module';script.src=base+'arcade/controller-logo.mjs?v=20261223';document.head.append(script);}
const controls=document.querySelector('#brand-controls');
const locale=()=>document.querySelector('#language')?.value||document.documentElement.lang||'pl-PL';
const visitLabels={'pl-PL':'WEJŚCIA','en-US':'VISITS','de-DE':'BESUCHE','fr-FR':'VISITES','es-ES':'VISITAS','it-IT':'VISITE','pt-BR':'VISITAS','ja-JP':'アクセス','ko-KR':'방문','zh-CN':'访问量','tr-TR':'ZİYARET','id':'KUNJUNGAN','ru-RU':'ПОСЕЩЕНИЯ','uk-UA':'ВІДВІДУВАННЯ'};
if(controls){
 const existing=document.getElementById('visit-count')?.closest('.visit-meter');
 const meter=existing||document.createElement('div');meter.className='visit-meter';meter.setAttribute('role','status');meter.setAttribute('aria-live','polite');
 meter.replaceChildren();
 const pic=document.createElement('picture'), source=document.createElement('source');source.media='(prefers-reduced-motion: reduce)';source.srcset=base+'assets/counters/visitor.webp';
 const image=document.createElement('img');image.alt='';image.className='stat-icon-img';image.width=image.height=27;image.src=base+'arcade/visitor-walk.gif';pic.append(source,image);
 const text=document.createElement('span'), small=document.createElement('small'),output=document.createElement('strong');small.setAttribute('data-visits-label','');output.id='visit-count';output.textContent='—';text.append(small,output);meter.append(pic,text);controls.prepend(meter);
 let count=null;
 function paint(){small.textContent=visitLabels[locale()]||visitLabels['en-US'];output.textContent=count===null?'—':new Intl.NumberFormat(locale()).format(count)}
 paint();document.querySelector('#language')?.addEventListener('change',paint);
 let cached;try{cached=sessionStorage.getItem('wf-visits-session')}catch(_){}
 if(cached!==null&&cached!==undefined&&/^\d+$/.test(cached)){count=Number(cached);paint()}
 else{const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),8000);
 fetch('https://watch-faces-wear-os-lb-studio.aplikacje-an-2983.chatgpt.site/api/visits',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}',cache:'no-store',signal:controller.signal}).then(r=>{if(!r.ok)throw Error('visits');return r.json()}).then(v=>{if(Number.isSafeInteger(v.count)&&v.count>=0){count=v.count;paint();try{sessionStorage.setItem('wf-visits-session',String(count))}catch(_){}}}).catch(()=>paint()).finally(()=>clearTimeout(timeout));}
}
 const host=document.querySelector('#brand-controls'); if(!host||document.getElementById('studioShare'))return;
 const words={en:['Share','Copy link','More apps','Copied','Close'],pl:['Udostępnij','Kopiuj link','Więcej aplikacji','Skopiowano','Zamknij'],de:['Teilen','Link kopieren','Weitere Apps','Kopiert','Schließen'],fr:['Partager','Copier le lien','Autres applications','Copié','Fermer'],es:['Compartir','Copiar enlace','Más aplicaciones','Copiado','Cerrar'],it:['Condividi','Copia link','Altre app','Copiato','Chiudi'],pt:['Compartilhar','Copiar link','Mais aplicativos','Copiado','Fechar'],ja:['共有','リンクをコピー','その他のアプリ','コピーしました','閉じる'],ko:['공유','링크 복사','다른 앱','복사됨','닫기'],zh:['分享','复制链接','更多应用','已复制','关闭'],tr:['Paylaş','Bağlantıyı kopyala','Diğer uygulamalar','Kopyalandı','Kapat'],id:['Bagikan','Salin tautan','Aplikasi lainnya','Disalin','Tutup'],ru:['Поделиться','Копировать ссылку','Другие приложения','Скопировано','Закрыть'],uk:['Поділитися','Копіювати посилання','Інші додатки','Скопійовано','Закрити']};
 const labels=()=>words[(document.querySelector('#language')?.value||document.documentElement.lang||'en').toLowerCase().split('-')[0]]||words.en; let [share,copy,more,copied,close]=labels();
 const style=document.createElement('style');style.textContent=`
 #studioShare{flex:none}
 .studio-share-cell{display:flex;align-items:center;justify-content:center;flex:none}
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
 const shareCell=document.createElement('div');shareCell.className='studio-share-cell';shareCell.append(button);host.append(shareCell);
 const dialog=document.createElement('dialog');dialog.id='studioShareDialog';dialog.setAttribute('aria-labelledby','studioShareTitle');document.body.append(dialog);
 function openShare(url,title){ [share,copy,more,copied,close]=labels();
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
 function updateLabel(){[share,copy,more,copied,close]=labels(); button.title=share;button.setAttribute('aria-label',share)}
 document.querySelector('#language')?.addEventListener('change',updateLabel);
 new MutationObserver(updateLabel).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 window.studioOpenShare=openShare;

})();
