/* Shared responsive appearance rules. No catalog, price or order data is changed. */
(() => {
  const devices = ["desktop", "notebook", "tablet", "mobile"];
  const defaults = {
    desktop: {width:1120,height:350,gif:80,columns:4,gap:16},
    notebook: {width:1000,height:280,gif:65,columns:4,gap:16},
    tablet: {width:900,height:240,gif:50,columns:3,gap:12},
    mobile: {width:480,height:200,gif:40,columns:2,gap:10}
  };
  const assets = ["hero_image","decor_hero_left_top","decor_hero_left_bottom","decor_header_left","decor_header_right"];
  const range = {width:[280,1600],height:[90,600],gif:[15,160],columns:[1,5],gap:[6,32]};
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
  let currentStore, campaignBanner, lastDevice;
  const setImage = (id, url) => {
    const el=document.getElementById(id); if(!el)return;
    if(url){if(el.getAttribute("src")!==url)el.src=url;el.style.setProperty("display","block","important");}
    else{el.removeAttribute("src");el.style.setProperty("display","none","important");}
  };
  function apply(force=false) {
    if(!currentStore)return;
    const d=device(window.innerWidth);
    if(!force&&lastDevice===d)return;
    lastDevice=d;
    const p=normalize(currentStore.responsive_appearance)[d], root=document.documentElement;
    root.dataset.gfDevice=d;
    const columns=Math.min(p.columns,defaults[d].columns);
    for(const [key,val] of Object.entries({width:p.width+"px",height:p.height+"px",gif:p.gif+"px",columns,gap:p.gap+"px",fit:p.fit,align:p.align,marginStart:p.align==="left"?"0":"auto",marginEnd:p.align==="right"?"0":"auto"})) root.style.setProperty("--gf-"+key,val);
    const resolve = k => Object.prototype.hasOwnProperty.call(p,k) ? p[k] : currentStore[k];
    const banner=campaignBanner || resolve("hero_image");
    const host=document.getElementById("heroInner");
    if(host){let img=host.querySelector(".hero-background");if(!img){img=document.createElement("img");img.className="hero-background";img.alt="";host.prepend(img);}if(banner){if(img.getAttribute("src")!==banner)img.src=banner;host.hidden=false;}else{img.removeAttribute("src");host.hidden=true;}}
    setImage("decorHeroFrameTop",resolve("decor_hero_left_top"));
    setImage("decorStoreInfoTop",resolve("decor_hero_left_top"));
    setImage("decorHeroFrameBottom",resolve("decor_hero_left_bottom"));
    setImage("decorInspirationBottom",resolve("decor_hero_left_bottom"));
    setImage("decorHeaderLeft",resolve("decor_header_left"));
    setImage("decorHeaderRight",resolve("decor_header_right"));
  }
  window.GFAppearance={devices,defaults,assets,range,normalize,device,apply:(store,banner)=>{currentStore=store;campaignBanner=banner;apply(true);}};
  window.addEventListener("resize",()=>apply());
})();
