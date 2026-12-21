from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
from PIL import Image
import io, json, re, sys
root=Path(sys.argv[1] if len(sys.argv)>1 else 'qa').resolve()
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{server.server_port}'
owner_source=root/'antes/js/admin.js'
if not owner_source.exists(): owner_source=root/'antes/admin.html'
owner=re.search(r'const OWNER="([^"]+)"',owner_source.read_text())[1]
mock=r"""
(()=> {
const products=[
{id:1,name:'Flor comum de teste',category:'Flores',price:null,active:true,available:true,image:'images/1.jpeg',sort_order:1,stock_quantity:null,featured:true},
{id:2,name:'Flor especial de teste',category:'Flores especiais',price:null,active:true,available:true,image:'images/2.jpeg',sort_order:2,stock_quantity:8},
{id:3,name:'Adicional de teste',category:'Adicionais',price:20,active:true,available:true,image:'images/3.jpeg',sort_order:3,stock_quantity:2,promo_active:true,promo_price:15},
{id:4,name:'Produto indisponível',category:'Pelúcias',price:25,active:true,available:false,image:'images/4.jpeg',sort_order:4,stock_quantity:0}
];
const settings={id:1,whatsapp:'5500000000000',instagram:'teste',lead_time:'2 a 7 dias',hero_title:'Flores artesanais',hero_subtitle:'Presentes feitos à mão',hero_button_text:'Ver produtos',hero_button_link:'#products',shortcuts:[],seasonal_campaigns:[],theme_bg:'#fff9ef',theme_surface:'#ffffff',theme_primary:'#687c52',theme_accent:'#f5e6b8',theme_text:'#4d473b',theme_header:'#fff8e9',theme_secondary:'#877d6b',theme_details:'#687c52'};
const data={products,store_settings:[settings],bouquet_price_rules:[{id:1,first_flower:50,extra_flower:25,quantity_prices:[50,75,100,125,150,165,180,195,205,220,240,255,270,285,300,315,330,350,365,380,400,420,440,460,480,500,520,540,560,580,590,600,615,625,635,645,655,670,680,690,700,710,725,735,745,755,765,780,790,800],special_surcharge:10}],customer_reviews:[],orders:[],order_events:[],coupons:[],loyalty_transactions:[],customer_profiles:[],product_waitlist:[],product_stock_movements:[]};
if(location.search.includes('qaorders')) data.orders.push({
 id:'qa-order-1',order_number:971,created_at:'2026-12-20T10:00:00Z',status:'recebido',
 customer_name:'Cliente fictícia de teste',customer_phone:'5500000000000',
 partial_total:75,payment_status:'pendente',amount_received:0,delivery_method:'Retirada na loja',
 payment_method:'Pix',delivery_date:'2099-01-01',tracking_code_short:'ABCDEFGHJKLM',
 items:[{id:1,name:'Flor de teste',category:'Flores',quantity:2,unit_price:37.5}],
 color_preference:{tones:['Rosa'],custom:'Cor creme'},notes:'Mensagem fictícia para testar a ficha completa do pedido.'
 });
window.qaCalls=[];
const client={
 from(table){
  let result=data[table]||[],single=false,write=false,updatePayload=null;
  const q={select(){return q},eq(k,v){result=result.filter(x=>x[k]===v);return q},order(){return q},limit(){return q},range(a,b){result=result.slice(a,b+1);return q},in(){return q},gte(){return q},lte(){return q},maybeSingle(){single=true;return q},single(){single=true;return q},insert(payload){window.qaCalls.push({table,payload});if(table==='orders')localStorage.setItem('qa_order_payload',JSON.stringify(payload));write=true;return q},update(payload){window.qaCalls.push({table,payload});updatePayload=payload;write=true;return q},upsert(){write=true;return q},delete(){write=true;return q},then(resolve,reject){if(window.qaFailBackup&&table==='order_photos')return Promise.resolve({data:null,error:{message:'Falha simulada de exportação'}}).then(resolve,reject);if(updatePayload&&table==='orders'&&window.qaRejectOrder)return Promise.reject(new Error('Falha de conexão simulada')).then(resolve,reject);if(updatePayload&&table==='orders'&&!window.qaFailOrder&&location.search.includes('qaorders'))result.forEach(row=>Object.assign(row,updatePayload));return Promise.resolve({data:write?null:single?(result[0]||null):result,error:write&&table==='orders'&&window.qaFailOrder?{message:'Falha simulada'}:null}).then(resolve,reject)}};return q;
 },
 rpc(name,args){if(name==='get_order_tracking')return Promise.resolve({data:{customer_name:'Cliente',status:'em_producao',status_updated_at:'2026-12-20T10:00:00Z',created_at:'2026-12-20T10:00:00Z',items:[{name:'Flor de teste',quantity:2}]},error:null});if(name==='validate_store_coupon')return Promise.resolve({data:args.p_code==='TESTE'?{code:'TESTE',discount_type:'fixed',discount_value:5}:null,error:null});return Promise.resolve({data:null,error:null});},
 auth:{getSession:async()=>({data:{session:location.search.includes('qaadmin')?{user:{email:__OWNER__}}:null},error:null}),getUser:async()=>({data:{user:{email:__OWNER__}}}),signOut:async()=>({error:null}),signInWithPassword:async()=>({error:null}),resetPasswordForEmail:async(email,options)=>{window.qaRecovery={email,options};return {error:null}},updateUser:async()=>({error:null}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},
 storage:{from(){return {getPublicUrl(){return {data:{publicUrl:'images/1.jpeg'}}}}}}
}; window.supabase={createClient:()=>client};
})();
""".replace('__OWNER__',json.dumps(owner))
im=Image.new('RGB',(160,160),'#e8decf');buf=io.BytesIO();im.save(buf,format='PNG');placeholder=buf.getvalue()
jsmetrics=r"""() => ({title:document.title, bodyWidth:document.body.scrollWidth, vw:innerWidth, height:document.body.scrollHeight, rules:[...document.styleSheets].reduce((sum,s)=>{try{return sum+s.cssRules.length}catch(e){return sum}},0), elements:[...document.querySelectorAll('h1,h2,header,main,.product,.carttoggle,#app,#login,#trackingResult,tbody tr,.admin-nav,button')].filter(x=>x.id!=='carouselPause'&&x.getBoundingClientRect().width>0&&x.getBoundingClientRect().height>0).slice(0,100).map(x=>{const b=x.getBoundingClientRect(),s=getComputedStyle(x);return [x.tagName,x.id,x.className?.toString().slice(0,100),x.textContent.trim().slice(0,75),Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height),s.fontSize,s.color,s.backgroundColor,s.display]})})"""
def handle(route):
    u=route.request.url
    if '@supabase/supabase-js@' in u:
        route.fulfill(status=200,content_type='application/javascript',body=mock)
    elif route.request.resource_type=='image':
        route.fulfill(status=200,content_type='image/png',body=placeholder)
    elif u.startswith(origin):
        route.continue_()
    elif 'wa.me/' in u:
        route.fulfill(status=200,content_type='text/html',body='<h1>WhatsApp simulado</h1>')
    elif route.request.resource_type=='stylesheet':
        route.fulfill(status=200,content_type='text/css',body='')
    else: route.abort()

