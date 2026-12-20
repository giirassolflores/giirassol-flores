"""Responsive smoke tests, exclusively against local pages and mocked services."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, os, runpy, sys

fixture = runpy.run_path(str(Path(__file__).with_name('browser-regression.py')), run_name='responsive_fixtures')
origin, handle, server = (fixture[k] for k in ('origin', 'handle', 'server'))
sizes = [(320,568),(360,800),(390,844),(430,932),(568,320),(844,390),
         (600,960),(768,1024),(820,1180),(1024,768),(1280,720),(1440,900),(1920,1080)]
engine = sys.argv[2] if len(sys.argv)>2 else 'chromium'
if engine != 'chromium':
    sizes = [(320,568),(390,844),(844,390),(768,1024),(1024,768),(1440,900)]
failures=[]
checks=0
geometry = r"""() => {
 const w=innerWidth, visible=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'};
 const localScroll=e=>{for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){if(['auto','scroll'].includes(getComputedStyle(p).overflowX)&&p.scrollWidth>p.clientWidth+1)return true;}return false};
 const controls=[...document.querySelectorAll('main button, main input:not([type=hidden]), main select, main textarea, .admin-panel button, .admin-panel input, .admin-panel select, .admin-panel textarea')].filter(e=>visible(e)&&!localScroll(e)&&!e.closest('#shortcuts,#cart:not(.open),[aria-hidden=true]'));
 return {viewport:w,document:document.documentElement.scrollWidth,body:document.body.scrollWidth,
   clipped:controls.filter(e=>{let r=e.getBoundingClientRect();return r.left < -2||r.right>w+2}).map(e=>({id:e.id||e.className||e.tagName,text:(e.textContent||'').trim().slice(0,38),left:Math.round(e.getBoundingClientRect().left),right:Math.round(e.getBoundingClientRect().right)})).slice(0,20)};
}"""
def verify(page, key):
    global checks
    checks+=1
    m=page.evaluate(geometry)
    if max(m['document'],m['body'])>m['viewport']+2 or m['clipped']:
        failures.append([key,m])
    if not page.locator('meta[name=viewport]').count():
        failures.append([key,'missing viewport meta'])

with sync_playwright() as pw:
    options={'headless':True}
    if engine=='chromium':
        options['args']=['--no-sandbox','--disable-dev-shm-usage']
        if os.getenv('QA_CHROMIUM_PATH'):
            options['executable_path']=os.environ['QA_CHROMIUM_PATH']
    browser=getattr(pw,engine).launch(**options)
    for width,height in sizes:
        context=browser.new_context(viewport={'width':width,'height':height},
            device_scale_factor=1, locale='pt-BR', has_touch=width<=1024,
            is_mobile=engine!='firefox' and width<=430, reduced_motion='reduce')
        context.route('**/*',handle)
        page=context.new_page()
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.on('dialog',lambda d:d.dismiss())
        key=f'{engine} {width}x{height}'
        for name,query in [('index.html',''),('prices.html',''),('links.html',''),
                           ('acompanhar.html','?codigo=ABCDEFGHJKLM'),('admin.html',''),
                           ('admin.html','?qaadmin=1')]:
            page.goto(f'{origin}/depois/{name}{query}',wait_until='domcontentloaded')
            if name=='index.html':
                page.locator('#products button[aria-label="Ver detalhes de Flor comum de teste"]').first.wait_for()
            if name=='admin.html' and query:
                page.locator('#app').wait_for(state='visible')
            verify(page,f'{key} {name}{query}')
            if name=='admin.html' and query:
                panels=page.locator('#adminNav button[data-panel]').evaluate_all('(els)=>els.map(el=>el.dataset.panel)')
                for panel in panels:
                    menu=page.locator('#adminMenuToggle')
                    if menu.is_visible():
                        menu.click()
                        if menu.get_attribute('aria-expanded')!='true':
                            failures.append([key,panel,'drawer did not open'])
                    page.locator(f'#adminNav button[data-panel="{panel}"]').click()
                    active=page.locator(f'[data-panel-content="{panel}"]')
                    if not active.is_visible():
                        failures.append([key,panel,'panel hidden'])
                    verify(page,f'{key} admin/{panel}')
            if name=='index.html':
                detail=page.locator('#products button[aria-label="Ver detalhes de Flor comum de teste"]').first
                detail.click()
                verify(page,f'{key} product dialog')
                page.keyboard.press('Escape')
                cart_control=page.locator('.carttoggle:visible, .cart-head:visible').first
                cart_control.click()
                verify(page,f'{key} cart')
                page.keyboard.press('Escape')
        if errors: failures.append([key,'JS errors',errors])
        context.close()
        print(f'{key}: validated',flush=True)
    browser.close()
server.shutdown()
print(f'{checks} layout checks; {len(failures)} failures',flush=True)
print(json.dumps(failures,ensure_ascii=False,indent=2),flush=True)
sys.exit(bool(failures))
