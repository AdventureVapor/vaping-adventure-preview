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
 shot('01-orientierung',None)
 nav('settings')
 shot('02-anmeldung-einstellungen','.settings-card:has(button[data-page="backup"])')
 nav('backup')
 shot('02-anmeldung-formular','.card:has(#cloud-email)')
 shot('03-speicherort','#view .grid.cards2 > .card')
 nav('diary');p.locator('#view [data-action=new]').first.click();shot('04-neuer-eintrag','#modal-root .modal');close()
 shot('05-eintrag-bearbeiten',None)
 nav('home');shot('06-wochenuebersicht','.home-vaping-stats')
 # select a real occupied cell, otherwise the first week button
 print('WEEK BUTTONS',p.locator('.home-vaping-stats button').count(),flush=True)
 nav('devices');p.locator('#view [data-action=new-device]').first.click();shot('07-geraet','#modal-root .modal');close()
 nav('strains');shot('08-sammlung',None);p.locator('#view [data-action=new-strain]').first.click();shot('08-sammlung-formular','#modal-root .modal');close()
 nav('gallery');p.locator('#view [data-action=new-photo]').first.click();shot('09-fotogalerie','#modal-root .modal');close()
 nav('controlledVaping');shot('10-kontrolliert',None)
 nav('learn');shot('11-education',None)
 nav('home');shot('12-adventure','.hero')
 nav('settings');shot('13-kategorien','.settings-card:has([data-vaping-category])');shot('13-sprache-design','.settings-card:has(#settings-language)');shot('13-design','.settings-card:has([data-theme-picker])')
 nav('backup');shot('14-json-export','.card:has([data-action=export-json])');shot('14-json-import','.card:has([data-action=import-json])')
 nav('home')
 button=p.locator('.home-vaping-stats button.home-vaping-num').filter(has_text=re.compile('^1$')).first
 if not button.count(): button=p.locator('.home-vaping-stats button.home-vaping-num').first
 button.click();shot('15-druck-pdf','#modal-root .modal');close()
 p.locator('#open-help').click();print('HELP',p.locator('body').inner_text()[-1600:],flush=True)
 shot('16-hilfe','.help-library')
 print('PAGE ERRORS',errors,flush=True)
 browser.close()
server.shutdown()
