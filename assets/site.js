/* Pages CMS manages source JSON. This script displays the generated static bundle. */
(() => {
  'use strict';
  const data = window.MATTERWAVE_CONTENT || {};
  const page = document.body.dataset.page;
  const site = data.site || {};
  const titleKey = ({index:'group_name',research:'research_title',people:'people_title',publications:'publications_title',news:'news_title',archive:'archive_title',contact:'contact_title'})[page];
  const pageTitle = (page === 'contact' ? (data.contact||{}).title : site[titleKey]);
  if (pageTitle) {
    document.title = pageTitle + ' — Matterwave';
    const mainHeading = document.getElementById('page-title');
    if (mainHeading) {
      if (page !== 'index' || pageTitle !== 'Macroscopic Quantum Systems and Gravity Experiments') {
        mainHeading.textContent = pageTitle;
      }
    }
  }
  const container = document.getElementById('page-content');
  const elem = (tag, cls = '', text) => {
    const x = document.createElement(tag);
    if (cls) x.className = cls;
    if (text != null) x.textContent = String(text);
    return x;
  };
  const add = (parent, ...nodes) => { nodes.forEach(n => parent.append(n)); return parent; };
  const link = (text, href, external = false) => {
    const a = elem('a', '', text);
    a.href = href || '#';
    if (external) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    return a;
  };
  // Visitors start in dark mode. Persist a choice in storage and in navigation URLs
  // so it also survives browsing when storage/cookies are unavailable.
  const themeButton = document.querySelector('.theme-toggle');
  const themeIcon = themeButton.querySelector('.theme-symbol');
  const themeLabel = themeButton.querySelector('.theme-label');
  const moon = '<path d="M20.5 13A8.5 8.5 0 0 1 11 3.5 8.5 8.5 0 1 0 20.5 13Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>';
  const sun = '<circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>';
  const applyTheme = (name) => {
    const light = name === 'light';
    document.documentElement.dataset.theme = light ? 'light' : 'dark';
    themeButton.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
    themeButton.setAttribute('aria-pressed', String(light));
    themeButton.title = light ? 'Switch to dark mode' : 'Switch to light mode';
    themeLabel.textContent = light ? 'Dark mode' : 'Light mode';
    themeIcon.innerHTML = light ? sun : moon;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = light ? '#e4ebf1' : '#0f141b';
  };
  applyTheme(document.documentElement.dataset.theme);
  // A direct ?theme=light URL is a preference too, not just a one-page preview.
  try {
    const direct = new URL(location.href).searchParams.get('theme');
    if (direct === 'light' || direct === 'dark') {
      try { localStorage.setItem('matterwave-theme', direct); } catch (_) { /* optional */ }
      try { document.cookie = 'matterwave-theme=' + direct + '; path=/; max-age=31536000; SameSite=Lax'; } catch (_) { /* optional */ }
    }
  } catch (_) { /* navigation is independent of browser storage */ }
  themeButton.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('matterwave-theme', next); } catch (_) { /* storage optional */ }
    try { document.cookie = 'matterwave-theme=' + next + '; path=/; max-age=31536000; SameSite=Lax'; } catch (_) { /* cookies optional */ }
    try {
      const current = new URL(location.href);
      if (next === 'light') current.searchParams.set('theme', 'light');
      else current.searchParams.delete('theme');
      history.replaceState(null, '', current.href);
    } catch (_) { /* URL updates may be restricted on local file previews */ }
  });
  document.addEventListener('click', (event) => {
    const anchor = event.target.closest('a[href]');
    if (!anchor || event.defaultPrevented) return;
    const raw = anchor.getAttribute('href');
    if (!raw || raw.startsWith('#')) return;
    try {
      const destination = new URL(raw, location.href);
      if (destination.origin !== location.origin || !/\.html$/i.test(destination.pathname)) return;
      if (document.documentElement.dataset.theme === 'light') destination.searchParams.set('theme', 'light');
      else destination.searchParams.delete('theme');
      anchor.href = destination.href;
    } catch (_) { /* Leave invalid/external URLs unchanged */ }
  }, true);
  const progress = document.querySelector('.scroll-progress');
  let frame = false;
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.transform = `scaleX(${max > 0 ? Math.min(1,window.scrollY/max) : 0})`;
    frame = false;
  };
  window.addEventListener('scroll', () => {
    if (!frame) { frame = true; requestAnimationFrame(updateProgress); }
  }, {passive:true});
  updateProgress();
  // Markdown-style links in content paragraphs become safe DOM nodes (never innerHTML).
  const inline = (element, text = '') => {
    const pattern = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;
    let offset = 0, m;
    while ((m = pattern.exec(text))) {
      element.append(document.createTextNode(text.slice(offset, m.index)));
      element.append(link(m[1], m[2], true));
      offset = pattern.lastIndex;
    }
    element.append(document.createTextNode(text.slice(offset)));
    return element;
  };
  const para = (text, cls = '') => inline(elem('p', cls), text);
  const heading = (text, level = 2) => elem('h' + level, 'content-heading', text);
  const note = (message) => add(container, elem('p', 'snapshot-note', message));
  const section = (title, body, id) => {
    const box = elem('section', 'content-block');
    if (id) box.id = id;
    if (title) box.append(heading(title));
    if (body) box.append(para(body));
    container.append(box);
    return box;
  };
  const menu = document.querySelector('.menu-toggle');
  const nav = document.getElementById('site-links');
  menu.addEventListener('click', () => {
    const open = !nav.classList.contains('open');
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); }
  });
  document.querySelectorAll('.nav-links a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); }));

  function renderHome() {
    const home = data.home || {};
    container.append(heading(home.title || 'Current research projects.'));
    container.append(para(home.introduction, 'large-p editorial-paragraph'));
    const recruiting = section('', home.opportunities);
    recruiting.classList.add('muted-block');
    section('', home.support);
    section('', home.networks);
    const head = heading('Current research projects.', 2);
    container.append(head);
    const grid = elem('div', 'research-grid research-index');
    (data.research || []).forEach((item, i) => {
      const a = link('', 'research.html#research-' + i);
      a.className = 'research-index-card';
      add(a, elem('span', 'research-index-number', String(i+1).padStart(2,'0')), elem('h3', '', item.title), elem('span', 'card-arrow', '↗'));
      grid.append(a);
    });
    container.append(grid);
  }
  function renderResearch() {
    (data.research || []).forEach((item,i) => {
      const row = section(item.title,item.body,'research-'+i);
      row.classList.add('research-longform');
      row.prepend(elem('span','content-index',String(i+1).padStart(2,'0')));
    });
  }
  function renderPeople() {
    note('Group-member details are dated 16 December 2026; roles and affiliations may have changed.');
    const grid = elem('div','people-grid people-grid-expanded');
    const linkedinProfileUrl = (raw) => {
      if (typeof raw !== 'string' || !raw.trim()) return null;
      try {
        const url = new URL(raw.trim());
        return url.protocol === 'https:' &&
          (url.hostname === 'linkedin.com' || url.hostname.endsWith('.linkedin.com')) &&
          /^\/(in|pub)\//i.test(url.pathname) ? url.href : null;
      } catch { return null; }
    };
    (data.people || []).forEach((person,i) => {
      const card = elem('article','person-card'+(!i?' lead':''));
      const avatar = elem('span','person-avatar',person.name.replace(/^(Professor|Dr)\s+/,'').split(' ').map(s=>s[0]).filter(Boolean).slice(0,2).join(''));
      avatar.setAttribute('aria-hidden','true');
      const photoPath = typeof person.photo === 'string' ? person.photo.trim() : '';
      // Only uploaded, repository-hosted images are allowed; no remote image tracking.
      const validPhoto = /^assets\/uploads\/[a-zA-Z0-9/_ .%()-]+\.(?:png|jpg|jpeg|webp|gif|avif)$/i.test(photoPath) && !photoPath.includes('..');
      if (validPhoto) {
        const photo = elem('img','person-photo');
        photo.src = photoPath;
        photo.alt = 'Portrait of ' + person.name;
        photo.loading = 'lazy';
        photo.decoding = 'async';
        photo.onerror = () => { photo.replaceWith(avatar); };
        card.append(photo);
      } else card.append(avatar);
      add(card,elem('h2','person-name',person.name),elem('p','person-role',person.role));
      if (person.research_area) card.append(para('Research Area: ' + person.research_area,'person-focus'));
      if (person.interests) card.append(para('Interests: ' + person.interests,'person-focus'));
      if (person.room) card.append(para('Room: ' + person.room,'person-detail'));
      if (person.phone) card.append(para('Fon: ' + person.phone,'person-detail'));
      const actions = elem('div','person-links');
      if (person.email) {
        const a=link(person.email,'mailto:'+person.email);
        a.className='person-mail';
        actions.append(a);
      }
      const profile = linkedinProfileUrl(person.linkedin_url);
      if (profile) {
        const a=link('',profile,true);
        a.className='person-linkedin';
        a.setAttribute('aria-label','LinkedIn profile for '+person.name);
        a.title='LinkedIn profile for '+person.name;
        const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
        icon.setAttribute('viewBox','0 0 24 24');
        icon.setAttribute('width','21');
        icon.setAttribute('height','21');
        icon.setAttribute('aria-hidden','true');
        const path=document.createElementNS('http://www.w3.org/2000/svg','path');
        path.setAttribute('fill','currentColor');
        path.setAttribute('d','M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.35V9h3.414v1.561h.049c.476-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286ZM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124ZM7.119 20.452H3.555V9h3.564v11.452ZM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003Z');
        icon.append(path);
        a.append(icon);
        actions.append(a);
      }
      if (actions.childNodes.length) card.append(actions);
      grid.append(card);
    });
    container.append(grid);
    for (const [key,title] of [['undergraduates','Undergraduate Group Members.'],['alumni','Alumni.']]) {
      const box = section(title);
      const list=elem('ul','roster-list');
      (data[key]||[]).forEach(p=>list.append(elem('li','',p.entry)));
      box.append(list);
    }
  }
  function searchControls(choices) {
    const toolbar = elem('div','library-toolbar');
    const search = elem('input','');
    search.id='content-search'; search.type='search'; search.placeholder=choices.placeholder;
    const searchLabel=elem('label','search-box');
    searchLabel.append(elem('span','sr-only','Search content'),search);
    toolbar.append(searchLabel);
    const selectors=[];
    (choices.filters||[]).forEach(filter=>{
      const select=elem('select','');
      select.setAttribute('aria-label',filter.label);
      filter.options.forEach(option=>{
        const opt=elem('option','',option.label);
        opt.value=option.value; select.append(opt);
      });
      toolbar.append(select);
      selectors.push(select);
    });
    container.append(toolbar);
    return {search,selectors};
  }
  const incremental = (all, parent, makeRow, predicate, controls, size=12) => {
    let limit=size;
    const count=elem('p','result-count');
    const empty=elem('p','empty','No entries match the current filters.');
    const area=elem('div','load-area');
    const more=elem('button','button button-outline','View more ↓');
    more.type='button'; area.append(more);
    container.append(count,parent,empty,area);
    const update=()=>{
      const result=all.filter(predicate);
      const frag=document.createDocumentFragment();
      result.slice(0,limit).forEach(entry=>frag.append(makeRow(entry)));
      parent.replaceChildren(frag);
      count.textContent=`${result.length} entries · ${Math.min(result.length,limit)} shown`;
      empty.hidden=!!result.length;
      area.hidden=result.length<=limit;
    };
    controls.forEach(el=>el.addEventListener(el.tagName==='SELECT'?'change':'input',()=>{limit=size;update();}));
    more.addEventListener('click',()=>{limit+=18;update();});
    update();
  };
  function renderPubs() {
    note('The bibliography is maintained manually and may not include newer publications.');
    const list=data.publications||[];
    const years=[...new Set(list.map(p=>p.year))].sort((a,b)=>b-a);
    const opts=years.map(year=>({label:String(year),value:String(year)}));
    const {search,selectors:[year,type]}=searchControls({placeholder:'Search titles, authors or journals',filters:[{label:'Year',options:[{value:'all',label:'All years'},...opts]},{label:'Publication type',options:[{value:'all',label:'All types'},{value:'Preprint',label:'Preprints'},{value:'Published',label:'Published / accepted'}]}]});
    incremental(list,elem('div','publication-list'),p=>{
      const row=elem('article','publication-item');
      const body=elem('div','pub-body');
      const h=elem('h2','pub-title');
      h.append(p.url?link(p.title,p.url,true):document.createTextNode(p.title));
      add(body,h,para([p.authors,p.detail].filter(Boolean).join(' · '),'pub-meta'),elem('span','pub-kind',p.kind));
      const out=p.url?link('↗',p.url,true):elem('span','','');out.className='pub-out';
      add(row,elem('span','pub-year',p.year),body,out);
      return row;
    },p=>{
      const q=search.value.trim().toLowerCase();
      return (!q || [p.title,p.authors,p.detail].join(' ').toLowerCase().includes(q))&&(year.value==='all'||String(p.year)===year.value)&&(type.value==='all'||p.kind===type.value);
    },[search,year,type],12);
  }
  function renderNews(which) {
    const entries=data[which]||[];
    note(which==='archive'?'News archive: 2008–2014.':'News and events archive. The latest listed update is from May 2023.');
    const {search}=searchControls({placeholder:'Search events and updates'});
    incremental(entries,elem('div','news-list'),item=>{
      const row=elem('article','news-item');
      const val=item.date;
      let label=val;
      if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
        const [year,month,day]=val.split('-');
        label=`${day} ${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][+month-1]} ${year}`;
      }
      add(row,elem('span','news-date',label),para(item.text,'news-text'));
      return row;
    },item=>!search.value||item.text.toLowerCase().includes(search.value.trim().toLowerCase())||item.date.includes(search.value.trim()),[search],12);
    if(which==='news') {
      const a=link('Read older news (2008–2014) ↗','archive.html');a.className='button button-outline archive-link';container.append(a);
    } else {
      const a=link('News and events ↗','news.html');a.className='button button-outline archive-link';container.append(a);
    }
  }
  function renderContact() {
    const info=data.contact||{};
    note('Please confirm current travel and parking arrangements before your visit.');
    const grid=elem('div','contact-info-grid');
    const address=elem('section','contact-info-card');
    address.append(heading('Postal address:',2));
    address.append(elem('p','address-lines',info.address||''));
    const aside=elem('section','contact-info-card');
    aside.append(heading('Contact details',2));
    const facts=[['Fon',info.phone],['Fax',info.fax],['Fon (lab)',info.lab_phone]];
    facts.forEach(([label,value])=>{if(value)aside.append(para(label+': '+value));});
    const email=para('e-mail: ');
    email.append(link(info.email,'mailto:'+info.email));
    aside.append(email);
    add(grid,address,aside);
    container.append(section('',info.organisation),section('',info.campus),grid);
    const mapSection = section('Find us on the map');
    mapSection.classList.add('map-section');
    const mapFrame = elem('div','map-frame');
    const frame = elem('iframe','google-map');
    frame.title='Google Maps — University of Southampton, Highfield Campus, Building 46';
    const mapQuery = 'University of Southampton Building 46 Highfield Campus Southampton SO17 1BJ';
    frame.src = 'https://www.google.com/maps?q=' + encodeURIComponent(mapQuery) + '&output=embed';
    frame.loading='lazy';
    frame.referrerPolicy='no-referrer-when-downgrade';
    frame.setAttribute('allowfullscreen','');
    mapFrame.append(frame);
    mapSection.append(mapFrame);
    const mapActions = elem('div','map-actions');
    mapActions.append(link('Open directions in Google Maps ↗','https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(mapQuery),true));
    mapSection.append(mapActions);
    section('Traveling by Car',info.car);
    section('Traveling by train',info.train);
  }
  if(page==='index')renderHome();
  else if(page==='research')renderResearch();
  else if(page==='people')renderPeople();
  else if(page==='publications')renderPubs();
  else if(page==='news')renderNews('news');
  else if(page==='archive')renderNews('archive');
  else if(page==='contact')renderContact();
})();
