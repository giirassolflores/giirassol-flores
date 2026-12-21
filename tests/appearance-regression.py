"""Appearance tests using local pages and mocked database (no production writes)."""
from pathlib import Path
import runpy, os, io
from PIL import Image
from playwright.sync_api import sync_playwright
f=runpy.run_path(str(Path(__file__).with_name('browser-regression.py')),run_name='appearance_fixtures')
origin,server,handle=f['origin'],f['server'],f['handle']
mock=f['mock'].replace("shortcuts:[],seasonal_campaigns:[]","logo_image:'https://example.test/logo.png',hero_image:'https://example.test/banner.png',decor_header_left:'https://example.test/left.png',decor_header_right:'https://example.test/right.png',decor_hero_left_top:'https://example.test/top.gif',decor_hero_left_bottom:'https://example.test/bottom.gif',shortcuts:[{image:'images/1.jpeg'},{image:'images/2.jpeg'},{image:'images/3.jpeg'},{image:'images/4.jpeg'}],seasonal_campaigns:[],responsive_appearance:{notebook:{height:220,hero_image:'https://example.test/notebook.png',leftX:12,leftY:0,leftSize:80,rightSize:90},mobile:{decor_hero_left_top:null}}").replace("upsert(){write=true;return q}","upsert(payload){window.qaCalls.push({table,payload});write=true;return q}")
def image_bytes(size):
    buf=io.BytesIO();Image.new('RGB',size,'#debeaa').save(buf,format='PNG');return buf.getvalue()
banner=image_bytes((1080,720));strip=image_bytes((1080,135))
def route(r):
    if '@supabase/supabase-js@' in r.request.url:r.fulfill(status=200,content_type='application/javascript',body=mock)
    elif "example.test/" in r.request.url:r.fulfill(status=200,content_type="image/png",body=strip if ".gif" in r.request.url else banner)
    else:handle(r)
