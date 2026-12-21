const db=window.supabase.createClient("https://plwtpqjdloziqgshyisn.supabase.co","sb_publishable_7fL4YZHParuDFtxctX1bcA_aOkEljcf");
const OWNER="eugiselett@gmail.com";let products=[];
const $=id=>document.getElementById(id);
function message(id,s){const el=$(id);if(el)el.textContent=s}
function adminRuntimeNotice(text){
 let box=$("adminRuntimeNotice");
 if(!box){
  box=document.createElement("div");box.id="adminRuntimeNotice";box.setAttribute("role","alert");
  box.style.cssText="position:sticky;top:8px;z-index:1005;margin:10px 0;padding:12px 14px;border:1px solid #e4b7a9;border-radius:10px;background:#fff0eb;color:#8b3024;font:600 13px/1.45 Arial;box-shadow:0 3px 12px #00000010";
  const host=$("app")||$("login");if(host)host.prepend(box);
 }
 box.textContent=text;box.hidden=false;
}
window.addEventListener("error",event=>{if(!event.error&&event.target&&event.target!==window)return;console.error("Erro inesperado no painel",event.error||event.message);adminRuntimeNotice("O painel encontrou um erro inesperado. Recarregue a seção e tente novamente. Se persistir, confira o console do navegador.");});
window.addEventListener("unhandledrejection",event=>{console.error("Operação não concluída no painel",event.reason);const detail=event.reason&&event.reason.message?event.reason.message:"Falha inesperada";adminRuntimeNotice("Uma operação não foi concluída: "+detail+". Confira os dados e tente novamente.");});
const ADMIN_REDIRECT="https://giirassolflores.github.io/giirassol-flores/admin.html";
let recoveryMode=new URLSearchParams(location.hash.slice(1)).get("type")==="recovery";
function isOwner(user){return (user?.email||"").toLowerCase()===OWNER;}
async function verifiedOwner(){
 const {data,error}=await db.auth.getUser();if(error)throw error;
 return isOwner(data?.user);
}
function showApp(){$("recoveryPanel").classList.add("hidden");$("login").classList.add("hidden");$("app").classList.remove("hidden");loadAll()}
function showRecovery(){$("login").classList.add("hidden");$("app").classList.add("hidden");$("recoveryPanel").classList.remove("hidden");$("newAdminPassword").focus();}
async function checkSession(){
 try{
  const {data:{session},error}=await db.auth.getSession();if(error)throw error;
  if(!session)return;
  if(!await verifiedOwner()){await db.auth.signOut();message("loginMsg","Esta conta não tem permissão para administrar a loja.");return;}
  if(recoveryMode)showRecovery();else showApp();
 }catch(error){console.error("Falha ao verificar sessão",error);message("loginMsg","Não foi possível verificar seu acesso. Confira sua conexão e tente novamente.");}
}
db.auth.onAuthStateChange(event=>{
 if(event==="PASSWORD_RECOVERY"){recoveryMode=true;setTimeout(()=>checkSession(),0);}
});
async function authAction(id,task){
 const button=$(id);if(button.disabled)return;
 button.disabled=true;
 try{await task();}catch{message("loginMsg","Não foi possível concluir. Confira sua conexão e tente novamente.");}
 finally{button.disabled=false;}
}
$("loginBtn").onclick=()=>authAction("loginBtn",async()=>{
 message("loginMsg","Verificando acesso...");
 const {error}=await db.auth.signInWithPassword({email:$("email").value.trim(),password:$("password").value});
 if(error){message("loginMsg","Não foi possível entrar. Confira o e-mail e a senha.");return;}
 $("password").value="";
 if(!await verifiedOwner()){await db.auth.signOut();message("loginMsg","Esta conta não tem permissão para administrar a loja.");return;}
 recoveryMode=false;showApp();
});
$("signupBtn").onclick=()=>authAction("signupBtn",async()=>{
 const email=$("email").value.trim().toLowerCase();
 if(email!==OWNER){message("loginMsg","Use o e-mail autorizado da proprietária.");return;}
 if($("password").value.length<8){message("loginMsg","Crie uma senha com pelo menos 8 caracteres.");return;}
 message("loginMsg","Enviando confirmação para seu e-mail...");
 let {error}=await db.auth.signUp({email,password:$("password").value,options:{emailRedirectTo:ADMIN_REDIRECT}});
 if(error&&/already registered|already been registered|user already/i.test(error.message))({error}=await db.auth.resend({type:"signup",email,options:{emailRedirectTo:ADMIN_REDIRECT}}));
 message("loginMsg",error?"Não foi possível enviar a confirmação. Confira o e-mail e tente novamente.":"Confira sua caixa de entrada e use o e-mail mais recente. Depois volte aqui para entrar.");
});
$("recoverAdminBtn").onclick=()=>authAction("recoverAdminBtn",async()=>{
 const email=$("email").value.trim().toLowerCase();
 if(email!==OWNER){message("loginMsg","Use o e-mail autorizado da proprietária.");return;}
 const {error}=await db.auth.resetPasswordForEmail(email,{redirectTo:ADMIN_REDIRECT});
 message("loginMsg",error?"Não foi possível solicitar a recuperação. Tente novamente mais tarde.":"Confira seu e-mail para continuar a recuperação de senha.");
});
$("saveAdminPassword").onclick=async()=>{
 const btn=$("saveAdminPassword"),password=$("newAdminPassword").value;
 if(btn.disabled)return;
 if(password.length<8||password!==$("confirmAdminPassword").value){message("recoveryMsg","Use pelo menos 8 caracteres e repita a mesma senha.");return;}
 btn.disabled=true;
 try{
  if(!recoveryMode||!await verifiedOwner())throw Error("Sessão inválida");
  const {error}=await db.auth.updateUser({password});if(error)throw error;
  $("newAdminPassword").value="";$("confirmAdminPassword").value="";
  recoveryMode=false;await db.auth.signOut();location.assign(ADMIN_REDIRECT);
 }catch{message("recoveryMsg","Não foi possível atualizar a senha. Solicite outro link se necessário.");}
 finally{btn.disabled=false;}
};
$("password").addEventListener("keydown",e=>{if(e.key==="Enter")$("loginBtn").click()});
$("logout").onclick=()=>db.auth.signOut().then(({error})=>{if(error)throw error;location.reload()}).catch(()=>adminRuntimeNotice("Não foi possível sair. Tente novamente."));


let loyaltyRows=[];
function loyaltyPhoneKey(value){return String(value||"").replace(/[^0-9]/g,"");}
function loyaltyBalances(){
 const map={};
 loyaltyRows.forEach(t=>{const phone=loyaltyPhoneKey(t.customer_phone);if(!phone)return;if(!map[phone])map[phone]={phone,name:t.customer_name||"Cliente",points:0};map[phone].points+=Number(t.points_delta)||0;if(t.created_at&&(!map[phone].last||t.created_at>map[phone].last))map[phone].last=t.created_at;});
 return Object.values(map).filter(x=>x.points>0).sort((a,b)=>b.points-a.points);
}
async function loadLoyaltyAdmin(){
 const box=$("loyaltyBalances");if(!box)return;
 const {data,error}=await db.from("loyalty_transactions").select("*").order("created_at",{ascending:false}).limit(5000);
 if(error){box.innerHTML='<p class="muted">Não foi possível carregar pontos: '+esc(error.message)+'</p>';return;}
 loyaltyRows=data||[];const balances=loyaltyBalances(),points=balances.reduce((n,x)=>n+x.points,0);
 $("loyaltySummary").innerHTML="<div class='dashboard-stat'><span>Clientes participantes</span><strong>"+balances.length+"</strong></div><div class='dashboard-stat'><span>Pontos em circulação</span><strong>"+points+"</strong></div>";
 box.innerHTML=balances.length?balances.map(x=>"<div style='display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:10px 0;border-bottom:1px solid var(--line)'><div><b>"+esc(x.name)+"</b><div class='muted'>WhatsApp: "+esc(x.phone)+" · Última movimentação: "+(x.last?new Date(x.last).toLocaleDateString("pt-BR"):"—")+"</div></div><strong style='color:var(--green)'>"+x.points+" pontos · "+Math.floor(x.points/10)*5+" reais em recompensas</strong></div>").join(""):"<p class='muted'>Ainda não há pontos acumulados. Eles serão gerados quando um pedido estiver entregue e totalmente pago.</p>";
}
$("redeemLoyalty").onclick=async()=>{
 const phone=loyaltyPhoneKey($("loyaltyPhone").value),points=Number($("loyaltyRedeemPoints").value);
 if(phone.length<10){message("loyaltyMsg","Informe um WhatsApp válido com DDD.");return;}
 if(!Number.isInteger(points)||points<10||points%10!==0){message("loyaltyMsg","O resgate deve ser de 10, 20, 30 pontos ou mais.");return;}
 const balance=loyaltyBalances().find(x=>x.phone===phone);
 if(!balance||balance.points<points){message("loyaltyMsg","Esta cliente não possui pontos suficientes. Saldo atual: "+(balance?balance.points:0)+".");return;}
 const discount=(points/10)*5,code="GIIRA"+Math.random().toString(36).slice(2,8).toUpperCase();
 const start=new Date(),end=new Date(start.getFullYear(),start.getMonth(),start.getDate()+30);
 const dateKey=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
 const btn=$("redeemLoyalty");btn.disabled=true;message("loyaltyMsg","Gerando recompensa...");
 const {error:couponError}=await db.from("coupons").insert({code,discount_type:"fixed",discount_value:discount,minimum_order_amount:0,starts_at:dateKey(start),ends_at:dateKey(end),usage_limit:1,customer_phone:phone});
 if(couponError){btn.disabled=false;message("loyaltyMsg","Não foi possível gerar o cupom: "+couponError.message);return;}
 const {error:ledgerError}=await db.from("loyalty_transactions").insert({customer_name:balance.name,customer_phone:phone,points_delta:-points,transaction_type:"redemption",description:"Resgate de "+points+" pontos por cupom "+code+" (R$ "+discount.toFixed(2)+")"});
 if(ledgerError){await db.from("coupons").delete().eq("code",code);btn.disabled=false;message("loyaltyMsg","Falha ao registrar o resgate: "+ledgerError.message);return;}
 $("loyaltyRedeemPoints").value="";$("loyaltyPhone").value="";message("loyaltyMsg","Cupom "+code+" gerado: R$ "+discount.toFixed(2).replace(".",",")+" de desconto. Válido por 30 dias e exclusivo do WhatsApp informado.");
 btn.disabled=false;await Promise.all([loadLoyaltyAdmin(),loadCouponsAdmin()]);
};

async function loadCouponsAdmin(){
 const box=$("couponAdminList");if(!box)return;
 const {data,error}=await db.from("coupons").select("*").order("created_at",{ascending:false});
 if(error){box.innerHTML='<p class="muted">Falha ao carregar cupons: '+esc(error.message)+'</p>';return;}
 const rows=data||[];
 if(!rows.length){box.innerHTML='<p class="muted">Nenhum cupom cadastrado.</p>';return;}
 box.innerHTML=rows.map(c=>'<div style="padding:12px;border:1px solid var(--line,#ddd);border-radius:10px;margin:8px 0;display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap"><div><strong>'+esc(c.code)+'</strong> · '+(c.discount_type==='percentage'?Number(c.discount_value)+'%':'R$ '+Number(c.discount_value).toFixed(2).replace('.',','))+'<div class="muted">Pedido mínimo: R$ '+Number(c.minimum_order_amount||0).toFixed(2).replace('.',',')+' · Usos: '+c.usage_count+(c.usage_limit===null?'':' / '+c.usage_limit)+' · '+c.starts_at.split('-').reverse().join('/')+' a '+c.ends_at.split('-').reverse().join('/')+'</div><div class="muted">'+(c.active?'Ativo':'Desativado')+'</div></div><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn light toggleCouponAdmin" data-id="'+c.id+'" data-active="'+c.active+'">'+(c.active?'Desativar':'Ativar')+'</button><button class="btn danger deleteCouponAdmin" data-id="'+c.id+'" data-code="'+esc(c.code)+'">Excluir</button></div></div>').join("");
 box.querySelectorAll(".toggleCouponAdmin").forEach(btn=>btn.onclick=async()=>{const {error}=await db.from("coupons").update({active:btn.dataset.active!=="true"}).eq("id",btn.dataset.id);if(error){message("couponAdminMsg","Falha ao alterar: "+error.message);return;}await loadCouponsAdmin();});
 box.querySelectorAll(".deleteCouponAdmin").forEach(btn=>btn.onclick=async()=>{if(!confirm("Excluir o cupom "+btn.dataset.code+"?"))return;const {error}=await db.from("coupons").delete().eq("id",btn.dataset.id);if(error){message("couponAdminMsg","Falha ao excluir: "+error.message);return;}message("couponAdminMsg","Cupom excluído.");await loadCouponsAdmin();});
}
$("saveCouponAdmin").onclick=async()=>{
 const code=$("couponCodeAdmin").value.trim().toUpperCase(),type=$("couponTypeAdmin").value,value=Number($("couponValueAdmin").value),minimum=Number($("couponMinimumAdmin").value||0),start=$("couponStartAdmin").value,end=$("couponEndAdmin").value,limit=$("couponLimitAdmin").value?Number($("couponLimitAdmin").value):null;
 if(!/^[A-Z0-9_-]{3,30}$/.test(code)){message("couponAdminMsg","Use de 3 a 30 caracteres: letras, números, hífen ou sublinhado.");return;}
 if(!Number.isFinite(value)||value<=0||(type==="percentage"&&value>100)){message("couponAdminMsg","Informe um desconto válido (percentual até 100%).");return;}
 if(!Number.isFinite(minimum)||minimum<0||!start||!end||end<start){message("couponAdminMsg","Confira o pedido mínimo e o período de validade.");return;}
 if(limit!==null&&(!Number.isInteger(limit)||limit<1)){message("couponAdminMsg","O limite deve ser um número inteiro maior que zero.");return;}
 const btn=$("saveCouponAdmin");btn.disabled=true;message("couponAdminMsg","Salvando cupom...");
 const {error}=await db.from("coupons").insert({code,discount_type:type,discount_value:value,minimum_order_amount:minimum,starts_at:start,ends_at:end,usage_limit:limit});
 btn.disabled=false;
 if(error){message("couponAdminMsg",error.code==="23505"?"Já existe um cupom com esse código.":"Não foi possível salvar: "+error.message);return;}
 ["couponCodeAdmin","couponValueAdmin","couponMinimumAdmin","couponStartAdmin","couponEndAdmin","couponLimitAdmin"].forEach(id=>$(id).value="");
 $("couponMinimumAdmin").value="0";message("couponAdminMsg","Cupom criado com sucesso!");await loadCouponsAdmin();
};

