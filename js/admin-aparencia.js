(()=>{
const KEY="gf_appearance_draft_v1", $=id=>document.getElementById(id);
const colorIds={themeBg:"theme_bg",themeHeader:"theme_header",themeSurface:"theme_surface",themePrimary:"theme_primary",themeDetails:"theme_details",themeText:"theme_text",themeSecondary:"theme_secondary",themeAccent:"theme_accent"};
let draft=null,base=null,decorClear=false;
const say=(t,ok=true)=>{const el=$("gfDraftStatus");if(el){el.textContent=t;el.style.color=ok?"#245b35":"#9b2525";}};
const readFile=f=>new Promise((resolve,reject)=>{if(!f)return resolve(null);const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(f);});
const fileFromData=(data,name)=>{const [head,b64]=data.split(",");const mime=(head.match(/data:([^;]+)/)||[])[1]||"image/jpeg";const bin=atob(b64);const bytes=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);return new File([bytes],name,{type:mime});};
const uploadDraftAsset=async(data,prefix,max=20)=>{if(!data||!data.startsWith("data:"))return data;const file=fileFromData(data,prefix+".jpg");if(file.size>max*1024*1024)throw new Error("O arquivo "+prefix+" ultrapassa "+max+" MB.");const ext=(file.name.split(".").pop()||"jpg").toLowerCase(),path="homepage/drafts/"+prefix+"-"+Date.now()+"-"+Math.random().toString(36).slice(2,9)+"."+ext;const {error}=await db.storage.from("product-images").upload(path,file,{upsert:false,contentType:file.type});if(error)throw error;return db.storage.from("product-images").getPublicUrl(path).data.publicUrl;};
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(draft));return true;}catch(e){say("Não foi possível guardar o rascunho neste navegador: "+e.message,false);return false;}};
const getColors=()=>Object.fromEntries(Object.entries(colorIds).map(([id,key])=>[key,$(id).value]));
const applyColorPreview=()=>{const c=getColors(),root=document.documentElement;const vars={theme_bg:"--cream",theme_header:"--admin-header",theme_surface:"--admin-surface",theme_primary:"--green",theme_details:"--admin-details",theme_text:"--ink",theme_secondary:"--admin-muted",theme_accent:"--gold"};Object.entries(vars).forEach(([k,v])=>root.style.setProperty(v,c[k]));};
const updateDraft=async()=>{
 draft=draft||{...base};
 Object.assign(draft,getColors());
 const logo=await readFile($("logoFile").files[0]);if(logo)draft.logo_image=await uploadDraftAsset(logo,"logo",5);
 const hero=await readFile($("heroFile").files[0]);if(hero)draft.hero_image=await uploadDraftAsset(hero,"banner",5);
 if(typeof currentTiles!=="undefined")draft.shortcuts=currentTiles.map(image=>({image}));
 const carouselFiles=Array.from($("carouselFiles").files||[]);
 for(const f of carouselFiles){const data=await readFile(f);if(data)(draft.shortcuts=draft.shortcuts||[]).push({image:await uploadDraftAsset(data,"carrossel",5)});}
 for(const [id,key] of [["decorHeaderLeft","decor_header_left"],["decorHeaderRight","decor_header_right"],["decorHeroFrameTop","decor_hero_left_top"],["decorHeroFrameBottom","decor_hero_left_bottom"]]){
  const data=await readFile($(id+"File").files[0]);if(data)draft[key]=await uploadDraftAsset(data,id,20);
  else if($(id+"Preview")?.dataset.clear==="1")draft[key]=null;
 }
 if(decorClear){["decor_header_left","decor_header_right","decor_hero_left_top","decor_hero_left_bottom"].forEach(k=>draft[k]=null);}
 draft.seasonal_campaigns=window.gfDraftCampaigns||draft.seasonal_campaigns||base.seasonal_campaigns||[];
 persist();return draft;
};
const refresh=async()=>{await updateDraft();applyColorPreview();say("Rascunho atualizado. A loja oficial continua igual.");};
const makePanel=()=>{
 const card=document.createElement("div");card.className="card";card.id="gfAppearanceDraftPanel";
 card.innerHTML='<div class="appearance-step">PRÉ-VISUALIZAÇÃO SEGURA</div><h2>Rascunho da aparência</h2><p class="muted">Suas alterações ficam privadas neste navegador. A loja oficial só muda quando você publicar.</p><div style="display:flex;gap:9px;flex-wrap:wrap"><button class="btn light" id="gfPreviewDraft" type="button">👁 Visualizar loja completa</button><button class="btn" id="gfPublishDraft" type="button">✓ Publicar alterações</button><button class="btn light" id="gfDiscardDraft" type="button">Descartar rascunho</button></div><p id="gfDraftStatus" role="status" aria-live="polite" style="margin:12px 0 0;font-weight:700">Carregando configurações...</p>';
 $("seasonalCampaigns").insertAdjacentElement("afterend",card);
 $("gfPreviewDraft").onclick=async()=>{const previewWindow=window.open("about:blank","_blank");await refresh();if(previewWindow)previewWindow.location.href="./?gf-preview=1";else say("O navegador bloqueou a prévia. Permita pop-ups e tente novamente.",false);};
 $("gfDiscardDraft").onclick=async()=>{if(!confirm("Descartar todas as alterações ainda não publicadas?"))return;localStorage.removeItem(KEY);draft={...base};window.gfDraftCampaigns=[...(base.seasonal_campaigns||[])];location.reload();};
 $("gfPublishDraft").onclick=publish;
};
function makeResponsivePanel(){
 const A=window.GFAppearance;if(!A)return;
 draft.responsive_appearance=A.normalize(draft.responsive_appearance);
 const card=document.createElement("div");card.className="card appearance-card";card.id="gfResponsivePanel";
 card.innerHTML=`<h2>Personalização por tamanho de tela</h2><p class="muted">A imagem geral é mantida quando não houver uma versão específica. As configurações se adaptam também ao zoom do navegador.</p>
 <label for="gfDevice">Editar aparência de</label><select class="field" id="gfDevice"><option value="desktop">Computador (1440 px ou mais)</option><option value="notebook" selected>Notebook (1024–1439 px)</option><option value="tablet">Tablet (701–1023 px)</option><option value="mobile">Celular (até 700 px)</option></select>
 <div class="gf-responsive-fields"></div><h3>Posição dos enfeites do cabeçalho</h3>
 <p class="muted">Ajuste cada lado separadamente. Distância 0 deixa o enfeite encostado no canto; altura 0 fica no topo, 50 no centro e 100 na base. Em telas estreitas, o tamanho e o deslocamento são limitados para não cobrir a logo ou os botões.</p>
 <div id="gfHeaderPositions" class="gf-responsive-fields"></div>
 <h3>Imagens exclusivas (opcional)</h3><div id="gfDeviceAssets"></div>
 <div class="gf-responsive-actions"><button type="button" class="btn light" id="gfResetDevice">Restaurar padrão deste tamanho</button><button type="button" class="btn light" id="gfPreviewDevice">Pré-visualizar esta tela</button></div>
 <div id="gfDeviceViewport" hidden></div>
 <h3>Minhas paletas de cores</h3><p class="muted">Salve as cores atuais com um nome e reutilize em outra ocasião. O tema original e as campanhas continuam disponíveis.</p>
 <label for="gfPaletteName">Nome da paleta</label><input class="field" id="gfPaletteName" maxlength="60" placeholder="Ex.: Dia das Mães">
 <div class="gf-responsive-actions"><button class="btn light" type="button" id="gfSavePalette">Salvar cores no rascunho</button><select id="gfPaletteList" class="field" aria-label="Paletas salvas"></select><button class="btn light" id="gfUsePalette" type="button">Aplicar cores</button><button class="btn light" id="gfDeletePalette" type="button">Remover paleta</button></div>`;
 $("gfAppearanceDraftPanel").insertAdjacentElement("beforebegin",card);
 const fields=card.querySelector(".gf-responsive-fields"), labels={width:"Largura máxima do banner (px)",height:"Altura máxima do banner (px)",gif:"Altura máxima dos GIFs (px)",columns:"Cards por linha (máximo)",gap:"Espaçamento dos cards (px)"};
 for(const [key,label] of Object.entries(labels)){const wrap=document.createElement("div");wrap.innerHTML=`<label for="gfLayout-${key}">${label}</label><input class="field" type="number" id="gfLayout-${key}" min="${A.range[key][0]}" max="${A.range[key][1]}" step="1">`;fields.append(wrap);}
 for(const [key,label,options] of [["fit","Enquadramento",[["contain","Preservar imagem inteira"],["cover","Preencher (pode cortar bordas)"]]],["align","Alinhamento",[["center","Centro"],["left","Esquerda"],["right","Direita"]]]]){const wrap=document.createElement("div");wrap.innerHTML=`<label for="gfLayout-${key}">${label}</label><select id="gfLayout-${key}" class="field">${options.map(([v,t])=>`<option value="${v}">${t}</option>`).join("")}</select>`;fields.append(wrap);}
 const headerLabels={leftSize:"Tamanho máximo (px)",leftX:"Distância do canto esquerdo (px)",leftY:"Posição vertical (%)",rightSize:"Tamanho máximo (px)",rightX:"Distância do canto direito (px)",rightY:"Posição vertical (%)"};
 for(const [side,title] of [["left","Enfeite esquerdo"],["right","Enfeite direito"]]){
   const group=document.createElement("fieldset");group.className="gf-header-position-group";group.innerHTML=`<legend>${title}</legend>`;
   for(const suffix of ["Size","X","Y"]){const key=side+suffix,wrap=document.createElement("div");wrap.innerHTML=`<label for="gfLayout-${key}">${headerLabels[key]}</label><input class="field" type="number" id="gfLayout-${key}" min="${A.range[key][0]}" max="${A.range[key][1]}" step="1">`;group.append(wrap);}
   $("gfHeaderPositions").append(group);
 }
 Object.assign(labels,headerLabels);
 const assetNames={hero_image:"Banner principal",decor_hero_left_top:"GIF superior",decor_hero_left_bottom:"GIF inferior",decor_header_left:"Enfeite esquerdo do cabeçalho",decor_header_right:"Enfeite direito do cabeçalho"};
 for(const key of A.assets){const wrap=document.createElement("div");wrap.className="gf-device-asset";wrap.innerHTML=`<label for="gfAsset-${key}">${assetNames[key]}</label><select class="field" id="gfAsset-${key}"><option value="inherit">Usar imagem geral</option><option value="custom">Imagem exclusiva</option><option value="off">Ocultar neste tamanho</option></select><input type="file" class="field" id="gfFile-${key}" accept="image/jpeg,image/png,image/webp,image/gif" aria-label="Arquivo: ${assetNames[key]}"><img id="gfImg-${key}" alt="" hidden>`; $("gfDeviceAssets").append(wrap);}
 const device=()=>$("gfDevice").value, profile=()=>draft.responsive_appearance[device()];
 const changed=()=>{persist();say("Personalização salva no rascunho. Publique quando estiver pronta.");};
 const renderPalettes=()=>{const sel=$("gfPaletteList");sel.replaceChildren(new Option("Escolher paleta…",""));draft.responsive_appearance.palettes.forEach((p,i)=>sel.add(new Option(p.name,String(i))));};
 const render=()=>{const p=profile();for(const k of [...Object.keys(labels),"fit","align"]){const el=$("gfLayout-"+k);if(k==="columns")el.max=A.defaults[device()].columns;el.value=p[k];}for(const k of A.assets){const selected=Object.hasOwn(p,k), mode=selected?(p[k]===null?"off":"custom"):"inherit";$("gfAsset-"+k).value=mode;$("gfFile-"+k).hidden=mode!=="custom";$("gfFile-"+k).value="";const img=$("gfImg-"+k);const src=mode==="custom"?p[k]:mode==="inherit"?draft[k]:null;if(src){img.src=src;img.hidden=false;}else{img.removeAttribute("src");img.hidden=true;}}};
 $("gfDevice").onchange=render;
 for(const k of [...Object.keys(labels),"fit","align"])$("gfLayout-"+k).onchange=()=>{const el=$("gfLayout-"+k),p=profile();if(k in labels){if(el.value===""){el.value=p[k];return;}p[k]=Math.max(Number(el.min),Math.min(Number(el.max),Math.round(Number(el.value))));el.value=p[k];}else p[k]=el.value;changed();};
 for(const k of A.assets){
  $("gfAsset-"+k).onchange=()=>{const mode=$("gfAsset-"+k).value;if(mode==="inherit")delete profile()[k];else if(mode==="off")profile()[k]=null;else{ $("gfFile-"+k).hidden=false;$("gfFile-"+k).focus();return;}render();changed();};
  $("gfFile-"+k).onchange=async()=>{const file=$("gfFile-"+k).files[0];if(!file)return;const d=device(),max=k==="hero_image"?5:20;if(!["image/jpeg","image/png","image/webp","image/gif"].includes(file.type)||file.size>max*1024*1024){say("Selecione uma imagem JPG, PNG, WEBP ou GIF de até "+max+" MB.",false);$("gfFile-"+k).value="";return;}try{const ext={"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif"}[file.type];const path="homepage/drafts/responsive-"+d+"-"+k+"-"+crypto.randomUUID()+"."+ext;const {error}=await db.storage.from("product-images").upload(path,file,{upsert:false,contentType:file.type});if(error)throw error;draft.responsive_appearance[d][k]=db.storage.from("product-images").getPublicUrl(path).data.publicUrl;changed();render();}catch(e){say("Não foi possível guardar a imagem: "+e.message,false);render();}};
 }
 $("gfResetDevice").onclick=()=>{if(!confirm("Restaurar as dimensões e imagens gerais apenas deste tamanho de tela?"))return;draft.responsive_appearance[device()]=A.normalize({})[device()];render();changed();};
 $("gfPreviewDevice").onclick=async()=>{try{await refresh();const box=$("gfDeviceViewport"),width={desktop:1440,notebook:1280,tablet:820,mobile:390}[device()];box.hidden=false;const iframe=document.createElement("iframe");iframe.title="Prévia do catálogo: "+device();iframe.width=width;iframe.height=680;iframe.src="./?gf-preview=1";box.replaceChildren(iframe);}catch(e){say("Não foi possível abrir a prévia: "+e.message,false);}};
 $("gfSavePalette").onclick=()=>{const name=$("gfPaletteName").value.trim();if(!name){say("Informe um nome para salvar a paleta.",false);return;}const list=draft.responsive_appearance.palettes,index=list.findIndex(p=>p.name.toLowerCase()===name.toLowerCase());if(index<0&&list.length>=20){say("Limite de 20 paletas.",false);return;}const value={name,colors:getColors()};if(index>=0){if(!confirm("Substituir a paleta "+name+"?"))return;list[index]=value;}else list.push(value);renderPalettes();$("gfPaletteName").value="";changed();};
 $("gfUsePalette").onclick=()=>{const value=$("gfPaletteList").value;if(value==="")return;const palette=draft.responsive_appearance.palettes[Number(value)];if(!palette)return;for(const [id,key] of Object.entries(colorIds))if(palette.colors[key])$(id).value=palette.colors[key];Object.assign(draft,getColors());applyColorPreview();window.updateThemeColorLabels?.();changed();};
 $("gfDeletePalette").onclick=()=>{const value=$("gfPaletteList").value;if(value===""||!confirm("Remover esta paleta salva?"))return;draft.responsive_appearance.palettes.splice(Number(value),1);renderPalettes();changed();};
 render();renderPalettes();
}
async function publish(){
 const btn=$("gfPublishDraft");btn.disabled=true;
 try{
  await refresh();const payload={id:1,updated_at:new Date().toISOString()};
  const upload=async(value,prefix,max=5)=>{
   if(!value)return value;
   let file=null;
   if(value.startsWith("data:"))file=fileFromData(value,prefix+".jpg");
   else{
    let url;try{url=new URL(value);}catch{return value;}
    const marker="/storage/v1/object/public/product-images/";
    const pos=url.pathname.indexOf(marker);
    if(pos<0)return value;
    const storagePath=decodeURIComponent(url.pathname.slice(pos+marker.length));
    if(!storagePath.startsWith("homepage/drafts/"))return value;
    const {data:blob,error}=await db.storage.from("product-images").download(storagePath);
    if(error)throw new Error("Não foi possível preparar a imagem "+prefix+" para publicação: "+error.message);
    const ext=(storagePath.split(".").pop()||"jpg").toLowerCase();
    file=new File([blob],prefix+"."+ext,{type:blob.type||"image/"+(ext==="jpg"?"jpeg":ext)});
   }
   if(file.size>max*1024*1024)throw new Error("O arquivo "+prefix+" ultrapassa "+max+" MB.");
   const ext=(file.name.split(".").pop()||"jpg").toLowerCase(),path="homepage/"+prefix+"-"+Date.now()+"-"+Math.random().toString(36).slice(2,7)+"."+ext;
   const {error}=await db.storage.from("product-images").upload(path,file,{upsert:false,contentType:file.type||"image/jpeg"});
   if(error)throw error;
   return db.storage.from("product-images").getPublicUrl(path).data.publicUrl;
  };
  for(const k of ["theme_bg","theme_header","theme_surface","theme_primary","theme_details","theme_text","theme_secondary","theme_accent"])if(draft[k])payload[k]=draft[k];
  for(const [k,prefix,max] of [["logo_image","logo",5],["hero_image","banner",5],["decor_header_left","decorHeaderLeft",5],["decor_header_right","decorHeaderRight",5],["decor_hero_left_top","decorHeroFrameTop",20],["decor_hero_left_bottom","decorHeroFrameBottom",20]])if(k in draft)payload[k]=draft[k]===null?null:await upload(draft[k],prefix,max);
  if(Array.isArray(draft.shortcuts)){payload.shortcuts=[];for(let i=0;i<draft.shortcuts.length;i++){const item=draft.shortcuts[i],src=typeof item==="string"?item:item.image;payload.shortcuts.push({image:await upload(src,"carrossel-"+(i+1),5)});}}
  if(Array.isArray(draft.seasonal_campaigns)){payload.seasonal_campaigns=[];for(let i=0;i<draft.seasonal_campaigns.length;i++){const c={...draft.seasonal_campaigns[i]};if(c.banner)c.banner=await upload(c.banner,"campanha-"+i,5);payload.seasonal_campaigns.push(c);}}
  if(draft.responsive_appearance&&window.GFAppearance){
   payload.responsive_appearance=window.GFAppearance.normalize(draft.responsive_appearance);
   for(const d of window.GFAppearance.devices)for(const k of window.GFAppearance.assets){const p=payload.responsive_appearance[d];if(typeof p[k]==="string")p[k]=await upload(p[k],"responsive-"+d+"-"+k,k==="hero_image"?5:20);}
  }
  const {error}=await db.from("store_settings").upsert(payload,{onConflict:"id"});if(error)throw error;
  Object.assign(base,payload);Object.assign(draft,payload);localStorage.removeItem(KEY);say("Publicado! As alterações já foram enviadas para a loja oficial.");btn.disabled=false;
 }catch(e){say("Não foi possível publicar: "+e.message,false);btn.disabled=false;}
}
async function init(){
 const {data,error}=await db.from("store_settings").select("*").eq("id",1).maybeSingle();if(error)throw error;base=data||{};
 const stored=localStorage.getItem(KEY);try{draft=stored?JSON.parse(stored):{...base};}catch{draft={...base};}
 window.gfDraftCampaigns=[...(draft.seasonal_campaigns||base.seasonal_campaigns||[])];
 for(const [id,key] of Object.entries(colorIds))if(draft[key])$(id).value=draft[key];
 for(const [id,key] of [["logoPreview","logo_image"],["heroPreview","hero_image"],["decorHeaderLeftPreview","decor_header_left"],["decorHeaderRightPreview","decor_header_right"],["decorHeroFrameTopPreview","decor_hero_left_top"],["decorHeroFrameBottomPreview","decor_hero_left_bottom"]])if(draft[key]){const el=$(id);el.src=draft[key];el.style.display="block";}
 if(Array.isArray(draft.shortcuts)){currentTiles=draft.shortcuts.map(x=>typeof x==="string"?x:x.image).filter(Boolean);if(window.renderCarouselAdmin)renderCarouselAdmin();}
 if(typeof seasonalCampaigns!=="undefined"){seasonalCampaigns=window.gfDraftCampaigns;if(window.renderCampaignList)renderCampaignList();}
 makePanel();makeResponsivePanel();
 const watch=["themeBg","themeHeader","themeSurface","themePrimary","themeDetails","themeText","themeSecondary","themeAccent","logoFile","heroFile","carouselFiles","decorHeaderLeftFile","decorHeaderRightFile","decorHeroFrameTopFile","decorHeroFrameBottomFile"];
 watch.forEach(id=>$(id)?.addEventListener("change",()=>refresh()));
 watch.filter(id=>id.startsWith("theme")).forEach(id=>$(id)?.addEventListener("input",()=>{applyColorPreview();say("Prévia das cores atualizada. Ainda não publicada.");}));
 $("saveLogo").onclick=async()=>{await refresh();say("Logo adicionada ao rascunho. Use Visualizar ou Publicar.");};
 $("saveHero").onclick=async()=>{await refresh();say("Banner e carrossel adicionados ao rascunho. Use Visualizar ou Publicar.");};
 $("saveDecor").onclick=async()=>{await refresh();say("Enfeites adicionados ao rascunho. Use Visualizar ou Publicar.");};
 $("clearDecor").onclick=()=>{if(!confirm("Remover os quatro enfeites no rascunho?"))return;decorClear=true;["decor_header_left","decor_header_right","decor_hero_left_top","decor_hero_left_bottom"].forEach(k=>draft[k]=null);["decorHeaderLeftPreview","decorHeaderRightPreview","decorHeroFrameTopPreview","decorHeroFrameBottomPreview"].forEach(id=>{const el=$(id);el.removeAttribute("src");el.style.display="none";el.dataset.clear="1";});persist();say("Remoção dos enfeites preparada no rascunho.");};
 window.saveCustomTheme=async()=>{await refresh();say("Cores adicionadas ao rascunho. Ainda não foram publicadas.");};
 window.applyChristmasTheme=async()=>{const p={themeBg:"#FFF9F0",themeHeader:"#FFF3E0",themeSurface:"#FFF7EA",themePrimary:"#C62828",themeDetails:"#0F5132",themeText:"#2E3B2D",themeSecondary:"#6B6B6B",themeAccent:"#D4AF37"};Object.entries(p).forEach(([k,v])=>$(k).value=v);await refresh();};
 window.restoreOriginalTheme=async()=>{const p={themeBg:"#fff9ef",themeHeader:"#fff8e9",themeSurface:"#ffffff",themePrimary:"#687c52",themeDetails:"#687c52",themeText:"#4d473b",themeSecondary:"#877d6b",themeAccent:"#f5e6b8"};Object.entries(p).forEach(([k,v])=>$(k).value=v);await refresh();};
 let editingCampaignIndex=null;
 const resetCampaignForm=()=>{editingCampaignIndex=null;$("campaignName").value="";$("campaignStart").value="";$("campaignEnd").value="";$("campaignPalette").value="christmas";$("campaignCategory").value="";$("campaignBanner").value="";$("saveCampaign").textContent="Adicionar campanha ao rascunho";$("cancelCampaignEdit").hidden=true;};
 $("cancelCampaignEdit").onclick=()=>{resetCampaignForm();message("campaignMsg","Edição cancelada. O rascunho foi mantido.");};
 $("saveCampaign").onclick=async()=>{const name=$("campaignName").value.trim(),start=$("campaignStart").value,end=$("campaignEnd").value,file=$("campaignBanner").files[0];if(!name||!start||!end||end<start){message("campaignMsg","Informe nome e período válido.");return;}const btn=$("saveCampaign");btn.disabled=true;try{const wasEditing=editingCampaignIndex!==null;const old=wasEditing?window.gfDraftCampaigns[editingCampaignIndex]:null;const bannerData=await readFile(file);const banner=bannerData?await uploadDraftAsset(bannerData,"campanha",5):null;const item={...(old||{}),id:old?.id||"campaign-draft-"+Date.now(),name,start_date:start,end_date:end,palette:$("campaignPalette").value,category:$("campaignCategory").value,banner:banner||old?.banner||""};if(editingCampaignIndex===null)window.gfDraftCampaigns.push(item);else window.gfDraftCampaigns[editingCampaignIndex]=item;draft.seasonal_campaigns=window.gfDraftCampaigns;persist();seasonalCampaigns=window.gfDraftCampaigns;renderCampaignList();resetCampaignForm();message("campaignMsg",wasEditing?"Campanha atualizada no rascunho. Publique quando estiver pronta.":"Campanha adicionada ao rascunho. Publique quando estiver pronta.");}catch(e){message("campaignMsg","Não foi possível guardar a campanha: "+e.message);}finally{btn.disabled=false;}};
 $("campaignList").addEventListener("click",e=>{const edit=e.target.closest(".editCampaign"),remove=e.target.closest(".removeCampaign");if(!edit&&!remove)return;e.preventDefault();e.stopPropagation();const i=Number((edit||remove).dataset.index),item=window.gfDraftCampaigns[i];if(!item)return;if(edit){editingCampaignIndex=i;$("campaignName").value=item.name||"";$("campaignStart").value=item.start_date||"";$("campaignEnd").value=item.end_date||"";$("campaignPalette").value=item.palette||"original";$("campaignCategory").value=item.category||"";$("campaignBanner").value="";$("saveCampaign").textContent="Salvar alterações no rascunho";$("cancelCampaignEdit").hidden=false;message("campaignMsg","Editando campanha. O banner atual será mantido se você não escolher outro.");$("campaignName").focus();return;}if(!confirm("Remover a campanha "+item.name+" do rascunho?"))return;window.gfDraftCampaigns.splice(i,1);if(editingCampaignIndex===i)resetCampaignForm();else if(editingCampaignIndex!==null&&i<editingCampaignIndex)editingCampaignIndex--;draft.seasonal_campaigns=window.gfDraftCampaigns;persist();seasonalCampaigns=window.gfDraftCampaigns;renderCampaignList();message("campaignMsg","Campanha removida somente do rascunho.");},true);
 say("Rascunho pronto. Edite os itens e visualize antes de publicar.");
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>init().catch(e=>say("Erro ao iniciar rascunho: "+e.message,false)));else init().catch(e=>say("Erro ao iniciar rascunho: "+e.message,false));
})();
