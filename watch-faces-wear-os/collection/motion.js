(() => {
  'use strict';
  const scenes = new Map(), mounted = new WeakMap();
  const px = v => (Number(v) || 0) + 'px';
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const pad = x => String(x).padStart(2, '0');
  const cssColor = (s = '#FFFFFFFF') => /^#[0-9a-f]{8}$/i.test(s)
    ? '#' + s.slice(3) + s.slice(1, 3) : s;
  const textMeter = document.createElement('canvas').getContext('2d');
  const svgNS = 'http://www.w3.org/2000/svg';
  function moonPhase(now) {
    const cycle = ((now - 947182440000) / 86400000) / 29.530588853;
    return (Math.floor((cycle - Math.floor(cycle)) * 8 + .5) % 8 + 8) % 8;
  }
  function timeFor(d, locale, utc, namedZone, use24) {
    const tz = namedZone || (utc ? 'UTC' : undefined);
    const opt = tz ? {timeZone:tz} : {};
    const getParts = formatter => Object.fromEntries(formatter.formatToParts(d).map(p=>[p.type,p.value]));
    const iso = tz ? getParts(new Intl.DateTimeFormat('en-GB',{...opt,hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit',year:'numeric',month:'2-digit',day:'2-digit'})) : null;
    const h = iso ? Number(iso.hour) : d.getHours(), m = iso ? Number(iso.minute) : d.getMinutes(), s = iso ? Number(iso.second) : d.getSeconds();
    const day = iso ? Number(iso.day) : d.getDate(), month = iso ? Number(iso.month) : d.getMonth()+1, year = iso ? Number(iso.year) : d.getFullYear();
    const shownHour = use24 ? h : (h%12 || 12);
    const wd = new Intl.DateTimeFormat(locale,{...opt, weekday:'short'}).format(d);
    const mon = new Intl.DateTimeFormat(locale,{...opt, month:'short'}).format(d);
    const ap = getParts(new Intl.DateTimeFormat(locale,{...opt,hour12:true,hour:'numeric'})).dayPeriod || (h<12?'AM':'PM');
    const tza = getParts(new Intl.DateTimeFormat(locale,{...opt,timeZoneName:'short'})).timeZoneName || '--';
    const value = expr => {
      switch (expr) {
        case '[HOUR_0_23_Z]': return pad(h);
        case '[HOUR_1_12_Z]': return pad(h%12 || 12);
        case '[HOUR_TENS_DIGIT]': return Math.floor(shownHour/10);
        case '[HOUR_UNITS_DIGIT]': return shownHour%10;
        case '[MINUTE_TENS_DIGIT]': return Math.floor(m/10);
        case '[MINUTE_UNITS_DIGIT]': return m%10;
        case '[MINUTE_Z]': return pad(m);
        case '[SECOND_Z]': return pad(s);
        case '[AMPM_STRING]': return ap;
        case '[YEAR]': return year;
        case '[DAY_Z]': return pad(day);
        case '[MONTH_Z]': return pad(month);
        case '[MONTH_S]': return mon;
        case '[DAY_OF_WEEK_S]': return wd;
        case '[TIMEZONE_ABB]': return tza;
        case '[IS_24_HOUR_MODE] ? [HOUR_0_23_Z] : [HOUR_1_12_Z]': return pad(shownHour);
        case '[IS_24_HOUR_MODE] ? "" : [AMPM_STRING]': return use24?'':ap;
        case 'floor([UTC_TIMESTAMP]/3600000)%24': return d.getUTCHours();
        case 'floor([UTC_TIMESTAMP]/60000)%60': return d.getUTCMinutes();
        default: return null;
      }
    };
    return {h,m,s,day,month,year,value,ms:d.getMilliseconds(),moon:moonPhase(d.getTime())};
  }
  function angle(expr,t,smooth) {
    const sec=t.s+(smooth?t.ms/1000:0), mul=Number(String(expr).split('*').pop())||6;
    if(expr.startsWith('[HOUR_0_11_MINUTE]')) return (t.h%12+t.m/60+sec/3600)*30;
    if(expr.startsWith('[MINUTE_SECOND]')) return (t.m+sec/60)*mul;
    if(expr.startsWith('[MINUTE]')) return t.m*mul;
    if(expr.startsWith('[SECOND]')) return sec*mul;
    return 0;
  }
  function formatted(l,t) {
    const args=(l.params||[]).map(t.value);
    if(args.some(v=>v==null)) return '--';
    let n=0;
    return (l.format||'').replace(/%%|%0?(\d+)?[sd]/g,(m,w)=>{
      if(m==='%%')return '%';
      const val=String(args[n++] ?? '--'); return w?val.padStart(Number(w),'0'):val;
    });
  }
  function shape(l) {
    const svg=document.createElementNS(svgNS,'svg');svg.setAttribute('viewBox','0 0 '+l.w+' '+l.h);
    svg.style.overflow='visible';
    let path;
    if(l.shape==='Line') {path=document.createElementNS(svgNS,'line');for(const k of ['x1','y1','x2','y2'])path.setAttribute(k,l[k]);}
    else if(l.shape==='Ellipse'){path=document.createElementNS(svgNS,'ellipse');Object.entries({cx:l.w/2,cy:l.h/2,rx:l.w/2,ry:l.h/2}).forEach(([k,v])=>path.setAttribute(k,v));}
    else{path=document.createElementNS(svgNS,'rect');Object.entries({x:0,y:0,width:l.w,height:l.h,rx:l.rx||0,ry:l.ry||0}).forEach(([k,v])=>path.setAttribute(k,v));}
    path.setAttribute('fill',l.fill?cssColor(l.fill):'none');
    if(l.stroke){path.setAttribute('stroke',cssColor(l.stroke));path.setAttribute('stroke-width',l.strokeWidth||1);path.setAttribute('stroke-linecap',(l.cap||'butt').toLowerCase());}
    svg.append(path);return svg;
  }
  function loadScene(url){
    if(!scenes.has(url))scenes.set(url,fetch(url,{cache:'force-cache'}).then(r=>{if(!r.ok)throw Error('Scene '+r.status);return r.json()}).catch(e=>{scenes.delete(url);throw e}));
    return scenes.get(url);
  }
  function image(url) {
    const im=new Image();im.src=url;im.alt='';im.draggable=false;im.decoding='async';return im;
  }
  async function mount(host,url,opts={}) {
    if(!host || host.tagName==='CANVAS')throw Error('WatchFacePreview.mount requires a div container');
    if(mounted.has(host))mounted.get(host)();
    url=new URL(url,document.baseURI).href;
    let alive=true, timer=0, resize, intersection, visible=true;
    const stop=()=>{alive=false;clearInterval(timer);resize?.disconnect();intersection?.disconnect();root.remove();if(mounted.get(host)===stop){mounted.delete(host);delete host.dataset.motionReady;}};
    const root=document.createElement('div');
    mounted.set(host,stop);
    try {
      const scene=await loadScene(url);if(!alive)return stop;
      const locale=opts.locale||document.documentElement.lang||navigator.language||'en-US';
      const hourCycle=new Intl.DateTimeFormat(locale,{hour:'numeric'}).resolvedOptions().hourCycle;
      const use24=opts.use24 ?? (hourCycle!=='h11'&&hourCycle!=='h12');
      Object.assign(root.style,{position:'absolute',top:'50%',left:'50%',width:px(scene.width),height:px(scene.height),transformOrigin:'center center',overflow:'hidden',borderRadius:'50%',background:'#000',pointerEvents:'none',isolation:'isolate'});
      root.className='wf-live-scene';
      const nodes=scene.layers.map(l=>{
        let elem;
        if(l.kind==='animated'||l.kind==='image')elem=image(new URL(l.file,url).href);
        else if(l.kind==='shape')elem=shape(l);
        else elem=document.createElement('div');
        Object.assign(elem.style,{position:'absolute',left:px(l.x),top:px(l.y),width:px(l.w),height:px(l.h),opacity:String((l.alpha??255)/255),margin:'0',padding:'0',maxWidth:'none',maxHeight:'none',border:'0',borderRadius:'0',boxShadow:'none',filter:'none',boxSizing:'border-box',objectFit:'fill'});
        if(l.angle) {
          elem.style.transformOrigin=px(l.absPx!=null?l.absPx-l.x:l.w*(l.px??.5))+' '+px(l.absPy!=null?l.absPy-l.y:l.h*(l.py??.5));
        }
        if(l.kind==='text'||l.kind==='bitmapText'){
          Object.assign(elem.style,{display:'flex',alignItems:'center',justifyContent:l.align==='START'||l.align==='LEFT'?'flex-start':l.align==='END'||l.align==='RIGHT'?'flex-end':'center',whiteSpace:'nowrap',fontFamily:'Arial, sans-serif',lineHeight:'1',fontWeight:'700',overflow:'visible',color:cssColor(l.color)});
        }
        root.append(elem);return {l,elem,previous:null};
      });
      // Preload all component imagery before replacing the native thumbnail.
      await Promise.all(nodes.filter(n=>n.elem.tagName==='IMG').map(n=>n.elem.decode().catch(()=>{throw Error('Asset not decodable: '+n.l.file)})));
      if(!alive)return stop;
      if(getComputedStyle(host).position==='static')host.style.position='relative';
      if(host.clientHeight===0)host.style.aspectRatio='1 / 1';
      host.append(root);
      function fit(){const scale=Math.min(host.clientWidth/scene.width,host.clientHeight/scene.height);root.style.transform='translate(-50%, -50%) scale('+Math.max(0,scale)+')';}
      resize=new ResizeObserver(fit);resize.observe(host);fit();
      function tick(){
        if(!alive||!visible||document.hidden)return;
        const now=new Date(), timeCache=new Map();
        for(const n of nodes){
          const {l,elem}=n, key=l.timeZone || (l.utc?'UTC':'local');
          if(!timeCache.has(key))timeCache.set(key,timeFor(now,locale,l.utc,l.timeZone,use24));
          const t=timeCache.get(key);
          let display=true;
          if(l.alphaExpr){
            const moon=l.alphaExpr.match(/\[MOON_PHASE_TYPE\]\s*==\s*(\d+)/);
            if(moon)display=t.moon===Number(moon[1]);
            else {const sec=l.alphaExpr.match(/\[SECOND\].*?==\s*(\d+)/);if(sec)display=t.s%2===Number(sec[1]);}
          }
          if(l.condition==='even')display=t.s%2===0;
          else if(l.condition==='odd')display=t.s%2===1;
          else if(l.condition?.startsWith('moon'))display=l.condition==='moon'+t.moon;
          elem.style.visibility=display?'visible':'hidden';
          if(!display)continue;
          if(l.angle)elem.style.transform='rotate('+angle(l.angle,t,l.smooth)+'deg)';
          if(l.kind==='text'||l.kind==='bitmapText'){
            const label=formatted(l,t);
            if(n.previous===label)continue;n.previous=label;
            if(l.kind==='bitmapText'){
              const glyphs=Array.from(label).map(ch=>l.glyphs[ch]).filter(Boolean);
              const total=glyphs.reduce((a,g)=>a+g.w,0), maxH=Math.max(1,...glyphs.map(g=>g.h));
              const scale=Math.min(l.font/maxH,l.h/maxH,l.w/Math.max(1,total));
              elem.replaceChildren(...glyphs.map(g=>{const im=image(new URL(g.file,url).href);Object.assign(im.style,{width:px(g.w*scale),height:px(g.h*scale),flexShrink:'0',maxWidth:'none',borderRadius:'0'});return im;}));
            }else{
              textMeter.font='700 '+l.font+'px Arial, sans-serif';
              const measure=textMeter.measureText(label).width;
              elem.style.fontSize=px(l.font*Math.min(1,l.w/Math.max(1,measure)*.98));
              elem.textContent=label;
            }
          }
        }
      }
      intersection=new IntersectionObserver(entries=>{visible=entries[entries.length-1].isIntersecting;if(visible)tick()});intersection.observe(host);
      tick();timer=setInterval(tick,250);
      host.dataset.motionReady='true';host.dataset.motionScene=url;
      return stop;
    } catch (e) {stop();throw e;}
  }
  window.WatchFacePreview=Object.freeze({mount});
})();