let crmCustomers=[],crmSelectedPhone="";
function crmDigits(v){return String(v||"").replace(/[^0-9]/g,"");}
function crmMoney(v){return moneyAdmin(Number(v)||0);}
function renderCRMList(){const q=($("crmSearch").value||"").trim().toLocaleLowerCase("pt-BR"),box=$("crmCustomerList");const rows=crmCustomers.filter(c=>(c.name+" "+c.phone).toLocaleLowerCase("pt-BR").includes(q));box.innerHTML=rows.length?rows.map(c=>"<button type='button' class='btn light crm-customer-pick' data-phone='"+esc(c.phone)+"' style='display:flex;width:100%;justify-content:space-between;align-items:center;gap:10px;text-align:left;margin:6px 0;padding:12px;min-height:54px'><span style='min-width:0'><b>"+esc(c.name)+"</b><br><small class='muted'>"+esc(c.phone)+" · "+c.orders.length+" pedido(s)</small></span><span style='white-space:nowrap;text-align:right'><b>"+crmMoney(c.received)+"</b><br><small class='muted'>"+c.points+" pontos</small></span></button>").join(""):"<p class='muted'>Nenhuma cliente encontrada. Os cadastros aparecem a partir dos pedidos recebidos.</p>";}
function renderCRMDetail(phone){const c=crmCustomers.find(x=>x.phone===phone),box=$("crmCustomerDetail");if(!c){box.classList.add("hidden");return;}crmSelectedPhone=phone;box.classList.remove("hidden");const p=c.profile||{},history=c.orders.slice().sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at))),top=c.products.slice(0,5).map(x=>esc(x.name)+" ("+x.qty+")").join(", ")||"Ainda sem itens identificados";box.innerHTML="<div style='display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap'><h3 style='margin:0'>"+esc(c.name)+"</h3><button type='button' class='btn light' id='crmCloseDetail'>Fechar</button></div><p class='muted'>WhatsApp: "+esc(c.phone)+"</p><div class='dashboard-grid'><div class='dashboard-stat'><span>Pedidos</span><strong>"+c.orders.length+"</strong></div><div class='dashboard-stat'><span>Total recebido</span><strong>"+crmMoney(c.received)+"</strong></div><div class='dashboard-stat'><span>Saldo de pontos</span><strong>"+c.points+"</strong></div></div><p><b>Última compra:</b> "+(c.last?new Date(c.last).toLocaleDateString("pt-BR"):"—")+"</p><p><b>Produtos mais comprados:</b> "+top+"</p><hr><h3>Preferências da cliente</h3><label>Aniversário</label><input id='crmBirthday' class='field' type='date' value='"+esc(p.birthday||"")+"'><label>Flores favoritas</label><input id='crmFlowers' class='field' maxlength='180' value='"+esc(p.favorite_flowers||"")+"' placeholder='Ex.: girassóis, rosas, margaridas'><label>Cores favoritas</label><input id='crmColors' class='field' maxlength='180' value='"+esc(p.favorite_colors||"")+"' placeholder='Ex.: amarelo, lilás, branco'><label>Observações sobre preferências</label><textarea id='crmNotes' class='field' rows='3' maxlength='1000' placeholder='Tamanhos, estilos e detalhes úteis para os próximos pedidos'>"+esc(p.notes||"")+"</textarea><button type='button' class='btn' id='crmSaveProfile'>Salvar cadastro</button><hr><h3>Histórico de compras</h3>"+(history.length?history.map(o=>"<div style='padding:10px 0;border-bottom:1px solid var(--line)'><b>Pedido #"+esc(o.order_number)+"</b> · "+(o.created_at?new Date(o.created_at).toLocaleDateString("pt-BR"):"—")+"<br><span class='muted'>"+esc(o.status||"")+" · "+crmMoney(o.partial_total)+" · recebido: "+crmMoney(o.amount_received)+"</span></div>").join(""):"<p class='muted'>Nenhum pedido encontrado.</p>");$("crmCloseDetail").onclick=()=>box.classList.add("hidden");$("crmSaveProfile").onclick=async()=>{const btn=$("crmSaveProfile");btn.disabled=true;message("crmMsg","Salvando cadastro...");const payload={customer_phone:phone,customer_name:c.name,birthday:$("crmBirthday").value||null,favorite_flowers:$("crmFlowers").value.trim()||null,favorite_colors:$("crmColors").value.trim()||null,notes:$("crmNotes").value.trim()||null,updated_at:new Date().toISOString()};const {error}=await db.from("customer_profiles").upsert(payload,{onConflict:"customer_phone"});btn.disabled=false;if(error){message("crmMsg","Não foi possível salvar: "+error.message);return;}c.profile=payload;message("crmMsg","Cadastro salvo com sucesso!");};}
async function loadCustomerCRM(){const box=$("crmCustomerList");if(!box)return;box.innerHTML="<p class='muted'>Carregando histórico de clientes...</p>";const [a,b,c]=await Promise.all([db.from("orders").select("id,order_number,customer_name,customer_phone,items,partial_total,amount_received,status,created_at").order("created_at",{ascending:false}).limit(2000),db.from("loyalty_transactions").select("customer_phone,points_delta").limit(5000),db.from("customer_profiles").select("*").limit(2000)]);if(a.error){box.innerHTML="<p class='muted'>Não foi possível carregar clientes: "+esc(a.error.message)+"</p>";return;}const map={};(a.data||[]).forEach(o=>{const phone=crmDigits(o.customer_phone);if(phone.length<10)return;if(!map[phone])map[phone]={phone,name:o.customer_name||"Cliente",orders:[],received:0,points:0,last:o.created_at,products:[],profile:null};const x=map[phone];x.orders.push(o);x.received+=Number(o.amount_received)||0;if(!x.last||String(o.created_at)>String(x.last))x.last=o.created_at;if(o.customer_name)x.name=o.customer_name;(Array.isArray(o.items)?o.items:[]).forEach(item=>{const name=String(item.name||"Produto");let product=x.products.find(y=>y.name===name);if(!product){product={name,qty:0};x.products.push(product);}product.qty+=Number(item.quantity)||1;});});if(c.error){box.innerHTML="<p class='muted'>Não foi possível carregar perfis: "+esc(c.error.message)+"</p>";return;}(c.data||[]).forEach(p=>{const phone=crmDigits(p.customer_phone);if(!phone)return;if(!map[phone])map[phone]={phone,name:p.customer_name||"Cliente",orders:[],received:0,points:0,last:null,products:[],profile:p};else map[phone].profile=p;if(p.customer_name)map[phone].name=p.customer_name;});if(b.error)console.warn("Falha ao carregar pontos do CRM",b.error);(b.data||[]).forEach(t=>{const phone=crmDigits(t.customer_phone);if(map[phone])map[phone].points+=Number(t.points_delta)||0;});crmCustomers=Object.values(map).map(x=>{x.products.sort((a,b)=>b.qty-a.qty);return x;}).sort((a,b)=>String(b.last||"").localeCompare(String(a.last||""))||a.name.localeCompare(b.name));const month=new Date().getMonth()+1,birthdays=crmCustomers.filter(x=>x.profile?.birthday&&Number(String(x.profile.birthday).slice(5,7))===month).length;$("crmSummary").innerHTML="<div class='dashboard-stat'><span>Clientes cadastradas</span><strong>"+crmCustomers.length+"</strong></div><div class='dashboard-stat'><span>Aniversários neste mês</span><strong>"+birthdays+"</strong></div><div class='dashboard-stat'><span>Compras registradas</span><strong>"+crmCustomers.reduce((n,x)=>n+x.orders.length,0)+"</strong></div>";renderCRMList();renderSmartAlerts(window.gfOrdersCache||[],crmCustomers);$("crmSearch").oninput=renderCRMList;box.onclick=e=>{const button=e.target.closest(".crm-customer-pick");if(button)renderCRMDetail(button.dataset.phone);};if(crmSelectedPhone&&crmCustomers.some(x=>x.phone===crmSelectedPhone))renderCRMDetail(crmSelectedPhone);}


const notificationDismissedKey="gf_admin_notifications_dismissed_v1";
const stockAlertThresholdKey="gf_admin_stock_alert_threshold_v1";
function getStockAlertThreshold(){const raw=Number(localStorage.getItem(stockAlertThresholdKey));return Number.isInteger(raw)&&raw>=1&&raw<=100?raw:3;}
function getDismissedNotifications(){try{return JSON.parse(localStorage.getItem(notificationDismissedKey)||"[]");}catch(_){return[];}}
function dismissNotification(id){const ids=getDismissedNotifications();if(!ids.includes(id)){ids.push(id);localStorage.setItem(notificationDismissedKey,JSON.stringify(ids.slice(-500)));}renderNotifications();}
function renderNotifications(){
 const box=$("notificationList");if(!box)return;
 const orders=window.gfOrdersCache||[],items=[],today=new Date();today.setHours(0,0,0,0);
 const dayDiff=date=>{if(!date)return 9999;const d=new Date(String(date).slice(0,10)+"T12:00:00");const t=new Date(today.getFullYear(),today.getMonth(),today.getDate(),12);return Math.round((d-t)/86400000);};
 const dateLabel=date=>new Date(String(date).slice(0,10)+"T12:00:00").toLocaleDateString("pt-BR");
 orders.filter(o=>o.status!=="cancelado"&&o.status!=="entregue").forEach(o=>{
  const d=dayDiff(o.delivery_date);
  if(o.delivery_date&&d<0)items.push({id:"late-"+o.id,kind:"orders",level:"urgent",icon:"🚨",title:"Entrega atrasada",desc:"Pedido #"+o.order_number+" · "+(o.customer_name||"Cliente")+" · era para "+dateLabel(o.delivery_date),target:"pedidos",search:String(o.order_number)});
  else if(o.delivery_date&&d<=3)items.push({id:"due-"+o.id,kind:"orders",level:d===0?"urgent":"notice",icon:"📅",title:d===0?"Entrega prevista para hoje":"Entrega próxima",desc:"Pedido #"+o.order_number+" · "+(o.customer_name||"Cliente")+" · "+dateLabel(o.delivery_date),target:"pedidos",search:String(o.order_number)});
  if(o.status==="recebido"){const age=(Date.now()-new Date(o.created_at).getTime())/3600000;if(age>=24)items.push({id:"new-"+o.id,kind:"orders",level:"notice",icon:"🛍️",title:"Pedido aguardando início do atendimento",desc:"Pedido #"+o.order_number+" · "+(o.customer_name||"Cliente")+" · recebido há "+Math.floor(age)+" hora(s)",target:"pedidos",search:String(o.order_number)});}
 });
 orders.filter(o=>o.status!=="cancelado"&&o.payment_status!=="pago").forEach(o=>items.push({id:"pay-"+o.id,kind:"payments",level:"notice",icon:"💳",title:o.payment_status==="parcial"?"Pagamento parcial":"Pagamento pendente",desc:"Pedido #"+o.order_number+" · "+(o.customer_name||"Cliente")+" · "+moneyAdmin(Number(o.partial_total)||0),target:"pedidos",search:String(o.order_number)}));
 (products||[]).filter(p=>p.stock_quantity!==null&&p.stock_quantity!==undefined&&Number(p.stock_quantity)<=getStockAlertThreshold()).forEach(p=>items.push({id:"stock-"+p.id,kind:"stock",level:Number(p.stock_quantity)===0?"urgent":"notice",icon:Number(p.stock_quantity)===0?"📦":"🌷",title:Number(p.stock_quantity)===0?"Produto sem estoque":"Estoque baixo",desc:p.name+" · "+Number(p.stock_quantity)+" unidade(s) disponível(is)",target:"produtos",search:p.name}));
 (productWaitlistRows||[]).filter(x=>x.status==="aguardando").forEach(x=>items.push({id:"wait-"+x.id,kind:"waitlist",level:"notice",icon:"🔔",title:"Cliente aguardando reposição",desc:x.customer_name+" · "+x.product_name,target:"produtos",search:""}));
 const dismissed=getDismissedNotifications(),filter=$("notificationFilter")?.value||"all",active=items.filter(x=>!dismissed.includes(x.id)),shown=active.filter(x=>filter==="all"||x.kind===filter);
 const urgent=active.filter(x=>x.level==="urgent").length;
 const count=$("notificationCount"),navCount=$("notificationNavCount");
 if(count)count.textContent=active.length+" aviso(s) ativo(s) · "+urgent+" urgente(s)";
 if(navCount)navCount.textContent=String(active.length);
 if(!shown.length){box.innerHTML=active.length?"<p class='muted'>Nenhum aviso nesta categoria.</p>":"<div style='padding:18px;text-align:center;background:#f5f7f1;border-radius:12px'><b style='color:var(--green)'>Tudo em dia! 🌻</b><p class='muted' style='margin:6px 0 0'>Não há notificações pendentes no momento.</p></div>";return;}
 const rank={urgent:0,notice:1};
 shown.sort((a,b)=>rank[a.level]-rank[b.level]||a.title.localeCompare(b.title,"pt-BR"));
 box.innerHTML=shown.map(x=>"<article style='display:flex;align-items:flex-start;gap:10px;padding:12px;margin:8px 0;border:1px solid "+(x.level==="urgent"?"#efc3bd":"var(--line)")+";border-left:4px solid "+(x.level==="urgent"?"#bd5146":"#d4a83b")+";border-radius:11px;background:"+(x.level==="urgent"?"#fff8f6":"#fffdf8")+"'><span style='font-size:22px'>"+x.icon+"</span><div style='min-width:0;flex:1'><b>"+esc(x.title)+"</b><div class='muted' style='margin-top:4px'>"+esc(x.desc)+"</div><div style='display:flex;gap:7px;flex-wrap:wrap;margin-top:9px'><button type='button' class='btn light notification-open' data-target='"+x.target+"' data-search='"+esc(x.search||"")+"'>Ver detalhes</button><button type='button' class='btn light notification-dismiss' data-id='"+esc(x.id)+"'>Dispensar</button></div></div></article>").join("");
}
$("notificationFilter")?.addEventListener("change",renderNotifications);
const stockThresholdInput=$("stockAlertThreshold");if(stockThresholdInput){stockThresholdInput.value=String(getStockAlertThreshold());stockThresholdInput.addEventListener("change",()=>{const value=Number(stockThresholdInput.value);if(!Number.isInteger(value)||value<1||value>100){stockThresholdInput.value=String(getStockAlertThreshold());alert("Escolha um limite entre 1 e 100 unidades.");return;}localStorage.setItem(stockAlertThresholdKey,String(value));renderNotifications();render();});}
$("refreshNotifications")?.addEventListener("click",async()=>{const button=$("refreshNotifications");if(button){button.disabled=true;button.textContent="Atualizando...";}try{await Promise.all([loadProducts(),loadOrders(),loadProductWaitlist()]);renderNotifications();}finally{if(button){button.disabled=false;button.textContent="Atualizar avisos";}}});
$("notificationList")?.addEventListener("click",e=>{const dismiss=e.target.closest(".notification-dismiss");if(dismiss){dismissNotification(dismiss.dataset.id);return;}const open=e.target.closest(".notification-open");if(!open)return;const nav=document.querySelector('#adminNav button[data-panel="'+open.dataset.target+'"]');if(nav)nav.click();const search=$("orderSearch");if(open.dataset.target==="pedidos"&&search&&open.dataset.search){search.value=open.dataset.search;search.dispatchEvent(new Event("input",{bubbles:true}));}if(open.dataset.target==="produtos"&&open.dataset.search){const input=$("search");if(input){input.value=open.dataset.search;input.dispatchEvent(new Event("input",{bubbles:true}));}}});

