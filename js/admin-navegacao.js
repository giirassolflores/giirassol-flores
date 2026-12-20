(function(){
 const app=document.getElementById("app"),nav=document.getElementById("adminNav"),search=document.getElementById("adminQuickSearch"),status=document.getElementById("adminSearchStatus");
 if(!app||!nav||!search)return;
 const panels={};
 document.querySelectorAll("[data-panel-content]").forEach(p=>panels[p.dataset.panelContent]=p);
 const cards=Array.from(app.children).filter(el=>el.classList?.contains("card")&&el.id!=="adminShell");
 function classify(c){const id=c.id||"",h=(c.querySelector("h2,h3")?.textContent||"").toLowerCase();if(id==="storeDashboard")return"inicio";if(id==="notificationCenter")return"notificacoes";if(id==="dataBackupCard")return"backup";if(/agenda|pedidos recebidos/.test(h)||id==="ordersAgenda"||id==="ordersAdmin")return"pedidos";if(/catálogo|adicionar novo produto|estoque|lista de espera/.test(h))return"produtos";if(/desempenho dos produtos/.test(h)||id==="productPerformanceReport")return"financeiro";if(/fidelidade|avaliações de clientes|cadastro de clientes/.test(h)||id==="customerCRM"||id==="loyaltyAdmin"||id==="reviewsAdmin")return"clientes";if(/cupons de desconto/.test(h)||id==="couponsAdmin")return"promocoes";if(/logo da loja|imagens da página inicial|elementos decorativos|personalizar cores|campanhas sazonais/.test(h)||id==="seasonalCampaigns")return"aparencia";if(/informações da loja/.test(h))return"configuracoes";return"inicio";}cards.forEach(c=>{const p=panels[classify(c)];if(p)p.appendChild(c);});const monthly=document.getElementById("monthlyReport");if(monthly)panels.financeiro.appendChild(monthly);
 const buttons=Array.from(nav.querySelectorAll("button[data-panel]"));
 const allCards=[...cards,...(monthly?[monthly]:[])];
 function activate(names){
   const selected=new Set(Array.isArray(names)?names:[names]);
   Object.entries(panels).forEach(([k,p])=>p.classList.toggle("active",selected.has(k)));
   buttons.forEach(b=>{
     if(selected.size===1&&selected.has(b.dataset.panel))b.setAttribute("aria-current","page");
     else b.removeAttribute("aria-current");
   });
 }
 const sidebar=document.getElementById("adminSidebar"),toggle=document.getElementById("adminMenuToggle"),backdrop=document.getElementById("adminMenuBackdrop");
 const mobile=matchMedia("(max-width:760px)");
 const background=[document.querySelector("body > header"),...Array.from(app.children).filter(el=>el.id!=="adminShell"),document.getElementById("adminPanels")].filter(Boolean);
 function isOpen(){return sidebar.classList.contains("menu-open");}
 function focusable(){return Array.from(sidebar.querySelectorAll("button:not([disabled]),input:not([disabled]),a[href]")).filter(el=>el.getClientRects().length);}
 function closeMenu(restore=true){
   const wasOpen=isOpen();
   if(wasOpen&&restore&&mobile.matches)toggle.focus({preventScroll:true});
   sidebar.classList.remove("menu-open");
   backdrop.classList.remove("menu-open");
   toggle.setAttribute("aria-expanded","false");
   sidebar.removeAttribute("role");
   sidebar.removeAttribute("aria-modal");
   background.forEach(el=>el.inert=false);
 }
 function openMenu(){
   if(!mobile.matches)return;
   sidebar.classList.add("menu-open");backdrop.classList.add("menu-open");
   toggle.setAttribute("aria-expanded","true");
   sidebar.setAttribute("role","dialog");sidebar.setAttribute("aria-modal","true");
   background.forEach(el=>el.inert=true);
   (nav.querySelector('[aria-current="page"]')||focusable()[0])?.focus({preventScroll:true});
 }
 toggle.addEventListener("click",()=>isOpen()?closeMenu():openMenu());
 backdrop.addEventListener("click",()=>closeMenu());
 mobile.addEventListener("change",()=>{if(!mobile.matches)closeMenu(false);});
 document.addEventListener("keydown",e=>{
   if(!isOpen()||!mobile.matches)return;
   if(e.key==="Escape"){e.preventDefault();closeMenu();return;}
   if(e.key!=="Tab")return;
   const items=focusable(),first=items[0],last=items[items.length-1];
   if(!first)return;
   if(e.shiftKey&&(document.activeElement===first||!sidebar.contains(document.activeElement))){e.preventDefault();last.focus();}
   else if(!e.shiftKey&&(document.activeElement===last||!sidebar.contains(document.activeElement))){e.preventDefault();first.focus();}
 });
 nav.addEventListener("click",e=>{
   const b=e.target.closest("button[data-panel]");if(!b)return;
   search.value="";allCards.forEach(c=>c.hidden=false);
   activate(b.dataset.panel);status.textContent="";closeMenu();
 });
 search.addEventListener("input",()=>{
   const normalize=value=>value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("pt-BR");
   const q=normalize(search.value.trim());
   if(!q){allCards.forEach(c=>c.hidden=false);activate("inicio");status.textContent="";return;}
   const matches=new Set();let count=0;
   allCards.forEach(c=>{
     const ok=normalize(c.textContent||"").includes(q);c.hidden=!ok;
     if(ok){count++;const name=c.closest("[data-panel-content]")?.dataset.panelContent;if(name)matches.add(name);}
   });
   activate([...matches]);
   status.textContent=count?count+" seção(ões) encontrada(s)."+(mobile.matches?" Feche o menu para ver os resultados.":""):"Nada encontrado. Tente outro termo.";
 });
 search.addEventListener("keydown",e=>{if(e.key==="Enter"&&isOpen()){e.preventDefault();closeMenu();}});
})();