with sync_playwright() as pw:
    options={'headless':True,'args':['--no-sandbox','--disable-dev-shm-usage']}
    if os.getenv('QA_CHROMIUM_PATH'):options['executable_path']=os.environ['QA_CHROMIUM_PATH']
    browser=pw.chromium.launch(**options)
    ctx=browser.new_context(viewport={'width':1440,'height':900},reduced_motion='reduce')
    ctx.route('**/*',route)
    page=ctx.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(origin+'/depois/index.html')
    page.wait_for_function("document.documentElement.dataset.gfDevice==='desktop'")
    for w,h,d,cols,maxh,gif in [(1920,1080,'desktop',4,400,150),(1440,900,'desktop',4,400,150),(1366,768,'notebook',4,220,135),(1280,720,'notebook',4,220,135),(1024,768,'notebook',4,220,135),(820,1180,'tablet',3,300,100),(701,960,'tablet',3,300,100),(700,390,'mobile',2,260,60),(390,844,'mobile',2,260,60),(320,568,'mobile',2,260,60)]:
        page.set_viewport_size({'width':w,'height':h})
        page.wait_for_function('d=>document.documentElement.dataset.gfDevice===d',arg=d)
        page.wait_for_timeout(100)
        m=page.evaluate("""()=>{const hero=document.querySelector('.hero-background'),gif=document.getElementById('decorHeroFrameBottom'),top=document.getElementById('decorHeroFrameTop');return {banner:hero.getBoundingClientRect().height,src:hero.getAttribute('src'),gif:gif.getBoundingClientRect().height,top:top.hasAttribute('src'),cols:getComputedStyle(document.querySelector('#products')).gridTemplateColumns.split(' ').length,overflow:document.documentElement.scrollWidth-innerWidth,carousel:document.querySelectorAll('#shortcuts .shortcut').length,promo:!!document.querySelector('.promotion-card')}}""")
        assert m['banner']<=maxh+1 and m['gif']<=gif+1 and m['cols']==cols and m['overflow']<=2,(w,m)
        assert m['top']==(d!='mobile') and ('notebook.png' in m['src'])==(d=='notebook'),(w,m)
        assert m['carousel']>=4 and m['promo'],(w,m)
        page.wait_for_function("document.querySelector('.hero-background').naturalWidth>0")
        g=page.evaluate('''()=>{const rect=s=>document.querySelector(s).getBoundingClientRect();const c=rect('#products'),t=rect('#tabs'),i=rect('.carousel-wrap'),banner=rect('.hero-background'),strip=rect('#decorHeroFrameBottom'),dock=rect('.mobile-bottom-nav'),wa=rect('.whatsapp-float'),cart=rect('.carttoggle');return {catalog:c.width,tabs:t.width,inspiration:i.width,banner:banner.width,strip:strip.width,waY:wa.y,cartY:cart.y,dockY:dock.y,dockBottom:dock.bottom,waBottom:wa.bottom,cartBottom:cart.bottom}}''')
        assert g['catalog']>=min(w*.88,1680)-2 and abs(g['catalog']-g['tabs'])<3 and abs(g['catalog']-g['inspiration'])<3,(w,g)
        assert abs(g['banner']-g['strip'])<=2,(w,g)
        buttons=page.locator('.mobile-head-actions button').evaluate_all('(els)=>els.map(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom}})')
        assert buttons[0]['right']<=buttons[1]['left']+1 and abs(buttons[0]['top']-buttons[1]['top'])<=2,(w,buttons)
        header=page.evaluate('''()=>{const rect=s=>{const r=document.querySelector(s).getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}};return {host:rect('.brand-header'),logo:rect('.store-logo'),menu:rect('.menu-open'),actions:rect('.mobile-head-actions'),left:rect('#decorHeaderLeft'),right:rect('#decorHeaderRight')}}''')
        assert header['left']['width']>0 and header['right']['width']>0,(w,header)
        assert header['left']['left']>=header['host']['left']-1 and header['right']['right']<=header['host']['right']+1,(w,header)
        assert header['left']['right']<=header['menu']['left']+1 and header['right']['left']>=header['actions']['right']-1,(w,header)
        assert header['menu']['right']<=header['logo']['left']+1 and header['actions']['left']>=header['logo']['right']-1,(w,header)
        assert abs(header['right']['right']-header['host']['right'])<=2,(w,header)
        assert abs(header['left']['left']-header['host']['left']-(12 if d=='notebook' else 0))<=2,(w,header)
        if d=='notebook':assert abs(header['left']['top']-header['host']['top'])<=2 and header['left']['width']<=81,(w,header)
        assert g['waY']>=g['dockY']-2 and g['cartY']>=g['dockY']-2 and g['waBottom']<=g['dockBottom']+2 and g['cartBottom']<=g['dockBottom']+2,(w,g)
        print(w,d,cols,'cards; banner/GIF:',round(m['banner']),round(m['gif']))
        assert not errors,errors
    page.set_viewport_size({'width':1280,'height':800})
    page.goto(origin+'/depois/admin.html?qaadmin=1')
    page.locator('#app').wait_for(state='visible')
    page.locator('#adminNav button[data-panel="aparencia"]').click()
    page.locator('#gfDevice').wait_for()
    assert page.locator('#gfLayout-height').input_value()=='220'
    page.locator('#gfLayout-height').fill('260')
    page.locator('#gfLayout-height').blur()
    assert page.locator('#gfLayout-leftX').input_value()=='12'
    page.locator('#gfLayout-leftX').fill('23');page.locator('#gfLayout-leftX').blur()
    page.locator('#gfLayout-leftY').fill('100');page.locator('#gfLayout-leftY').blur()
    page.locator('#gfLayout-rightSize').fill('110');page.locator('#gfLayout-rightSize').blur()
    page.locator('#gfDevice').select_option('mobile')
    assert page.locator('#gfLayout-leftX').input_value()=='0'
    assert page.locator('#gfLayout-height').input_value()=='260'
    page.locator('#gfLayout-columns').fill('1');page.locator('#gfLayout-columns').blur()
    page.locator('#gfDevice').select_option('notebook')
    assert page.locator('#gfLayout-height').input_value()=='260'
    page.locator('#gfPaletteName').fill('Teste');page.locator('#gfSavePalette').click()
    draft=page.evaluate("JSON.parse(localStorage.getItem('gf_appearance_draft_v1'))")
    assert draft['responsive_appearance']['mobile']['columns']==1 and len(draft['responsive_appearance']['palettes'])==1
    assert not page.evaluate("qaCalls.some(x=>x.table==='store_settings')")
    page.locator('#gfPreviewDevice').click()
    frame=page.frame_locator('#gfDeviceViewport iframe')
    frame.locator('.hero-background').wait_for()
    assert frame.locator('html').get_attribute('data-gf-device')=='notebook'
    assert frame.locator('#decorHeaderLeft').evaluate("el=>parseFloat(el.style.left)")==23
    assert frame.locator('#decorHeaderRight').evaluate("el=>parseFloat(el.style.width)")==110
    page.locator('#gfPublishDraft').click()
    page.wait_for_function("qaCalls.some(x=>x.table==='store_settings'&&x.payload.responsive_appearance)")
    saved=page.evaluate("qaCalls.find(x=>x.table==='store_settings'&&x.payload.responsive_appearance).payload")
    assert saved['responsive_appearance']['notebook']['height']==260 and saved['responsive_appearance']['mobile']['columns']==1
    assert saved['responsive_appearance']['notebook']['leftX']==23 and saved['responsive_appearance']['notebook']['leftY']==100 and saved['responsive_appearance']['notebook']['rightSize']==110
    assert 'shortcuts' in saved and len(saved['shortcuts'])==4
    assert not errors,errors
    browser.close()
server.shutdown()
print('Responsive appearance: passed')
