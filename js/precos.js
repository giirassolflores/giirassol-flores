(async()=>{try{
  if(!window.supabase)return;
  const db=window.supabase.createClient("https://plwtpqjdloziqgshyisn.supabase.co","sb_publishable_7fL4YZHParuDFtxctX1bcA_aOkEljcf");
  const {data,error}=await db.from('bouquet_price_rules').select('first_flower,extra_flower,special_surcharge').eq('id',1).single();
  if(error||!data)return;
  const fmt=v=>Number(v).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
  document.querySelectorAll('tbody tr').forEach((row,i)=>row.cells[1].textContent=fmt(Number(data.first_flower)+i*Number(data.extra_flower)));
  const note=document.querySelector('.panel .note');if(note)note.textContent='Acima de 20 flores, cada unidade adicional continua somando '+fmt(data.extra_flower)+'. Flores da categoria “Flores especiais” têm acréscimo de '+fmt(data.special_surcharge)+' por flor, em qualquer composição. O valor é calculado automaticamente no carrinho.';
}catch(error){console.warn('Tabela de preços local exibida.',error);}})();