async function loadAll(){
 const tasks=[["Produtos",loadProducts],["Configurações",loadSettings],["Avaliações",loadReviews],["Pedidos",loadOrders],["Cupons",loadCouponsAdmin],["Fidelidade",loadLoyaltyAdmin],["Clientes",loadCustomerCRM],["Lista de espera",loadProductWaitlist]];
 const results=await Promise.allSettled(tasks.map(([,fn])=>Promise.resolve().then(fn)));
 const failed=results.map((result,index)=>result.status==="rejected"?tasks[index][0]:null).filter(Boolean);
 if(failed.length){const detail="Não foi possível carregar: "+failed.join(", ")+". As demais áreas continuam disponíveis.";console.error(detail,results.filter(x=>x.status==="rejected"));adminRuntimeNotice(detail);}
 else if($("adminRuntimeNotice"))$("adminRuntimeNotice").hidden=true;
}
let productWaitlistRows=[];
function renderProductWaitlist(){const box=$("waitlistAdminList");if(!box)return;const status=$("waitlistStatusFilter").value,q=$("waitlistSearch").value.trim().toLocaleLowerCase("pt-BR");const rows=productWaitlistRows.filter(x=>(!status||x.status===status)&&[x.customer_name,x.customer_phone,x.product_name].join(" ").toLocaleLowerCase("pt-BR").includes(q));if(!rows.length){box.innerHTML="<p class='muted'>Nenhum cadastro encontrado para este filtro.</p>";return;}box.innerHTML=rows.map(x=>{const label=x.status==="aguardando"?"Aguardando aviso":x.status==="avisado"?"Avisado":"Cancelado",phone=String(x.customer_phone||"").replace(/\D/g,""),msg="Olá, "+x.customer_name+"! 🌻 Temos uma boa notícia: o produto "+x.product_name+" voltou a ficar disponível na Giirassol Flores. Se ainda tiver interesse, será um prazer atender você! 💛";return "<article style='padding:13px;margin:9px 0;border:1px solid var(--line);border-radius:12px;background:#fffdf8'><div style='display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap'><div><b>"+esc(x.customer_name)+"</b><div class='muted'>"+esc(x.customer_phone)+" · "+new Date(x.created_at).toLocaleString("pt-BR")+"</div><div style='margin-top:6px'>Produto: <b>"+esc(x.product_name)+"</b></div></div><span class='tag'>"+label+"</span></div><div class='row' style='margin-top:10px;gap:8px'><a class='btn light' style='text-decoration:none;text-align:center' target='_blank' rel='noopener' href='https://wa.me/"+phone+"?text="+encodeURIComponent(msg)+"'>Avisar pelo WhatsApp</a>"+(x.status==="aguardando"?"<button type='button' class='btn waitlist-mark-notified' data-id='"+x.id+"'>Marcar como avisado</button>":"<button type='button' class='btn light waitlist-reactivate' data-id='"+x.id+"'>Voltar para aguardando</button>")+"<button type='button' class='btn danger waitlist-delete' data-id='"+x.id+"'>Excluir</button></div></article>";}).join("");}
async function loadProductWaitlist(){const box=$("waitlistAdminList");if(!box)return false;box.innerHTML="<p class='muted'>Carregando lista de espera...</p>";try{const {data,error}=await db.from("product_waitlist").select("*").order("created_at",{ascending:false}).limit(1000);if(error)throw error;productWaitlistRows=data||[];renderProductWaitlist();renderNotifications();return true;}catch(error){console.error("Falha ao carregar lista de espera:",error);box.innerHTML="<p class='muted'>Não foi possível carregar a lista: "+esc(error?.message||"erro inesperado")+"</p>";return false;}}
$("waitlistStatusFilter").addEventListener("change",renderProductWaitlist);$("waitlistSearch").addEventListener("input",renderProductWaitlist);
$("waitlistAdminList").addEventListener("click",async e=>{const btn=e.target.closest("button[data-id]");if(!btn)return;const id=Number(btn.dataset.id);if(!Number.isSafeInteger(id)||id<=0){$("waitlistAdminMsg").textContent="Cadastro inválido. Atualize a lista e tente novamente.";return;}if(btn.classList.contains("waitlist-delete")&&!confirm("Excluir este cadastro da lista de espera?"))return;btn.disabled=true;try{let result;if(btn.classList.contains("waitlist-delete")){result=await db.from("product_waitlist").delete().eq("id",id);}else{const next=btn.classList.contains("waitlist-mark-notified")?"avisado":"aguardando";result=await db.from("product_waitlist").update({status:next,notified_at:next==="avisado"?new Date().toISOString():null}).eq("id",id);}if(result.error)throw result.error;const refreshed=await loadProductWaitlist();$("waitlistAdminMsg").textContent=refreshed===false?"Alteração salva, mas não foi possível atualizar a lista. Recarregue a seção.":"Lista de espera atualizada.";}catch(error){console.error("Falha ao atualizar lista de espera:",error);$("waitlistAdminMsg").textContent="Não foi possível atualizar: "+(error?.message||"erro inesperado");}finally{if(btn.isConnected)btn.disabled=false;}});
$("refreshDashboard").onclick=async()=>{
 const btn=$("refreshDashboard"),label=btn.textContent;
 btn.disabled=true;btn.textContent="Atualizando...";
 $("dashboardUpdated").textContent="Buscando pedidos e pagamentos...";
 try{
  const ok=await loadOrders();
  if(ok)$("dashboardUpdated").textContent="Atualizado com sucesso às "+new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit",second:"2-digit"});
  else if(!$("dashboardUpdated").textContent.startsWith("Falha ao atualizar:"))$("dashboardUpdated").textContent="Não foi possível atualizar. Confira a lista de pedidos.";
 }catch(err){
  console.error("Erro ao atualizar o resumo da loja:",err);
  $("dashboardUpdated").textContent="Falha ao atualizar: "+(err&&err.message?err.message:"erro inesperado");
 }
 btn.disabled=false;btn.textContent=label;
};
let stockMovementsCache=[];
function getFilteredStockMovements(){
 const selected=$("stockMovementProduct")?.value||"",from=$("stockMovementFrom")?.value||"",to=$("stockMovementTo")?.value||"";
 return stockMovementsCache.filter(x=>{
  if(selected&&String(x.product_id||"")!==selected)return false;
  const day=String(x.created_at||"").slice(0,10);
  if(from&&day<from)return false;
  if(to&&day>to)return false;
  return true;
 });
}
function renderStockMovementHistory(){
 const box=$("stockMovementList");if(!box)return;
 const rows=getFilteredStockMovements(),summary=$("stockMovementSummary");
 const entries=rows.filter(x=>["entrada","cadastro"].includes(x.movement_type)).reduce((s,x)=>s+Math.max(0,Number(x.quantity_delta)||0),0);
 const exits=rows.filter(x=>x.movement_type==="saida").reduce((s,x)=>s+Math.abs(Number(x.quantity_delta)||0),0);
 const net=rows.reduce((s,x)=>s+(Number(x.quantity_delta)||0),0);
 if(summary)summary.textContent=rows.length+" movimentação(ões) · Entradas: "+entries+" un. · Saídas: "+exits+" un. · Saldo das alterações: "+(net>0?"+":"")+net+" un.";
 if(!rows.length){box.innerHTML="<p class='muted'>Nenhuma movimentação registrada para este filtro e período.</p>";return;}
 const labels={entrada:"Entrada",saida:"Saída",ajuste:"Ajuste",cadastro:"Estoque inicial",exclusao:"Produto excluído"};
 const fmt=q=>q===null||q===undefined?"—":String(q)+" un.";
 box.innerHTML="<div style='overflow-x:auto'><table class='stock-movement-table' style='width:100%;border-collapse:collapse;min-width:520px'><thead><tr><th>Data</th><th>Produto</th><th>Movimento</th><th>Antes</th><th>Depois</th><th>Variação</th></tr></thead><tbody>"+rows.map(x=>{const d=new Date(x.created_at);const delta=Number(x.quantity_delta)||0;const sign=delta>0?"+":"";return "<tr><td>"+esc(d.toLocaleString("pt-BR"))+"</td><td>"+esc(x.product_name)+"</td><td>"+esc(labels[x.movement_type]||"Ajuste")+"</td><td>"+fmt(x.previous_quantity)+"</td><td>"+fmt(x.new_quantity)+"</td><td style='font-weight:bold;color:"+(delta>0?"#46784b":delta<0?"#a34e43":"#776b55")+"'>"+sign+delta+" un.</td></tr>";}).join("")+"</tbody></table></div><p class='muted'>Mostrando até 50 movimentações mais recentes carregadas.</p>";
}
function exportStockMovements(){
 const rows=getFilteredStockMovements();if(!rows.length){alert("Não há movimentações para exportar com esses filtros.");return;}
 const labels={entrada:"Entrada",saida:"Saída",ajuste:"Ajuste",cadastro:"Estoque inicial",exclusao:"Produto excluído"};
 const cols=["Data","Produto","Tipo","Quantidade anterior","Quantidade nova","Variação"];
 const quote=v=>'"'+String(v??"").replace(/"/g,'""')+'"';
 const csv="\\uFEFF"+[cols,...rows.map(x=>[new Date(x.created_at).toLocaleString("pt-BR"),x.product_name,labels[x.movement_type]||"Ajuste",x.previous_quantity??"",x.new_quantity??"",x.quantity_delta])].map(r=>r.map(quote).join(";")).join("\\r\\n");
 const blob=new Blob([csv],{type:"text/csv;charset=utf-8;"}),url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;a.download="historico-estoque-giirassol-"+new Date().toISOString().slice(0,10)+".csv";document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);
}
async function loadStockMovements(){
 const box=$("stockMovementList");if(box)box.innerHTML="<p class='muted'>Atualizando histórico...</p>";
 const {data,error}=await db.from("product_stock_movements").select("id,product_id,product_name,movement_type,previous_quantity,new_quantity,quantity_delta,created_at").order("created_at",{ascending:false}).limit(50);
 if(error){if(box)box.innerHTML="<p class='muted'>Não foi possível carregar o histórico. Confira se está conectado ao painel da loja.</p>";console.error("Histórico de estoque:",error);return;}
 stockMovementsCache=data||[];
 const select=$("stockMovementProduct");if(select){const current=select.value;select.innerHTML='<option value="">Todos os produtos</option>'+[...new Map(stockMovementsCache.map(x=>[String(x.product_id||x.product_name),{id:x.product_id,name:x.product_name}])).values()].map(x=>'<option value="'+esc(String(x.id||""))+'">'+esc(x.name)+'</option>').join("");select.value=current;}
 renderStockMovementHistory();
}
async function loadProducts(){const {data,error}=await db.from("products").select("*").order("sort_order");if(error){alert("Erro ao carregar produtos: "+error.message);return}products=data||[];render();renderProductPerformance(window.gfOrdersCache||[]);renderNotifications();await loadStockMovements()}
let currentHeroImage="";let currentTiles=[];let currentLogoImage="";let pendingCarouselFiles=[];function renderCarouselAdmin(){const box=$("carouselAdminList");if(!box)return;box.innerHTML=currentTiles.map((url,i)=>'<div class="carousel-admin-item"><img src="'+esc(url)+'" alt="Foto do carrossel '+(i+1)+'"><div class="muted">Foto '+(i+1)+'</div><button type="button" class="btn danger removeCarousel" data-index="'+i+'">Remover</button></div>').join("");box.querySelectorAll(".removeCarousel").forEach(b=>b.onclick=()=>{currentTiles.splice(Number(b.dataset.index),1);renderCarouselAdmin()})}function applyAdminTheme(data){
 const today=new Date(),todayKey=today.getFullYear()+"-"+String(today.getMonth()+1).padStart(2,"0")+"-"+String(today.getDate()).padStart(2,"0");
 const campaigns=Array.isArray(data.seasonal_campaigns)?data.seasonal_campaigns:(typeof seasonalCampaigns!=="undefined"?seasonalCampaigns:[]);
 const active=campaigns.filter(c=>c&&c.start_date&&c.end_date&&c.start_date<=todayKey&&c.end_date>=todayKey).sort((a,b)=>String(b.start_date).localeCompare(String(a.start_date)))[0]||null;
 const campaignPalette=active&&typeof campaignPalettes!=="undefined"?(campaignPalettes[active.palette]||campaignPalettes.original):null;
 const source={theme_bg:data.theme_bg||data.themeBg,theme_header:data.theme_header||data.themeHeader,theme_surface:data.theme_surface||data.themeSurface,theme_primary:data.theme_primary||data.themePrimary,theme_details:data.theme_details||data.themeDetails,theme_text:data.theme_text||data.themeText,theme_secondary:data.theme_secondary||data.themeSecondary,theme_accent:data.theme_accent||data.themeAccent};
 const theme={...source,...(campaignPalette||{})};
 const root=document.documentElement;
 const values={theme_bg:["--cream","#fff9ef"],theme_header:["--admin-header","#fff8e9"],theme_surface:["--admin-surface","#ffffff"],theme_primary:["--green","#687c52"],theme_details:["--admin-details","#687c52"],theme_text:["--ink","#4d473b"],theme_secondary:["--admin-muted","#877d6b"],theme_accent:["--gold","#d4a83b"]};
 Object.entries(values).forEach(([key,[variable,fallback]])=>root.style.setProperty(variable,theme[key]||fallback));
 const accent=theme.theme_accent||"#d4a83b";
 root.style.setProperty("--line","color-mix(in srgb,"+accent+" 42%, #eee3d0)");
 document.querySelector('meta[name="theme-color"]')?.setAttribute("content",theme.theme_bg||"#fff9ef");
}
window.applyAdminTheme=applyAdminTheme;
async function loadSettings(){const {data,error}=await db.from("store_settings").select("*").eq("id",1).maybeSingle();if(error){message("settingsMsg","Não foi possível carregar as configurações: "+error.message);throw error;}if(data){seasonalCampaigns=Array.isArray(data.seasonal_campaigns)?data.seasonal_campaigns:[];applyAdminTheme(data);renderCampaignList();currentLogoImage=data.logo_image||"";setPreview("logoPreview",currentLogoImage);[["decorHeaderLeft","decor_header_left"],["decorHeaderRight","decor_header_right"],["decorHeroLeftTop","decor_hero_left_top"],["decorHeroLeftBottom","decor_hero_left_bottom"],["decorHeroRightTop","decor_hero_right_top"],["decorHeroRightBottom","decor_hero_right_bottom"]].forEach(([id,key])=>setPreview(id+"Preview",data[key]||""));currentHeroImage=data.hero_image||"";currentTiles=(Array.isArray(data.shortcuts)?data.shortcuts:[]).map(x=>typeof x==="string"?x:(x&&x.image)||"").filter(Boolean);setPreview("heroPreview",currentHeroImage);renderCarouselAdmin();$("whatsapp").value=data.whatsapp||"";$("instagram").value=data.instagram||"";$("lead").value=data.lead_time||"";$("themeBg").value=data.theme_bg||"#fff9ef";$("themeHeader").value=data.theme_header||"#fff8e9";$("themeSurface").value=data.theme_surface||"#ffffff";$("themePrimary").value=data.theme_primary||"#687c52";$("themeAccent").value=data.theme_accent||"#f5e6b8";$("themeText").value=data.theme_text||"#4d473b";$("themeDetails").value=data.theme_details||"#687c52";$("themeSecondary").value=data.theme_secondary||"#877d6b";window.updateThemeColorLabels&&window.updateThemeColorLabels()}}
function render(){
 const term=$("search").value.trim().toLocaleLowerCase("pt-BR"),filter=$("productCategoryFilter"),selected=filter?filter.value:"";
 if(filter){const current=filter.value,categories=[...new Set(products.map(p=>p.category).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"pt-BR"));filter.innerHTML='<option value="">Todas as categorias</option>'+categories.map(x=>'<option value="'+esc(x)+'">'+esc(x)+'</option>').join("");filter.value=categories.includes(current)?current:"";}
 const visible=products.filter(p=>String(p.name||"").toLocaleLowerCase("pt-BR").includes(term)&&(!selected||p.category===selected)).slice().sort((a,b)=>(Number(a.sort_order)||0)-(Number(b.sort_order)||0)||String(a.name||"").localeCompare(String(b.name||""),"pt-BR"));
 const moneyValue=v=>v===null||v===undefined||v===""?"—":moneyAdmin(Number(v));
 $("products").innerHTML=visible.length?visible.map(p=>{
 const stock=p.stock_quantity===null||p.stock_quantity===undefined?"Sem controle":Number(p.stock_quantity)===0?"Esgotado":Number(p.stock_quantity)+" un. em estoque";
 const price=p.promo_active&&p.promo_price!=null?p.promo_price:p.price;
 return '<article class="product" data-id="'+p.id+'"><div class="product-summary"><img src="'+esc(p.image||"")+'" onerror="this.style.opacity=.2" alt=""><div class="product-summary-info"><b>'+esc(p.name)+'</b><span class="product-category">'+esc(p.category||"Sem categoria")+'</span><span class="product-meta">'+moneyValue(price)+' <span>·</span> '+esc(stock)+'</span></div><button type="button" class="btn light product-edit-toggle" aria-expanded="false">Editar</button></div><div class="product-editor hidden"><div class="product-main-fields"><div><label>Categoria</label><select class="field category" aria-label="Categoria do produto"><option value="Flores" '+(p.category==="Flores"?"selected":"")+'>Flores</option><option value="Flores especiais" '+(p.category==="Flores especiais"?"selected":"")+'>Flores especiais</option><option value="Buquês" '+(p.category==="Buquês"?"selected":"")+'>Buquês</option><option value="Adicionais" '+(p.category==="Adicionais"?"selected":"")+'>Adicionais</option><option value="Pelúcias" '+(p.category==="Pelúcias"?"selected":"")+'>Pelúcias</option><option value="Vasinhos 🪴" '+(p.category==="Vasinhos 🪴"?"selected":"")+'>Vasinhos 🪴</option><option value="Chaveiros 🗝️" '+(p.category==="Chaveiros 🗝️"?"selected":"")+'>Chaveiros 🗝️</option></select><label>Nome do produto</label><input class="field name" value="'+esc(p.name)+'" aria-label="Nome do produto"><label>Descrição do produto</label><textarea class="field description" rows="3" maxlength="1200" placeholder="Detalhes, tamanho, cores, personalização...">'+esc(p.description||"")+'</textarea></div><div class="pricebox"><label>Ordem no catálogo</label><input class="field sort-order" type="number" min="0" step="1" value="'+(Number.isInteger(Number(p.sort_order))?Number(p.sort_order):0)+'"><label>Estoque disponível <span class="muted">(vazio = sem controle)</span></label><input class="field stock" type="number" min="0" step="1" value="'+(p.stock_quantity??"")+'" placeholder="Sem controle de estoque"><div class="muted stock-hint">'+(p.stock_quantity===null||p.stock_quantity===undefined?'Estoque não controlado':Number(p.stock_quantity)===0?'Esgotado':Number(p.stock_quantity)<=getStockAlertThreshold()?'Estoque baixo: '+p.stock_quantity+' unidade(s)':'Em estoque: '+p.stock_quantity+' unidade(s)')+'</div><label>Preço (R$)</label><input class="field price" type="number" min="0" step=".01" value="'+(p.price??"")+'" placeholder="Sem preço"><label class="tag"><input class="promo" type="checkbox" '+(p.promo_active?"checked":"")+'> Em promoção</label><label>Preço promocional</label><input class="field promoPrice" type="number" min="0" step=".01" value="'+(p.promo_price??"")+'" placeholder="Com desconto"></div><div class="actions"><label class="tag"><input class="active" type="checkbox" '+(p.active?"checked":"")+'> Exibir no catálogo</label><label class="tag"><input class="available" type="checkbox" '+(p.available!==false?"checked":"")+'> Disponível para encomenda</label>'+(p.category==="Buquês"?'<label class="tag"><input class="bouquet-color" type="checkbox" '+(p.allow_bouquet_color_choice?"checked":"")+'> Permitir escolha de cores do buquê</label>':"")+'<label class="tag"><input class="featured" type="checkbox" '+(p.featured?"checked":"")+'> Exibir em Produtos em destaque</label><label class="btn light product-photo-label">Trocar foto<input class="photo hidden" type="file" accept="image/png,image/jpeg,image/webp"></label><button class="btn save" type="button">Salvar alterações</button><button type="button" class="btn light product-details-toggle" aria-expanded="false">Ver ficha completa</button><button type="button" class="btn danger product-delete">Excluir permanentemente</button><button type="button" class="btn light product-cancel-edit">Fechar edição</button></div></div><div class="product-detail hidden" data-detail-for="'+p.id+'"></div></div></article>';
 }).join(""):'<div class="product-empty">Nenhum produto encontrado com essa busca ou categoria.</div>';
}

function renderProductDetail(productId,box){
 const p=products.find(x=>String(x.id)===String(productId));if(!p||!box)return;
 const orders=(window.gfOrdersCache||[]).filter(o=>o.status!=="cancelado"),matches=[];
 orders.forEach(o=>(Array.isArray(o.items)?o.items:[]).forEach(item=>{
  const byId=item.product_id!=null&&String(item.product_id)===String(p.id);
  const byName=String(item.name||"").trim().toLocaleLowerCase("pt-BR")===String(p.name||"").trim().toLocaleLowerCase("pt-BR");
  if(byId||byName){const qty=Math.max(0,Number(item.quantity)||0),price=item.unit_price===null||item.unit_price===undefined||item.unit_price===""?null:Number(item.unit_price);matches.push({order:o,qty,revenue:price!==null&&Number.isFinite(price)&&price>=0?qty*price:null});}
 }));
 const units=matches.reduce((n,x)=>n+x.qty,0),revenue=matches.reduce((n,x)=>n+(x.revenue??0),0),known=matches.filter(x=>x.revenue!==null).length;
 const movements=stockMovementsCache.filter(x=>String(x.product_id||"")===String(p.id)).slice(0,10);
 const stock=p.stock_quantity===null||p.stock_quantity===undefined?"Não controlado":Number(p.stock_quantity)===0?"Esgotado":Number(p.stock_quantity)+" unidade(s)";
 const price=p.promo_active&&p.promo_price!=null?Number(p.promo_price):Number(p.price);
 const fmtDate=v=>v?new Date(v).toLocaleString("pt-BR"):"—";
 const movementLabels={entrada:"Entrada",saida:"Saída",ajuste:"Ajuste",cadastro:"Estoque inicial",exclusao:"Produto excluído"};
 box.innerHTML="<div style='display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap'><h3 style='margin:0;color:var(--green)'>Ficha de "+esc(p.name)+"</h3><button type='button' class='btn light product-details-close'>Fechar ficha</button></div><div class='dashboard-grid' style='margin:12px 0'><div class='dashboard-stat'><span>Estoque atual</span><strong>"+esc(stock)+"</strong></div><div class='dashboard-stat'><span>Unidades vendidas</span><strong>"+units+"</strong></div><div class='dashboard-stat'><span>Pedidos com o produto</span><strong>"+matches.length+"</strong></div><div class='dashboard-stat'><span>Faturamento estimado</span><strong>"+moneyAdmin(revenue)+"</strong></div></div><p class='muted'>Categoria: "+esc(p.category||"—")+" · Preço atual: "+(Number.isFinite(price)?moneyAdmin(price):"Não definido")+(p.promo_active?" · Promoção ativa":"")+"</p><h4 style='margin:16px 0 8px'>Movimentações de estoque recentes</h4>"+(movements.length?"<div style='overflow-x:auto'><table class='finance-product-table' style='width:100%'><thead><tr><th>Data</th><th>Movimento</th><th>Variação</th><th>Saldo</th></tr></thead><tbody>"+movements.map(x=>"<tr><td>"+esc(fmtDate(x.created_at))+"</td><td>"+esc(movementLabels[x.movement_type]||"Ajuste")+"</td><td>"+((Number(x.quantity_delta)>0?"+":"")+(Number(x.quantity_delta)||0))+" un.</td><td>"+(x.new_quantity==null?"—":Number(x.new_quantity)+" un.")+"</td></tr>").join("")+"</tbody></table></div><p class='muted'>Até 10 movimentações mais recentes carregadas.</p>":"<p class='muted'>Nenhuma movimentação encontrada para este produto.</p>")+"<h4 style='margin:16px 0 8px'>Vendas registradas</h4>"+(matches.length?matches.slice().sort((a,b)=>String(b.order.created_at||"").localeCompare(String(a.order.created_at||""))).slice(0,8).map(x=>"<div style='padding:8px 0;border-bottom:1px solid var(--line,#ddd)'><b>Pedido #"+esc(x.order.order_number||x.order.id)+"</b> · "+esc(fmtDate(x.order.created_at))+"<br><span class='muted'>"+x.qty+" unidade(s) · "+(x.revenue===null?"valor não registrado":moneyAdmin(x.revenue))+"</span></div>").join("")+"<p class='muted'>Exibindo até 8 pedidos. "+(known<matches.length?"Alguns itens não possuem preço registrado. ":"")+"Faturamento é estimado e não representa lucro.</p>":"<p class='muted'>Nenhuma venda encontrada nos pedidos carregados.</p>");
}

