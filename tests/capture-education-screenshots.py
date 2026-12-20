from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
import json, datetime, re, time
root=Path(__file__).resolve().parents[1]
out=root/'Bilder'/'education-howto'
out.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,args=['--no-sandbox'])
 context=browser.new_context(viewport={'width':1360,'height':1050},device_scale_factor=1,locale='de-DE',timezone_id='Europe/Berlin',reduced_motion='reduce')
 # Never send any request to the live app, cloud service, or third party.
 def route(r):
  if r.request.url.startswith(url): r.continue_()
  elif r.request.url.startswith('https://raw.githubusercontent.com/AdventureVapor/vaping-adventure/main/Bilder/logo.png'): r.fulfill(path=root/'Bilder/logo.png',content_type='image/png')
  else: r.abort()
 context.route('**/*',route)
 today=datetime.date.today().isoformat()
 seed={'entries':[{'id':'demo-entry','category':'vaporizer','date':today,'time':'09:00','device':'DEMO – Beispielgerät','notes':'Fiktiver Beispieldatensatz für die App-Anleitung.'}],'devices':[{'name':'DEMO – Beispielgerät','category':'vaporizer','description':'Fiktives Beispielgerät'}],'strains':[],'photos':[],'game':{'xp':0,'coins':0,'quests':[],'courses':{}}}
 context.add_init_script('localStorage.setItem("mva_alpha12", '+json.dumps(json.dumps(seed,ensure_ascii=False))+');')
 p=context.new_page()
 errors=[]; p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto(url); p.wait_for_selector('#view h1'); p.evaluate("document.fonts.ready")
 p.wait_for_timeout(300)
 print('INITIAL',p.locator('#view h1').inner_text(),p.locator('#diary-count').inner_text(),flush=True)
 def nav(page):
  p.locator('.sidebar button.nav[data-page="'+page+'"]').first.click(); p.wait_for_timeout(100); p.evaluate('window.scrollTo(0,0)')
 def shot(name, selector=None, maxheight=None):
  p.wait_for_timeout(100)
  dest=str(out/(name+'.jpg'))
  if selector:
   el=p.locator(selector).first; el.wait_for(state='visible',timeout=4000)
   el.scroll_into_view_if_needed(); p.wait_for_timeout(80)
   if maxheight:
    box=el.bounding_box(); scroll=p.evaluate('window.scrollY')
    x=max(0,box['x']); y=max(0,box['y']+scroll)
    p.screenshot(path=dest,clip={'x':x,'y':y,'width':min(box['width'],1360-x),'height':min(box['height'],maxheight)},animations='disabled',type='jpeg',quality=90)
   else: el.screenshot(path=dest,animations='disabled',type='jpeg',quality=90)
  else: p.screenshot(path=dest,animations='disabled',type='jpeg',quality=90)
  print(name,Path(dest).stat().st_size,flush=True)
 def close(): 
  for sel in ['#modal-root [data-close]','#modal-root [data-cv-close]','#modal-root button:has-text("Schließen")']:
   if p.locator(sel).count() and p.locator(sel).first.is_visible():
    p.locator(sel).first.click(); return
  p.keyboard.press('Escape')
 nav('home')
 button=p.locator('.home-vaping-stats button[data-home-detail]:visible').filter(has_text=re.compile(r'^\s*1\s*
 if not button.count(): button=p.locator('.home-vaping-stats button[data-home-detail]:visible').first
 button.click();shot('15-druck-pdf','#modal-root .modal');close()
 p.locator('#open-help').click();print('HELP',p.locator('body').inner_text()[-1600:],flush=True)
 shot('16-hilfe','.help-library')
 print('PAGE ERRORS',errors,flush=True)
 browser.close()
server.shutdown()
)).first
 if not button.count(): button=p.locator('.home-vaping-stats button.home-vaping-num').first
 button.click();shot('15-druck-pdf','#modal-root .modal');close()
 p.locator('#open-help').click();print('HELP',p.locator('body').inner_text()[-1600:],flush=True)
 shot('16-hilfe','.help-library')
 print('PAGE ERRORS',errors,flush=True)
 browser.close()
server.shutdown()
