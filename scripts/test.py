#!/usr/bin/env python3
"""Draait de browsertests in Chrome zonder venster. Gebruik: scripts/test.py [deel van de testnaam]"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CHROME = os.environ.get('CHROME', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
LENGTE = int(os.environ.get('LENGTE', 200))  # hoeveel tekens van elk resultaat
T, NATIVE = 'src/test/', 'src/main/assets/native.js'
# De Spelhal schrijft haar verslag in #r in plaats van in de titel.
HAL = "const kk=setInterval(()=>{const r=document.querySelector('#r');if(r){clearInterval(kk);const t=r.textContent.replace(/\\n/g,' + ');document.title=(t.split(' + ').every(x=>x.startsWith('ok'))?'PASS ':'FAIL ')+t}},100)"

TESTS = [('launcher', ['launcher.browser.test.js'], '', 'document.title="PASS"'),
         ('native', [NATIVE, T + 'native.browser.test.js'], '', 'document.title="PASS"'),
         ('apps', [NATIVE, T + 'apps.browser.test.js'], '', '')]
TESTS += [(n, [T + n + '.browser.test.js'], '', '') for n in ('overlap', 'helderheid', 'achtergrond')]
# Andere toestellen hebben bredere letters; ook dan mag niets overlappen.
BREED = "document.head.insertAdjacentHTML('beforeend','<style>*{font-family:Verdana,\"DejaVu Sans\",sans-serif!important}</style>');"
TESTS += [('overlap-breed', [T + 'overlap.browser.test.js'], BREED, '')]
TESTS += [(f'kleuren-{p}', [T + 'kleuren.browser.test.js'], f'const PART={p};', '') for p in range(4)]
TESTS += [(f'schrijven-{p}', [T + 'schrijven.browser.test.js'], f'const PART={p};', '') for p in range(6)]
TESTS += [(f'spelhal-{p}', [T + 'spelhal.browser.test.js'], f'const PART=[{p}];', HAL) for p in range(8)]


def page(files, before, after):
    html = (ROOT / 'index.html').read_text('utf-8')
    html = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>' + (ROOT / m[1]).read_text('utf-8') + '</script>', html)
    html = html.replace('<style>', '<script>addEventListener("error",e=>document.title="FAIL "+e.message)</script><style>', 1)
    code = '\n'.join([before] + [(ROOT / f).read_text('utf-8') for f in files] + [after])
    return html.replace('</script></html>', '</script><script>' + code + '</script></html>')


def run(test):
    name, files, before, after = test
    tmp = tempfile.mkdtemp()
    try:
        path = Path(tmp, 'test.html')
        path.write_text(page(files, before, after), 'utf-8')
        try:
            out = subprocess.run([CHROME, '--headless=new', '--disable-gpu', f'--user-data-dir={tmp}/profiel',
                                  '--window-size=1442,988', '--virtual-time-budget=25000', '--dump-dom', path.as_uri()],
                                 capture_output=True, text=True, timeout=300).stdout
        except subprocess.TimeoutExpired:
            out = '<title>FAIL duurde te lang'
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    title = re.search(r'<title>([^<]*)', out)
    result = title[1] if title else 'FAIL geen antwoord van Chrome'
    print(f'{name:14}{result[:LENGTE]}', flush=True)
    return result.startswith('PASS')


chosen = [t for t in TESTS if len(sys.argv) < 2 or sys.argv[1] in t[0]]
if not chosen:
    sys.exit('Geen test met die naam.')
with ThreadPoolExecutor(min(4, os.cpu_count() or 2)) as pool:
    ok = list(pool.map(run, chosen))
print(f'{sum(ok)} van {len(ok)} geslaagd')
sys.exit(not all(ok))
