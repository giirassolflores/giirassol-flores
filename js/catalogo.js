const SUPABASE_URL="https://plwtpqjdloziqgshyisn.supabase.co";
const SUPABASE_KEY="sb_publishable_7fL4YZHParuDFtxctX1bcA_aOkEljcf";

const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
// Resolve local catalog assets against the published store, not the temporary preview URL.
const GF_PUBLIC_BASE='https://giirassolflores.github.io/giirassol-flores/';
function resolveProductImage(value){
  const raw=String(value||'').trim();
  if(!raw)return '';
  if(/^(https?:|data:|blob:)/i.test(raw))return raw;
  return new URL(raw.replace(/^\.\//,''),GF_PUBLIC_BASE).href;
}

const initial = [
  {id:1,name:"Lírio 1",category:"Flores",image:"images/1.jpeg",price:""},
  {id:2,name:"Lírio 2",category:"Flores",image:"images/2.jpeg",price:""},
  {id:3,name:"Lírio 3",category:"Flores",image:"images/3.jpeg",price:""},
  {id:4,name:"Lírio tamanho G",category:"Flores",image:"images/4.jpeg",price:""},
  {id:5,name:"Rosa espiral",category:"Flores",image:"images/5.jpeg",price:""},
  {id:6,name:"Rosa",category:"Flores",image:"images/6.jpeg",price:""},
  {id:7,name:"Tulipa",category:"Flores",image:"images/7.jpeg",price:""},
  {id:8,name:"Crisântemo",category:"Flores",image:"images/8.jpeg",price:""},
  {id:9,name:"Gérbera",category:"Flores",image:"images/9.jpeg",price:""},
  {id:10,name:"Lírio-aranha",category:"Flores",image:"images/10.jpeg",price:""},
  {id:11,name:"Papoula",category:"Flores",image:"images/11.jpeg",price:""},
  {id:12,name:"Astromélia",category:"Flores",image:"images/12.jpeg",price:""},
  {id:13,name:"Hibisco 1",category:"Flores",image:"images/13.jpeg",price:""},
  {id:14,name:"Hibisco 2",category:"Flores",image:"images/14.jpeg",price:""},
  {id:15,name:"Peônia 1",category:"Flores",image:"images/15.jpeg",price:""},
  {id:16,name:"Flor de Lótus",category:"Flores",image:"images/16.jpeg",price:""},
  {id:17,name:"Margaridas",category:"Flores",image:"images/17.jpeg",price:""},
  {id:18,name:"Campânula",category:"Flores",image:"images/18.jpeg",price:""},
  {id:19,name:"Narcisos",category:"Flores",image:"images/19.jpeg",price:""},
  {id:20,name:"Copo de leite",category:"Flores",image:"images/20.jpeg",price:""},
  {id:21,name:"Lavanda",category:"Flores",image:"images/21.jpeg",price:""},
  {id:22,name:"Cravo",category:"Flores",image:"images/22.jpeg",price:""},
  {id:23,name:"Girassol 1",category:"Flores",image:"images/23.jpeg",price:""},
  {id:24,name:"Girassol 2",category:"Flores",image:"images/24.jpeg",price:""},

  {id:25,name:"Flor de princesa/a sua escolha",category:"Flores especiais",image:"images/25.jpeg",price:""},
  {id:26,name:"Abelha",category:"Flores especiais",image:"images/26.jpeg",price:""},
  {id:27,name:"Tuli Coelho",category:"Flores especiais",image:"images/27.jpeg",price:""},
  {id:28,name:"Tuli Spiderman",category:"Flores especiais",image:"images/28.jpeg",price:""},
  {id:29,name:"Tuli Snoopy",category:"Flores especiais",image:"images/29.jpeg",price:""},
  {id:30,name:"Tuli Hello Kitty",category:"Flores especiais",image:"images/30.jpeg",price:""},
  {id:31,name:"Lírio da Rapunzel",category:"Flores especiais",image:"images/31.jpeg",price:""},
  {id:32,name:"Tuli urso 🎓",category:"Flores especiais",image:"images/32.jpeg",price:""},

  {id:33,name:"Foto polaroid",category:"Adicionais",image:"images/33.jpeg",price:"2.00"},
  {id:34,name:"Fio de Fada",category:"Adicionais",image:"images/34.jpeg",price:"9.00"},
  {id:35,name:"Cartão personalizado",category:"Adicionais",image:"images/35.jpeg",price:"4.00"},
  {id:36,name:"Temático/a sua escolha",category:"Adicionais",image:"images/36.jpeg",price:"8.00"},
  {id:37,name:"Mini lavandas",category:"Adicionais",image:"images/37.jpeg",price:"5.00"},
  {id:38,name:"Mini borboleta",category:"Adicionais",image:"images/38.jpeg",price:"4.00"},

  {id:39,name:"Homem Aranha",category:"Pelúcias",image:"images/39.jpeg",price:"50.00"},
  {id:40,name:"Urso lotso",category:"Pelúcias",image:"images/40.jpeg",price:"60.00"},
  {id:41,name:"Garfield",category:"Pelúcias",image:"images/41.jpeg",price:"50.00"},
  {id:42,name:"Pascal | Chaveiro",category:"Pelúcias",image:"images/42.jpeg",price:"25.00"},
  {id:43,name:"Pelúcia 05",category:"Pelúcias",image:"",price:""},
  {id:44,name:"Pelúcia 06",category:"Pelúcias",image:"",price:""}
];

let products = initial;
function setupCarousel(){
  const track=document.getElementById('shortcuts'),wrap=track?.parentElement;
  const prev=document.getElementById('carouselPrev'),next=document.getElementById('carouselNext'),pause=document.getElementById('carouselPause');
  if(!track||!wrap)return;
  if(window.gfCarouselTimer)clearInterval(window.gfCarouselTimer);
  window.gfCarouselTimer=null;
  if(window.gfCarouselVisibility)document.removeEventListener('visibilitychange',window.gfCarouselVisibility);
  if(window.gfCarouselMotionChange)window.gfCarouselMotionChange.media.removeEventListener('change',window.gfCarouselMotionChange.handler);
  if(window.gfCarouselResize)window.removeEventListener('resize',window.gfCarouselResize);
  track.querySelectorAll('[data-clone="1"]').forEach(node=>node.remove());
  const originals=Array.from(track.children),count=originals.length;
  wrap.classList.toggle('has-overflow',count>1);
  track.style.transition='none';
  if(pause)pause.hidden=count<=1;
  if(count<=1){if(prev)prev.onclick=null;if(next)next.onclick=null;return;}
  const makeClone=node=>{const clone=node.cloneNode(true);clone.dataset.clone='1';clone.setAttribute('aria-hidden','true');clone.tabIndex=-1;clone.querySelectorAll('a,button,input,[tabindex]').forEach(el=>el.tabIndex=-1);clone.querySelectorAll('img').forEach(img=>{img.loading='lazy';img.decoding='async';img.fetchPriority='low';});return clone;};
  const before=originals.map(makeClone),after=originals.map(makeClone);
  track.prepend(...before);
  after.forEach(node=>track.appendChild(node));
  let index=count,step=0,drag=null,hovered=false,focused=false;
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let autoPaused=window.gfCarouselUserPaused===true||motion.matches;
  const measure=()=>{
    const first=track.children[count];
    if(!first)return;
    step=first.getBoundingClientRect().width+(parseFloat(getComputedStyle(track).gap)||0);
    track.style.transition='none';
    track.style.setProperty('transform','translate3d('+(-index*step)+'px,0,0)','important');
    requestAnimationFrame(()=>{track.style.transition='transform .72s cubic-bezier(.22,.75,.25,1)';});
  };
  const position=(animate=true)=>{
    track.style.transition=animate?'transform .72s cubic-bezier(.22,.75,.25,1)':'none';
    track.style.setProperty('transform','translate3d('+(-index*step)+'px,0,0)','important');
  };
  const normalize=()=>{
    if(index>=count*2)index-=count;
    else if(index<count)index+=count;
    position(false);
    requestAnimationFrame(()=>{track.style.transition='transform .72s cubic-bezier(.22,.75,.25,1)';});
  };
  track.ontransitionend=event=>{if(event.target===track&&event.propertyName==='transform')normalize();};
  const move=delta=>{if(index>=count*2||index<count)normalize();index+=delta;if(motion.matches)normalize();else position(true);};
  const advance=()=>{if(!drag&&step)move(1);};
  const retreat=()=>{if(!drag&&step)move(-1);};
  const pauseTimer=()=>{if(window.gfCarouselTimer)clearInterval(window.gfCarouselTimer);window.gfCarouselTimer=null;};
  const updatePause=()=>{if(pause){pause.textContent=autoPaused?'Reproduzir':'Pausar';pause.setAttribute('aria-label',autoPaused?'Reproduzir carrossel':'Pausar carrossel');}};
  const restartTimer=()=>{
    pauseTimer();
    if(!autoPaused&&!hovered&&!focused&&!document.hidden&&!drag)window.gfCarouselTimer=setInterval(advance,3200);
  };
  if(pause)pause.onclick=()=>{autoPaused=!autoPaused;window.gfCarouselUserPaused=autoPaused;updatePause();restartTimer();};
  updatePause();
  wrap.onpointerenter=event=>{if(event.pointerType==='mouse'){hovered=true;pauseTimer();}};
  wrap.onpointerleave=()=>{hovered=false;restartTimer();};
  wrap.onfocusin=()=>{focused=true;pauseTimer();};
  wrap.onfocusout=event=>{if(!wrap.contains(event.relatedTarget)){focused=false;restartTimer();}};
  originals.forEach((node,i)=>node.onfocus=()=>{index=count+i;position(false);});
  track.tabIndex=0;
  track.setAttribute('role','group');
  track.setAttribute('aria-label','Fotos de inspiração. Use as setas do teclado para navegar.');
  track.onkeydown=event=>{if(['ArrowLeft','ArrowRight'].includes(event.key)){event.preventDefault();move(event.key==='ArrowLeft'?-1:1);}};
  const motionChange=event=>{if(event.matches){autoPaused=true;updatePause();restartTimer();}};
  motion.addEventListener('change',motionChange);
  window.gfCarouselMotionChange={media:motion,handler:motionChange};
  window.gfCarouselVisibility=()=>restartTimer();
  document.addEventListener('visibilitychange',window.gfCarouselVisibility);
  if(prev)prev.onclick=()=>{retreat();restartTimer();};
  if(next)next.onclick=()=>{advance();restartTimer();};

  // Native pointer dragging: works with finger, mouse and stylus.
  track.style.touchAction='pan-y';
  track.onpointerdown=event=>{
    if(event.pointerType==='mouse'&&event.button!==0)return;
    drag={id:event.pointerId,startX:event.clientX,lastX:event.clientX,base:index*step,moved:false};
    pauseTimer();
    track.style.transition='none';
    try{track.setPointerCapture(event.pointerId);}catch(_){}
  };
  track.onpointermove=event=>{
    if(!drag||drag.id!==event.pointerId)return;
    const dx=event.clientX-drag.startX;
    if(Math.abs(dx)>5)drag.moved=true;
    track.style.setProperty('transform','translate3d('+(-drag.base+dx)+'px,0,0)','important');
    drag.lastX=event.clientX;
  };
  const finishDrag=event=>{
    if(!drag||drag.id!==event.pointerId)return;
    const dx=event.clientX-drag.startX;
    const threshold=Math.max(28,step*.14);
    if(Math.abs(dx)>threshold)index+=dx<0?1:-1;
    if(motion.matches)normalize();else position(true);
    drag=null;
    restartTimer();
  };
  track.onpointerup=finishDrag;
  track.onpointercancel=finishDrag;
  track.onlostpointercapture=()=>{if(drag){if(motion.matches)normalize();else position(true);drag=null;restartTimer();}};
  track.ondragstart=event=>event.preventDefault();
  measure();
  requestAnimationFrame(measure);
  restartTimer();
  window.gfCarouselResize=()=>{measure();};
  window.addEventListener('resize',window.gfCarouselResize,{passive:true});
}
function showCatalogRuntimeNotice(message){let node=document.getElementById('catalogRuntimeNotice');if(!node){node=document.createElement('p');node.id='catalogRuntimeNotice';node.className='notice';node.setAttribute('role','status');node.setAttribute('aria-live','polite');node.style.cssText='max-width:1084px;margin:10px auto 16px;padding:12px 14px;border:1px solid #e8c98b;border-radius:10px;background:#fff8e8;color:#725a2e;text-align:center';const hero=document.querySelector('.hero');if(hero)hero.insertAdjacentElement('afterend',node);else document.querySelector('main.wrap')?.prepend(node);}node.textContent=message;}
async function loadRemoteCatalog(){try{const results=await Promise.all([db.from('products').select('*').eq('active',true).order('sort_order',{ascending:true}).order('name',{ascending:true}),db.from('store_settings').select('id,whatsapp,instagram,lead_time,updated_at,hero_image,hero_title,hero_subtitle,hero_button_text,hero_button_link,shortcuts,theme_bg,theme_surface,theme_primary,theme_accent,theme_text,logo_image,theme_header,decor_header_left,decor_header_right,decor_hero_left,decor_hero_right,decor_hero_left_top,decor_hero_left_bottom,decor_hero_right_top,decor_hero_right_bottom,theme_details,theme_secondary,seasonal_campaigns,responsive_appearance').eq('id',1).maybeSingle(),db.from('bouquet_price_rules').select('quantity_prices,special_surcharge').eq('id',1).single()]);if(!results[2].error&&validBouquetPriceRules(results[2].data))bouquetPriceRules=results[2].data;const rows=results[0].data;const error=results[0].error;const store=results[1].data;if(store&&new URLSearchParams(location.search).get('gf-preview')==='1'){try{const draft=JSON.parse(localStorage.getItem('gf_appearance_draft_v1')||'null');if(draft)Object.assign(store,draft);}catch(e){console.warn('Prévia do rascunho indisponível',e);}}if(error)throw error;document.getElementById('catalogRuntimeNotice')?.remove();products=(rows||[]).map(p=>({...p,category:canonicalCategory(p.category),price:p.price==null?'':String(p.price)}));renderTabs();if(store){
const now=new Date(),todayKey=now.getFullYear()+"-"+String(now.getMonth()+1).padStart(2,"0")+"-"+String(now.getDate()).padStart(2,"0");
const campaigns=Array.isArray(store.seasonal_campaigns)?store.seasonal_campaigns:[];
const activeCampaign=campaigns.filter(c=>c&&c.start_date&&c.end_date&&c.start_date<=todayKey&&c.end_date>=todayKey).sort((x,y)=>String(y.start_date).localeCompare(String(x.start_date)))[0]||null;
const campaignPalettes={christmas:{theme_bg:"#FFF9F0",theme_header:"#FFF3E0",theme_surface:"#FFF7EA",theme_primary:"#C62828",theme_details:"#0F5132",theme_text:"#2E3B2D",theme_secondary:"#6B6B6B",theme_accent:"#D4AF37"},easter:{theme_bg:"#FBF7FF",theme_header:"#F1E6FA",theme_surface:"#FFFFFF",theme_primary:"#9165A8",theme_details:"#B66F91",theme_text:"#45394B",theme_secondary:"#827589",theme_accent:"#E8C7A5"},valentines:{theme_bg:"#FFF5F7",theme_header:"#FCE4EC",theme_surface:"#FFFFFF",theme_primary:"#B8325A",theme_details:"#7D2446",theme_text:"#482C37",theme_secondary:"#8B737C",theme_accent:"#E9A6B7"},anniversary:{theme_bg:"#FFF9E8",theme_header:"#FFF0BD",theme_surface:"#FFFFFF",theme_primary:"#D89A19",theme_details:"#6C8A45",theme_text:"#493B25",theme_secondary:"#85765B",theme_accent:"#F2C94C"},original:{theme_bg:"#fff9ef",theme_header:"#fff8e9",theme_surface:"#ffffff",theme_primary:"#687c52",theme_details:"#687c52",theme_text:"#4d473b",theme_secondary:"#877d6b",theme_accent:"#f5e6b8"}};
const activePalette=activeCampaign?campaignPalettes[activeCampaign.palette]||campaignPalettes.original:null;
const campaignStore=activePalette?{...store,...activePalette,hero_image:activeCampaign.banner||store.hero_image}:store;
settings={...settings,...campaignStore,phone:store.whatsapp,instagram:store.instagram,lead:store.lead_time};
const campaignNode=document.getElementById("seasonalCampaignBanner");if(campaignNode)campaignNode.remove();
if(activeCampaign){const node=document.createElement("section");node.id="seasonalCampaignBanner";node.className="seasonal-campaign-banner";const category=String(activeCampaign.category||"");const safeName=String(activeCampaign.name||"Campanha especial");node.innerHTML='<div class="campaign-copy"><span class="campaign-kicker">Campanha especial</span><h2></h2><p>Uma coleção preparada com carinho para esta ocasião.</p></div>'+(category?'<button type="button">Ver coleção</button>':'<button type="button">Ver produtos</button>');node.querySelector("h2").textContent=safeName;const action=node.querySelector("button");action.addEventListener("click",()=>{if(category&&typeof setCategory==="function")setCategory(category);else document.getElementById("products")?.scrollIntoView({behavior:"smooth"});});const hero=document.querySelector(".hero");if(hero)hero.insertAdjacentElement("afterend",node);}
const leadInfo=document.getElementById('storeLeadInfo');if(leadInfo){const lead=String(store.lead_time||'').trim();leadInfo.textContent=lead?('Prazo informado pela loja: '+lead+'. Consulte a disponibilidade da data desejada pelo WhatsApp.'):'Consulte o prazo de produção e a disponibilidade da data desejada pelo WhatsApp.';}const logo=document.getElementById('storeLogo');if(logo){if(store.logo_image){logo.src=store.logo_image;logo.style.display='block';}else{logo.style.display='none';}}[['decorHeaderLeft','decor_header_left'],['decorHeaderRight','decor_header_right']].forEach(([id,key])=>{const el=document.getElementById(id);if(!el)return;const url=store[key];if(url){el.src=url;el.style.cssText='display:block!important;visibility:visible!important;opacity:1!important;position:absolute!important;top:0!important;bottom:0!important;transform:none!important;width:clamp(112px,23vw,170px)!important;height:100%!important;object-fit:contain!important;object-position:center!important;image-rendering:auto!important;pointer-events:none!important;z-index:2!important;animation:none!important;';el.style.left=id==='decorHeaderLeft'?'0':'auto';el.style.right=id==='decorHeaderRight'?'0':'auto';}else{el.removeAttribute('src');el.style.display='none';}});document.documentElement.style.setProperty('--cream',campaignStore.theme_bg||'#fff9ef');document.documentElement.style.setProperty('--header-bg',campaignStore.theme_header||'#fff8e9');document.documentElement.style.setProperty('--paper',campaignStore.theme_surface||'#ffffff');document.documentElement.style.setProperty('--green',campaignStore.theme_primary||'#687c52');document.documentElement.style.setProperty('--yellow',campaignStore.theme_accent||'#f5e6b8');document.documentElement.style.setProperty('--ink',campaignStore.theme_text||'#4d473b');document.documentElement.style.setProperty('--muted',campaignStore.theme_secondary||'#877d6b');document.documentElement.style.setProperty('--details',campaignStore.theme_details||'#687c52');document.documentElement.style.setProperty('--gold',campaignStore.theme_accent||'#f5e6b8');document.documentElement.classList.toggle('theme-christmas',(campaignStore.theme_bg||'').toUpperCase()==='#C62828'||(campaignStore.theme_primary||'').toUpperCase()==='#C62828');const hi=document.getElementById('heroInner');if(hi){const heroFrame=hi.parentElement;hi.innerHTML=(store.hero_image?'<img class="hero-background" src="'+String(store.hero_image).replace(/"/g,'&quot;')+'" alt="">':'');if(heroFrame){let top=document.getElementById('decorHeroFrameTop'),bottom=document.getElementById('decorHeroFrameBottom');if(!top){top=document.createElement('img');top.id='decorHeroFrameTop';top.className='hero-frame-image hero-frame-top';top.alt='';top.setAttribute('aria-hidden','true');heroFrame.insertBefore(top,hi);}if(!bottom){bottom=document.createElement('img');bottom.id='decorHeroFrameBottom';bottom.className='hero-frame-image hero-frame-bottom';bottom.alt='';bottom.setAttribute('aria-hidden','true');heroFrame.insertBefore(bottom,hi.nextSibling);}[[top,store.decor_hero_left_top],[bottom,store.decor_hero_left_bottom]].forEach(([el,url])=>{if(url){el.src=url;el.style.display='block';}else{el.removeAttribute('src');el.style.display='none';}});const inspirationBottom=document.getElementById('decorInspirationBottom');if(inspirationBottom){const lowerUrl=store.decor_hero_left_bottom||'';if(lowerUrl){inspirationBottom.src=lowerUrl;inspirationBottom.style.display='block';}else{inspirationBottom.removeAttribute('src');inspirationBottom.style.display='none';}}const storeInfoTop=document.getElementById('decorStoreInfoTop');if(storeInfoTop){const upperUrl=store.decor_hero_left_top||'';if(upperUrl){storeInfoTop.src=upperUrl;storeInfoTop.style.display='block';}else{storeInfoTop.removeAttribute('src');storeInfoTop.style.display='none';}}}}window.GFAppearance?.apply(store,activeCampaign?.banner);const sc=document.getElementById('shortcuts');if(sc){
  sc.innerHTML='';
  const configured=Array.isArray(store.shortcuts)?store.shortcuts:[];
  const entries=configured.map(x=>typeof x==='string'?x:(x&&x.image)).filter(Boolean);
  const gallerySources=entries.length?entries:products.filter(p=>p&&p.image).slice(0,8).map(p=>p.image);
  gallerySources.forEach((src,i)=>{
    const link=document.createElement('a');link.className='shortcut';link.href='#tabs';
    const img=document.createElement('img');img.loading=i===0?'eager':'lazy';img.decoding='async';img.fetchPriority=i===0?'high':'low';img.src=resolveProductImage(src);img.alt='Destaque da Giirassol Flores';
    img.onerror=()=>{
      const fallback=products.filter(p=>p&&p.image).map(p=>p.image).find((candidate,j)=>j!==i&&candidate!==src);
      if(fallback&&!img.dataset.fallback){img.dataset.fallback='1';img.src=resolveProductImage(fallback);}
      else{link.remove();setupCarousel();}
    };
    link.appendChild(img);sc.appendChild(link);
  });
  setupCarousel();
}}renderProducts();renderCart();renderFooter();openSharedProductFromUrl();}catch(err){console.warn('Catálogo remoto indisponível; usando catálogo local.',err);showCatalogRuntimeNotice('Não foi possível atualizar o catálogo agora. O conteúdo exibido pode estar desatualizado. Verifique sua conexão e tente recarregar a página.');openSharedProductFromUrl();}finally{document.documentElement.classList.remove('catalog-loading');}}

let settings = JSON.parse(localStorage.getItem('gf_settings') || 'null') || {
  phone:'5586981748569',
  instagram:'',
  lead:'2 a 7 dias de antecedência'
};

if(!settings.phone) settings.phone='5586981748569';

let cart = JSON.parse(localStorage.getItem('gf_cart') || '{}');
let appliedCoupon = null;
let cartColorPreference = JSON.parse(localStorage.getItem('gf_cart_color_preference') || '{"tones":[],"custom":""}');
const flowerColorTones=['Tons de vermelho','Tons de rosa','Tons de azul','Tons de lilás e roxo','Tons de amarelo','Tons claros e branco','Tons de laranja','Tons de verde'];
function saveCartColorPreference(){localStorage.setItem('gf_cart_color_preference',JSON.stringify(cartColorPreference));}
function toggleColorTone(tone){const tones=cartColorPreference.tones||[];cartColorPreference.tones=tones.includes(tone)?tones.filter(x=>x!==tone):[...tones,tone];saveCartColorPreference();renderCart();}
function updateCustomColor(value){cartColorPreference.custom=value;saveCartColorPreference();}
let active = 'Todos';
let favoritesOnly=false;let favorites=JSON.parse(localStorage.getItem('gf_favorites')||'[]');

const baseCats = ['Flores','Flores especiais','Buquês','Adicionais','Pelúcias','Vasinhos 🪴','Chaveiros 🗝️'];
function canonicalCategory(value){
  const raw=String(value||'').replace(/\u00a0/g,' ').trim();
  const key=raw.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').replace(/\s+/g,' ');
  const aliases={
    'buque':'Buquês','buques':'Buquês','buque artesanal':'Buquês','buques artesanais':'Buquês',
    'flores especiais':'Flores especiais',
    'vasinhos':'Vasinhos 🪴','vasinho':'Vasinhos 🪴',
    'chaveiros':'Chaveiros 🗝️','chaveiro':'Chaveiros 🗝️'
  };
  if(aliases[key])return aliases[key];
  return baseCats.find(category=>{
    const normalized=category.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').replace(/\s+/g,' ');
    return normalized===key;
  })||raw;
}
function getCatalogCategories(){
  const visible=new Set(products.filter(p=>p.active!==false&&p.category).map(p=>canonicalCategory(p.category)));
  return ['Todos',...baseCats.filter(category=>visible.has(category))];
}

function money(v) {
  return Number(v||0).toLocaleString('pt-BR',{
    style:'currency',
    currency:'BRL'
  });
}

let bouquetPriceRules={quantity_prices:[50,75,100,125,150,165,180,195,205,220,240,255,270,285,300,315,330,350,365,380,400,420,440,460,480,500,520,540,560,580,590,600,615,625,635,645,655,670,680,690,700,710,725,735,745,755,765,780,790,800],special_surcharge:10};
function validBouquetPriceRules(r){return Array.isArray(r?.quantity_prices)&&r.quantity_prices.length===50&&r.quantity_prices.every((v,i,a)=>v!=null&&Number.isFinite(Number(v))&&Number(v)>0&&(i===0||Number(v)>=Number(a[i-1])))&&r.special_surcharge!=null&&Number.isFinite(Number(r.special_surcharge))&&Number(r.special_surcharge)>=0;}
function getBouquetPriceByQuantity(quantity){
  const count=Math.max(0,Math.floor(Number(quantity)||0));
  return count>50?null:count?Number(bouquetPriceRules.quantity_prices[count-1]):0;
}
function getCartPricing(){
  const entries=Object.keys(cart).map(id=>({p:products.find(x=>String(x.id)===String(id)),q:Number(cart[id])||0})).filter(x=>x.p&&x.p.available!==false);
  const normalFlowerCount=entries.filter(x=>x.p.category==='Flores').reduce((sum,x)=>sum+x.q,0);
  const specialFlowerCount=entries.filter(x=>x.p.category==='Flores especiais').reduce((sum,x)=>sum+x.q,0);
  const flowerCount=normalFlowerCount+specialFlowerCount;
  const flowerTotal=getBouquetPriceByQuantity(flowerCount);
  // Cada flor especial tem o mesmo acréscimo, independentemente da composição.
  const specialFlowerSurcharge=specialFlowerCount*Number(bouquetPriceRules.special_surcharge);
  const categoryTotals={};
  ['Flores','Flores especiais','Buquês','Adicionais','Pelúcias','Vasinhos 🪴','Chaveiros 🗝️'].forEach(category=>{
    const selected=entries.filter(x=>x.p.category===category);
    categoryTotals[category]={count:selected.reduce((sum,x)=>sum+x.q,0),total:selected.reduce((sum,x)=>sum+(x.p.price!==null&&x.p.price!==''&&x.p.price!==undefined?(x.p.promo_active&&x.p.promo_price!=null?Number(x.p.promo_price):Number(x.p.price))*x.q:0),0)};
  });
  const extrasTotal=['Buquês','Adicionais','Pelúcias','Vasinhos 🪴','Chaveiros 🗝️'].reduce((sum,category)=>sum+categoryTotals[category].total,0);
  return {flowerCount,flowerTotal,normalFlowerCount,specialFlowerCount,specialFlowerSurcharge,extrasTotal,categoryTotals,subtotal:flowerCount>50?null:Math.round((flowerTotal+specialFlowerSurcharge+extrasTotal)*100)/100,overLimit:flowerCount>50};
}
function persist() {
  localStorage.setItem('gf_cart',JSON.stringify(cart));
  document.getElementById('count').textContent =
    Object.values(cart).reduce((a,b)=>a+b,0);
  const head=document.getElementById('headCount');if(head)head.textContent=Object.values(cart).reduce((a,b)=>a+b,0);
}

function categoryIcon(c){if(c==='Todos')return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>';const emojis={Flores:'🌻','Flores especiais':'🌷','Buquês':'💐',Adicionais:'🎁',Pelúcias:'🧸','Vasinhos 🪴':'🪴','Chaveiros 🗝️':'🗝️'};return '<span class="tab-emoji" aria-hidden="true">'+(emojis[c]||'')+'</span>'}
function renderTabs() {
  const tabs=document.getElementById('tabs');
  if(!tabs)return;
  const cats=getCatalogCategories();
  if(active!=='Todos'&&!cats.includes(active))active='Todos';
  tabs.innerHTML = cats.map(c =>
    `<button type="button" class="tab ${active===c?'active':''}" data-category="${escapeProductText(c)}" aria-pressed="${active===c}">${categoryIcon(c)}<span>${escapeProductText(c)}</span></button>`
  ).join('');
  tabs.querySelectorAll('[data-category]').forEach(button=>{
    button.addEventListener('click',()=>setCategory(button.dataset.category,true));
  });
  const categoryFilter=document.getElementById('catalogCategoryFilter');
  if(categoryFilter){const current=categoryFilter.value;categoryFilter.innerHTML='<option value="Todos">Todas as categorias</option>'+cats.filter(c=>c!=='Todos').map(c=>'<option value="'+escapeProductText(c)+'">'+escapeProductText(c)+'</option>').join('');categoryFilter.value=cats.includes(current)?current:active;}
  const categoryHeading=document.getElementById('selectedCategoryName');if(categoryHeading)categoryHeading.textContent=active==='Todos'?'Todas as categorias':active;
  document.querySelectorAll('[data-drawer-category]').forEach(button=>{button.hidden=!cats.includes(button.dataset.drawerCategory);});
}

function setCategory(c,scrollToCatalog=false) {
  active=c;
  favoritesOnly=false;
  const categoryFilter=document.getElementById('catalogCategoryFilter');if(categoryFilter)categoryFilter.value=c;
  renderTabs();
  renderProducts();
  if(scrollToCatalog)document.getElementById('catalogArea')?.scrollIntoView({behavior:'smooth',block:'start'});
}

function isProductUnavailable(p){return !!p&&(p.available===false||(p.stock_quantity!==null&&p.stock_quantity!==undefined&&Number(p.stock_quantity)<=0));}
function openProductWaitlist(id,name){const p=products.find(x=>String(x.id)===String(id))||products.find(x=>Number(x.id)===Number(id));let m=document.getElementById('productWaitlistModal');if(!m){m=document.createElement('div');m.id='productWaitlistModal';m.className='waitlist-modal';m.innerHTML='<div class="waitlist-panel" role="dialog" aria-modal="true" aria-labelledby="waitlistTitle"><button type="button" class="waitlist-close" aria-label="Fechar" onclick="closeProductWaitlist()">×</button><span class="waitlist-kicker">Lista de espera 🌻</span><h2 id="waitlistTitle">Quer receber um aviso?</h2><p id="waitlistProductName"></p><p class="waitlist-explain">Deixe seu nome e WhatsApp. Avisaremos quando este produto estiver disponível novamente.</p><form id="productWaitlistForm"><label for="waitlistName">Seu nome</label><input id="waitlistName" name="name" maxlength="100" required autocomplete="name" placeholder="Como podemos chamar você?"><label for="waitlistPhone">Seu WhatsApp com DDD</label><input id="waitlistPhone" name="phone" inputmode="tel" maxlength="20" required autocomplete="tel" placeholder="(86) 99999-9999"><button class="waitlist-submit" type="submit">Entrar na lista de espera</button><p id="waitlistFeedback" role="status" aria-live="polite"></p></form></div>';document.body.appendChild(m);m.addEventListener('click',e=>{if(e.target===m)closeProductWaitlist();});m.querySelector('form').addEventListener('submit',submitProductWaitlist);}window.gfWaitlistProductId=Number(id);window.gfWaitlistProductName=p?.name||name||'Produto selecionado';m.querySelector('#waitlistProductName').textContent=window.gfWaitlistProductName;m.querySelector('#waitlistFeedback').textContent='';m.querySelector('#waitlistName').value='';m.querySelector('#waitlistPhone').value='';m.classList.add('open');document.body.style.overflow='hidden';setTimeout(()=>m.querySelector('#waitlistName').focus(),30);}
function closeProductWaitlist(){const m=document.getElementById('productWaitlistModal');if(m)m.classList.remove('open');document.body.style.overflow='';}
async function submitProductWaitlist(e){e.preventDefault();const form=e.currentTarget,btn=form.querySelector('button[type="submit"]'),feedback=document.getElementById('waitlistFeedback'),name=form.elements.name.value.trim(),phone=form.elements.phone.value.replace(/\D/g,'');if(name.length<2||phone.length<10||phone.length>13){feedback.textContent='Confira seu nome e informe um WhatsApp válido com DDD.';return;}const p=products.find(x=>String(x.id)===String(window.gfWaitlistProductId));const productName=p?.name||window.gfWaitlistProductName;if(!productName||productName==='Produto selecionado'){feedback.textContent='Não conseguimos identificar o produto. Feche e abra novamente o botão.';return;}btn.disabled=true;feedback.textContent='Registrando seu interesse...';try{const {error}=await db.from('product_waitlist').insert({product_id:p?.id??null,product_name:productName,customer_name:name,customer_phone:phone});if(error){if(error.code==='23505'||/duplicate key/i.test(error.message||''))throw new Error('Este WhatsApp já está na lista de espera deste produto.');throw error;}feedback.textContent='Prontinho! Seu nome foi incluído. Avisaremos pelo WhatsApp quando voltar. 💛';form.reset();setTimeout(closeProductWaitlist,2600);}catch(error){feedback.textContent=error.message||'Não foi possível registrar agora. Tente novamente.';}finally{btn.disabled=false;}}
document.addEventListener('click',function(e){const button=e.target.closest&&e.target.closest('[data-waitlist-id]');if(!button)return;e.preventDefault();e.stopPropagation();openProductWaitlist(button.getAttribute('data-waitlist-id'),button.getAttribute('data-product-name'));},true);
function normalizeCatalogSearch(value){return String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLocaleLowerCase('pt-BR');}
function renderPromotions(term){
  const section=document.getElementById('promotionsSection');
  const grid=document.getElementById('promotionsGrid');
  if(!section||!grid)return;
  const query=normalizeCatalogSearch(term);
  const offers=products.filter(p=>
    p.active!==false&&
    p.promo_active===true&&
    p.promo_price!==null&&p.promo_price!==''&&p.promo_price!==undefined&&
    Number.isFinite(Number(p.promo_price))&&Number(p.promo_price)>=0&&
    (p.price!==null&&p.price!==''&&p.price!==undefined)&&
    (!query||normalizeCatalogSearch([p.name,p.category,p.description].filter(Boolean).join(' ')).includes(query))
  );
  if(favoritesOnly||!offers.length){
    section.hidden=true;
    section.classList.remove('visible');
    grid.innerHTML='';
    return;
  }
  section.hidden=false;
  section.classList.add('visible');
  grid.innerHTML=offers.map(p=>`
    <article class="promotion-card">
      ${p.image?`<img src="${escapeProductText(resolveProductImage(p.image))}" alt="${escapeProductText(p.name)}" loading="lazy" decoding="async">`:`<div class="noimage">Foto a adicionar</div>`}
      <div class="promotion-card-body">
        <div class="promotion-card-name">${escapeProductText(p.name)}</div>
        <div class="promotion-prices"><span class="old-price">${money(p.price)}</span><span class="sale-tag">PROMOÇÃO</span><br><b>${money(p.promo_price)}</b></div>
        ${isProductUnavailable(p)?'<div class="unavailable-label">Indisponível no momento</div>':`${p.stock_quantity!==null&&p.stock_quantity!==undefined&&Number(p.stock_quantity)<=3?'<div class="stock-warning">Últimas '+Number(p.stock_quantity)+' unidade(s)</div>':''}<button class="add" onclick="add(${p.id},this)">Adicionar ao carrinho</button>`}
        <button class="product-share" type="button" onclick="shareProduct(${p.id})" aria-label="Compartilhar ${escapeProductText(p.name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.7 6.6-4.4M8.7 13.3l6.6 4.4"/></svg>Compartilhar</button>
      </div>
    </article>
  `).join('');
}
function renderFeaturedProducts(term){
  const section=document.getElementById('featuredSection'),grid=document.getElementById('featuredGrid');
  if(!section||!grid)return;
  const query=normalizeCatalogSearch(term);
  const items=products.filter(p=>p.featured===true&&p.active!==false&&p.available!==false&&(!query||normalizeCatalogSearch([p.name,p.category,p.description].filter(Boolean).join(' ')).includes(query)));
  if(favoritesOnly||!items.length){section.hidden=true;grid.innerHTML='';return;}
  section.hidden=false;
  grid.innerHTML=items.map(p=>{
    const promo=p.promo_active&&p.promo_price!==null&&p.promo_price!==undefined&&p.promo_price!=='';
    const price=promo?money(p.promo_price):(p.price!==null&&p.price!==''&&p.price!==undefined?money(p.price):((p.category==='Flores'||p.category==='Flores especiais')?'Valor calculado no carrinho':'Consulte o valor'));
    return '<article class="featured-card">'+
      '<button type="button" class="featured-image" onclick="openProductDetails('+p.id+')" aria-label="Ver '+escapeProductText(p.name)+'">'+
      (p.image?'<img src="'+escapeProductText(resolveProductImage(p.image))+'" alt="'+escapeProductText(p.name)+'" loading="lazy" decoding="async">':'<span>Foto a adicionar</span>')+
      (promo?'<span class="featured-promo-badge">PROMOÇÃO</span>':'')+'</button>'+
      '<div class="featured-card-body"><span class="featured-category">'+escapeProductText(p.category)+'</span><h3>'+escapeProductText(p.name)+'</h3>'+
      (promo?'<div class="featured-price"><del>'+money(p.price)+'</del><strong>'+price+'</strong></div>':'<p class="featured-price">'+price+'</p>')+
      '<button type="button" class="featured-detail" onclick="openProductDetails('+p.id+')">Ver produto</button></div></article>';
  }).join('');
}

function renderProducts() {
  updateFavoritesTools();
  const term=normalizeCatalogSearch(document.getElementById('mobileSearchInput')?.value);
  renderPromotions(term);
  renderFeaturedProducts(term);
  const priceRange=document.getElementById('catalogPriceFilter')?.value||'all';
  const list=products.filter(p=>{
    const inCategory=active==='Todos'||canonicalCategory(p.category)===active;
    const isFavorite=favorites.includes(String(p.id));
    const matchesSearch=!term||normalizeCatalogSearch([p.name,p.category,p.description].filter(Boolean).join(' ')).includes(term);
    const rawEffectivePrice=p.promo_active&&p.promo_price!==null&&p.promo_price!==undefined&&p.promo_price!==''?p.promo_price:p.price;
    const effectivePrice=rawEffectivePrice===null||rawEffectivePrice===undefined||rawEffectivePrice===''?NaN:Number(rawEffectivePrice);
    let matchesPrice=true;
    if(priceRange!=='all'){
      if(!Number.isFinite(effectivePrice))matchesPrice=false;
      else if(priceRange==='0-50')matchesPrice=effectivePrice<=50;
      else if(priceRange==='50-100')matchesPrice=effectivePrice>50&&effectivePrice<=100;
      else if(priceRange==='100-200')matchesPrice=effectivePrice>100&&effectivePrice<=200;
      else if(priceRange==='200+')matchesPrice=effectivePrice>200;
    }
    return (favoritesOnly?isFavorite:inCategory)&&matchesSearch&&matchesPrice;
  });

  const grid=document.getElementById('products');
  const displayList=[...list];
  if(active==='Todos'&&!favoritesOnly){
    displayList.sort((a,b)=>{
      const ai=baseCats.indexOf(canonicalCategory(a.category));
      const bi=baseCats.indexOf(canonicalCategory(b.category));
      return (ai<0?baseCats.length:ai)-(bi<0?baseCats.length:bi);
    });
  }
  if(!list.length){
    const message=favoritesOnly
      ? (favorites.length?'Nenhum favorito corresponde à sua busca.':'Você ainda não salvou favoritos. Toque no coração de um produto para guardá-lo aqui.')
      : (term?'Não encontramos produtos com esse nome. Tente outra busca.':'Ainda não há produtos nesta categoria.');
    grid.innerHTML='<p class="notice empty-state">'+message+'</p>';
    return;
  }
  const specialNotice=document.getElementById('specialCategoryNotice');
  if(specialNotice)specialNotice.hidden=!(active==='Flores especiais'&&!favoritesOnly);
  let previousCategory='';
  grid.innerHTML=displayList.map(p=>{
    const category=canonicalCategory(p.category)||'Outros produtos';
    const categoryHeading=active==='Todos'&&!favoritesOnly&&category!==previousCategory
      ? '<div class="catalog-category-divider"><span>'+escapeProductText(category)+'</span></div>'+(category==='Flores especiais'?'<p class="notice special-category-notice catalog-special-inline"><strong>Atenção:</strong> As flores especiais desta categoria possuem um acréscimo no valor devido à maior complexidade de confecção e ao uso de mais materiais.</p>':'')
      : '';
    previousCategory=category;
    const hasPromo=p.promo_active&&p.promo_price!==null&&p.promo_price!==undefined&&p.promo_price!==''&&Number.isFinite(Number(p.promo_price));
    const hasPrice=p.price!==null&&p.price!==''&&p.price!==undefined;
    const description=String(p.description||'').trim();
    return `
    ${categoryHeading}
    <article class="product">
      <button class="favorite-btn ${favorites.includes(String(p.id))?'is-favorite':''}" type="button" onclick="toggleFavorite('${p.id}',this)" aria-label="Favoritar produto"><svg viewBox="0 0 24 24"><path d="M20.8 8.8c0 5.2-8.8 11-8.8 11s-8.8-5.8-8.8-11A4.8 4.8 0 0 1 12 6.4a4.8 4.8 0 0 1 8.8 2.4Z"/></svg></button>
      <button class="detail-image-trigger" type="button" onclick="openProductDetails(${p.id})" aria-label="Ver detalhes de ${escapeProductText(p.name)}">
        ${isProductUnavailable(p)?'<span class="product-photo-label unavailable">ESGOTADO</span>':(hasPromo?'<span class="product-photo-label promo">OFERTA ESPECIAL</span>':'')}
        ${p.image
          ? `<img src="${escapeProductText(resolveProductImage(p.image))}" alt="${escapeProductText(p.name)}" loading="lazy" decoding="async">`
          : `<div class="noimage">Foto a adicionar</div>`
        }
      </button>
      <div class="pbody">
        <span class="product-category">${escapeProductText(p.category||'Produto artesanal')}</span>
        <button class="pname-button" type="button" onclick="openProductDetails(${p.id})">${escapeProductText(p.name)}</button>
        ${description?'<p class="product-description">'+escapeProductText(description)+'</p>':''}
        <div class="price">${hasPromo?('<span class="old-price">'+money(p.price)+'</span> <span class="sale-tag">PROMOÇÃO</span><br><b>'+money(p.promo_price)+'</b>'):(hasPrice?money(p.price):(p.category==='Flores'||p.category==='Flores especiais'?'':'Preço a cadastrar'))}</div>
        ${isProductUnavailable(p)?'<div class="unavailable-label">Indisponível no momento<button class="waitlist-cta" type="button" data-waitlist-id="'+p.id+'" data-product-name="'+escapeProductText(p.name)+'">Avise-me quando voltar</button></div>':`<button class="add" onclick="add(${p.id},this)">Adicionar ao carrinho</button>`}
      </div>
    </article>
  `;
  }).join('');
}

function escapeProductText(value){return String(value??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])).replace(/'/g,'&#39;');}
const modalFocusOrigins=new Map();
function focusDialog(dialog){
  modalFocusOrigins.set(dialog,document.activeElement);
  dialog.querySelector('button:not([disabled]),input:not([disabled]),[href]')?.focus({preventScroll:true});
}
function restoreDialogFocus(dialog){
  const origin=modalFocusOrigins.get(dialog);modalFocusOrigins.delete(dialog);
  if(origin?.isConnected)origin.focus({preventScroll:true});
}
function openProductDetails(id){
  const p=products.find(x=>String(x.id)===String(id));if(!p)return;
  const hasPrice=p.price!==null&&p.price!==''&&p.price!==undefined;
  const priceHtml=p.promo_active&&p.promo_price!=null?'<span class="old-price">'+money(p.price)+'</span> <span class="sale-tag">PROMOÇÃO</span><br>'+money(p.promo_price):(hasPrice?money(p.price):'Valor a confirmar');
  const imageHtml=p.image?'<img class="product-dialog-image" decoding="async" src="'+escapeProductText(resolveProductImage(p.image))+'" alt="'+escapeProductText(p.name)+'">':'<div class="noimage product-dialog-image">Foto a adicionar</div>';
  const note=(p.category==='Flores especiais'||p.category==='Flores')?('Preço progressivo conforme a quantidade. '+(p.category==='Flores especiais'?'Acréscimo de '+money(bouquetPriceRules.special_surcharge)+' por flor especial. ':'')+'<a href="./prices.html">Consultar tabela de preços</a>. Acima de 50 flores, solicite orçamento.'):'Consulte a disponibilidade pelo atendimento.';
  const outOfStock=p.stock_quantity!==null&&p.stock_quantity!==undefined&&Number(p.stock_quantity)<=0;const availabilityHtml=p.available===false||outOfStock?'<div class="unavailable-label">Indisponível no momento<button class="waitlist-cta" type="button" data-waitlist-id="'+p.id+'" data-product-name="'+escapeProductText(p.name)+'">Avise-me quando voltar</button></div>':'<button class="product-dialog-add" type="button" onclick="add('+p.id+',null);closeProductDetails()">Adicionar ao carrinho</button>';
  const descriptionHtml=p.description?'<div class="product-dialog-description">'+escapeProductText(p.description).replace(/\n/g,'<br>')+'</div>':'';
  document.getElementById('productDialogContent').innerHTML=imageHtml+'<h2 class="product-dialog-name" id="productDialogName">'+escapeProductText(p.name)+'</h2><div class="product-dialog-category">'+escapeProductText(p.category)+'</div><div class="product-dialog-price">'+priceHtml+'</div>'+descriptionHtml+'<p class="product-dialog-note">'+note+' Encomendas com '+escapeProductText(settings.lead)+'.</p>'+availabilityHtml+'<button class="product-share product-dialog-share" type="button" onclick="shareProduct('+p.id+')">Compartilhar</button>';
  const dialog=document.getElementById('productDialog');dialog.classList.add('open');dialog.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';focusDialog(dialog);
}
function closeProductDetails(){const dialog=document.getElementById('productDialog');if(!dialog?.classList.contains('open'))return;dialog.classList.remove('open');dialog.setAttribute('aria-hidden','true');document.body.style.overflow='';restoreDialogFocus(dialog);}
document.addEventListener('keydown',event=>{
  const dialog=['orderConfirmation','productDialog','mobileDrawer'].map(id=>document.getElementById(id)).find(el=>el?.classList.contains('open'));
  if(!dialog){
    if(event.key==='Escape'&&document.getElementById('cart')?.classList.contains('open')){event.preventDefault();toggleCart();}
    return;
  }
  if(event.key==='Escape'){event.preventDefault();if(dialog.id==='orderConfirmation'){if(!window.gfSavingOrder)closeOrderConfirmation();}else if(dialog.id==='mobileDrawer')toggleMobileMenu(false);else closeProductDetails();return;}
  if(event.key!=='Tab')return;
  const controls=[...dialog.querySelectorAll('button,input,select,textarea,a[href],[tabindex]')].filter(el=>!el.disabled&&el.tabIndex>=0&&el.getClientRects().length);
  if(!controls.length){event.preventDefault();return;}
  const first=controls[0],last=controls[controls.length-1],active=document.activeElement;
  if(event.shiftKey&&(active===first||!dialog.contains(active))){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&(active===last||!dialog.contains(active))){event.preventDefault();first.focus();}
});

function add(id,button){const product=products.find(p=>String(p.id)===String(id));if(!product||product.available===false){alert('Este produto está indisponível no momento.');return;}if(product.stock_quantity!==null&&product.stock_quantity!==undefined&&(cart[id]||0)>=Number(product.stock_quantity)){alert('Não há mais unidades disponíveis desse produto no estoque.');return;}cart[id]=(cart[id]||0)+1;persist();renderCart();const cartButton=document.querySelector('.carttoggle');if(cartButton){cartButton.classList.remove('bump');void cartButton.offsetWidth;cartButton.classList.add('bump');}}

function change(id,d) {
  const product=products.find(p=>String(p.id)===String(id));
  if(d>0&&(!product||product.available===false)){alert('Este produto está indisponível no momento.');return;}
  if(d>0&&product&&product.stock_quantity!==null&&product.stock_quantity!==undefined&&(cart[id]||0)>=Number(product.stock_quantity)){alert('Você já adicionou todas as unidades disponíveis desse produto.');return;}
  cart[id]=(cart[id]||0)+d;
  if(cart[id]<=0) delete cart[id];
  persist();
  renderCart();
}

function removeItem(id) {
  delete cart[id];
  persist();
  renderCart();
}

function renderCart() {
  const leadNotice=document.getElementById('cartLeadNotice');if(leadNotice)leadNotice.innerHTML='🌻 Nossas encomendas precisam ser feitas com <strong>'+escapeProductText(settings.lead||'2 a 7 dias de antecedência')+'</strong> ou conforme a nossa agenda.';
  const ids=Object.keys(cart);

  const items=ids.map(id=>({
    p:products.find(x=>x.id==id),
    q:cart[id]
  })).filter(x=>x.p&&x.p.available!==false);
  Object.keys(cart).forEach(id=>{const p=products.find(x=>String(x.id)===String(id));if(!p||p.available===false)delete cart[id];});
  persist();

  const showColorPreference=items.some(x=>x.p.category==='Flores'||x.p.category==='Flores especiais'||(x.p.category==='Buquês'&&x.p.allow_bouquet_color_choice===true));
  const colorBox=document.getElementById('cartColorPreference');
  if(colorBox)colorBox.innerHTML=showColorPreference?`<div class="cart-color-options" style="padding:10px 0 14px"><div class="cart-color-title">🎨 Cor de preferência do pedido</div><div class="cart-color-hint" style="margin:0 0 8px">Escolha os tons para as flores e/ou buquê do seu pedido. Você só precisa preencher esta preferência uma vez.</div><div class="color-tone-list">${flowerColorTones.map(tone=>`<button type="button" class="color-tone ${(cartColorPreference.tones||[]).includes(tone)?'selected':''}" aria-pressed="${(cartColorPreference.tones||[]).includes(tone)}" onclick="toggleColorTone('${tone}')">${tone}</button>`).join('')}</div><textarea class="cart-color-custom" maxlength="300" placeholder="Descreva as cores desejadas (ex.: rosas em tons de rosa-claro e branco, com detalhes lilás)" oninput="updateCustomColor(this.value)">${escapeProductText(cartColorPreference.custom||'')}</textarea></div>`:'';
  document.getElementById('cartItems').innerHTML=items.length
    ? items.map(x=>`
      <div class="cartrow">
        ${x.p.image
          ? `<img src="${escapeProductText(resolveProductImage(x.p.image))}" alt="" loading="lazy" decoding="async">`
          : `<div class="noimage">Sem foto</div>`
        }
        <div>
          <b>${x.p.name}</b>
          <div class="small">${x.p.category} · ${x.p.category==='Flores'||x.p.category==='Flores especiais'?'valor calculado pelo tamanho do buquê':(x.p.price!==null&&x.p.price!==''&&x.p.price!==undefined?money(x.p.promo_active&&x.p.promo_price!=null?x.p.promo_price:x.p.price):'valor a confirmar')}</div>
          <button style="border:0;background:none;color:#98733a;padding:5px 0;cursor:pointer"
            onclick="removeItem(${x.p.id})">Remover</button>
        </div>
        <div class="qty">
          <button onclick="change(${x.p.id},-1)">−</button>
          ${x.q}
          <button onclick="change(${x.p.id},1)">+</button>
        </div>

      </div>
    `).join('')
    : '<p class="notice">Seu carrinho está vazio.</p>';

  const pricing=getCartPricing(),total=pricing.subtotal;
  const checkoutButton=document.querySelector('button[onclick="checkout()"]');if(checkoutButton)checkoutButton.textContent=pricing.overLimit?'Solicitar orçamento pelo WhatsApp':'Finalizar pedido pelo WhatsApp';
  const discount=!pricing.overLimit&&appliedCoupon?Math.min(total,Number((appliedCoupon.discount_type==='percentage'?total*appliedCoupon.discount_value/100:appliedCoupon.discount_value).toFixed(2))):0;
  const ct=pricing.categoryTotals;
  const rows=[];
  if(pricing.flowerCount){
    rows.push('<div class="cart-summary-row"><span>Flores — '+pricing.flowerCount+' '+(pricing.flowerCount===1?'unidade':'unidades')+'</span><strong>'+(pricing.overLimit?'Sob orçamento':money(pricing.flowerTotal+pricing.specialFlowerSurcharge))+'</strong></div>');
  }
  ['Buquês','Adicionais','Pelúcias','Vasinhos 🪴','Chaveiros 🗝️'].forEach(category=>{
    if(ct[category].count){
      const quantity=ct[category].count;
      rows.push('<div class="cart-summary-row"><span>'+category+' — '+quantity+' '+(quantity===1?'unidade':'unidades')+'</span><strong>'+money(ct[category].total)+'</strong></div>');
    }
  });
  const couponLine=discount?'<div class="cart-summary-row cart-summary-discount"><span>Cupom '+escapeProductText(appliedCoupon.code)+'</span><strong>−'+money(discount)+'</strong></div>':'';
  document.getElementById('total').innerHTML=
    '<div class="cart-summary-card"><div class="cart-summary-heading">Resumo do pedido</div>'+
    (rows.length?rows.join(''):'<p class="cart-summary-empty">Adicione produtos para ver os valores.</p>')+
    couponLine+
    '<div class="cart-summary-total"><span>'+ (pricing.overLimit?'Orçamento personalizado':discount?'Total com desconto':'Subtotal do pedido') +'</span><strong>'+(pricing.overLimit?'A combinar':money(total-discount))+'</strong></div>'+(pricing.overLimit?'<p class="notice" role="status">Acima de 50 flores, envie a composição pelo WhatsApp para receber seu orçamento. Nenhum pedido será registrado automaticamente.</p>':'')+
    '<div class="cart-special-note"><div class="cart-special-note-heading"><svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5h.01"/></svg><span>Atenção</span></div>As <strong>flores especiais</strong> possuem um acréscimo no valor devido à maior complexidade de confecção e ao uso de mais materiais.</div></div>';
}


async function applyStoreCoupon(){
 const input=document.getElementById('couponInput'),status=document.getElementById('couponStatus'),code=(input.value||'').trim().toUpperCase();
 if(!code){status.textContent='Digite o código do cupom.';return;}
 const subtotal=getCartPricing().subtotal;
 if(subtotal===null){status.textContent='Cupons serão avaliados pela loja no orçamento personalizado.';return;}
 status.textContent='Verificando cupom...';
 try{
  const {data,error}=await db.rpc('validate_store_coupon',{p_code:code,p_phone:document.getElementById('customerPhone').value.trim(),p_subtotal:subtotal});
  if(error)throw error;
  if(!data)throw new Error('Cupom inválido, expirado, sem usos disponíveis, não aplicável ao valor ou ao WhatsApp informado.');
  appliedCoupon={code:data.code,discount_type:data.discount_type,discount_value:Number(data.discount_value)};
  status.textContent='Cupom aplicado! Você economiza '+money(appliedCoupon.discount_type==='percentage'?subtotal*appliedCoupon.discount_value/100:Math.min(subtotal,appliedCoupon.discount_value))+'.';
  status.style.color='#287344';renderCart();
 }catch(e){appliedCoupon=null;status.textContent=e.message||'Não foi possível validar o cupom.';status.style.color='#a33';renderCart();}
}
function clearStoreCoupon(){appliedCoupon=null;const input=document.getElementById('couponInput'),status=document.getElementById('couponStatus');if(input)input.value='';if(status)status.textContent='';renderCart();}

function toggleMobileMenu(open){
 const drawer=document.getElementById('mobileDrawer'),shade=document.getElementById('mobileMenuShade'),control=document.querySelector('[aria-controls="mobileDrawer"]');
 if(!drawer||!shade)return;
 const wasOpen=drawer.classList.contains('open');
 if(wasOpen===!!open)return;
 if(!open&&control?.getClientRects().length)control.focus({preventScroll:true});
 drawer.classList.toggle('open',!!open);shade.classList.toggle('open',!!open);
 drawer.setAttribute('aria-hidden',String(!open));control?.setAttribute('aria-expanded',String(!!open));
 if(open){drawer.setAttribute('role','dialog');drawer.setAttribute('aria-modal','true');focusDialog(drawer);}
 else{drawer.removeAttribute('role');drawer.removeAttribute('aria-modal');modalFocusOrigins.delete(drawer);}
}
function toggleSearch(){const box=document.getElementById('mobileSearch');if(!box)return;box.classList.toggle('open');if(box.classList.contains('open'))document.getElementById('mobileSearchInput').focus()}
function searchProducts(value){renderProducts()}
function contactStore(){const phone=(settings.phone||'').replace(/\D/g,'');if(phone)window.open('https://wa.me/'+phone,'_blank','noopener,noreferrer');else document.querySelector('.footer')?.scrollIntoView({behavior:'smooth'})}
function toggleFavorite(id,button){id=String(id);favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];localStorage.setItem('gf_favorites',JSON.stringify(favorites));if(favoritesOnly){renderProducts();return;}if(button)button.classList.toggle('is-favorite',favorites.includes(id))}
function updateFavoritesTools(){const tools=document.getElementById('favoritesTools'),copy=document.getElementById('favoritesToolsCopy');if(!tools||!copy)return;const saved=products.filter(p=>favorites.includes(String(p.id)));tools.classList.toggle('visible',favoritesOnly);copy.innerHTML='Meus favoritos <small>'+saved.length+' '+(saved.length===1?'produto salvo':'produtos salvos')+' nesta lista.</small>';}
function showFavorites(){active='Todos';favoritesOnly=true;renderTabs();renderProducts();toggleMobileMenu(false);document.getElementById('products').scrollIntoView({behavior:'smooth',block:'start'})}
function showAllProducts(){favoritesOnly=false;active='Todos';renderTabs();renderProducts();document.getElementById('products').scrollIntoView({behavior:'smooth',block:'start'})}
async function shareFavorites(){
  const saved=products.filter(p=>favorites.includes(String(p.id)));
  if(!saved.length){alert('Salve pelo menos um produto nos favoritos antes de compartilhar.');return;}
  const url=window.location.origin+window.location.pathname;
  const message='🌻 Minha lista de favoritos — Giirassol Flores\n\n'+saved.map((p,i)=>(i+1)+'. '+p.name+' ('+p.category+')').join('\n')+'\n\nVeja no catálogo: '+url;
  await shareUsingDevice(message,url,'Minha lista de favoritos — Giirassol Flores');
}
async function shareUsingDevice(message,url,title){
  if(navigator.share){
    try{await navigator.share({title:title||'Giirassol Flores',text:message});}
    catch(error){if(error&&error.name!=='AbortError')console.error('Não foi possível compartilhar:',error);}
    return;
  }
  try{
    await navigator.clipboard.writeText(message);
    alert('Texto e link copiados! Agora é só colar no aplicativo em que deseja compartilhar.');
  }catch(error){
    window.prompt('Copie o texto abaixo para compartilhar:',message);
  }
}
async function shareProduct(id){
  const p=products.find(x=>String(x.id)===String(id));if(!p)return;
  const link=window.location.origin+window.location.pathname+'?produto='+encodeURIComponent(p.id);
  const price=p.promo_active&&p.promo_price!=null?'Preço promocional: '+money(p.promo_price):(p.price!==null&&p.price!==''&&p.price!==undefined?'Preço: '+money(p.price):'Valor a confirmar pelo atendimento');
  const message='🌻 Giirassol Flores\n\nOlha este produto: '+p.name+'\nCategoria: '+p.category+'\n'+price+'\n\nVeja este produto no catálogo: '+link;
  await shareUsingDevice(message,link,p.name+' — Giirassol Flores');
}
function openSharedProductFromUrl(){
  const params=new URLSearchParams(window.location.search);
  const productId=params.get('produto');
  if(!productId)return;
  const product=products.find(p=>String(p.id)===String(productId));
  if(!product)return;
  favoritesOnly=false;
  active='Todos';
  renderTabs();
  renderProducts();
  requestAnimationFrame(()=>{
    const area=document.getElementById('catalogArea');
    if(area)area.scrollIntoView({behavior:'smooth',block:'start'});
    setTimeout(()=>openProductDetails(productId),350);
  });
}

let cartFocusOrigin=null;
function toggleCart() {
  const panel=document.getElementById('cart');
  const open=panel.classList.toggle('open');
  panel.setAttribute('aria-hidden',String(!open));
  document.querySelectorAll('[aria-controls="cart"]').forEach(control=>control.setAttribute('aria-expanded',String(open)));
  if(open)cartFocusOrigin=document.activeElement;
  renderCart();
  if(open)panel.querySelector('button')?.focus({preventScroll:true});
  else if(cartFocusOrigin?.isConnected)cartFocusOrigin.focus({preventScroll:true});
}

function toggleDeliveryAddress(value){
  const wrap=document.getElementById('deliveryAddressWrap');
  if(wrap)wrap.style.display=value==='Entrega em domicílio'?'block':'none';
}

function requestLargeBouquetQuote(){
 const phone=(settings.phone||'').replace(/\D/g,'');if(!phone){alert('WhatsApp da loja ainda não configurado.');return;}
 const lines=['Olá! Gostaria de solicitar um orçamento personalizado na Giirassol Flores.','',...Object.keys(cart).map(id=>{const p=products.find(x=>String(x.id)===String(id));return cart[id]+'x '+p.name;}),'','Total de flores: '+getCartPricing().flowerCount];
 const colors=[...(cartColorPreference.tones||[]),cartColorPreference.custom||''].filter(Boolean);if(colors.length)lines.push('Cores: '+colors.join(', '));const notes=document.getElementById('notes').value.trim();if(notes)lines.push('Observações: '+notes);
 window.location.assign('https://wa.me/'+phone+'?text='+encodeURIComponent(lines.join('\n')));
}
function checkout() {
  const ids=Object.keys(cart);

  if(!ids.length) {
    alert('Adicione pelo menos um produto ao carrinho.');
    return;
  }
  if(ids.some(id=>{const p=products.find(x=>String(x.id)===String(id));return !p||p.available===false||!Number.isInteger(Number(cart[id]))||Number(cart[id])<1||Number(cart[id])>1000;})){alert('Revise seu carrinho: há um produto indisponível ou uma quantidade inválida.');return;}

  if(getCartPricing().overLimit){requestLargeBouquetQuote();return;}
  const deliveryMethod=document.getElementById('deliveryMethod').value;
  const deliveryAddress=document.getElementById('deliveryAddress').value.trim();
  const requestedDeliveryDate=document.getElementById('requestedDeliveryDate').value;
  const todayKey=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
  const paymentMethod=document.getElementById('paymentMethod').value;
  const availableStockIssues=ids.filter(id=>{const p=products.find(x=>String(x.id)===String(id));return p?.stock_quantity!=null&&Number(cart[id])>Number(p.stock_quantity);});
  if(availableStockIssues.length){alert('Revise as quantidades: um produto não possui estoque suficiente.');return;}
  if(!requestedDeliveryDate){alert('Selecione a data desejada para receber ou retirar o pedido.');return;}
  if(requestedDeliveryDate<todayKey){alert('A data desejada não pode ser anterior a hoje.');return;}
  if(!deliveryMethod){alert('Selecione entrega em domicílio ou retirada na loja.');return;}
  if(deliveryMethod==='Entrega em domicílio'&&!deliveryAddress){alert('Informe o endereço para entrega.');return;}
  if(!paymentMethod){alert('Selecione a forma de pagamento.');return;}

  const phone=(settings.phone||'').replace(/\D/g,'');

  if(!phone) {
    alert('O WhatsApp da loja ainda não foi configurado.');
    return;
  }

  const lines=[
    '\u{1F33B} *GIIRASSOL FLORES*',
    '',
    'Olá! \u{1F49B} Vim pelo catálogo e gostaria de fazer uma encomenda.',
    '',
    '\u{1F464} *Nome:* '+(document.getElementById('customer').value||'Não informado'),
    '',
    '\u{1F9FA} *MEU PEDIDO*'
  ];

  getCatalogCategories().slice(1).forEach(cat=>{
    const items=ids.map(id=>({
      p:products.find(x=>x.id==id),
      q:cart[id]
    })).filter(x=>x.p&&x.p.category===cat);

    if(items.length) {
      lines.push('',''+(cat==='Flores'?'\u{1F339}':cat==='Flores especiais'?'\u{1F490}':cat==='Buquês'?'\u{1F490}':cat==='Adicionais'?'\u{1F380}':'\u{1F9F8}')+' *'+cat.toUpperCase()+'*');
      items.forEach(x=>{
        lines.push(`- ${x.q}x ${x.p.name}${!['Flores','Flores especiais'].includes(x.p.category)&&x.p.price!==null&&x.p.price!==''&&x.p.price!==undefined?' — '+money(x.p.promo_active&&x.p.promo_price!=null?x.p.promo_price:x.p.price)+' cada':''}`);
      });
    }
  });

  const hasColorEligibleItems=ids.some(id=>{const p=products.find(x=>x.id==id);return p&&(p.category==='Flores'||p.category==='Flores especiais'||(p.category==='Buquês'&&p.allow_bouquet_color_choice===true));});
  if(hasColorEligibleItems&&(((cartColorPreference.tones||[]).length)||((cartColorPreference.custom||'').trim()))){lines.push('','\u{1F3A8} *COR DE PREFERÊNCIA:*');if((cartColorPreference.tones||[]).length)lines.push('Tons: '+cartColorPreference.tones.join(', '));if((cartColorPreference.custom||'').trim())lines.push('Preferência: '+cartColorPreference.custom.trim());}

  const pricing=getCartPricing(),total=pricing.subtotal,ct=pricing.categoryTotals;

  const couponDiscount=appliedCoupon?Math.min(total,Number((appliedCoupon.discount_type==='percentage'?total*appliedCoupon.discount_value/100:appliedCoupon.discount_value).toFixed(2))):0;
  if(appliedCoupon){
    lines.push('','\u{1F3AB} *Cupom:* '+appliedCoupon.code,'\u{1F49A} *Desconto aplicado:* −'+money(couponDiscount));
  }
  lines.push('','\u{1F4B0} *Total dos produtos:* '+money(total-couponDiscount));
  const orderNotes=(document.getElementById('notes').value||'').trim();
  if(orderNotes)lines.push('','\u{1F4DD} *Personalização:* '+orderNotes);
  lines.push('',
    '\u{1F33B} *Prazo de produção:* '+settings.lead+' ou conforme disponibilidade da agenda.',
    '\u{1F4C5} *Data desejada:* '+new Date(requestedDeliveryDate+'T12:00:00').toLocaleDateString('pt-BR')+' (sujeita à confirmação da loja)',
    '\u{1F69A} *Recebimento:* '+deliveryMethod,
    ...(deliveryMethod==='Entrega em domicílio'?['\u{1F4CD} *Endereço:* '+deliveryAddress,'O frete será confirmado pela loja.']:[]),
    '\u{1F4B3} *Pagamento:* '+paymentMethod,
    '',
    '\u{1F4AC} A disponibilidade para a data desejada será confirmada pela loja.',
    '',
  );

  const message=lines.join('\n');
  // Use the official wa.me short link with standard URL encoding for Android/iOS handoff.
  window.gfCheckoutUrl='https://wa.me/'+phone+'?text='+encodeURIComponent(message);
  window.gfCheckoutFingerprint=JSON.stringify([cart,cartColorPreference,appliedCoupon,deliveryMethod,deliveryAddress,requestedDeliveryDate,paymentMethod,document.getElementById('customer').value,document.getElementById('customerPhone').value,document.getElementById('notes').value,getCartPricing().subtotal]);
  document.getElementById('orderConfirmationPreview').textContent=message;
  const confirmation=document.getElementById('orderConfirmation');
  confirmation.classList.add('open');
  confirmation.setAttribute('aria-hidden','false');
  focusDialog(confirmation);
}

function closeOrderConfirmation(){
  const confirmation=document.getElementById('orderConfirmation');
  if(!confirmation?.classList.contains('open'))return;
  confirmation.classList.remove('open');
  confirmation.setAttribute('aria-hidden','true');
  restoreDialogFocus(confirmation);
}

async function confirmCheckout(){
  if(!window.gfCheckoutUrl||window.gfSavingOrder)return;
  if(getCartPricing().overLimit){closeOrderConfirmation();checkout();return;}
  const currentFingerprint=JSON.stringify([cart,cartColorPreference,appliedCoupon,document.getElementById('deliveryMethod').value,document.getElementById('deliveryAddress').value.trim(),document.getElementById('requestedDeliveryDate').value,document.getElementById('paymentMethod').value,document.getElementById('customer').value,document.getElementById('customerPhone').value,document.getElementById('notes').value,getCartPricing().subtotal]);
  if(currentFingerprint!==window.gfCheckoutFingerprint){closeOrderConfirmation();checkout();return;}
  const trackingAlphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const trackingBytes=crypto.getRandomValues(new Uint8Array(12));
  const trackingCode=Array.from(trackingBytes,b=>trackingAlphabet[b&31]).join('');
  const button=document.querySelector('#orderConfirmation button[onclick="confirmCheckout()"]');
  window.gfSavingOrder=true;if(button){button.disabled=true;button.textContent='Registrando pedido...';}
  try{
    const ids=Object.keys(cart);
    const stockIssues=ids.map(id=>{const item=products.find(x=>String(x.id)===String(id));return item&&item.stock_quantity!==null&&item.stock_quantity!==undefined&&Number(cart[id])>Number(item.stock_quantity)?item.name:null;}).filter(Boolean);
    if(stockIssues.length){alert("Estoque insuficiente para: "+stockIssues.join(", ")+". Atualize as quantidades no carrinho.");return;}
    const orderItems=ids.map(id=>{
      const p=products.find(x=>String(x.id)===String(id));if(!p||p.available===false)return null;
      const isFlower=p.category==='Flores'||p.category==='Flores especiais';
      const unitPrice=isFlower?null:(p.promo_active&&p.promo_price!=null?Number(p.promo_price):(p.price!==null&&p.price!==''&&p.price!==undefined?Number(p.price):null));
      return {product_id:p.id,name:p.name,category:p.category,quantity:cart[id],unit_price:unitPrice};
    }).filter(Boolean);
    const total=getCartPricing().subtotal;
    const deliveryMethod=document.getElementById('deliveryMethod').value;
    const payload={
      customer_name:document.getElementById('customer').value.trim()||'Não informado',
      customer_phone:document.getElementById('customerPhone').value.trim()||null,
      items:orderItems,partial_total:total,
      coupon_code:appliedCoupon?appliedCoupon.code:null,
      notes:document.getElementById('notes').value.trim()||null,
      color_preference:cartColorPreference,
      delivery_method:deliveryMethod,
      delivery_date:document.getElementById('requestedDeliveryDate').value,
      delivery_address:deliveryMethod==='Entrega em domicílio'?document.getElementById('deliveryAddress').value.trim():null,
      payment_method:document.getElementById('paymentMethod').value,
      lead_time:settings.lead,
      tracking_code_short:trackingCode
    };
    const {error}=await db.from('orders').insert(payload);
    if(error)throw error;
    const checkoutUrl=window.gfCheckoutUrl+encodeURIComponent('\n🌻 Acompanhamento: '+GF_PUBLIC_BASE+'acompanhar.html?codigo='+trackingCode);
    window.gfCheckoutUrl=null;
    closeOrderConfirmation();
    cart={};persist();clearStoreCoupon();
    // Navigate in the same tab: avoids Android Chrome popup blocking and hands off to WhatsApp.
    window.location.assign(checkoutUrl);
  }catch(error){
    console.error('Falha ao registrar pedido',error);
    const detail=error&&error.message?error.message:'Erro inesperado';
    alert('Não foi possível confirmar o registro do pedido. O carrinho foi preservado. Se a conexão caiu durante o envio, confirme com a loja antes de tentar novamente.');
  }finally{
    window.gfSavingOrder=false;
    if(button){button.disabled=false;button.textContent='Enviar pelo WhatsApp';}
  }
}

document.getElementById('customerReviewForm')?.addEventListener('submit',async event=>{
  event.preventDefault();
  const form=event.currentTarget,button=document.getElementById('sendCustomerReview'),status=document.getElementById('customerReviewStatus');
  const name=document.getElementById('customerReviewName').value.trim();
  const comment=document.getElementById('customerReviewComment').value.trim();
  const rating=Number(document.getElementById('customerReviewRating').value);
  const file=document.getElementById('customerReviewPhoto').files[0];
  if(!name||!comment){status.textContent='Preencha seu nome e seu depoimento.';return;}
  if(file&&(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5*1024*1024)){status.textContent='Escolha uma imagem JPG, PNG ou WEBP de até 5 MB.';return;}
  button.disabled=true;status.textContent='Enviando sua avaliação...';
  try{
    let photoUrl=null,uploadedPhotoPath=null;
    if(file){
      const ext=file.type==='image/png'?'png':file.type==='image/webp'?'webp':'jpg';
      uploadedPhotoPath='review-photos/'+Date.now()+'-'+Math.random().toString(36).slice(2,10)+'.'+ext;
      const {error:uploadError}=await db.storage.from('product-images').upload(uploadedPhotoPath,file,{contentType:file.type,upsert:false});
      if(uploadError)throw uploadError;
      photoUrl=db.storage.from('product-images').getPublicUrl(uploadedPhotoPath).data.publicUrl;
    }
    const {error}=await db.from('customer_reviews').insert({customer_name:name,rating,comment,photo_url:photoUrl});
    if(error)throw error;
    form.reset();status.textContent='Obrigada! Sua avaliação foi enviada e aparecerá no site depois da aprovação da loja. 🌻';
  }catch(error){console.error(error);if(uploadedPhotoPath){try{const {error:cleanupError}=await db.storage.from('product-images').remove([uploadedPhotoPath]);if(cleanupError)console.warn('Não foi possível remover a foto temporária:',cleanupError);}catch(cleanupError){console.warn('Falha ao limpar a foto temporária:',cleanupError);}}status.textContent='Não foi possível enviar agora. Tente novamente em alguns instantes.';}
  finally{button.disabled=false;}
});

async function loadCustomerReviews(){
  const section=document.getElementById('reviewsSection'),grid=document.getElementById('reviewsGrid');
  if(!section||!grid)return;
  try{
    const {data,error}=await db.from('customer_reviews').select('customer_name,rating,comment,photo_url').eq('active',true).order('sort_order').order('created_at',{ascending:false});
    if(error)throw error;
    if(!data||!data.length){section.hidden=true;return;}
    const ratings=data.map(r=>Math.max(0,Math.min(5,Number(r.rating)||0)));
    const average=ratings.reduce((sum,value)=>sum+value,0)/ratings.length;
    const summary=document.getElementById('reviewsSummary');
    if(summary){summary.replaceChildren();const score=document.createElement('strong');score.textContent=average.toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1});const stars=document.createElement('span');stars.className='review-stars';stars.textContent='★'.repeat(Math.round(average))+'☆'.repeat(5-Math.round(average));const count=document.createElement('span');count.textContent=data.length+' '+(data.length===1?'avaliação publicada':'avaliações publicadas');summary.append(score,stars,count);}
    grid.replaceChildren();
    data.forEach(r=>{const card=document.createElement('article');card.className='review-card';const rating=Math.max(0,Math.min(5,Number(r.rating)||0));const stars=document.createElement('div');stars.className='review-stars';stars.setAttribute('aria-label',rating+' de 5 estrelas');stars.textContent='★'.repeat(rating)+'☆'.repeat(5-rating);if(r.photo_url){const photo=document.createElement('img');photo.className='review-photo';photo.src=r.photo_url;photo.alt='Foto enviada junto com a avaliação';photo.loading='lazy';photo.decoding='async';card.append(photo);}const comment=document.createElement('p');comment.className='review-comment';comment.textContent='“'+r.comment+'”';const author=document.createElement('div');author.className='review-author';author.textContent=r.customer_name;const verified=document.createElement('span');verified.className='review-verified';verified.textContent='· Avaliação publicada pela loja';card.append(stars,comment,author,verified);grid.append(card);});
    section.hidden=false;
  }catch(e){console.warn('Avaliações indisponíveis.',e);section.hidden=true;}
}

function renderFooter() {
  document.getElementById('footerLead').textContent = 'Prazo de produção: '+(settings.lead||'2 a 7 dias de antecedência')+'.';
  document.getElementById('phoneText').textContent =
    'WhatsApp: '+settings.phone;
  document.getElementById('instaText').textContent =
    settings.instagram||'';
}


function toggleCatalogFilters(open){
  const panel=document.getElementById('catalogFilters'),shade=document.getElementById('catalogFilterShade'),trigger=document.getElementById('catalogFilterTrigger');
  if(!panel||!shade||!trigger)return;
  const shouldOpen=typeof open==='boolean'?open:!panel.classList.contains('is-open');
  panel.classList.toggle('is-open',shouldOpen);
  shade.hidden=!shouldOpen;
  trigger.setAttribute('aria-expanded',String(shouldOpen));
  panel.setAttribute('aria-hidden',String(!shouldOpen));
  document.body.classList.toggle('catalog-filter-open',shouldOpen);
}
document.getElementById('catalogFilterTrigger')?.addEventListener('click',()=>toggleCatalogFilters());
document.getElementById('catalogFilterShade')?.addEventListener('click',()=>toggleCatalogFilters(false));
document.addEventListener('keydown',event=>{if(event.key==='Escape')toggleCatalogFilters(false);});
document.getElementById('clearCatalogFilters')?.addEventListener('click',()=>toggleCatalogFilters(false));
document.getElementById('catalogCategoryFilter')?.addEventListener('change',event=>setCategory(event.target.value,true));
document.getElementById('catalogPriceFilter')?.addEventListener('change',()=>renderProducts());
document.getElementById('clearCatalogFilters')?.addEventListener('click',()=>{const price=document.getElementById('catalogPriceFilter');if(price)price.value='all';setCategory('Todos',false);});
renderTabs();
renderProducts();
renderCart();
renderFooter();
persist();
loadCustomerReviews();
loadRemoteCatalog();