const orderStatuses=[["recebido","Recebido — aguardando confirmação"],["em_producao","Em produção — confirmado"],["pronto","Pronto para retirada/entrega"],["entregue","Entregue"],["cancelado","Cancelado"]];
function renderFinancialInsights(data,events){
 const all=(Array.isArray(data)?data:[]).filter(o=>o.status!=="cancelado");
 const evs=(Array.isArray(events)?events:[]).filter(e=>e.event_type==="pagamento");
 const monthInput=$("reportMonth"),chosen=monthInput&&monthInput.value?monthInput.value:(()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")})();
 const [yy,mm]=chosen.split("-").map(Number),start=new Date(yy,mm-1,1),end=new Date(yy,mm,1);
 const monthOrders=all.filter(o=>{const d=new Date(o.created_at);return d>=start&&d<end;});
 const receivedEvents=evs.filter(e=>{const d=new Date(e.created_at);return d>=start&&d<end;});
 const received=evs.length?receivedEvents.reduce((n,e)=>n+Math.max(0,Number(e.amount_delta)||0),0):monthOrders.reduce((n,o)=>{const d=o.payment_received_at?new Date(o.payment_received_at):null;return n+(d&&d>=start&&d<end?Math.max(0,Number(o.amount_received)||0):0)},0);
 const sales=monthOrders.reduce((n,o)=>n+Math.max(0,Number(o.partial_total)||0),0);
 const avg=monthOrders.length?sales/monthOrders.length:0;
 $("financeKpis").innerHTML="<div class='finance-kpi'><span>Recebido no mês selecionado</span><strong>"+moneyAdmin(received)+"</strong></div><div class='finance-kpi'><span>Valor dos pedidos no mês</span><strong>"+moneyAdmin(sales)+"</strong></div><div class='finance-kpi'><span>Ticket médio por pedido</span><strong>"+moneyAdmin(avg)+"</strong></div>";
 const trend=[];for(let n=5;n>=0;n--){const d=new Date(yy,mm-1-n,1),a=new Date(d.getFullYear(),d.getMonth(),1),b=new Date(d.getFullYear(),d.getMonth()+1,1);const monthEvents=evs.filter(e=>{const x=new Date(e.created_at);return x>=a&&x<b;});const value=evs.length?monthEvents.reduce((sum,e)=>sum+Math.max(0,Number(e.amount_delta)||0),0):all.reduce((sum,o)=>{const x=o.payment_received_at?new Date(o.payment_received_at):null;return sum+(x&&x>=a&&x<b?Math.max(0,Number(o.amount_received)||0):0)},0);trend.push({label:d.toLocaleDateString("pt-BR",{month:"short"}),value});}
 const max=Math.max(1,...trend.map(x=>x.value));
 $("financeTrend").innerHTML=trend.map(x=>"<div class='finance-bar-row'><span>"+x.label+"</span><div class='finance-bar-track'><div class='finance-bar-fill' style='width:"+(x.value/max*100).toFixed(1)+"%'></div></div><b style='text-align:right'>"+moneyAdmin(x.value)+"</b></div>").join("");
 const products={};monthOrders.forEach(o=>(Array.isArray(o.items)?o.items:[]).forEach(item=>{const name=String(item.name||"Produto sem nome"),qty=Math.max(0,Number(item.quantity)||0),unit=Number(item.unit_price)||0;if(!products[name])products[name]={qty:0,revenue:0};products[name].qty+=qty;products[name].revenue+=qty*unit;}));
 const rows=Object.entries(products).sort((a,b)=>b[1].revenue-a[1].revenue).slice(0,5);
 $("financeProducts").innerHTML=rows.length?"<table class='finance-product-table'><thead><tr><th>Produto</th><th>Unidades</th><th>Faturamento estimado</th></tr></thead><tbody>"+rows.map(([name,v])=>"<tr><td>"+esc(name)+"</td><td>"+v.qty+"</td><td>"+moneyAdmin(v.revenue)+"</td></tr>").join("")+"</tbody></table>":"<p class='dashboard-empty'>Ainda não há itens com valores registrados neste mês.</p>";
}
function renderProductPerformance(data){
 const box=$("productPerformanceTable"),kpis=$("productPerformanceKpis");if(!box||!kpis)return;
 const selected=$("reportMonth")?.value||(()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")})();
 const [year,month]=selected.split("-").map(Number),period=$("productPerformancePeriod")?.value||"month";
 const start=period==="month"?new Date(year,month-1,1):period==="quarter"?new Date(year,month-3,1):period==="year"?new Date(year,0,1):null;
 const end=period==="year"?new Date(year+1,0,1):new Date(year,month,1);
 const label=period==="month"?new Date(year,month-1,1).toLocaleDateString("pt-BR",{month:"long",year:"numeric"}):period==="quarter"?"3 meses até "+new Date(year,month-1,1).toLocaleDateString("pt-BR",{month:"long",year:"numeric"}):period==="year"?String(year):"Todo o histórico carregado";
 const orders=(Array.isArray(data)?data:[]).filter(o=>o.status!=="cancelado"&&(!start||new Date(o.created_at)>=start)&&(!end||new Date(o.created_at)<end));
 const stats=new Map(),catalog=Array.isArray(products)?products:[];
 const byId=new Map(catalog.map(p=>[String(p.id),p]));
 const byName=new Map(catalog.map(p=>[String(p.name||"").trim().toLocaleLowerCase("pt-BR"),p]));
 const keyFor=item=>{const id=item.product_id!=null?String(item.product_id):"",p=id?byId.get(id):byName.get(String(item.name||"").trim().toLocaleLowerCase("pt-BR"));return p?"product:"+p.id:"name:"+String(item.name||"Produto sem nome").trim().toLocaleLowerCase("pt-BR");};
 catalog.forEach(p=>stats.set("product:"+p.id,{name:p.name||"Produto sem nome",category:p.category||"—",qty:0,orders:0,revenue:0}));
 orders.forEach(o=>{const seen=new Set();(Array.isArray(o.items)?o.items:[]).forEach(item=>{const qty=Math.max(0,Number(item.quantity)||0);if(!qty)return;const key=keyFor(item),p=item.product_id!=null?byId.get(String(item.product_id)):byName.get(String(item.name||"").trim().toLocaleLowerCase("pt-BR"));if(!stats.has(key))stats.set(key,{name:String(item.name||p?.name||"Produto sem nome"),category:String(item.category||p?.category||"—"),qty:0,orders:0,revenue:0});const s=stats.get(key);s.qty+=qty;if(!seen.has(key)){s.orders++;seen.add(key);}const price=item.unit_price===null||item.unit_price===undefined||item.unit_price===""?null:Number(item.unit_price);if(price!==null&&Number.isFinite(price)&&price>=0)s.revenue+=qty*price;});});
 const rows=[...stats.values()].sort((a,b)=>b.qty-a.qty||b.revenue-a.revenue||a.name.localeCompare(b.name,"pt-BR")),sold=rows.filter(x=>x.qty>0),units=sold.reduce((n,x)=>n+x.qty,0),revenue=sold.reduce((n,x)=>n+x.revenue,0),best=sold[0],byRevenue=[...sold].sort((a,b)=>b.revenue-a.revenue),categories=new Map();
 sold.forEach(x=>{const key=x.category||"Sem categoria",v=categories.get(key)||{qty:0,revenue:0,products:0};v.qty+=x.qty;v.revenue+=x.revenue;v.products++;categories.set(key,v);});
 const categoryRows=[...categories.entries()].sort((a,b)=>b[1].revenue-a[1].revenue);
 const noSales=rows.filter(x=>x.qty===0);
 kpis.innerHTML="<div class='dashboard-stat'><span>Unidades vendidas</span><strong>"+units+"</strong></div><div class='dashboard-stat'><span>Produtos com vendas</span><strong>"+sold.length+"</strong></div><div class='dashboard-stat'><span>Faturamento estimado</span><strong>"+moneyAdmin(revenue)+"</strong></div><div class='dashboard-stat'><span>Pedidos no período</span><strong>"+orders.length+"</strong></div><div class='dashboard-stat'><span>Produtos sem vendas</span><strong>"+noSales.length+"</strong></div><div class='dashboard-stat'><span>Ticket por unidade</span><strong>"+moneyAdmin(units?revenue/units:0)+"</strong></div>";
 const top=best?"<p class='muted' style='margin:4px 0 10px'>Mais vendido: <b>"+esc(best.name)+"</b> · "+best.qty+" unidade(s)</p>":"";
 const categoryHtml=categoryRows.length?"<h3 style='margin:18px 0 8px;color:var(--green)'>Desempenho por categoria</h3><div style='overflow-x:auto'><table class='finance-product-table'><thead><tr><th>Categoria</th><th>Produtos vendidos</th><th>Unidades</th><th>Faturamento estimado</th></tr></thead><tbody>"+categoryRows.map(([name,v])=>"<tr><td>"+esc(name)+"</td><td>"+v.products+"</td><td>"+v.qty+"</td><td>"+moneyAdmin(v.revenue)+"</td></tr>").join("")+"</tbody></table></div>":"";
 const revenueHtml=byRevenue.length?"<h3 style='margin:18px 0 8px;color:var(--green)'>Ranking por faturamento</h3><div style='overflow-x:auto'><table class='finance-product-table'><thead><tr><th>Produto</th><th>Unidades</th><th>Faturamento estimado</th></tr></thead><tbody>"+byRevenue.slice(0,5).map(x=>"<tr><td>"+esc(x.name)+"</td><td>"+x.qty+"</td><td>"+moneyAdmin(x.revenue)+"</td></tr>").join("")+"</tbody></table></div>":"";
 box.innerHTML=top+(rows.length?"<h3 style='margin:12px 0 8px;color:var(--green)'>Ranking por quantidade vendida</h3><div style='overflow-x:auto'><table class='finance-product-table'><thead><tr><th>Produto</th><th>Categoria</th><th>Unidades</th><th>Pedidos</th><th>Faturamento estimado</th></tr></thead><tbody>"+rows.map(x=>"<tr><td>"+esc(x.name)+"</td><td>"+esc(x.category)+"</td><td>"+x.qty+"</td><td>"+x.orders+"</td><td>"+moneyAdmin(x.revenue)+"</td></tr>").join("")+"</tbody></table></div>":"<p class='dashboard-empty'>Nenhum produto cadastrado ou vendido neste período.</p>")+categoryHtml+revenueHtml+(noSales.length?"<h3 style='margin:18px 0 8px;color:var(--green)'>Sem vendas no período</h3><p class='muted'>"+noSales.map(x=>esc(x.name)).join(" · ")+"</p>":"")+"<p class='muted' style='margin-top:8px'>Período: "+esc(label)+". Faturamento é estimado com base nos preços salvos nos itens dos pedidos; não representa lucro. Produtos sem vendas aparecem para ajudar na revisão do catálogo.</p>";
}
function renderSmartAlerts(orders,customers){
 const box=$("smartAlertsList");if(!box)return;
 const now=new Date(),today=new Date(now.getFullYear(),now.getMonth(),now.getDate()),todayKey=today.getFullYear()+"-"+String(today.getMonth()+1).padStart(2,"0")+"-"+String(today.getDate()).padStart(2,"0");
 const dayDiff=key=>Math.round((new Date(String(key).slice(0,10)+"T12:00:00")-new Date(todayKey+"T12:00:00"))/86400000);
 const active=(orders||[]).filter(o=>o.status!=="cancelado"&&o.status!=="entregue");
 const overdue=active.filter(o=>o.delivery_date&&dayDiff(o.delivery_date)<0).sort((a,b)=>String(a.delivery_date).localeCompare(String(b.delivery_date)));
 const dueToday=active.filter(o=>o.delivery_date&&dayDiff(o.delivery_date)===0);
 const dueSoon=active.filter(o=>o.delivery_date&&dayDiff(o.delivery_date)>0&&dayDiff(o.delivery_date)<=3).sort((a,b)=>String(a.delivery_date).localeCompare(String(b.delivery_date)));
 const birthdayList=(customers||[]).filter(c=>c.profile&&c.profile.birthday).map(c=>{const b=String(c.profile.birthday).slice(5,10),base=new Date(today.getFullYear()+"-"+b+"T12:00:00");let delta=Math.round((base-today)/86400000);if(delta<0){const next=new Date(today.getFullYear()+1+"-"+b+"T12:00:00");delta=Math.round((next-today)/86400000);}return{customer:c,days:delta};}).filter(x=>x.days<=7).sort((a,b)=>a.days-b.days);
 const total=overdue.length+dueToday.length+dueSoon.length+birthdayList.length;
 const section=(title,items,kind,detail)=>items.length?"<div style='margin:12px 0'><b style='font-size:13px'>"+title+" ("+items.length+")</b>"+items.map(o=>"<button type='button' class='smart-alert-order' data-order='"+esc(o.order_number)+"' style='display:flex;width:100%;justify-content:space-between;align-items:center;gap:8px;text-align:left;border:1px solid var(--line);border-radius:9px;background:#fff;padding:10px;margin-top:6px;color:var(--ink)'><span style='min-width:0'><b>#"+esc(o.order_number)+" · "+esc(o.customer_name)+"</b><br><small class='muted'>"+detail(o)+"</small></span><span style='font-size:12px;font-weight:bold;white-space:nowrap'>Abrir pedido →</span></button>").join("")+"</div>":"";
 let html="";
 html+=section("Entregas atrasadas",overdue,"late",o=>"Atrasada desde "+new Date(o.delivery_date+"T12:00:00").toLocaleDateString("pt-BR"));
 html+=section("Entregas para hoje",dueToday,"today",o=>"Hoje"+(o.delivery_time?" · "+String(o.delivery_time).slice(0,5):""));
 html+=section("Próximas entregas (3 dias)",dueSoon,"soon",o=>new Date(o.delivery_date+"T12:00:00").toLocaleDateString("pt-BR")+(o.delivery_time?" · "+String(o.delivery_time).slice(0,5):""));
 if(birthdayList.length){html+="<div style='margin:12px 0'><b style='font-size:13px'>Aniversários nos próximos 7 dias ("+birthdayList.length+")</b>"+birthdayList.map(x=>"<div style='padding:9px 10px;margin-top:6px;border:1px solid var(--line);border-radius:9px;background:#fff'><b>🎂 "+esc(x.customer.name)+"</b><br><small class='muted'>"+(x.days===0?"Aniversário hoje":x.days===1?"Amanhã":"Em "+x.days+" dias")+" · "+esc(x.customer.phone)+"</small></div>").join("")+"</div>";}
 box.innerHTML=total?html:"<div style='padding:12px;border-radius:10px;background:#edf3e8;color:#526447;font-size:13px'>Tudo em dia! Não há entregas atrasadas ou próximas nem aniversários cadastrados para os próximos 7 dias. 🌻</div>";
 box.querySelectorAll(".smart-alert-order").forEach(btn=>btn.addEventListener("click",()=>{const search=$("orderSearch");if(search){search.value=btn.dataset.order;search.dispatchEvent(new Event("input",{bubbles:true}));}const navBtn=document.querySelector('#adminNav button[data-panel="pedidos"]');if(navBtn)navBtn.click();}));
}

function renderOrderDashboard(data,events){
 const allOrders=Array.isArray(data)?data:[];
 const orders=allOrders.filter(o=>o.status!=="cancelado");
 const pending=orders.filter(o=>!["entregue","cancelado"].includes(o.status)).length;
 const delivered=orders.filter(o=>o.status==="entregue");
 const revenue=orders.reduce((sum,o)=>sum+Number(o.amount_received||0),0);
 const paymentPending=orders.filter(o=>o.payment_status==="pendente").length;
 const now=new Date(),monthStart=new Date(now.getFullYear(),now.getMonth(),1);
 const monthOrders=orders.filter(o=>new Date(o.created_at)>=monthStart);
 const monthValue=monthOrders.reduce((sum,o)=>sum+Number(o.partial_total||0),0);
 $("metricOrders").textContent=orders.length;
 $("metricPending").textContent=pending;
 $("metricDelivered").textContent=delivered.length;
 $("metricRevenue").textContent=moneyAdmin(revenue);
 $("metricPaymentPending").textContent=paymentPending;
 $("metricMonth").innerHTML="<b>"+monthOrders.length+"</b> pedidos registrados neste mês<br><b>"+moneyAdmin(monthValue)+"</b> em valores parciais de pedidos não cancelados";
 const popular={};
 orders.filter(o=>o.status!=="cancelado").forEach(o=>(Array.isArray(o.items)?o.items:[]).forEach(item=>{const name=String(item.name||"Produto sem nome");popular[name]=(popular[name]||0)+Math.max(0,Number(item.quantity)||0);}));
 const ranked=Object.entries(popular).sort((a,b)=>b[1]-a[1]).slice(0,5);
 $("popularProducts").innerHTML=ranked.length?ranked.map((x,i)=>"<li><span>"+(i+1)+". "+esc(x[0])+"</span><b>"+x[1]+" un.</b></li>").join(""):"<li class=dashboard-empty>Ainda não há produtos vendidos.</li>";
 $("dashboardUpdated").textContent="Atualizado em "+now.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});
 window.gfOrdersCache=allOrders;
 window.gfOrderEvents=Array.isArray(events)?events:[];
 renderAgenda(allOrders);
 renderSmartAlerts(allOrders,typeof crmCustomers!=="undefined"?crmCustomers:[]);
 const reportMonth=$("reportMonth");
 if(reportMonth&&!reportMonth.value)reportMonth.value=now.getFullYear()+"-"+String(now.getMonth()+1).padStart(2,"0");
 renderMonthlyReport(allOrders,window.gfOrderEvents);
 renderFinancialInsights(allOrders,window.gfOrderEvents);
 renderProductPerformance(allOrders);
  renderNotifications();
}

