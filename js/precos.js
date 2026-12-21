(async()=>{try{
  if(!window.supabase)return;
  const db=window.supabase.createClient("https://plwtpqjdloziqgshyisn.supabase.co","sb_publishable_7fL4YZHParuDFtxctX1bcA_aOkEljcf");
  const {data,error}=await db.from('bouquet_price_rules').select('quantity_prices,special_surcharge').eq('id',1).single();
  if(error||!Array.isArray(data?.quantity_prices)||data.quantity_prices.length!==50||data.quantity_prices.some((v,i,a)=>v==null||!Number.isFinite(Number(v))||Number(v)<=0||(i>0&&Number(v)<Number(a[i-1])))||data.special_surcharge==null||!Number.isFinite(Number(data.special_surcharge))||Number(data.special_surcharge)<0)return;
  const fmt=v=>Number(v).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
  document.querySelectorAll('tbody tr').forEach((row,i)=>row.cells[1].textContent=fmt(data.quantity_prices[i]));
  const note=document.querySelector('.panel .note');if(note)note.textContent='Acima de 50 flores, solicite um orçamento personalizado pelo WhatsApp. Flores da categoria “Flores especiais” têm acréscimo de '+fmt(data.special_surcharge)+' por flor, em qualquer composição. O valor é calculado automaticamente no carrinho.';
}catch(error){console.warn('Tabela de preços local exibida.',error);}})();