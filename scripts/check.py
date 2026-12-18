"""Verify the two GitHub Pages sources and every local asset."""
import re
from build import ROOT, FILES
for name in FILES:
    if (ROOT/name).read_bytes() != (ROOT/'dist'/name).read_bytes():
        raise SystemExit('Outdated dist file: '+name)
html=(ROOT/'index.html').read_text()
for item in re.findall(r'(?:src|href)="([^"#]+)"',html)+re.findall(r'url\("([^"]+)"\)',(ROOT/'poster.css').read_text()):
    if item.startswith("https://"):
        continue
    assert item in FILES,item
assert html.count('<h1 ')==1
assert len(re.findall('<a ',html.split('<nav ')[1].split('</nav>')[0]))==3
assert 'type="password"' not in html
print('Static files and links verified.')