function exportMonthlyReport(){
 const input=$("reportMonth");if(!input||!input.value)return;
 const parts=input.value.split("-"),year=Number(parts[0]),month=Number(parts[1]);
 const start=new Date(year,month-1,1),end=new Date(year,month,1);
 const all=window.gfOrdersCache||[];
 const orders=all.filter(o=>o.status!=="cancelado").filter(o=>{const d=new Date(o.created_at);return d>=start&&d<end;});
 const events=(window.gfOrderEvents||[]).filter(ev=>ev.event_type==="pagamento"&&new Date(ev.created_at)>=start&&new Date(ev.created_at)<end);
 const received=events.reduce((sum,ev)=>sum+Math.max(0,Number(ev.amount_delta)||0),0);
 const pending=orders.filter(o=>o.payment_status!=="pago").length;
 const outstanding=orders.reduce((sum,o)=>sum+Math.max(0,Number(o.partial_total||0)-Number(o.amount_received||0)),0);
 const delivered=orders.filter(o=>o.status==="entregue").length;
 const money=v=>"R$ "+Number(v||0).toFixed(2).replace(".",",");
 const safe=v=>esc(String(v===null||v===undefined?"":v));
 const statusLabels={recebido:"Recebido",em_producao:"Em produção",pronto:"Pronto",entregue:"Entregue",cancelado:"Cancelado"};
 const paymentLabels={pendente:"Pendente",parcial:"Parcial",pago:"Pago"};
 const productCounts={};
 orders.forEach(o=>(Array.isArray(o.items)?o.items:[]).forEach(item=>{const name=String(item.name||"Produto");productCounts[name]=(productCounts[name]||0)+Math.max(0,Number(item.quantity)||0);}));
 const productRows=Object.entries(productCounts).sort((a,b)=>b[1]-a[1]).slice(0,8).map(x=>"<tr><td>"+safe(x[0])+"</td><td class='num'>"+x[1]+"</td></tr>").join("")||"<tr><td colspan='2'>Nenhum produto registrado.</td></tr>";
 const orderRows=orders.map(o=>"<tr><td>#"+safe(o.order_number)+"</td><td>"+safe(new Date(o.created_at).toLocaleDateString("pt-BR"))+"</td><td>"+safe(o.customer_name)+"</td><td>"+safe(statusLabels[o.status]||o.status)+"</td><td>"+safe(paymentLabels[o.payment_status]||"Pendente")+"</td><td class='num'>"+money(o.partial_total)+"</td><td class='num'>"+money(o.amount_received)+"</td></tr>").join("")||"<tr><td colspan='7'>Nenhum pedido neste mês.</td></tr>";
 const eventRows=events.map(ev=>{const o=all.find(item=>item.id===ev.order_id);return "<tr><td>"+safe(new Date(ev.created_at).toLocaleString("pt-BR"))+"</td><td>"+(o?"#"+safe(o.order_number):"—")+"</td><td>"+safe(o?o.customer_name:"")+"</td><td>"+safe(ev.description)+"</td><td class='num'>"+money(ev.amount_delta)+"</td></tr>";}).join("")||"<tr><td colspan='5'>Nenhum recebimento registrado neste mês.</td></tr>";
 const monthName=new Date(year,month-1,1).toLocaleDateString("pt-BR",{month:"long",year:"numeric"});
 const w=window.open("","_blank");
 if(!w){alert("O navegador bloqueou a janela do comprovante. Permita janelas pop-up para este site e tente novamente.");return;}
 const html="<!doctype html><html lang='pt-BR'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><title>Relatório financeiro - Giirassol Flores</title><style>@page{size:A4;margin:16mm}*{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#344333;margin:0;font-size:12px}.paper{max-width:780px;margin:0 auto}.head{text-align:center;border-bottom:2px solid #e8dfce;padding-bottom:16px}.brand{font-family:Georgia,serif;font-size:27px;color:#71835b}.sun{font-size:20px;margin:5px}.subtitle{font-size:17px;font-weight:bold;letter-spacing:1px;margin-top:8px}.period{text-transform:capitalize;color:#777;margin-top:5px}.tag{display:inline-block;margin-top:10px;padding:6px 12px;border-radius:20px;background:#f5ecd8;color:#63784f;font-weight:bold}.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:9px;margin:18px 0}.stat{border:1px solid #e8dfce;border-radius:9px;padding:11px}.stat span{display:block;color:#777;font-size:10px;margin-bottom:6px}.stat b{font-size:16px;color:#63784f}.section{margin-top:18px}.section h2{font: bold 15px Georgia,serif;border-bottom:1px solid #e8dfce;padding-bottom:7px;color:#63784f}table{width:100%;border-collapse:collapse;margin-top:8px}th,td{text-align:left;padding:7px 6px;border-bottom:1px solid #eee;font-size:10px;vertical-align:top}th{background:#faf6ee;color:#526447}.num{text-align:right;white-space:nowrap}.summary{border:1px solid #e8dfce;border-radius:9px;padding:12px;margin-top:12px}.summary div{display:flex;justify-content:space-between;padding:5px 0}.summary strong{color:#63784f}.foot{border-top:1px solid #e8dfce;margin-top:22px;padding-top:10px;color:#777;font-size:9px;line-height:1.5}.actions{text-align:center;margin:18px}.actions button{border:0;background:#14543a;color:#fff;border-radius:7px;padding:11px 18px;font-weight:bold}@media print{.actions{display:none}body{print-color-adjust:exact;-webkit-print-color-adjust:exact}.paper{max-width:none}}@media(max-width:600px){.stats{grid-template-columns:repeat(2,1fr)}body{font-size:11px}}</style></head><body><main class='paper'><header class='head'><div class='brand'>Giirassol Flores</div><div class='sun'>🌻</div><div class='subtitle'>RELATÓRIO FINANCEIRO MENSAL</div><div class='period'>"+safe(monthName)+"</div><span class='tag'>Documento de controle interno</span></header><section class='stats'><div class='stat'><span>Pedidos registrados</span><b>"+orders.length+"</b></div><div class='stat'><span>Pedidos entregues</span><b>"+delivered+"</b></div><div class='stat'><span>Recebido no mês</span><b>"+money(received)+"</b></div><div class='stat'><span>Pagamentos pendentes</span><b>"+pending+"</b></div></section><section class='section'><h2>Resumo financeiro</h2><div class='summary'><div><span>Total efetivamente recebido no mês</span><strong>"+money(received)+"</strong></div><div><span>Saldo parcial a receber dos pedidos do mês</span><strong>"+money(outstanding)+"</strong></div><div><span>Pedidos cancelados</span><strong>Desconsiderados</strong></div></div></section><section class='section'><h2>Pedidos do período</h2><table><thead><tr><th>Pedido</th><th>Data</th><th>Cliente</th><th>Status</th><th>Pagamento</th><th class='num'>Valor parcial</th><th class='num'>Recebido acumulado</th></tr></thead><tbody>"+orderRows+"</tbody></table></section><section class='section'><h2>Histórico de recebimentos no mês</h2><table><thead><tr><th>Data</th><th>Pedido</th><th>Cliente</th><th>Registro</th><th class='num'>Valor recebido</th></tr></thead><tbody>"+eventRows+"</tbody></table></section><section class='section'><h2>Produtos mais pedidos</h2><table><thead><tr><th>Produto</th><th class='num'>Quantidade</th></tr></thead><tbody>"+productRows+"</tbody></table></section><footer class='foot'>Emitido em "+safe(new Date().toLocaleString("pt-BR"))+". Documento interno para controle da Giirassol Flores. Este relatório não substitui comprovantes bancários individuais, notas fiscais ou recibos de pagamento.</footer><div class='actions'><button onclick='window.print()'>Imprimir / Salvar como PDF</button></div></main><scr"+"ipt>window.addEventListener('load',()=>setTimeout(()=>window.print(),350));</scr"+"ipt></body></html>";
 w.document.open();w.document.write(html);w.document.close();
}

function renderMonthlyReport(data,events){
 const input=$("reportMonth");if(!input||!input.value)return;
 const [year,month]=input.value.split("-").map(Number);
 if(!year||!month)return;
 const start=new Date(year,month-1,1),end=new Date(year,month,1);
 const valid=(Array.isArray(data)?data:[]).filter(o=>o.status!=="cancelado");
 const orders=valid.filter(o=>{const d=new Date(o.created_at);return d>=start&&d<end;});
 const monthEvents=(Array.isArray(events)?events:[]).filter(ev=>ev.event_type==="pagamento"&&new Date(ev.created_at)>=start&&new Date(ev.created_at)<end);
 const received=monthEvents.reduce((sum,ev)=>sum+Math.max(0,Number(ev.amount_delta)||0),0);
 const delivered=orders.filter(o=>o.status==="entregue").length;
 const pending=orders.filter(o=>o.payment_status!=="pago").length;
 const partialDue=orders.reduce((sum,o)=>sum+Math.max(0,Number(o.partial_total||0)-Number(o.amount_received||0)),0);
 $("reportOrders").textContent=orders.length;
 $("reportDelivered").textContent=delivered;
 $("reportReceived").textContent=moneyAdmin(received);
 $("reportPending").textContent=pending;
 const popular={};
 orders.forEach(o=>(Array.isArray(o.items)?o.items:[]).forEach(item=>{const name=String(item.name||"Produto sem nome");popular[name]=(popular[name]||0)+Math.max(0,Number(item.quantity)||0);}));
 const ranked=Object.entries(popular).sort((a,b)=>b[1]-a[1]).slice(0,5);
 $("reportProducts").innerHTML=ranked.length?ranked.map((x,i)=>"<li><span>"+(i+1)+". "+esc(x[0])+"</span><b>"+x[1]+" un.</b></li>").join(""):"<li class=dashboard-empty>Nenhum produto registrado neste mês.</li>";
 $("reportFinance").innerHTML="<b>"+moneyAdmin(received)+"</b> recebidos durante o mês<br><b>"+moneyAdmin(partialDue)+"</b> saldo parcial a receber dos pedidos do mês";
}
document.addEventListener("change",e=>{if(e.target&&e.target.id==="reportMonth"){renderMonthlyReport(window.gfOrdersCache||[],window.gfOrderEvents||[]);renderFinancialInsights(window.gfOrdersCache||[],window.gfOrderEvents||[]);renderProductPerformance(window.gfOrdersCache||[]);}});
document.addEventListener("click",e=>{if(e.target&&e.target.id==="exportMonthlyReport")exportMonthlyReport();});
document.addEventListener("change",e=>{if(e.target&&e.target.id==="productPerformancePeriod")renderProductPerformance(window.gfOrdersCache||[]);});
document.addEventListener("click",e=>{if(e.target&&e.target.id==="refreshProductPerformance")renderProductPerformance(window.gfOrdersCache||[]);});
document.addEventListener("click",e=>{if(e.target&&e.target.id==="refreshSmartAlerts")renderSmartAlerts(window.gfOrdersCache||[],typeof crmCustomers!=="undefined"?crmCustomers:[]);});
function moneyAdmin(value){return "R$ "+Number(value||0).toFixed(2).replace(".",",");}
let gfAgendaMonth=new Date();gfAgendaMonth.setDate(1);
let gfAgendaSelected="";
function agendaDateLabel(key,options){return new Date(key+"T12:00:00").toLocaleDateString("pt-BR",options);}
function renderAgenda(orders){
 const box=$("agendaCalendar"),label=$("agendaMonthLabel"),upcoming=$("agendaUpcoming"),daily=$("agendaSelectedDay"),attention=$("agendaAttention");if(!box||!label||!daily||!attention)return;
 const data=(Array.isArray(orders)?orders:[]).filter(o=>o.status!=="cancelado"&&o.status!=="entregue");
 const year=gfAgendaMonth.getFullYear(),month=gfAgendaMonth.getMonth();
 const today=new Date(),todayKey=orderLocalDateKey(today),first=new Date(year,month,1),start=new Date(year,month,1-first.getDay()),days=[];
 const monthKey=orderLocalDateKey(first).slice(0,7);
 if(!gfAgendaSelected.startsWith(monthKey))gfAgendaSelected=todayKey.startsWith(monthKey)?todayKey:orderLocalDateKey(first);
 label.textContent=first.toLocaleDateString("pt-BR",{month:"long",year:"numeric"});
 const statusLabels={recebido:"Aguardando confirmação",em_producao:"Em produção",pronto:"Pronto"};
 const dateOf=o=>String(o.delivery_date||"").slice(0,10);
 const timed=o=>String(o.delivery_time||"").slice(0,5);
 const sorted=list=>[...list].sort((a,b)=>dateOf(a).localeCompare(dateOf(b))||(timed(a)||"99:99").localeCompare(timed(b)||"99:99"));
 const dated=data.filter(o=>/^\d{4}-\d{2}-\d{2}$/.test(dateOf(o)));
 const onDate=key=>sorted(dated.filter(o=>dateOf(o)===key));
 const todayCount=onDate(todayKey).length,overdue=sorted(dated.filter(o=>dateOf(o)<todayKey)),undated=data.filter(o=>!dated.includes(o));
 $("agendaTodayCount").textContent=String(todayCount);
 $("agendaLateCount").textContent=String(overdue.length);
 $("agendaUndatedCount").textContent=String(undated.length);
 function orderButton(o,withDate){
  const date=dateOf(o),late=date&&date<todayKey;
  const method=o.delivery_method==="Entrega em domicílio"?"Entrega":o.delivery_method==="Retirada na loja"?"Retirada":"Entrega/retirada";
  const status=statusLabels[o.status]||"Status a verificar",time=timed(o);
  return "<button type='button' class='agenda-appointment' data-agenda-order='"+esc(o.id)+"'><span class='agenda-appointment-main'><strong>#"+esc(o.order_number)+" · "+esc(o.customer_name||"Cliente")+"</strong><small>"+esc(method)+" · "+esc(status)+"</small></span><span class='agenda-appointment-time'>"+(withDate?(date?agendaDateLabel(date,{day:"2-digit",month:"2-digit",year:"numeric"}):"Sem data")+"<br>":"")+(time?esc(time):"Sem horário")+(late?"<br><span class='agenda-late-label'>Atrasado</span>":"")+"</span></button>";
 }
 for(let i=0;i<42;i++){
  const date=new Date(start);date.setDate(start.getDate()+i);const key=orderLocalDateKey(date),events=onDate(key);
  const late=key<todayKey&&events.length>0,selected=key===gfAgendaSelected,isToday=key===todayKey;
  const description=agendaDateLabel(key,{dateStyle:"full"})+", "+events.length+" compromisso(s)"+(late?", atrasado(s)":"");
  days.push("<button type='button' class='agenda-day agenda-day-button"+(date.getMonth()!==month?" other":"")+(isToday?" today":"")+(late?" late":"")+"' data-agenda-date='"+key+"' aria-pressed='"+selected+"' "+(isToday?"aria-current='date' ":"")+"aria-label='"+esc(description)+"'><span class='agenda-day-number'>"+date.getDate()+"</span>"+(events.length?"<span class='agenda-day-count' aria-hidden='true'>"+events.length+"</span>":"")+"</button>");
 }
 box.innerHTML=days.join("");
 const selected=onDate(gfAgendaSelected);
 daily.innerHTML="<h3>"+esc(agendaDateLabel(gfAgendaSelected,{weekday:"long",day:"numeric",month:"long",year:"numeric"}))+"</h3><p class='muted'>"+selected.length+" compromisso(s) · toque em um pedido para abrir a ficha.</p>"+(selected.length?selected.map(o=>orderButton(o,false)).join(""):"<p class='muted'>Nenhum compromisso para esta data.</p>");
 const end=new Date(today);end.setDate(today.getDate()+6);
 const next=sorted(dated.filter(o=>dateOf(o)>=todayKey&&dateOf(o)<=orderLocalDateKey(end)));
 upcoming.innerHTML="<h3>Próximos 7 dias</h3>"+(next.length?next.map(o=>orderButton(o,true)).join(""):"<p class='muted'>Nenhum compromisso nos próximos 7 dias.</p>");
 attention.innerHTML="<h3>Pedidos que precisam de atenção</h3><h4>Atrasados ("+overdue.length+")</h4>"+(overdue.length?overdue.map(o=>orderButton(o,true)).join(""):"<p class='muted'>Nenhum pedido atrasado.</p>")+"<h4>Sem data definida ("+undated.length+")</h4>"+(undated.length?undated.map(o=>orderButton(o,true)).join(""):"<p class='muted'>Todos os pedidos ativos têm data.</p>");
}
function openAgendaOrder(orderId){
 const card=document.querySelector(".order-admin-card[data-order-id='"+CSS.escape(String(orderId))+"']");
 if(!card)return;
 const nav=document.querySelector('#adminNav button[data-panel="pedidos"]');if(nav)nav.click();
 activeOrderQuickFilter="all";
 const search=$("orderSearch");if(search)search.value="";
 const status=$("orderStatusFilter");if(status)status.value="";
 const payment=$("orderPaymentFilter");if(payment)payment.value="";
 applyOrderFilters();
 const target=document.querySelector(".order-admin-card[data-order-id='"+CSS.escape(String(orderId))+"']");
 if(target){target.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"center"});target.style.outline="3px solid var(--green)";setTimeout(()=>target.style.outline="",2200);const details=target.querySelector(".order-full-details");if(details){details.open=true;details.querySelector("summary")?.focus({preventScroll:true});}}
}
$("agendaCalendar")?.addEventListener("click",e=>{
 const btn=e.target.closest("[data-agenda-date]");if(!btn)return;
 gfAgendaSelected=btn.dataset.agendaDate;gfAgendaMonth=new Date(gfAgendaSelected+"T12:00:00");gfAgendaMonth.setDate(1);
 renderAgenda(window.gfOrdersCache||[]);
 $("agendaCalendar").querySelector("[data-agenda-date='"+gfAgendaSelected+"']")?.focus({preventScroll:true});
});
["agendaUpcoming","agendaSelectedDay","agendaAttention"].forEach(id=>$(id)?.addEventListener("click",e=>{const btn=e.target.closest("[data-agenda-order]");if(btn)openAgendaOrder(btn.dataset.agendaOrder);}));
$("agendaToday").onclick=()=>{gfAgendaSelected=orderLocalDateKey();gfAgendaMonth=new Date();gfAgendaMonth.setDate(1);renderAgenda(window.gfOrdersCache||[]);};


