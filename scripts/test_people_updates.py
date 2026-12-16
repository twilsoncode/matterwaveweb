from playwright.sync_api import sync_playwright
from pathlib import Path
import json,subprocess
root=Path(__file__).resolve().parents[1]
file=root/'content/people/01-professor-hendrik-ulbricht.json'
original=file.read_text()
example='https://www.linkedin.com/in/example-profile-for-test/'
try:
    person=json.loads(original)
    person['linkedin_url']=example
    file.write_text(json.dumps(person,ensure_ascii=False,indent=2)+'\n')
    subprocess.run(['python3',str(root/'scripts/build.py')],check=True,capture_output=True)
    with sync_playwright() as p:
      browser=p.chromium.launch(headless=True,executable_path='/opt/pw-browsers/chromium-1228/chrome-linux64/chrome',args=['--no-sandbox'])
      for width in [1440,768,390]:
        page=browser.new_page(viewport={'width':width,'height':850})
        errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto((root/'people.html').as_uri())
        assert page.locator('.person-card').count()==12
        assert page.locator('.person-linkedin').count()==1,'Only member with URL should show icon'
        a=page.locator('.person-linkedin').first
        assert a.get_attribute('href')==example
        assert a.get_attribute('target')=='_blank'
        assert a.get_attribute('rel')=='noopener noreferrer'
        assert a.get_attribute('aria-label')=='LinkedIn profile for Professor Hendrik Ulbricht'
        assert a.locator('svg').count()==1
        for list_idx,count in [(0,8),(1,46)]:
          ul=page.locator('.roster-list').nth(list_idx)
          assert ul.locator('li').count()==count
          cols=page.evaluate("el => getComputedStyle(el).columnCount",ul.element_handle())
          assert cols=='1',f'Expected one column at {width}px, got {cols}'
        assert not errors
        assert not page.evaluate('document.documentElement.scrollWidth>innerWidth')
        print('PEOPLE page',width,'px: 1-column rosters and LinkedIn icon PASS')
        page.close()
      browser.close()
    # A lookalike domain must not create a LinkedIn icon.
    person['linkedin_url']='https://www.linkedin.com.evil.example/in/name'
    file.write_text(json.dumps(person,ensure_ascii=False,indent=2)+'\n')
    subprocess.run(['python3',str(root/'scripts/build.py')],check=True,capture_output=True)
    with sync_playwright() as p:
      browser=p.chromium.launch(headless=True,executable_path='/opt/pw-browsers/chromium-1228/chrome-linux64/chrome',args=['--no-sandbox'])
      page=browser.new_page()
      page.goto((root/'people.html').as_uri())
      assert page.locator('.person-linkedin').count()==0
      browser.close()
    print('Invalid LinkedIn domain is rejected: PASS')
finally:
    file.write_text(original)
    subprocess.run(['python3',str(root/'scripts/build.py')],check=True,capture_output=True)
# Blank CMS values should not render icons in production.
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/opt/pw-browsers/chromium-1228/chrome-linux64/chrome',args=['--no-sandbox'])
    page=browser.new_page();page.goto((root/'people.html').as_uri())
    assert page.locator('.person-linkedin').count()==0
    browser.close()
print('Optional blank state PASS')
