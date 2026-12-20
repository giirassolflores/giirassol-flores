(async()=>{
  const status=document.getElementById('status');
  try{
    const client=window.supabase.createClient('https://plwtpqjdloziqgshyisn.supabase.co','sb_publishable_7fL4YZHParuDFtxctX1bcA_aOkEljcf');
    const {data,error}=await client.from('store_settings').select('whatsapp,instagram,logo_image,theme_bg,theme_header,theme_surface,theme_primary,theme_details,theme_text,theme_secondary,theme_accent,seasonal_campaigns').eq('id',1).maybeSingle();
    if(error) throw error;
    if(!data) return;
    const palettes={
      christmas:{theme_bg:"#FFF9F0",theme_header:"#FFF3E0",theme_surface:"#FFF7EA",theme_primary:"#C62828",theme_details:"#0F5132",theme_text:"#2E3B2D",theme_secondary:"#6B6B6B",theme_accent:"#D4AF37"},
      easter:{theme_bg:"#FBF7FF",theme_header:"#F1E6FA",theme_surface:"#FFFFFF",theme_primary:"#9165A8",theme_details:"#B66F91",theme_text:"#45394B",theme_secondary:"#827589",theme_accent:"#E8C7A5"},
      valentines:{theme_bg:"#FFF5F7",theme_header:"#FCE4EC",theme_surface:"#FFFFFF",theme_primary:"#B8325A",theme_details:"#7D2446",theme_text:"#482C37",theme_secondary:"#8B737C",theme_accent:"#E9A6B7"},
      anniversary:{theme_bg:"#FFF9E8",theme_header:"#FFF0BD",theme_surface:"#FFFFFF",theme_primary:"#D89A19",theme_details:"#6C8A45",theme_text:"#493B25",theme_secondary:"#85765B",theme_accent:"#F2C94C"},
      original:{theme_bg:"#fff9ef",theme_header:"#fff8e9",theme_surface:"#ffffff",theme_primary:"#687c52",theme_details:"#687c52",theme_text:"#4d473b",theme_secondary:"#877d6b",theme_accent:"#f5e6b8"}
    };
    const today=new Date(),todayKey=today.getFullYear()+"-"+String(today.getMonth()+1).padStart(2,"0")+"-"+String(today.getDate()).padStart(2,"0");
    const activeCampaign=(Array.isArray(data.seasonal_campaigns)?data.seasonal_campaigns:[]).filter(c=>c&&c.start_date&&c.end_date&&c.start_date<=todayKey&&c.end_date>=todayKey).sort((a,b)=>String(b.start_date).localeCompare(String(a.start_date)))[0]||null;
    const palette=activeCampaign?(palettes[activeCampaign.palette]||palettes.original):null;
    const theme={...data,...(palette||{})};
    const root=document.documentElement;
    [["--bg","theme_bg","#fff7d6"],["--header-bg","theme_header","#fffdf2"],["--primary","theme_primary","#687c52"],["--details","theme_details","#687c52"],["--ink","theme_text","#284b2b"],["--muted","theme_secondary","#647b55"],["--accent","theme_accent","#e5b900"]].forEach(([variable,key,fallback])=>root.style.setProperty(variable,theme[key]||fallback));
    root.style.setProperty("--line","color-mix(in srgb,"+(theme.theme_accent||"#e5b900")+" 48%, transparent)");
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content",theme.theme_bg||"#fff7d6");
    const digits=String(data.whatsapp||'5586981748569').replace(/\D/g,'');
    const wa='https://wa.me/'+digits;
    document.getElementById('whatsapp').href=wa;
    document.getElementById('socialWhatsapp').href=wa;
    const ig=String(data.instagram||'').trim();
    if(ig){
      const normalized=/^https?:\/\//i.test(ig)?ig:'https://www.instagram.com/'+ig.replace(/^@/,'').replace(/\/$/,'')+'/';
      document.getElementById('instagram').href=normalized;
      document.getElementById('socialInstagram').href=normalized;
    }else{
      document.getElementById('instagram').hidden=true;
      document.getElementById('socialInstagram').hidden=true;
    }
    if(data.logo_image){
      const img=document.createElement('img');img.src=data.logo_image;img.alt='Logo Giirassol Flores';img.className='logo';
      const old=document.getElementById('logo');old.replaceWith(img);
    }
  }catch(e){status.textContent='Os links principais continuam disponíveis.';console.warn('Não foi possível carregar os links da loja:',e);}
})();