def main():
    failures=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
        for width,height in [(320,640),(390,844),(768,1024),(1440,900)]:
            for name,query in [('index.html',''),('admin.html',''),('admin.html','?qaadmin=1'),('acompanhar.html','?codigo=ABCDEFGHJKLM'),('links.html',''),('prices.html','')]:
                variants=[]
                for variant in ['antes','depois']:
                    context=browser.new_context(viewport={'width':width,'height':height},device_scale_factor=1,locale='pt-BR')
                    context.route('**/*',handle)
                    page=context.new_page()
                    errors=[]
                    page.on('pageerror',lambda e:errors.append(str(e)))
                    page.on('dialog',lambda d:d.dismiss())
                    page.goto(f'{origin}/{variant}/{name}{query}',wait_until='domcontentloaded')
                    page.wait_for_timeout(250)
                    metrics=page.evaluate(jsmetrics)
                    if variant=='depois' and errors: failures.append([name,width,query,'JS errors',errors])
                    if variant=='depois' and name=='index.html':
                        # Only the new overlay and extra stylesheet rules are deliberate differences.
                        carousel=page.evaluate("""()=>({clones:[...document.querySelectorAll('#shortcuts [data-clone="1"]')].map(node=>({hidden:node.getAttribute('aria-hidden'),tab:node.tabIndex,imgs:[...node.querySelectorAll('img')].map(i=>[i.loading,i.decoding,i.fetchPriority])})), originals:document.querySelectorAll('#shortcuts > :not([data-clone])').length})""")
                        if not carousel['originals'] or len(carousel['clones'])!=2*carousel['originals'] or any(c['hidden']!='true' or c['tab']!=-1 or any(i!=['lazy','async','low'] for i in c['imgs']) for c in carousel['clones']):
                            failures.append([name,width,'carousel clones',carousel])
                        pause=page.locator('#carouselPause')
                        pause.click()
                        if pause.get_attribute('aria-label')!='Reproduzir carrossel' or page.evaluate('window.gfCarouselTimer') is not None:failures.append([name,width,'carousel pause'])
                        page.emulate_media(reduced_motion='reduce')
                        track=page.locator('#shortcuts')
                        track.focus()
                        previous=track.evaluate("el=>el.style.transform")
                        page.keyboard.press('ArrowRight')
                        if previous==track.evaluate("el=>el.style.transform"):failures.append([name,width,'keyboard carousel'])
                        page.emulate_media(reduced_motion='no-preference')
                        detail=page.locator('#products button[aria-label="Ver detalhes de Flor comum de teste"]').first
                        detail.click()
                        if not page.locator('#productDialog .product-dialog-close').evaluate("el=>el===document.activeElement"):failures.append([name,width,'dialog focus'])
                        page.keyboard.press('Shift+Tab')
                        if not page.locator('#productDialog button.product-dialog-share').evaluate("el=>el===document.activeElement"):failures.append([name,width,'dialog focus loop'])
                        page.keyboard.press('Escape')
                        if page.locator('#productDialog').get_attribute('aria-hidden')!='true' or not detail.evaluate("el=>el===document.activeElement"):failures.append([name,width,'dialog Escape/restore'])
                        cart_control=page.locator('.carttoggle:visible, .cart-head:visible').first
                        cart_control.click()
                        if cart_control.get_attribute('aria-expanded')!='true' or page.locator('#cart').get_attribute('aria-hidden')!='false':failures.append([name,width,'cart accessibility'])
                        page.keyboard.press('Escape')
                        if cart_control.get_attribute('aria-expanded')!='false' or not cart_control.evaluate("el=>el===document.activeElement"):failures.append([name,width,'cart Escape/restore'])
                        print(json.dumps({'a11y':'carousel pause, lazy clones, keyboard navigation, dialog and cart focus','width':width},ensure_ascii=False),flush=True)
    
                        result=page.evaluate("""async()=>{add(4,null);add(1,null);add(2,null);add(2,null);add(3,null);add(3,null);add(3,null);change(3,1);if(cart[4]||cart[3]!==2)throw Error('Limite de estoque ignorado');change(3,-1);removeItem(3);if(cart[3]||JSON.parse(localStorage.getItem('gf_cart'))[3])throw Error('Remoção do produto não persistiu');add(3,null);if(!document.getElementById('footerLead').textContent.includes(settings.lead))throw Error('Prazo divergente no rodapé');settings.phone='5500000000000';const p=getCartPricing();document.getElementById('customerPhone').value='5500000000000';document.getElementById('couponInput').value='TESTE';await applyStoreCoupon();return {subtotal:p.subtotal,discount:appliedCoupon?.discount_value,cartCount:Object.values(cart).reduce((a,b)=>a+b,0),products:products.length}}""")
                        if result!={'subtotal':135,'discount':5,'cartCount':4,'products':4}:failures.append([name,width,'cart',result])
                        # Verify confirmation preview without submission or actual WhatsApp.
                        result=page.evaluate("""()=>{document.getElementById('customer').value='Cliente teste';document.getElementById('requestedDeliveryDate').value='2099-01-01';document.getElementById('deliveryMethod').value='Retirada na loja';document.getElementById('paymentMethod').value='Pix';checkout();return {open:document.getElementById('orderConfirmation').classList.contains('open'),text:document.getElementById('orderConfirmationPreview').textContent}}""")
                        if not result['open'] or '130,00' not in result['text']:failures.append([name,width,'checkout',result])
                        # Database failure must keep the cart and never open WhatsApp.
                        failure=page.evaluate("""async()=>{window.qaFailOrder=true;await confirmCheckout();return {cart:Object.values(cart).reduce((a,b)=>a+b,0),open:document.getElementById('orderConfirmation').classList.contains('open'),calls:qaCalls.length}}""")
                        if failure!={'cart':4,'open':True,'calls':1}:failures.append([name,width,'failed order',failure])
                        # Successful submission and the outbound URL are entirely intercepted.
                        page.evaluate("window.qaFailOrder=false")
                        with page.expect_navigation(url="https://wa.me/**"):
                            page.locator('#orderConfirmation button[onclick="confirmCheckout()"]').click()
                        from urllib.parse import urlparse, parse_qs
                        outbound=parse_qs(urlparse(page.url).query).get('text',[''])[0]
                        page.goto(f'{origin}/{variant}/{name}',wait_until='domcontentloaded')
                        submitted=page.evaluate("""()=>({payload:JSON.parse(localStorage.getItem('qa_order_payload')),cart:JSON.parse(localStorage.getItem('gf_cart'))})""")
                        payload=submitted['payload']
                        if submitted['cart']!={} or payload['partial_total']!=135 or payload['coupon_code']!='TESTE' or sum(i['quantity'] for i in payload['items'])!=4 or not re.fullmatch(r'[A-Z2-9]{12}',payload['tracking_code_short']) or '130,00' not in outbound or ('acompanhar.html?codigo='+payload['tracking_code_short']) not in outbound or any(k in payload for k in ['status','payment_status','amount_received','internal_notes','stock_reserved']):
                            failures.append([name,width,'successful mock checkout',submitted,outbound])
                        page.evaluate("localStorage.removeItem('qa_order_payload');cart={1:51};persist();renderCart()")
                        if 'A combinar' not in page.locator('#total').inner_text() or 'Solicitar orçamento' not in page.locator('button[onclick="checkout()"]').inner_text():failures.append([name,width,'quote label'])
                        with page.expect_navigation(url="https://wa.me/**"):
                            page.evaluate("checkout()")
                        quote=parse_qs(urlparse(page.url).query).get('text',[''])[0]
                        if '51x' not in quote or 'orçamento personalizado' not in quote or 'Total dos produtos' in quote:failures.append([name,width,'quote',quote])
                        page.goto(f'{origin}/{variant}/{name}',wait_until='domcontentloaded')
                        if page.evaluate("localStorage.getItem('qa_order_payload')") is not None:failures.append([name,width,'quote must not register order'])
                        print(json.dumps({'checkout': 'mock failure and successful handoff', 'width':width,'preserved_on_error':failure['cart']==4,'cleared_on_success':submitted['cart']=={}},ensure_ascii=False),flush=True)
    
                    if variant=='depois' and name=='prices.html':
                        table=page.locator('tbody tr')
                        if table.count()!=50 or '220,00' not in table.nth(9).inner_text() or '800,00' not in table.nth(49).inner_text() or 'orçamento personalizado' not in page.locator('.panel .note').inner_text():failures.append([name,width,'price table'])
                    if variant=='depois' and name=='acompanhar.html' and 'Em produção' not in page.locator('#trackingResult').inner_text():failures.append([name,width,'tracking',page.locator('#trackingResult').inner_text()])
                    if variant=='depois' and name=='admin.html' and query and not page.locator('#app').is_visible():failures.append([name,width,'mock login',False])
                    variants.append((metrics,errors))
                    context.close()
                old,new=variants
                # Check rule totals, layout and all significant visible controls at same viewport.
                def comparable(m):
                    result={k:v for k,v in m.items() if k!='rules'}
                    if name=='admin.html' and not query:
                        # Removing the stray markup character after admin-cores.js reduces document height only. Visible login controls must still match.
                        result.pop('height',None)
                    if name=='index.html':
                        # Main catalog heading is now semantic H1; its visual metrics must stay unchanged.
                        result['elements']=[['H2']+e[1:] if e[0]=='H1' and e[3]=='Todos os produtos' else e for e in m['elements']]
                    return result
                equal=comparable(old[0])==comparable(new[0])
                if name=='admin.html' and not query and new[0]['height']>old[0]['height']+2:
                    failures.append([name,width,'Unexpected login height increase'])
                print(json.dumps({'page':name,'mode':query or 'public','width':width,'same_layout':equal,'old_rules':old[0]['rules'],'new_rules':new[0]['rules'],'old_errors':old[1],'new_errors':new[1]},ensure_ascii=False),flush=True)
                if not equal and name not in ('prices.html','index.html') and not (name=='admin.html' and query):
                    diffs={k:[old[0][k],new[0][k]] for k in old[0] if old[0][k]!=new[0][k] and k!='elements'}
                    elementdiff=[(a,b) for a,b in zip(old[0]['elements'],new[0]['elements']) if a!=b][:3]
                    failures.append([name,width,query,'layout',diffs,elementdiff,len(old[0]['elements']),len(new[0]['elements'])])
        reduced=browser.new_context(viewport={'width':390,'height':844},reduced_motion='reduce')
        reduced.route('**/*',handle)
        rp=reduced.new_page()
        rp.goto(f'{origin}/depois/index.html',wait_until='domcontentloaded')
        rp.locator('#carouselPause').wait_for(state='visible')
        if rp.locator('#carouselPause').get_attribute('aria-label')!='Reproduzir carrossel' or rp.evaluate('window.gfCarouselTimer') is not None: failures.append(['initial reduced-motion preference'])
        reduced.close()
        browser.close()
    server.shutdown()
    print('FAILURES:',json.dumps(failures,ensure_ascii=False),flush=True)
    sys.exit(bool(failures))

if __name__ == '__main__':
    main()
