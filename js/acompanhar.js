const SUPABASE_URL="https://plwtpqjdloziqgshyisn.supabase.co";
const SUPABASE_KEY="sb_publishable_7fL4YZHParuDFtxctX1bcA_aOkEljcf";
const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
(async function(){
 const code=(new URLSearchParams(location.search).get("codigo")||"").trim().toUpperCase();
 const result=document.getElementById("trackingResult");
 if(!/^[A-HJ-NP-Z2-9]{12}$/.test(code)){
  result.className="error";result.textContent="Este link está incompleto ou inválido. Peça à loja que envie novamente o link de acompanhamento.";return;
 }
 result.textContent="Consultando seu pedido...";
 try{
  const response=await db.rpc("get_order_tracking",{p_code:code});
  if(response.error)throw response.error;
  const order=response.data;
  if(!order){
   result.className="error";
   result.textContent="Não encontramos um pedido ativo com este código. Se a loja excluiu o pedido de teste ou enviou um link antigo, solicite um novo link.";
   return;
  }
  const labels={recebido:"Pedido recebido",em_producao:"Em produção",pronto:"Pronto para retirada/entrega",entregue:"Pedido entregue",cancelado:"Pedido cancelado"};
  const card=document.createElement("div");card.style.cssText="padding:16px;border:1px solid #eee3d0;border-radius:12px;background:#fffdf8;text-align:left";
  const greeting=document.createElement("p");greeting.textContent="Olá, "+order.customer_name+"!";card.appendChild(greeting);
  const status=document.createElement("p");status.className="status";status.textContent="Status atual: "+(labels[order.status]||"Em atualização");card.appendChild(status);
  if(order.status==="cancelado"){
   const cancelled=document.createElement("div");cancelled.className="cancelled";cancelled.textContent="Esta encomenda foi cancelada. Se precisar de ajuda, fale diretamente com a Giirassol Flores.";card.appendChild(cancelled);
  }else{
   const steps=[["recebido","Pedido recebido"],["em_producao","Em produção"],["pronto","Pronto para retirada/entrega"],["entregue","Entregue"]];
   const current=steps.findIndex(step=>step[0]===order.status);
   const timeline=document.createElement("div");timeline.className="timeline";timeline.setAttribute("aria-label","Etapas do pedido");
   steps.forEach((step,index)=>{
    const row=document.createElement("div");row.className="step "+(index<current?"done":index===current?"done current":"pending");
    const dot=document.createElement("span");dot.className="dot";dot.textContent=index<current?"✓":index===current?"•":"";
    const name=document.createElement("span");name.className="step-name";name.textContent=step[1]+(index===current?" · etapa atual":"");
    row.append(dot,name);timeline.appendChild(row);
   });
   card.appendChild(timeline);
  }
  const updated=document.createElement("p");updated.className="muted";updated.textContent="Última atualização: "+new Date(order.status_updated_at).toLocaleString("pt-BR");card.appendChild(updated);
  const heading=document.createElement("p");heading.textContent="Itens da sua encomenda:";card.appendChild(heading);
  const list=document.createElement("ul");
  (Array.isArray(order.items)?order.items:[]).forEach(item=>{const li=document.createElement("li");li.textContent=(Number(item.quantity)||1)+" × "+String(item.name||"Produto");list.appendChild(li);});
  card.appendChild(list);result.replaceChildren(card);
 }catch(error){
  console.error("Falha na consulta de acompanhamento:",error);
  result.className="error";
  result.textContent="O serviço de acompanhamento está temporariamente indisponível. Envie esta mensagem à loja para que ela possa verificar: "+(error.message||error.code||"falha de conexão");
 }
})();
