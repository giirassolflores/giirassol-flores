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
            if name=='admin.html' and not query:
                page.locator('#recoverAdminBtn').click()
                page.wait_for_function('window.qaRecovery!==undefined')
                if page.evaluate('qaRecovery.options.redirectTo')!='https://giirassolflores.github.io/giirassol-flores/admin.html':
                    failures.append([key,'wrong recovery redirect'])
            if name=='admin.html' and query:
                menu=page.locator('#adminMenuToggle')
                search=page.locator('#adminQuickSearch')
                if menu.is_visible():
                    menu.click()
                    if not page.locator('#adminSidebar').evaluate('el=>el.contains(document.activeElement)&&el.getAttribute("role")==="dialog"') or not page.locator('#adminPanels').evaluate('el=>el.inert'):
                        failures.append([key,'drawer focus and background'])
                    search.focus()
                    page.keyboard.press('Shift+Tab')
                    if not page.locator('#adminNav button').last.evaluate('el=>el===document.activeElement'):
                        failures.append([key,'drawer keyboard loop'])
                    page.keyboard.press('Escape')
                    if menu.get_attribute('aria-expanded')!='false' or not menu.evaluate('el=>el===document.activeElement') or page.locator('#adminPanels').evaluate('el=>el.inert'):
                        failures.append([key,'drawer Escape and focus restore'])
                    menu.click()
                search.fill('pedido')
                matches=page.locator('.admin-panel.active').count()
                if matches<2 or page.locator('.admin-panel.active > .card:visible').count()<2:
                    failures.append([key,'search results across panels',matches])
                if menu.is_visible():
                    search.press('Enter')
                    if menu.get_attribute('aria-expanded')!='false':failures.append([key,'search Enter'])
                    menu.click()
                search.fill('sem-resultados-qa-876543')
                if page.locator('.admin-panel.active').count()!=0:failures.append([key,'empty search'])
                search.fill('')
                if menu.is_visible():page.keyboard.press('Escape')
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
                result=page.evaluate("""()=>{const input=document.getElementById('mobileSearchInput');input.value='flór comum';renderProducts();const ok=document.getElementById('products').textContent.includes('Flor comum de teste')&&!document.getElementById('products').textContent.includes('Flor especial de teste');input.value='';renderProducts();return ok;}""")
                if not result:failures.append([key,'accent-insensitive catalog search'])
                if page.locator('.catalog-heading h1').count()!=1:
                    failures.append([key,'semantic main heading'])
                mobile_menu=page.locator('[aria-controls="mobileDrawer"]')
                if mobile_menu.is_visible():
                    mobile_menu.click()
                    drawer=page.locator('#mobileDrawer')
                    if drawer.get_attribute('aria-hidden')!='false' or mobile_menu.get_attribute('aria-expanded')!='true' or not drawer.evaluate('el=>el.contains(document.activeElement)'):
                        failures.append([key,'catalog drawer open and focus'])
                    verify(page,f'{key} catalog drawer')
                    page.keyboard.press('Escape')
                    if drawer.get_attribute('aria-hidden')!='true' or not mobile_menu.evaluate('el=>el===document.activeElement'):
                        failures.append([key,'catalog drawer Escape'])
                detail=page.locator('#products button[aria-label="Ver detalhes de Flor comum de teste"]').first
                detail.click()
                verify(page,f'{key} product dialog')
                page.keyboard.press('Escape')
                cart_control=page.locator('.carttoggle:visible, .cart-head:visible').first
                cart_control.click()
                verify(page,f'{key} cart')
                page.keyboard.press('Escape')
        # Test a populated order form independently from the empty-fixture comparison.
        page.goto(f'{origin}/depois/admin.html?qaadmin=1&qaorders=1',wait_until='domcontentloaded')
        page.locator('#app').wait_for(state='visible')
        menu=page.locator('#adminMenuToggle')
        if menu.is_visible(): menu.click()
        page.locator('#adminNav button[data-panel="pedidos"]').click()
        order=page.locator('.order-admin-card[data-order-id="qa-order-1"]')
        order.wait_for()
        order.locator('.order-full-details summary').click()
        verify(page,f'{key} populated order details')
        order.locator('.payment-status').select_option('parcial')
        order.locator('.payment-amount').fill('0')
        order.locator('.save-order').click()
        if 'Informe quanto' not in order.locator('.order-save-msg').inner_text() or page.evaluate('qaCalls.filter(c=>c.table==="orders").length')!=0:
            failures.append([key,'invalid payment was not blocked'])
        order.locator('.payment-amount').fill('25')
        order.locator('.payment-via').select_option('Pix')
        order.locator('.order-status').select_option('em_producao')
        page.evaluate('window.qaRejectOrder=true')
        order.locator('.save-order').click()
        order.locator('.save-order').wait_for()
        if 'Não foi possível confirmar' not in order.locator('.order-save-msg').inner_text() or not order.locator('.save-order').is_enabled():
            failures.append([key,'network error recovery'])
        page.evaluate('window.qaRejectOrder=false')
        order.locator('.save-order').click()
        page.wait_for_function("document.querySelector('.order-admin-card .order-save-msg')?.textContent.includes('atualizados')")
        payload=page.evaluate('qaCalls.filter(c=>c.table==="orders").at(-1).payload')
        if payload['status']!='em_producao' or payload['payment_status']!='parcial' or payload['amount_received']!=25 or payload['payment_received_via']!='Pix':
            failures.append([key,'order save payload',payload])
        verify(page,f'{key} saved order')
        # Month-end navigation must not skip February.
        page.evaluate("gfAgendaMonth=new Date(2027,0,31)")
        page.locator('#agendaNext').click()
        if 'fevereiro' not in page.locator('#agendaMonthLabel').inner_text().lower():
            failures.append([key,'month-end agenda navigation'])
        # Calendar shows all appointments, including crowded dates, and ignores canceled orders.
        page.evaluate("""()=>{window.qaOriginalOrders=window.gfOrdersCache;const original=window.gfOrdersCache[0];const extra=Array.from({length:4},(_,i)=>({...original,id:'agenda-'+i,order_number:980+i,customer_name:'Pedido de agenda '+i,delivery_date:'2099-01-01',delivery_time:'10:00'}));window.gfOrdersCache=[...window.qaOriginalOrders,...extra,{...original,id:'late',delivery_date:'2000-01-01'},{...original,id:'undated',delivery_date:null},{...original,id:'cancelled',status:'cancelado',delivery_date:'2099-01-01'}];gfAgendaMonth=new Date(2099,0,1);renderAgenda(window.gfOrdersCache);}""")
        day=page.locator('#agendaCalendar [data-agenda-date="2099-01-01"]')
        day.click()
        if page.locator('#agendaSelectedDay [data-agenda-order]').count()!=5 or day.get_attribute('aria-pressed')!='true':
            failures.append([key,'calendar crowded day'])
        if page.locator('#agendaLateCount').inner_text()!='1' or page.locator('#agendaUndatedCount').inner_text()!='1':
            failures.append([key,'calendar attention counts'])
        verify(page,f'{key} populated agenda')
        page.locator('#agendaSelectedDay [data-agenda-order="qa-order-1"]').click()
        if not order.locator('.order-full-details').evaluate('el=>el.open'):
            failures.append([key,'agenda opens order'])
        page.evaluate("window.gfOrdersCache=window.qaOriginalOrders;renderAgenda(window.gfOrdersCache)")
        page.locator('#agendaToday').click()
        if not page.locator('#agendaCalendar [aria-current="date"][aria-pressed="true"]').count():
            failures.append([key,'today agenda shortcut'])
        # Export actual fictitious records, not a production dump.
        if menu.is_visible():menu.click()
        page.locator('#adminNav button[data-panel="backup"]').click()
        page.evaluate('window.qaFailBackup=true')
        page.locator('#downloadFullBackup').click()
        page.wait_for_function("document.getElementById('backupStatus').textContent.includes('Nenhum arquivo parcial')")
        page.evaluate('window.qaFailBackup=false')
        with page.expect_download() as downloaded:
            page.locator('#downloadFullBackup').click()
        backup=json.loads(Path(downloaded.value.path()).read_text())
        if len(backup['tables'])!=13 or backup['counts']['orders']!=1 or backup['tables']['orders'][0]['status']!='em_producao':
            failures.append([key,'backup content'])
        # Validate a downloaded JSON locally, then reject corrupt counts.
        page.locator('#verifyBackupFile').set_input_files({'name':'backup.json','mimeType':'application/json','buffer':json.dumps(backup).encode()})
        page.wait_for_function("document.getElementById('backupVerifyStatus').textContent.includes('Estrutura válida')")
        broken=json.loads(json.dumps(backup))
        broken['counts']['orders']+=1
        page.locator('#verifyBackupFile').set_input_files({'name':'corrupt.json','mimeType':'application/json','buffer':json.dumps(broken).encode()})
        page.wait_for_function("document.getElementById('backupVerifyStatus').textContent.includes('Arquivo não validado')")
        verify(page,f'{key} backup verification')
        with page.expect_download() as downloaded:
            page.locator('#exportProductsCsv').click()
        if 'Flor comum de teste' not in Path(downloaded.value.path()).read_text():
            failures.append([key,'products CSV content'])
        with page.expect_download() as downloaded:
            page.locator('#exportOrdersCsv').click()
        if 'Cliente fictícia de teste' not in Path(downloaded.value.path()).read_text():
            failures.append([key,'orders CSV content'])
        verify(page,f'{key} exported backup')
        image_ok=page.evaluate("""async()=>{const bytes=new Uint8Array(210000);const fake=new File([bytes],"invalid.jpg",{type:"image/jpeg"});return await optimizeNewPhoto(fake)===fake;}""")
        if not image_ok:failures.append([key,'photo fallback'])
        # Auth reset form is visible only in a verified simulated recovery session.
        page.goto(f'{origin}/depois/admin.html?qaadmin=1#type=recovery',wait_until='domcontentloaded')
        page.locator('#recoveryPanel').wait_for()
        if page.locator('#app').is_visible():failures.append([key,'admin visible during recovery'])
        page.locator('#newAdminPassword').fill('teste1234')
        page.locator('#confirmAdminPassword').fill('diferente')
        page.locator('#saveAdminPassword').click()
        if 'repita' not in page.locator('#recoveryMsg').inner_text():failures.append([key,'password confirmation'])
        verify(page,f'{key} recovery form')

        if errors: failures.append([key,'JS errors',errors])
        context.close()
        print(f'{key}: validated',flush=True)
    browser.close()
server.shutdown()
print(f'{checks} layout checks; {len(failures)} failures',flush=True)
print(json.dumps(failures,ensure_ascii=False,indent=2),flush=True)
sys.exit(bool(failures))
