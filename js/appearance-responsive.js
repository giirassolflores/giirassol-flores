/* Shared responsive appearance rules. No catalog, price or order data is changed. */
(() => {
  const devices = ["desktop", "notebook", "tablet", "mobile"];
  const defaults = {
    desktop: {width:1600,height:400,gif:150,columns:4,gap:22,leftSize:160,leftX:0,leftY:50,rightSize:160,rightX:0,rightY:50},
    notebook: {width:1400,height:350,gif:135,columns:4,gap:20,leftSize:145,leftX:0,leftY:50,rightSize:145,rightX:0,rightY:50},
    tablet: {width:1000,height:300,gif:100,columns:3,gap:14,leftSize:105,leftX:0,leftY:50,rightSize:105,rightX:0,rightY:50},
    mobile: {width:480,height:260,gif:60,columns:2,gap:12,leftSize:52,leftX:0,leftY:50,rightSize:52,rightX:0,rightY:50}
  };
  const assets = ["hero_image","decor_hero_left_top","decor_hero_left_bottom","decor_header_left","decor_header_right"];
  const range = {width:[280,1600],height:[90,600],gif:[15,160],columns:[1,5],gap:[6,32],leftSize:[16,240],leftX:[0,240],leftY:[0,100],rightSize:[16,240],rightX:[0,240],rightY:[0,100]};
  const normalize = (raw) => {
    const out = {};
    for (const d of devices) {
      const p = raw?.[d] || {};
      out[d] = {...defaults[d]};
      for (const [key,[min,max]] of Object.entries(range)) {
        const n = Number(p[key]);
        if (p[key] != null && Number.isFinite(n)) out[d][key] = Math.max(min,Math.min(max,Math.round(n)));
      }
      out[d].fit = p.fit === "cover" ? "cover" : "contain";
      out[d].align = ["left","center","right"].includes(p.align) ? p.align : "center";
      for (const key of assets) {
        if (p[key] === null) out[d][key] = null;
        else if (typeof p[key] === "string" && /^https:\/\//i.test(p[key])) out[d][key] = p[key];
      }
    }
    const palettes = Array.isArray(raw?.palettes) ? raw.palettes.slice(0,20) : [];
    out.palettes = palettes.filter(p=>p && typeof p.name==="string" && p.colors && typeof p.colors==="object").map(p=>({name:p.name.slice(0,60),colors:Object.fromEntries(Object.entries(p.colors).filter(([k,v])=>/^theme_(bg|header|surface|primary|details|text|secondary|accent)$/.test(k)&&/^#[0-9a-f]{6}$/i.test(v)))}));
    return out;
  };
  const device = w => w >= 1440 ? "desktop" : w >= 1024 ? "notebook" : w >= 701 ? "tablet" : "mobile";
  let currentStore, campaignBanner, lastDevice, observedBanner;
  // Use the displayed image's actual width, not the wide empty contain box.
  function syncBannerWidth(){
    const img=document.querySelector("#heroInner .hero-background");
    const width=img?.getBoundingClientRect().width||0;
    if(img?.naturalWidth&&width>0&&!img.closest("[hidden]"))document.documentElement.style.setProperty("--gf-banner-visible-width",width+"px");
    else document.documentElement.style.removeProperty("--gf-banner-visible-width");
  }
  const bannerObserver=typeof ResizeObserver==="function"?new ResizeObserver(syncBannerWidth):null;
  function observeBanner(img){
    if(observedBanner===img)return;
    if(observedBanner){observedBanner.removeEventListener("load",syncBannerWidth);bannerObserver?.unobserve(observedBanner);}
    observedBanner=img;img.addEventListener("load",syncBannerWidth);bannerObserver?.observe(img);
  }
  const setImage = (id, url) => {
    const el=document.getElementById(id); if(!el)return;
    if(url){if(el.getAttribute("src")!==url)el.src=url;el.style.setProperty("display","block","important");}
    else{el.removeAttribute("src");el.style.setProperty("display","none","important");}
  };
  // Each side has an independent safe lane. The logo remains centered and
  // interactive controls have priority over decorations on narrow screens.
  function layoutHeader(){
    if(!currentStore)return;
    const header=document.querySelector("header.brand-header");
    const logo=header?.querySelector(".store-logo");
    const menu=header?.querySelector(".menu-open");
    const actions=header?.querySelector(".mobile-head-actions");
    if(!header||!menu||!actions)return;
    const w=header.clientWidth,h=header.clientHeight, gap=w<=700?5:10;
    if(!w||!h)return;
    const p=normalize(currentStore.responsive_appearance)[device(window.innerWidth)];
    const logoWidth=logo?.getBoundingClientRect().width||0;
    const half=Math.max(0,(w-logoWidth)/2);
    for(const [side,id,control] of [["left","decorHeaderLeft",menu],["right","decorHeaderRight",actions]]){
      const img=document.getElementById(id),controlWidth=control.getBoundingClientRect().width;
      const available=Math.max(0,half-controlWidth-gap);
      const lane=Math.max(0,available-gap);
      const hasImage=!!img?.getAttribute("src");
      let offset=0,boxWidth=0;
      if(hasImage){
        const requested=Math.min(p[side+"Size"],h);
        boxWidth=Math.min(requested,lane);
        offset=Math.min(p[side+"X"],Math.max(0,lane-boxWidth));
        const boxHeight=Math.min(requested,h);
        const top=(h-boxHeight)*p[side+"Y"]/100;
        for(const [key,val] of Object.entries({position:"absolute",width:boxWidth+"px",height:boxHeight+"px","max-width":"none","max-height":"none",top:top+"px",bottom:"auto",left:side==="left"?offset+"px":"auto",right:side==="right"?offset+"px":"auto",margin:"0",transform:"none","object-fit":"contain","object-position":side+" center","pointer-events":"none",visibility:boxWidth>0?"visible":"hidden",opacity:"1",animation:"none"}))img.style.setProperty(key,val,"important");
      }
      const base=w<=700?8:Math.min(72,w*.05);
      const controlOffset=Math.min(available,Math.max(base,hasImage?offset+boxWidth+gap:0));
      control.style.setProperty(side,Math.max(0,controlOffset)+"px","important");
    }
  }
  let observedHeader;
  const headerObserver=typeof ResizeObserver==="function"?new ResizeObserver(layoutHeader):null;
  function observeHeader(){
    const header=document.querySelector("header.brand-header");
    if(!header||observedHeader===header)return;
    if(observedHeader)headerObserver?.disconnect();
    observedHeader=header;
    for(const el of [header,header.querySelector(".store-logo"),header.querySelector(".menu-open"),header.querySelector(".mobile-head-actions")])if(el)headerObserver?.observe(el);
  }
  function apply(force=false) {
    if(!currentStore)return;
    const d=device(window.innerWidth);
    if(!force&&lastDevice===d)return;
    lastDevice=d;
    const p=normalize(currentStore.responsive_appearance)[d], root=document.documentElement;
    root.dataset.gfDevice=d;root.dataset.gfFit=p.fit;
    const columns=Math.min(p.columns,defaults[d].columns);
    for(const [key,val] of Object.entries({width:p.width+"px",height:p.height+"px",gif:p.gif+"px",columns,gap:p.gap+"px",fit:p.fit,align:p.align,marginStart:p.align==="left"?"0":"auto",marginEnd:p.align==="right"?"0":"auto"})) root.style.setProperty("--gf-"+key,val);
    const resolve = k => Object.prototype.hasOwnProperty.call(p,k) ? p[k] : currentStore[k];
    const banner=campaignBanner || resolve("hero_image");
    const host=document.getElementById("heroInner");
    if(host){let img=host.querySelector(".hero-background");if(!img){img=document.createElement("img");img.className="hero-background";img.alt="";host.prepend(img);}observeBanner(img);if(banner){if(img.getAttribute("src")!==banner)img.src=banner;host.hidden=false;}else{img.removeAttribute("src");host.hidden=true;}}
    setImage("decorHeroFrameTop",resolve("decor_hero_left_top"));
    setImage("decorStoreInfoTop",resolve("decor_hero_left_top"));
    setImage("decorHeroFrameBottom",resolve("decor_hero_left_bottom"));
    setImage("decorInspirationBottom",resolve("decor_hero_left_bottom"));
    setImage("decorHeaderLeft",resolve("decor_header_left"));
    setImage("decorHeaderRight",resolve("decor_header_right"));observeHeader();layoutHeader();requestAnimationFrame(syncBannerWidth);
  }
  window.GFAppearance={devices,defaults,assets,range,normalize,device,apply:(store,banner)=>{currentStore=store;campaignBanner=banner;apply(true);}};
  window.addEventListener("resize",()=>{apply();layoutHeader();requestAnimationFrame(syncBannerWidth);},{passive:true});
})();