$("agendaPrev").onclick=()=>{gfAgendaMonth=new Date(gfAgendaMonth.getFullYear(),gfAgendaMonth.getMonth()-1,1);renderAgenda(window.gfOrdersCache||[])};
$("agendaNext").onclick=()=>{gfAgendaMonth=new Date(gfAgendaMonth.getFullYear(),gfAgendaMonth.getMonth()+1,1);renderAgenda(window.gfOrdersCache||[])};

let activeOrderQuickFilter="all";
function orderLocalDateKey(date=new Date()){return date.getFullYear()+"-"+String(date.getMonth()+1).padStart(2,"0")+"-"+String(date.getDate()).padStart(2,"0");}
function applyOrderFilters(){
 const root=$("ordersAdminList");if(!root)return;
 const norm=v=>String(v||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("pt-BR");
 const q=norm($("orderSearch")?.value).trim();
 const st=$("orderStatusFilter")?.value||"",pay=$("orderPaymentFilter")?.value||"",sort=$("orderSort")?.value||"priority";
 const today=orderLocalDateKey(),cards=[...root.querySelectorAll(".order-admin-card")];
 const getPriority=card=>{const status=card.dataset.status||"",delivery=card.dataset.delivery||"",payment=card.dataset.payment||"pendente";if(status==="cancelado"||status==="entregue")return 9;if(delivery&&delivery<today)return 0;if(delivery===today)return 1;if(payment!=="pago")return 2;if(status==="em_producao")return 3;if(status==="pronto")return 4;return 5;};
 cards.forEach(card=>{
  const status=card.dataset.status||"",delivery=card.dataset.delivery||"",payment=card.dataset.payment||"pendente";
  const phone=String(card.dataset.customerPhone||"").replace(/\\D/g,"");
  const textMatch=!q||norm(card.textContent).includes(q)||phone.includes(q);
  const quick=activeOrderQuickFilter==="all"||(activeOrderQuickFilter==="overdue"&&delivery&&delivery<today&&!["entregue","cancelado"].includes(status))||(activeOrderQuickFilter==="today"&&delivery===today&&!["entregue","cancelado"].includes(status))||(activeOrderQuickFilter==="production"&&status==="em_producao")||(activeOrderQuickFilter==="payment"&&payment!=="pago"&&status!=="cancelado");
  card.hidden=!(textMatch&&quick&&(!st||status===st)&&(!pay||payment===pay));
 });
 const archived=root.querySelector(".archived-orders");
 const active=cards.filter(card=>!card.closest("#archivedOrdersList"));
 active.sort((a,b)=>{
  if(sort==="oldest")return (a.dataset.created||"").localeCompare(b.dataset.created||"");
  if(sort==="newest")return (b.dataset.created||"").localeCompare(a.dataset.created||"");
  if(sort==="delivery")return (a.dataset.delivery||"9999").localeCompare(b.dataset.delivery||"9999");
  return getPriority(a)-getPriority(b)||(a.dataset.delivery||"9999").localeCompare(b.dataset.delivery||"9999");
 });
 active.forEach(card=>root.insertBefore(card,archived));
 const visible=cards.filter(card=>!card.hidden).length;
 const count=$("orderFilterCount");if(count)count.textContent=visible+" de "+cards.length+" pedido(s) exibido(s) · prioridade considera atraso, prazo de hoje e pagamento.";
 document.querySelectorAll(".order-quick-filter").forEach(button=>button.classList.toggle("active",button.dataset.quickFilter===activeOrderQuickFilter));
}

async function loadOrders(){
 const box=$("ordersAdminList");if(!box)return false;
 const {data,error}=await db.from("orders").select("*").order("created_at",{ascending:false}).limit(1000);
 if(error){box.innerHTML="<p class='muted'>Não foi possível carregar pedidos: "+esc(error.message)+"</p>";$("dashboardUpdated").textContent="Falha ao atualizar os indicadores.";return false;}
 let orderEvents=[];
 try{
  const eventsResult=await db.from("order_events").select("order_id,event_type,description,created_at,amount_delta,amount_received").order("created_at",{ascending:false}).limit(3000);
  if(!eventsResult.error)orderEvents=eventsResult.data||[];
 }catch(eventsLoadError){console.warn("Não foi possível carregar o histórico dos pedidos:",eventsLoadError);}
 const eventMap={};
 orderEvents.forEach(ev=>(eventMap[ev.order_id]??=[]).push(ev));
 (data||[]).forEach(order=>{order._events=eventMap[order.id]||[];});
 renderOrderDashboard(data||[],orderEvents);
 const makeOrderCard=o=>{
  const items=Array.isArray(o.items)?o.items:[];
  const lines=items.map(x=>"<li>"+esc(x.quantity)+" × "+esc(x.name)+(x.unit_price!==null&&x.unit_price!==undefined?" — "+moneyAdmin(x.unit_price):" — valor a confirmar")+"</li>").join("");
  const orderPhone=String(o.customer_phone||"").replace(/[^0-9]/g,"");
  const orderItemsDetail=items.map(x=>"<tr><td style='padding:7px 5px;border-bottom:1px solid var(--line)'>"+esc(x.name)+"<small class='muted' style='display:block'>"+esc(x.category||"")+"</small></td><td style='padding:7px 5px;text-align:center;border-bottom:1px solid var(--line)'>"+esc(x.quantity)+"</td><td style='padding:7px 5px;text-align:right;border-bottom:1px solid var(--line)'>"+(x.unit_price!==null&&x.unit_price!==undefined?moneyAdmin(Number(x.unit_price)*Number(x.quantity||1)):"A confirmar")+"</td></tr>").join("");
  const colorDetail=o.color_preference?([...(Array.isArray(o.color_preference.tones)?o.color_preference.tones:[]),o.color_preference.custom||""].filter(Boolean).join(" · ")||"Não informada"):"Não informada";
  const detailCell=(label,value)=>"<div style='min-width:0;padding:8px 10px;background:var(--surface,#fff);border:1px solid var(--line);border-radius:9px'><small class='muted' style='display:block;margin-bottom:3px'>"+label+"</small><b style='overflow-wrap:anywhere'>"+(value||"Não informado")+"</b></div>";
  const paymentLabel=({pendente:"Pendente",parcial:"Parcial",pago:"Pago"})[o.payment_status||"pendente"]||o.payment_status||"Pendente";
  const orderDetailsHtml="<details class='order-full-details' style='margin:10px 0;padding:10px;border:1px solid var(--line);border-radius:11px;background:var(--surface,#fffdf8)'><summary style='cursor:pointer;font-weight:700;color:var(--green);padding:3px'>📋 Ver ficha completa do pedido</summary><div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px;margin-top:12px'>"+detailCell("Cliente",esc(o.customer_name))+detailCell("WhatsApp",orderPhone?"<a href='https://wa.me/"+orderPhone+"' target='_blank' rel='noopener' style='color:var(--green)'>"+esc(o.customer_phone)+" · Abrir conversa</a>":esc(o.customer_phone||"Não informado"))+detailCell("Pedido recebido em",new Date(o.created_at).toLocaleString("pt-BR"))+detailCell("Forma de recebimento",esc(o.delivery_method))+detailCell("Endereço de entrega",esc(o.delivery_address))+detailCell("Forma de pagamento escolhida",esc(o.payment_method))+detailCell("Situação do pagamento",esc(paymentLabel))+detailCell("Valor recebido",moneyAdmin(o.amount_received||0))+detailCell("Recebido por",esc(o.payment_received_via))+detailCell("Data do recebimento",o.payment_received_at?new Date(o.payment_received_at).toLocaleString("pt-BR"):"Não registrado")+detailCell("Prazo informado",esc(o.lead_time))+detailCell("Código de acompanhamento",esc(o.tracking_code_short||"Não gerado"))+detailCell("Cupom utilizado",esc(o.coupon_code))+detailCell("Desconto do cupom",o.coupon_discount?moneyAdmin(o.coupon_discount):"R$ 0,00")+"</div><h4 style='margin:14px 0 6px'>Produtos do pedido</h4><div style='overflow-x:auto'><table style='width:100%;border-collapse:collapse;font-size:14px'><thead><tr><th style='text-align:left;padding:7px 5px'>Produto</th><th style='text-align:center;padding:7px 5px'>Qtd.</th><th style='text-align:right;padding:7px 5px'>Subtotal</th></tr></thead><tbody>"+(orderItemsDetail||"<tr><td colspan='3'>Nenhum produto detalhado.</td></tr>")+"</tbody></table></div><p style='text-align:right;font-weight:700;margin:10px 0'>Total parcial dos itens: "+moneyAdmin(o.partial_total)+"</p><h4 style='margin:14px 0 6px'>Personalização e observações</h4><div style='display:grid;gap:8px'>"+detailCell("Preferência de cores",esc(colorDetail))+detailCell("Detalhes solicitados pela cliente",esc(o.notes))+detailCell("Anotações internas",esc(o.internal_notes))+"</div></details>";

  const dateValue=v=>v?String(v).slice(0,10):"";
  const timeValue=v=>v?String(v).slice(0,5):"";
  const opts=orderStatuses.map(st=>"<option value='"+st[0]+"' "+(o.status===st[0]?"selected":"")+">"+st[1]+"</option>").join("");
  const payOpts=[["pendente","Pendente"],["parcial","Pagamento parcial"],["pago","Pago"]].map(st=>"<option value='"+st[0]+"' "+((o.payment_status||"pendente")===st[0]?"selected":"")+">"+st[1]+"</option>").join("");
  const due=o.delivery_date?String(o.delivery_date).slice(0,10):"";const today=new Date();const todayIso=today.getFullYear()+"-"+String(today.getMonth()+1).padStart(2,"0")+"-"+String(today.getDate()).padStart(2,"0");const diff=due?Math.round((new Date(due+"T12:00:00")-new Date(todayIso+"T12:00:00"))/86400000):9999;const late=!!due&&diff<0&&o.status!=="entregue";const soon=!!due&&diff>=0&&diff<=2&&o.status!=="entregue";const alertHtml=late?"<div class='order-alert late'>⚠️ Entrega/retirada atrasada desde "+new Date(due+"T12:00:00").toLocaleDateString("pt-BR")+"</div>":soon?"<div class='order-alert'>📅 Entrega/retirada "+(diff===0?"é hoje":diff===1?"é amanhã":"em 2 dias")+"</div>":"";return "<article class='card order-admin-card "+(late?"is-late":soon?"is-soon":"")+"' data-order-id='"+esc(o.id)+"' data-created='"+esc(o.created_at||"")+"' data-delivery='"+esc(due)+"' data-status='"+esc(o.status||"")+"' data-payment='"+esc(o.payment_status||"pendente")+"' data-payment-date='"+esc(o.payment_received_at||"")+"' data-customer-phone='"+esc(o.customer_phone||"")+"' data-tracking-code='"+esc(o.tracking_code_short||o.tracking_code||"")+"' style='padding:14px;margin:12px 0'><div style='display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap'><b>Pedido #"+esc(o.order_number)+"</b><span class='muted'>"+new Date(o.created_at).toLocaleString("pt-BR")+"</span></div>"+alertHtml+"<p><b>"+esc(o.customer_name)+"</b></p>"+orderDetailsHtml+"<ul>"+lines+"</ul><p class='muted'>Total parcial: "+moneyAdmin(o.partial_total)+" · "+esc(o.delivery_method)+" · "+esc(o.payment_method)+(o.delivery_address?" · "+esc(o.delivery_address):"")+"</p>"+(o.notes?"<p><b>Observações:</b> "+esc(o.notes)+"</p>":"")+(o.color_preference?"<p><b>Preferência de cores:</b> "+esc(JSON.stringify(o.color_preference))+"</p>":"")+"<div class='schedule-fields'><div><label>Data de entrega/retirada</label><input type='date' class='delivery-date' value='"+dateValue(o.delivery_date)+"'></div><div><label>Horário de entrega/retirada (opcional)</label><input type='time' class='delivery-time' value='"+timeValue(o.delivery_time)+"'></div></div><label>Status do pedido</label><select class='field order-status'>"+opts+"</select><hr><h4 style='margin:12px 0 6px'>Controle de pagamento</h4><label>Situação do pagamento</label><select class='field payment-status'>"+payOpts+"</select><label>Valor efetivamente recebido (R$)</label><input class='field payment-amount' type='number' min='0' step='0.01' value='"+Number(o.amount_received||0).toFixed(2)+"'><label>Recebido por</label><select class='field payment-via'><option value=''>Selecione</option><option value='Pix' "+(o.payment_received_via==="Pix"?"selected":"")+">Pix</option><option value='Dinheiro' "+(o.payment_received_via==="Dinheiro"?"selected":"")+">Dinheiro</option></select>"+(o.payment_received_at?"<p class='muted'>Último recebimento registrado em "+new Date(o.payment_received_at).toLocaleString("pt-BR")+"</p>":"")+(o._events&&o._events.length?"<details style='margin:12px 0;padding:10px;border:1px solid var(--line);border-radius:10px'><summary style='cursor:pointer;font-weight:bold;color:var(--green)'>Histórico do pedido ("+o._events.length+")</summary><div style='margin-top:10px'>"+o._events.map(ev=>"<p style='margin:8px 0;padding-bottom:8px;border-bottom:1px solid var(--line)'><b>"+esc(ev.description)+"</b><br><span class='muted'>"+new Date(ev.created_at).toLocaleString("pt-BR")+"</span></p>").join("")+"</div></details>":"<p class='muted'>O histórico será criado a partir das próximas alterações.</p>")+"<label>Anotação interna (não aparece para a cliente)</label><textarea class='field order-internal-notes' rows='2' maxlength='1000'>"+esc(o.internal_notes||"")+"</textarea><button type='button' class='btn save-order'>Salvar pedido e pagamento</button><span class='muted order-save-msg' role='status' aria-live='polite'></span></article>";
 };
 const archived=data.filter(o=>o.status==="entregue"&&o.payment_status==="pago");
 const canceled=data.filter(o=>o.status==="cancelado");
 const active=data.filter(o=>o.status!=="cancelado"&&!(o.status==="entregue"&&o.payment_status==="pago"));
 const activeHtml=active.map(makeOrderCard).join("");
 const archivedHtml=archived.map(makeOrderCard).join("");
 const canceledHtml=canceled.map(o=>"<div style='display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:9px 0;border-bottom:1px solid var(--line)'><span><b>Pedido #"+esc(o.order_number)+"</b> · "+esc(o.customer_name)+" · "+new Date(o.created_at).toLocaleDateString("pt-BR")+"</span><button type='button' class='btn danger delete-canceled' data-order-id='"+esc(o.id)+"'>Excluir definitivamente</button></div>").join("");
 box.innerHTML="<div class='order-tools'><input class='wide' id='orderSearch' placeholder='Buscar por cliente, telefone, produto ou nº do pedido...'><select id='orderStatusFilter'><option value=''>Todos os status</option>"+orderStatuses.map(st=>"<option value='"+st[0]+"'>"+st[1]+"</option>").join("")+"</select><select id='orderPaymentFilter'><option value=''>Todos os pagamentos</option><option value='pendente'>Pendente</option><option value='parcial'>Parcial</option><option value='pago'>Pago</option></select><select id='orderSort'><option value='newest'>Mais recentes</option><option value='oldest'>Mais antigos</option><option value='delivery'>Entrega mais próxima</option></select></div><p class='muted' id='orderFilterCount'></p>"+(activeHtml||"<p class='muted'>Nenhum pedido pendente de atendimento. Os pedidos concluídos ficam no histórico arquivado.</p>")+
  "<details class='archived-orders' style='margin-top:16px;border:1px solid var(--line);border-radius:12px;padding:12px;background:#fffdf8'><summary style='cursor:pointer;font-weight:600;color:var(--green)'>Histórico arquivado ("+archived.length+") · abrir somente quando precisar</summary><div id='archivedOrdersList'>"+(archivedHtml||"<p class='muted'>Nenhum pedido arquivado ainda.</p>")+"</div></details>"+
  "<details class='canceled-orders' style='margin-top:10px;border:1px solid var(--line);border-radius:12px;padding:12px;background:#fffdf8'><summary style='cursor:pointer;font-weight:600;color:#a34e43'>Pedidos cancelados ("+canceled.length+") · não entram nos indicadores</summary><div style='display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:10px 0'><button type='button' class='btn danger delete-all-canceled' data-count='"+canceled.length+"' "+(canceled.length?"":"disabled")+">Excluir tudo</button><span class='muted canceled-delete-msg' role='status' aria-live='polite'></span></div><div>"+(canceledHtml||"<p class='muted'>Nenhum pedido cancelado.</p>")+"</div></details>";
 applyOrderFilters();
 return true;
}

$("ordersAdminList").addEventListener("input",e=>{if(e.target.id==="orderSearch")applyOrderFilters()});$("ordersAdminList").addEventListener("change",e=>{if(["orderStatusFilter","orderPaymentFilter","orderSort"].includes(e.target.id))applyOrderFilters();if(e.target.matches(".payment-status")&&e.target.value==="pendente"){const card=e.target.closest(".order-admin-card");if(card){card.querySelector(".payment-amount").value="0.00";card.querySelector(".payment-via").value="";}}});
["orderSearch","orderStatusFilter","orderPaymentFilter","orderSort"].forEach(id=>$(id)?.addEventListener(id==="orderSearch"?"input":"change",applyOrderFilters));
$("orderQuickFilters")?.addEventListener("click",event=>{const button=event.target.closest("[data-quick-filter]");if(!button)return;activeOrderQuickFilter=button.dataset.quickFilter;applyOrderFilters();});

$("ordersAdminList").addEventListener("click",async e=>{
 const deleteAllBtn=e.target.closest(".delete-all-canceled");
 if(deleteAllBtn){
  const count=Number(deleteAllBtn.dataset.count)||0;
  if(!count){alert("Não há pedidos cancelados para excluir.");return;}
  if(!confirm("Excluir definitivamente TODOS os "+count+" pedidos cancelados? Esta ação não pode ser desfeita. Pedidos ativos e arquivados serão preservados."))return;
  const msg=deleteAllBtn.parentElement.querySelector(".canceled-delete-msg");
  deleteAllBtn.disabled=true;deleteAllBtn.textContent="Excluindo...";if(msg)msg.textContent="Excluindo pedidos cancelados...";
  const {error}=await db.from("orders").delete().eq("status","cancelado");
  if(error){alert("Não foi possível excluir os pedidos cancelados: "+error.message);deleteAllBtn.disabled=false;deleteAllBtn.textContent="Excluir tudo";if(msg)msg.textContent="Falha ao excluir. Tente novamente.";return;}
  alert("Todos os pedidos cancelados foram excluídos.");
  await loadOrders();
  return;
 }
 const deleteBtn=e.target.closest(".delete-canceled");
 if(deleteBtn){
  const orderId=deleteBtn.dataset.orderId;
  if(!confirm("Excluir definitivamente este pedido cancelado? Esta ação não pode ser desfeita."))return;
  deleteBtn.disabled=true;deleteBtn.textContent="Excluindo...";
  const {error}=await db.from("orders").delete().eq("id",orderId).eq("status","cancelado");
  if(error){alert("Não foi possível excluir o pedido: "+error.message);deleteBtn.disabled=false;deleteBtn.textContent="Excluir definitivamente";return;}
  alert("Pedido cancelado excluído com sucesso.");
  await loadOrders();
  return;
 }
 const btn=e.target.closest(".save-order");if(!btn)return;
 const card=btn.closest(".order-admin-card");if(!card)return;
 btn.disabled=true;
 const status=card.querySelector(".order-status").value;
 const payment_status=card.querySelector(".payment-status").value;
 const amount_received=Number(card.querySelector(".payment-amount").value);
 const payment_received_via=payment_status==="pendente"?null:(card.querySelector(".payment-via").value||null);
 const internal_notes=card.querySelector(".order-internal-notes").value.trim();
 const msg=card.querySelector(".order-save-msg");
 const delivery_date=card.querySelector(".delivery-date").value||null;
 const delivery_time=card.querySelector(".delivery-time").value||null;
 if(delivery_time&&!delivery_date){msg.textContent="Informe a data de entrega/retirada para usar um horário.";btn.disabled=false;return;}
 if(!Number.isFinite(amount_received)||amount_received<0){msg.textContent="Informe um valor válido.";btn.disabled=false;return;}
 if(payment_status==="pendente"&&amount_received!==0){msg.textContent="Pagamento pendente deve ter valor recebido igual a R$ 0,00.";btn.disabled=false;return;}
 if(payment_status!=="pendente"&&amount_received<=0){msg.textContent="Informe quanto foi recebido.";btn.disabled=false;return;}
 if(payment_status!=="pendente"&&!payment_received_via){msg.textContent="Selecione Pix ou Dinheiro.";btn.disabled=false;return;}
 const now=new Date().toISOString();
 const payment_received_at=payment_status==="pendente"?null:(card.dataset.paymentDate||now);
 try {
  const {error}=await db.from("orders").update({status,payment_status,amount_received,payment_received_via,payment_received_at,internal_notes,delivery_date,delivery_time,status_updated_at:now,updated_at:now}).eq("id",card.dataset.orderId);
  if(error){msg.textContent="Erro ao salvar: "+error.message;return;}
  const savedId=card.dataset.orderId;
  card.dataset.paymentDate=payment_received_at;
  msg.textContent="Pedido e pagamento atualizados!";
  try {
   const refreshed=await loadOrders();
   if(!refreshed){$("dashboardUpdated").textContent="Pedido salvo, mas não foi possível atualizar a lista. Recarregue para conferir.";return;}
   const refreshedCard=Array.from($("ordersAdminList").querySelectorAll(".order-admin-card")).find(el=>el.dataset.orderId===savedId);
   const target=refreshedCard?.querySelector(".order-save-msg");
   if(target&&refreshedCard.getClientRects().length)target.textContent="Pedido e pagamento atualizados!";
   else $("orderFilterCount").textContent+=" · Pedido e pagamento atualizados!";
  }catch{
   msg.textContent="Pedido salvo. Recarregue a lista para conferir a atualização.";
   $("dashboardUpdated").textContent="Pedido salvo. Recarregue a lista para conferir.";
  }
 }catch{
  msg.textContent="Não foi possível confirmar a atualização. Confira sua conexão e recarregue a lista antes de tentar novamente.";
 }finally{
  btn.disabled=false;
 }
});

async function loadReviews(){
  const box=$("reviewsAdminList");if(!box)return;
  const {data,error}=await db.from("customer_reviews").select("*").order("created_at",{ascending:false});
  if(error){message("reviewMsg","Erro ao carregar avaliações: "+error.message);return;}
  box.innerHTML=(data||[]).map(r=>'<div class="card" style="padding:12px;margin:10px 0"><div><b>'+esc(r.customer_name)+'</b> · '+("★".repeat(Number(r.rating)||0))+'</div><p class="muted">'+esc(r.comment)+'</p>'+(r.photo_url?'<a href="'+esc(r.photo_url)+'" target="_blank" rel="noopener"><img src="'+esc(r.photo_url)+'" alt="Foto enviada na avaliação" style="display:block;width:120px;height:120px;object-fit:cover;border-radius:10px;margin:8px 0"></a>':'')+'<label class="tag"><input type="checkbox" class="review-active" data-id="'+r.id+'" '+(r.active?"checked":"")+'> Exibir na loja</label> <button type="button" class="btn danger review-delete" data-id="'+r.id+'">Excluir</button></div>').join("")||'<p class="muted">Nenhuma avaliação cadastrada ainda.</p>';
  box.querySelectorAll(".review-active").forEach(el=>el.onchange=async()=>{const {error}=await db.from("customer_reviews").update({active:el.checked}).eq("id",el.dataset.id);if(error){message("reviewMsg","Erro ao atualizar: "+error.message);el.checked=!el.checked}else message("reviewMsg","Visibilidade atualizada.")});
  box.querySelectorAll(".review-delete").forEach(el=>el.onclick=async()=>{if(!confirm("Excluir esta avaliação?"))return;const {error}=await db.from("customer_reviews").delete().eq("id",el.dataset.id);if(error){message("reviewMsg","Erro ao excluir: "+error.message);return}message("reviewMsg","Avaliação excluída.");loadReviews()});
}
$("addReview").onclick=async()=>{
  const name=$("reviewName").value.trim(),comment=$("reviewComment").value.trim(),rating=Number($("reviewRating").value);
  if(!name||!comment){message("reviewMsg","Preencha o nome e o depoimento.");return}
  const btn=$("addReview");btn.disabled=true;message("reviewMsg","Salvando avaliação...");
  const {error}=await db.from("customer_reviews").insert({customer_name:name,comment,rating,active:$("reviewActive").checked});
  if(error)message("reviewMsg","Não foi possível salvar: "+error.message);
  else{$("reviewName").value="";$("reviewComment").value="";$("reviewActive").checked=false;message("reviewMsg","Avaliação salva!");await loadReviews()}
  btn.disabled=false;
};
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
/* Redimensiona apenas novas fotografias JPEG grandes; não altera arquivos existentes nem PNG com transparência. */
async function optimizeNewPhoto(file){
 if(!file||file.type!=="image/jpeg"||file.size<200*1024)return file;
 let url;
 try{
  const signature=new Uint8Array(await file.slice(0,3).arrayBuffer());
  if(signature[0]!==255||signature[1]!==216||signature[2]!==255)return file;
  url=URL.createObjectURL(file);
  const img=new Image();img.src=url;await img.decode();
  const ratio=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight));
  const canvas=document.createElement("canvas");
  canvas.width=Math.max(1,Math.round(img.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(img.naturalHeight*ratio));
  canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",0.86));
  return blob&&blob.size<file.size?new File([blob],file.name,{type:"image/jpeg",lastModified:file.lastModified}):file;
 }catch{return file;}finally{if(url)URL.revokeObjectURL(url);}
}
$("addProduct").onclick=async()=>{const name=$("newName").value.trim(),category=$("newCategory").value,price=$("newPrice").value,description=$("newDescription").value.trim(),file=$("newPhoto").files[0];if(category!=="Buquês")$("newBouquetColor").checked=false;if(!name){message("addMsg","Digite o nome do produto.");return}if(price!==""&&(!Number.isFinite(Number(price))||Number(price)<0)){message("addMsg","Confira o preço informado.");return}const stockInput=$("newStock").value;if(stockInput!==""&&(!Number.isInteger(Number(stockInput))||Number(stockInput)<0)){message("addMsg","Informe uma quantidade inteira igual ou maior que zero, ou deixe vazio para não controlar.");return}if(file&&file.size>5*1024*1024){message("addMsg","A foto deve ter até 5 MB.");return}const btn=$("addProduct");btn.disabled=true;message("addMsg","Adicionando...");let image=null;if(file){const ext=file.name.split(".").pop().toLowerCase(),path="novo-"+Date.now()+"."+ext;const {error:upErr}=await db.storage.from("product-images").upload(path,await optimizeNewPhoto(file),{upsert:true,contentType:file.type});if(upErr){message("addMsg","Erro ao enviar foto: "+upErr.message);btn.disabled=false;return}image=db.storage.from("product-images").getPublicUrl(path).data.publicUrl}const sort_order=products.reduce((m,p)=>Math.max(m,Number(p.sort_order)||0),0)+1;const {error}=await db.from("products").insert({name,category,description:description||null,price:price===""?null:Number(price),stock_quantity:$("newStock").value===""?null:Number($("newStock").value),image:image||"",active:$("newActive").checked,featured:$("newFeatured").checked,allow_bouquet_color_choice:category==="Buquês"&&$("newBouquetColor").checked,sort_order});if(error){message("addMsg","Não foi possível adicionar: "+error.message);btn.disabled=false;return}$("newName").value="";$("newPrice").value="";$("newStock").value="";$("newDescription").value="";$("newPhoto").value="";$("newActive").checked=true;$("newFeatured").checked=false;$("newBouquetColor").checked=false;$("newBouquetColorWrap").style.display="none";await loadProducts();message("addMsg","Produto adicionado! Ele já foi enviado ao catálogo.");btn.disabled=false};
$("stockMovementProduct")?.addEventListener("change",renderStockMovementHistory);$("refreshStockMovements")?.addEventListener("click",loadStockMovements);$("stockMovementFrom")?.addEventListener("change",renderStockMovementHistory);$("stockMovementTo")?.addEventListener("change",renderStockMovementHistory);$("exportStockMovements")?.addEventListener("click",exportStockMovements);
$("productCategoryFilter")?.addEventListener("change",render);$("newCategory").addEventListener("change",()=>{$("newBouquetColorWrap").style.display=$("newCategory").value==="Buquês"?"block":"none";$("newBouquetColorWrap").style.margin="8px 0 12px";if($("newCategory").value!=="Buquês")$("newBouquetColor").checked=false;});$("search").oninput=render;
$("products").addEventListener("click",async e=>{const row=e.target.closest(".product");if(!row)return;const p=products.find(x=>x.id===Number(row.dataset.id));if(e.target.closest(".product-delete")){if(!p)return;const confirmation=prompt("EXCLUSÃO PERMANENTE\\n\\nO produto \""+p.name+"\" será apagado definitivamente do catálogo. O histórico de pedidos será preservado, mas esta ação não pode ser desfeita.\\n\\nDigite EXCLUIR para confirmar:");if(confirmation!=="EXCLUIR")return;const button=e.target.closest(".product-delete");button.disabled=true;button.textContent="Excluindo...";try{const {error:waitlistError}=await db.from("product_waitlist").update({product_id:null}).eq("product_id",p.id);if(waitlistError)throw new Error("Não foi possível preservar os avisos de interesse: "+waitlistError.message);const {error}=await db.from("products").delete().eq("id",p.id);if(error)throw error;let imageCleanupWarning="";const imageMarker="/storage/v1/object/public/product-images/",imageUrl=String(p.image||""),imageMarkerAt=imageUrl.indexOf(imageMarker);if(imageMarkerAt>=0){const imagePath=decodeURIComponent(imageUrl.slice(imageMarkerAt+imageMarker.length).split(/[?#]/)[0]);const {error:imageError}=await db.storage.from("product-images").remove([imagePath]);if(imageError)imageCleanupWarning=" O produto foi apagado, mas a foto antiga não pôde ser removida do armazenamento: "+imageError.message;}await loadProducts();alert("Produto \""+p.name+"\" excluído permanentemente."+imageCleanupWarning);}catch(error){console.error("Falha ao excluir produto",error);alert("Não foi possível excluir o produto: "+(error.message||error));button.disabled=false;button.textContent="Excluir permanentemente";}return;}if(e.target.closest(".product-edit-toggle")){const editor=row.querySelector(".product-editor"),button=e.target.closest(".product-edit-toggle"),opening=editor.classList.contains("hidden");editor.classList.toggle("hidden",!opening);button.setAttribute("aria-expanded",String(opening));button.textContent=opening?"Fechar":"Editar";return;}if(e.target.closest(".product-cancel-edit")){const editor=row.querySelector(".product-editor"),button=row.querySelector(".product-edit-toggle");editor.classList.add("hidden");button.setAttribute("aria-expanded","false");button.textContent="Editar";return;}if(e.target.closest(".product-details-toggle")){const panel=row.querySelector(".product-detail"),button=e.target.closest(".product-details-toggle"),opening=panel.classList.contains("hidden");panel.classList.toggle("hidden",!opening);button.setAttribute("aria-expanded",String(opening));button.textContent=opening?"Ocultar ficha":"Ver ficha completa";if(opening)renderProductDetail(p.id,panel);return;}if(e.target.closest(".product-details-close")){const panel=row.querySelector(".product-detail"),button=row.querySelector(".product-details-toggle");panel.classList.add("hidden");button.setAttribute("aria-expanded","false");button.textContent="Ver ficha completa";return;}if(e.target.classList.contains("save")){const name=row.querySelector(".name").value.trim(),category=row.querySelector(".category").value,description=row.querySelector(".description").value.trim(),sortOrder=row.querySelector(".sort-order").value,price=row.querySelector(".price").value,promo_active=row.querySelector(".promo").checked,promo_price=row.querySelector(".promoPrice").value,active=row.querySelector(".active").checked,available=row.querySelector(".available").checked,featured=row.querySelector(".featured").checked,allow_bouquet_color_choice=category==="Buquês"&&!!row.querySelector(".bouquet-color")?.checked;if(!name){alert("Informe o nome do produto.");return}if(sortOrder===""||!Number.isInteger(Number(sortOrder))||Number(sortOrder)<0){alert("Informe uma ordem inteira igual ou maior que zero.");return}const stockValue=row.querySelector(".stock").value;if(stockValue!==""&&(!Number.isInteger(Number(stockValue))||Number(stockValue)<0)){alert("Informe uma quantidade inteira igual ou maior que zero, ou deixe vazio para não controlar.");return}const {error}=await db.from("products").update({name,category,description:description||null,sort_order:Number(sortOrder),stock_quantity:stockValue===""?null:Number(stockValue),price:price===""?null:Number(price),promo_active,promo_price:promo_price===""?null:Number(promo_price),active,available,featured,allow_bouquet_color_choice,updated_at:new Date().toISOString()}).eq("id",p.id);if(error){alert("Não foi possível salvar: "+error.message);return}message("settingsMsg","");await loadProducts();alert("Produto atualizado!")}
});
$("products").addEventListener("change",async e=>{if(!e.target.classList.contains("photo"))return;const row=e.target.closest(".product"),p=products.find(x=>x.id===Number(row.dataset.id)),file=e.target.files[0];if(!file)return;if(file.size>5*1024*1024){alert("A foto deve ter até 5 MB.");return}const ext=file.name.split(".").pop().toLowerCase(),path=p.id+"-"+Date.now()+"."+ext;const {error:upErr}=await db.storage.from("product-images").upload(path,await optimizeNewPhoto(file),{upsert:true,contentType:file.type});if(upErr){alert("Erro ao enviar foto: "+upErr.message);return}const {data}=db.storage.from("product-images").getPublicUrl(path);const {error}=await db.from("products").update({image:data.publicUrl,updated_at:new Date().toISOString()}).eq("id",p.id);if(error){alert("Foto enviada, mas não foi possível vincular ao produto: "+error.message);return}await loadProducts();alert("Foto atualizada!")});
function setPreview(id,url){const img=$(id);if(!img)return;if(url){img.src=url;img.style.display="block"}else{img.removeAttribute("src");img.style.display="none"}}async function uploadHomepageImage(file,prefix,maxSizeMB=5){if(!file)return null;if(file.size>maxSizeMB*1024*1024)throw new Error("Este arquivo deve ter até "+maxSizeMB+" MB.");const ext=(file.name.split(".").pop()||"jpg").toLowerCase();const path="homepage/"+prefix+"-"+Date.now()+"."+ext;const {error}=await db.storage.from("product-images").upload(path,await optimizeNewPhoto(file),{upsert:true,contentType:file.type});if(error)throw error;return db.storage.from("product-images").getPublicUrl(path).data.publicUrl}$("logoFile").addEventListener("change",e=>{const f=e.target.files[0];if(f)setPreview("logoPreview",URL.createObjectURL(f))});
$("saveLogo").onclick=async()=>{const btn=$("saveLogo");btn.disabled=true;message("logoMsg","Enviando logo...");try{const uploaded=await uploadHomepageImage($("logoFile").files[0],"logo");if(uploaded)currentLogoImage=uploaded;const {error}=await db.from("store_settings").upsert({id:1,logo_image:currentLogoImage,updated_at:new Date().toISOString()},{onConflict:"id"});if(error)throw error;setPreview("logoPreview",currentLogoImage);message("logoMsg","Logo salva! Atualize a loja para conferir.");}catch(e){message("logoMsg","Não foi possível salvar: "+e.message)}finally{btn.disabled=false}};
$("heroFile").addEventListener("change",e=>{const f=e.target.files[0];if(f)setPreview("heroPreview",URL.createObjectURL(f))});$("carouselFiles").addEventListener("change",e=>{pendingCarouselFiles=Array.from(e.target.files||[]);message("heroMsg",pendingCarouselFiles.length+" foto(s) selecionada(s). Clique em Salvar imagens para adicionar à fila.")});$("clearCarousel").onclick=()=>{if(!confirm("Remover todas as fotos do carrossel?"))return;currentTiles=[];pendingCarouselFiles=[];$("carouselFiles").value="";renderCarouselAdmin();message("heroMsg","Todas as fotos foram removidas. Clique em Salvar imagens para confirmar.")};$("saveHero").onclick=async()=>{const btn=$("saveHero");btn.disabled=true;message("heroMsg","Enviando imagens...");try{const hero=await uploadHomepageImage($("heroFile").files[0],"banner");if(hero)currentHeroImage=hero;for(let i=0;i<pendingCarouselFiles.length;i++){const url=await uploadHomepageImage(pendingCarouselFiles[i],"carrossel");if(url)currentTiles.push(url);}const shortcuts=currentTiles.map(image=>({image}));const {error}=await db.from("store_settings").upsert({id:1,hero_image:currentHeroImage,shortcuts,hero_button_text:"Compre agora",hero_button_link:"#products",updated_at:new Date().toISOString()},{onConflict:"id"});if(error)throw error;pendingCarouselFiles=[];$("carouselFiles").value="";setPreview("heroPreview",currentHeroImage);renderCarouselAdmin();message("heroMsg","Imagens salvas! Total no carrossel: "+currentTiles.length+". Atualize a loja para conferir.");}catch(e){message("heroMsg","Não foi possível salvar: "+e.message)}finally{btn.disabled=false}};
const decorFields=[["decorHeaderLeft","decor_header_left"],["decorHeaderRight","decor_header_right"],["decorHeroFrameTop","decor_hero_left_top"],["decorHeroFrameBottom","decor_hero_left_bottom"]];
decorFields.forEach(([id])=>$(id+"File").addEventListener("change",e=>{const file=e.target.files[0];if(file){$(id+"Preview").dataset.clear="0";setPreview(id+"Preview",URL.createObjectURL(file))}}));
$("saveDecor").onclick=async()=>{const btn=$("saveDecor");btn.disabled=true;message("decorMsg","Enviando elementos...");try{const payload={id:1,updated_at:new Date().toISOString()};for(const [id,key] of decorFields){const url=await uploadHomepageImage($(id+"File").files[0],id,id==="decorHeroFrameTop"||id==="decorHeroFrameBottom"?20:5);if(url)payload[key]=url;else{const preview=$(id+"Preview");if(preview&&preview.dataset.clear==="1")payload[key]=null;}}const {error}=await db.from("store_settings").upsert(payload,{onConflict:"id"});if(error)throw error;decorFields.forEach(([id,key])=>{const file=$(id+"File");file.value="";if(payload[key])setPreview(id+"Preview",payload[key]);});message("decorMsg","Elementos decorativos salvos! Atualize a loja para conferir.");}catch(e){message("decorMsg","Não foi possível salvar: "+e.message)}finally{btn.disabled=false}};
$("clearDecor").onclick=()=>{if(!confirm("Remover os quatro elementos decorativos?"))return;decorFields.forEach(([id])=>{const img=$(id+"Preview");if(img){img.removeAttribute("src");img.style.display="none";img.dataset.clear="1";}$(id+"File").value="";});message("decorMsg","Clique em Salvar elementos decorativos para confirmar a remoção.")};
const christmasPalette={themeBg:"#FFF9F0",themeHeader:"#FFF3E0",themeSurface:"#FFF7EA",themePrimary:"#C62828",themeDetails:"#0F5132",themeText:"#2E3B2D",themeSecondary:"#6B6B6B",themeAccent:"#D4AF37"};const originalPalette={themeBg:"#fff9ef",themeHeader:"#fff8e9",themeSurface:"#ffffff",themePrimary:"#687c52",themeDetails:"#687c52",themeText:"#4d473b",themeSecondary:"#877d6b",themeAccent:"#f5e6b8"};function themePayload(p){return{id:1,theme_bg:p.themeBg,theme_header:p.themeHeader,theme_surface:p.themeSurface,theme_primary:p.themePrimary,theme_details:p.themeDetails,theme_text:p.themeText,theme_secondary:p.themeSecondary,theme_accent:p.themeAccent,updated_at:new Date().toISOString()};}function showThemeStatus(text,ok=true){const el=$("themeMsg");if(!el){alert(text);return;}el.hidden=false;el.removeAttribute("hidden");el.textContent=text;el.style.setProperty("display","block","important");el.style.setProperty("visibility","visible","important");el.style.setProperty("opacity","1","important");el.style.margin="12px 0 0";el.style.padding="12px 14px";el.style.borderRadius="9px";el.style.background=ok?"#e8f3e8":"#fdeaea";el.style.color=ok?"#245b35":"#9b2525";el.style.fontSize="14px";el.style.fontWeight="700";el.style.minHeight="20px";}async function saveThemePalette(p,label){const btn=$("saveTheme"),christmas=$("presetChristmas"),original=$("presetOriginal");[btn,christmas,original].forEach(b=>b.disabled=true);showThemeStatus("Salvando paleta...",true);try{const {error}=await db.from("store_settings").upsert(themePayload(p),{onConflict:"id"});if(error)throw error;window.applyAdminTheme&&window.applyAdminTheme(p);Object.entries(p).forEach(([id,value])=>$(id).value=value);showThemeStatus("✅ "+label+" salva com sucesso! Atualize a loja para visualizar as novas cores.",true);}catch(e){showThemeStatus("❌ Não foi possível salvar as cores: "+e.message,false);}finally{[btn,christmas,original].forEach(b=>b.disabled=false);}}window.applyChristmasTheme=()=>{showThemeStatus("🌲 Clique recebido! Salvando paleta de Natal...",true);return saveThemePalette(christmasPalette,"Paleta de Natal");};window.restoreOriginalTheme=()=>{showThemeStatus("🌻 Clique recebido! Restaurando paleta original...",true);return saveThemePalette(originalPalette,"Paleta original");};window.saveCustomTheme=()=>{const p={themeBg:$("themeBg").value,themeHeader:$("themeHeader").value,themeSurface:$("themeSurface").value,themePrimary:$("themePrimary").value,themeDetails:$("themeDetails").value,themeText:$("themeText").value,themeSecondary:$("themeSecondary").value,themeAccent:$("themeAccent").value};showThemeStatus("Clique recebido! Salvando cores personalizadas...",true);return saveThemePalette(p,"Cores personalizadas");};$("presetChristmas").setAttribute("onclick","window.applyChristmasTheme()");$("presetOriginal").setAttribute("onclick","window.restoreOriginalTheme()");$("saveTheme").setAttribute("onclick","window.saveCustomTheme()");;
$("saveSettings").onclick=async()=>{const payload={id:1,whatsapp:$("whatsapp").value.replace(/\D/g,""),instagram:$("instagram").value.trim(),lead_time:$("lead").value.trim(),updated_at:new Date().toISOString()};const {error}=await db.from("store_settings").upsert(payload,{onConflict:"id"});message("settingsMsg",error?"Erro ao salvar: "+error.message:" Informações salvas!")};
let seasonalCampaigns=[];
const campaignPalettes={
 christmas:{theme_bg:"#FFF9F0",theme_header:"#FFF3E0",theme_surface:"#FFF7EA",theme_primary:"#C62828",theme_details:"#0F5132",theme_text:"#2E3B2D",theme_secondary:"#6B6B6B",theme_accent:"#D4AF37"},
 easter:{theme_bg:"#FBF7FF",theme_header:"#F1E6FA",theme_surface:"#FFFFFF",theme_primary:"#9165A8",theme_details:"#B66F91",theme_text:"#45394B",theme_secondary:"#827589",theme_accent:"#E8C7A5"},
 valentines:{theme_bg:"#FFF5F7",theme_header:"#FCE4EC",theme_surface:"#FFFFFF",theme_primary:"#B8325A",theme_details:"#7D2446",theme_text:"#482C37",theme_secondary:"#8B737C",theme_accent:"#E9A6B7"},
 anniversary:{theme_bg:"#FFF9E8",theme_header:"#FFF0BD",theme_surface:"#FFFFFF",theme_primary:"#D89A19",theme_details:"#6C8A45",theme_text:"#493B25",theme_secondary:"#85765B",theme_accent:"#F2C94C"},
 original:{theme_bg:"#fff9ef",theme_header:"#fff8e9",theme_surface:"#ffffff",theme_primary:"#687c52",theme_details:"#687c52",theme_text:"#4d473b",theme_secondary:"#877d6b",theme_accent:"#f5e6b8"}
};
function renderCampaignList(){
 const box=$("campaignList");if(!box)return;
 if(!seasonalCampaigns.length){box.innerHTML='<p class="muted">Nenhuma campanha cadastrada ainda.</p>';return;}
 const today=new Date();const todayKey=today.getFullYear()+"-"+String(today.getMonth()+1).padStart(2,"0")+"-"+String(today.getDate()).padStart(2,"0");
 box.innerHTML=seasonalCampaigns.map((c,i)=>{const status=todayKey<c.start_date?"Agendada":todayKey>c.end_date?"Encerrada":"Ativa agora";return '<div class="campaign-admin-item" style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:12px;border:1px solid var(--line,#ddd);border-radius:10px;margin:8px 0"><div><strong>'+esc(c.name)+'</strong><div class="muted">'+c.start_date.split("-").reverse().join("/")+' a '+c.end_date.split("-").reverse().join("/")+' · '+status+(c.category?' · Coleção: '+esc(c.category):'')+'</div></div><div style="display:flex;gap:7px;flex-wrap:wrap"><button type="button" class="btn light editCampaign" data-index="'+i+'">Editar</button><button type="button" class="btn light removeCampaign" data-index="'+i+'">Excluir</button></div></div>';}).join("");
 /* As ações são tratadas pelo gerenciador de rascunhos para não gravar alterações antes da publicação. */
}

/* Exportações locais de dados; não incluem credenciais nem conteúdo binário. */
const backupTables={products:"id",store_settings:"id",customer_reviews:"id",orders:"id",order_events:"id",coupons:"id",loyalty_transactions:"id",customer_profiles:"customer_phone",order_production_checklists:"order_id",order_photos:"id",product_waitlist:"id",product_stock_movements:"id",bouquet_price_rules:"id"};
async function readBackupTable(table){
 const rows=[],seen=new Set(),pk=backupTables[table],size=500;
 let offset=0;
 while(true){
  const {data,error}=await db.from(table).select("*").order(pk,{ascending:true}).range(offset,offset+size-1);
  if(error||!Array.isArray(data))throw Error("Falha ao ler "+table);
  for(const row of data){const key=row[pk];if(key==null||seen.has(key))throw Error("Leitura inconsistente em "+table);seen.add(key);rows.push(row);}
  if(data.length<size)return rows;
  offset+=size;
 }
}
function csvBackup(rows){
 if(!rows.length)return "Nenhum registro\r\n";
 const keys=[...new Set(rows.flatMap(row=>Object.keys(row)))];
 const cell=value=>{
  let text=value==null?"":typeof value==="object"?JSON.stringify(value):String(value);
  if(typeof value==="string"&&/^[\s]*[=+\-@]|^[\t\r\n]/.test(text))text="'"+text;
  return '"'+text.replace(/"/g,'""')+'"';
 };
 return "\uFEFF"+[keys.map(cell).join(";"),...rows.map(row=>keys.map(key=>cell(row[key])).join(";"))].join("\r\n");
}
function downloadBackupText(filename,content,type){
 const url=URL.createObjectURL(new Blob([content],{type}));
 const link=document.createElement("a");link.href=url;link.download=filename;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function validateBackupPayload(payload){
 if(!payload||payload.format!=="giirassol-public-data-v1"||!payload.tables||!payload.counts||!Number.isFinite(Date.parse(payload.exported_at)))throw Error("Formato ou data de exportação inválidos.");
 let total=0;
 for(const [table,pk] of Object.entries(backupTables)){
  const rows=payload.tables[table],count=payload.counts[table];
  if(!Array.isArray(rows)||!Number.isInteger(count)||count!==rows.length)throw Error("Contagem ou tabela inválida: "+table);
  const seen=new Set();
  for(const row of rows){
   if(!row||typeof row!=="object"||Array.isArray(row)||!["string","number"].includes(typeof row[pk])||String(row[pk]).trim()===""||seen.has(String(row[pk])))throw Error("Identificador ausente ou repetido: "+table);
   seen.add(String(row[pk]));
  }
  total+=rows.length;
 }
 return {tables:Object.keys(backupTables).length,total};
}
$("verifyBackupFile").addEventListener("change",async e=>{
 const file=e.target.files[0];if(!file)return;
 const result=$("backupVerifyStatus");
 result.textContent="Verificando arquivo local…";
 try{
  if(file.size>50*1024*1024)throw Error("Arquivo acima do limite de 50 MB para conferência no navegador.");
  const parsed=JSON.parse(await file.text()),summary=validateBackupPayload(parsed);
  result.textContent="Estrutura válida: "+summary.tables+" tabelas, "+summary.total+" registros. Nenhum dado foi importado ou enviado.";
 }catch(error){result.textContent="Arquivo não validado. "+(error instanceof SyntaxError?"JSON inválido.":String(error.message||"Erro na leitura."));}
 finally{e.target.value="";}
});

async function exportBackup(kind){
 const buttons=["downloadFullBackup","exportOrdersCsv","exportProductsCsv"].map($);
 if(buttons.some(b=>b.disabled))return;
 buttons.forEach(b=>b.disabled=true);
 message("backupStatus","Preparando arquivo. Aguarde...");
 try{
  if(!await verifiedOwner())throw Error("Acesso não autorizado");
  const stamp=new Date().toISOString().slice(0,19).replace(/[:T]/g,"-");
  if(kind==="json"){
   const tables={},counts={};
   for(const table of Object.keys(backupTables)){message("backupStatus","Exportando "+table+"…");tables[table]=await readBackupTable(table);counts[table]=tables[table].length;}
   const payload={format:"giirassol-public-data-v1",exported_at:new Date().toISOString(),counts,tables,scope:"Dados públicos autorizados; não inclui Auth, arquivos de Storage, esquema SQL nem reservas privadas."};
   validateBackupPayload(payload);
   downloadBackupText("giirassol-dados-"+stamp+".json",JSON.stringify(payload,null,2),"application/json");
  }else{
   const rows=await readBackupTable(kind);
   downloadBackupText("giirassol-"+kind+"-"+stamp+".csv",csvBackup(rows),"text/csv;charset=utf-8");
  }
  message("backupStatus","Arquivo gerado. Guarde-o em local privado e seguro.");
 }catch{message("backupStatus","Não foi possível concluir a exportação. Nenhum arquivo parcial foi gerado. Tente novamente.");}
 finally{buttons.forEach(b=>b.disabled=false);}
}
$("downloadFullBackup").onclick=()=>exportBackup("json");
$("exportOrdersCsv").onclick=()=>exportBackup("orders");
$("exportProductsCsv").onclick=()=>exportBackup("products");

checkSession();
