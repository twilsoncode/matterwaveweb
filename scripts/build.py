#!/usr/bin/env python3
"""Bundle Pages CMS JSON collections into one self-contained browser-readable file.
Run after any content edits; GitHub Actions runs this on every push automatically.
"""
from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]
content=root/'content'
collections={}
for folder in ('research','people','undergraduates','alumni','publications','news','archive'):
    entries=[]
    for file in sorted((content/folder).glob('*.json')):
        with file.open(encoding='utf-8') as f: obj=json.load(f)
        if not isinstance(obj,dict): raise ValueError(f'Expected object: {file}')
        entries.append(obj)
    entries.sort(key=lambda e:(float(e.get('order',0)),e.get('title',e.get('name',''))))
    collections[folder]=entries
for filename in ('home','contact','site'):
    with (content/(filename+'.json')).open(encoding='utf-8') as f:collections[filename]=json.load(f)
assert collections['research'], 'Research needs at least one entry'
out=root/'assets'/'content.js'
out.write_text('/* Generated from content/*.json; do not hand-edit this file. */\nwindow.MATTERWAVE_CONTENT = '+json.dumps(collections,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')+';\n',encoding='utf-8')
print('Content bundle:',out.stat().st_size,'bytes; '+', '.join(f'{k}={len(v)}' for k,v in collections.items() if isinstance(v,list)))
