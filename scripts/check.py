"""Verify both static sources, including nested event routes."""
import re
from posixpath import dirname, join, normpath
from build import ROOT, FILES
for name in FILES:
    if (ROOT/name).read_bytes() != (ROOT/'dist'/name).read_bytes():
        raise SystemExit('Outdated dist file: '+name)
pages = ['index.html', 'cannery/index.html', 'wholesale/index.html', 'shop/index.html'] + [p for p in FILES if p.startswith('events/') and p.endswith('.html')]
for page in pages:
    html = (ROOT/page).read_text()
    for item in re.findall(r'(?:src|href)="([^"]+)"', html):
        if item.startswith(('https://','mailto:','tel:')):
            continue
        path, _, fragment = item.partition('#')
        path = path.split('?',1)[0]
        target = normpath(join(dirname(page), path)) if path else page
        if path.endswith('/'):
            target = normpath(join(target, 'index.html'))
        assert target in FILES, (page, item, target)
        if fragment:
            assert 'id="'+fragment+'"' in (ROOT/target).read_text(), (page,item)
    assert html.count('<h1 ')==1, page
    assert len(re.findall('<a ',html.split('<nav ')[1].split('</nav>')[0]))==3, page
    assert 'type="password"' not in html
    assert 'data-open="event"' in html
    assert 'href="#arrow"' not in html
    if page not in ('wholesale/index.html', 'shop/index.html'):
        assert 'data-shot=' in html
    if page == 'cannery/index.html':
        assert 'data-topic="The Cannery"' in html
    elif page not in ('wholesale/index.html', 'shop/index.html'):
        assert 'data-list="events"' in html
    assert 'name="format"' in html and 'name="volume"' in html
home = (ROOT/'index.html').read_text()
assert home.index('id="wholesale"') < home.index('id="cultura"') < home.index('id="shop"')
assert 'href="cannery/"' in home and 'href="events/"' in home
assert 'class="instagram"' in home and 'href="wholesale/"' in home and 'href="shop/"' in home
for sheet in ['poster.css','events.css','buyer.css','print.css']:
    for item in re.findall(r'url\("([^"]+)"\)',(ROOT/sheet).read_text()):
        assert item in FILES, item
print('Static files and links verified.')
