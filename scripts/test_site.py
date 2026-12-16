from playwright.sync_api import sync_playwright
from pathlib import Path
root=Path(__file__).resolve().parents[1]
pages=['index.html','research.html','people.html','publications.html','news.html','archive.html','contact.html']
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/opt/pw-browsers/chromium-1228/chrome-linux64/chrome',args=['--no-sandbox'])
 for width,height in [(1440,900),(390,844)]:
  for filename in pages:
   page=browser.new_page(viewport={'width':width,'height':height})
   errs=[];page.on('pageerror',lambda exc:errs.append(str(exc)))
   page.goto((root/filename).as_uri(),wait_until='load')
   page.wait_for_timeout(150)
   overflow=page.evaluate('document.documentElement.scrollWidth>window.innerWidth')
   blocks=page.locator('#page-content').locator('*').count()
   title=page.title()
   print(width,filename,'elements',blocks,'overflow',overflow,'errors',errs)
   assert not overflow and not errs and blocks>8,(width,filename)
   assert page.locator('.nav-links a').count()==7
   assert page.locator('.nav-links a[aria-current="page"]').count()==1
   if filename=='people.html':assert page.locator('.person-card').count()==12 and page.locator('.roster-list li').count()==54
   if filename=='research.html':assert page.locator('.research-longform').count()==3
   if filename=='publications.html':
    assert page.locator('.publication-item').count()==12
    page.locator('#content-search').fill('Oligonucleotide')
    assert page.locator('.publication-item').count()==1
    page.locator('#content-search').fill('Field Sensor and Field Sensing Method')
    assert page.locator('.publication-item').count()==1
    page.locator('#content-search').fill('')
    page.get_by_role('combobox',name='Year').select_option('2024')
    assert page.locator('.publication-item').count()==10
   if filename in ['news.html','archive.html']:
    assert page.locator('.news-item').count()==12
    page.locator('#content-search').fill('somethingthatneverhappenedever')
    assert page.locator('.empty').is_visible()
   if width==390:
    page.locator('.menu-toggle').click()
    assert page.locator('.nav-links').is_visible()
    page.locator('.nav-links a[href="research.html"]').click()
    assert page.url.endswith('research.html')
   if filename in ('index.html','publications.html','people.html'):
    page.screenshot(path=str(root/f'.test-{filename.split(".")[0]}-{width}.png'),full_page=True,animations='disabled')
   page.close()
 browser.close()
print('ALL PAGE TESTS PASSED')
