#!/usr/bin/env python3
"""Generate seven actual independent HTML pages with shared navigation.
Page shells rarely need rebuilding; editors change JSON rather than the shells.
"""
from pathlib import Path
from html import escape
root=Path(__file__).resolve().parents[1]
links=[('index.html','Home'),('research.html','Research'),('people.html','People'),('publications.html','Publications'),('news.html','News'),('archive.html','News archive'),('contact.html','Contact')]
meta={
 'index.html':('Current research projects.','Macroscopic Quantum Systems and Gravity Experiments at the University of Southampton.'),
 'research.html':('Research projects','Interferometric and non-interferometric tests of quantum mechanics, quantum technology for fundamental physics, and nanoparticle trapping.'),
 'people.html':('Group members.','Members and alumni of the Macroscopic Quantum Systems and Gravity Experiments research group.'),
 'publications.html':('Publications.','Publications and manuscripts from the Macroscopic Quantum Systems and Gravity Experiments group.'),
 'news.html':('News and events.','Historical news and events from the Southampton Matterwave research group.'),
 'archive.html':('News Archive: 2008 - 2014','Historical news archive from the Southampton Matterwave research group, 2008 to 2014.'),
 'contact.html':('Where we are.','The Matterwave group is at the School of Physics and Astronomy, University of Southampton, Highfield Campus.')}
for path,(title,description) in meta.items():
 nav=''.join(f'<a href="{url}"'+(' aria-current="page"' if url==path else '')+f'>{label}</a>' for url,label in links)
 home=path=='index.html'
 body = '<section class="hero inner-hero"><div class="hero-glow" aria-hidden="true"></div><div class="shell inner-hero-grid"><div><div class="eyebrow hero-eyebrow"><span class="status-dot"></span> UNIVERSITY OF SOUTHAMPTON <span class="eyebrow-divider"></span> UK</div><h1 id="page-title" class="page-main-title">Macroscopic Quantum Systems <em>and Gravity Experiments</em></h1><p class="hero-lead">Current research projects.</p></div><div class="hero-art" aria-hidden="true"><img src="assets/quantum.svg" alt="" width="650" height="650"></div></div><div class="hero-bottom-border"></div></section><section class="section-pad body-section"><div class="shell" id="page-content"></div></section>' if home else '<section class="subhero"><div class="shell"><div class="section-tag section-tag-inverse"><span>MATTERWAVE</span> / UNIVERSITY OF SOUTHAMPTON</div><h1 id="page-title">'+escape(title)+'</h1></div></section><main class="section-pad body-section"><div class="shell" id="page-content"></div></main>'
 # Home includes main around content and hero, whereas inner pages have an inner main
 if home: body='<main id="main">'+body+'</main>'
 else: body=body.replace('<main class="section-pad body-section">','<main class="section-pad body-section" id="main">')
 html=f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#071e2c"><meta name="description" content="{escape(description,quote=True)}"><title>{escape(title)} — Matterwave</title><link rel="icon" href="assets/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="assets/styles.css"><script src="assets/content.js" defer></script><script src="assets/site.js" defer></script></head>
<body id="top" data-page="{path.removesuffix('.html')}"><a class="skip-link" href="#main">Skip to content</a><header class="site-header"><nav class="nav shell" aria-label="Main navigation"><a class="brand" href="index.html" aria-label="Matterwave home"><span class="brand-icon" aria-hidden="true"><span></span><span></span><span></span></span><span class="brand-text">MATTER<span>WAVE</span><small>RESEARCH GROUP</small></span></a><button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-links" aria-label="Open menu"><span></span><span></span><span></span></button><div class="nav-links" id="site-links">{nav}</div></nav></header>{body}<footer class="site-footer"><div class="shell footer-grid"><div><a href="index.html" class="footer-logo">MATTER<span>WAVE</span><span class="footer-asterisk">✳</span></a><p>Macroscopic Quantum Systems and Gravity Experiments<br>University of Southampton</p></div><div class="footer-right"><div class="footer-links">{nav}</div></div></div><div class="shell copyright"><span>MATTERWAVE · UNIVERSITY OF SOUTHAMPTON</span><span>MACROSCOPIC QUANTUM SYSTEMS</span><a href="#top" id="back-top">BACK TO TOP ↑</a></div></footer></body></html>
'''
 # not inventing a page 'about': source index title only.
 (root/path).write_text(html.replace('MATTERWAVE · UNIVERSITY OF SOUTHAMPTON','MACROSCOPIC QUANTUM SYSTEMS AND GRAVITY EXPERIMENTS'),encoding='utf-8')
 print('Wrote',path)
