"""Appearance tests using local pages and mocked database (no production writes)."""
from pathlib import Path
import runpy, os
from playwright.sync_api import sync_playwright
f=runpy.run_path(str(Path(__file__).with_name('browser-regression.py')),run_name='appearance_fixtures')
origin,server,handle=f['origin'],f['server'],f['handle']
mock=f['mock'].replace("shortcuts:[],seasonal_campaigns:[]","hero_image:'https://example.test/banner.png',decor_hero_left_top:'https://example.test/top.gif',decor_hero_left_bottom:'https://example.test/bottom.gif',shortcuts:[{image:'images/1.jpeg'},{image:'images/2.jpeg'},{image:'images/3.jpeg'},{image:'images/4.jpeg'}],seasonal_campaigns:[],responsive_appearance:{notebook:{height:220,hero_image:'https://example.test/notebook.png'},mobile:{decor_hero_left_top:null}}").replace("upsert(){write=true;return q}","upsert(payload){window.qaCalls.push({table,payload});write=true;return q}")
def route(r):
    if '@supabase/supabase-js@' in r.request.url:r.fulfill(status=200,content_type='application/javascript',body=mock)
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
    for w,h,d,cols,maxh,gif in [(1920,1080,'desktop',4,350,80),(1440,900,'desktop',4,350,80),(1280,720,'notebook',4,220,65),(1024,768,'notebook',4,220,65),(820,1180,'tablet',3,240,50),(701,960,'tablet',3,240,50),(700,390,'mobile',2,200,40),(390,844,'mobile',2,200,40),(320,568,'mobile',2,200,40)]:
        page.set_viewport_size({'width':w,'height':h})
        page.wait_for_function('d=>document.documentElement.dataset.gfDevice===d',arg=d)
        page.wait_for_timeout(100)
        m=page.evaluate("""()=>{const hero=document.querySelector('.hero-background'),gif=document.getElementById('decorHeroFrameBottom'),top=document.getElementById('decorHeroFrameTop');return {banner:hero.getBoundingClientRect().height,src:hero.getAttribute('src'),gif:gif.getBoundingClientRect().height,top:top.hasAttribute('src'),cols:getComputedStyle(document.querySelector('#products')).gridTemplateColumns.split(' ').length,overflow:document.documentElement.scrollWidth-innerWidth,carousel:document.querySelectorAll('#shortcuts .shortcut').length,promo:!!document.querySelector('.promotion-card')}}""")
        assert m['banner']<=maxh+1 and m['gif']<=gif+1 and m['cols']==cols and m['overflow']<=2,(w,m)
        assert m['top']==(d!='mobile') and ('notebook.png' in m['src'])==(d=='notebook'),(w,m)
        assert m['carousel']>=4 and m['promo'],(w,m)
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
    page.locator('#gfDevice').select_option('mobile')
    assert page.locator('#gfLayout-height').input_value()=='200'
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
    page.locator('#gfPublishDraft').click()
    page.wait_for_function("qaCalls.some(x=>x.table==='store_settings'&&x.payload.responsive_appearance)")
    saved=page.evaluate("qaCalls.find(x=>x.table==='store_settings'&&x.payload.responsive_appearance).payload")
    assert saved['responsive_appearance']['notebook']['height']==260 and saved['responsive_appearance']['mobile']['columns']==1
    assert 'shortcuts' in saved and len(saved['shortcuts'])==4
    assert not errors,errors
    browser.close()
server.shutdown()
print('Responsive appearance: passed')
