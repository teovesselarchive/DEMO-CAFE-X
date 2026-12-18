"""Copy the editable homepage and its dependencies into the static preview."""
from pathlib import Path
from shutil import copyfile
ROOT=Path(__file__).resolve().parents[1]
FILES=[
  "assets/canned.webp",
  "assets/cx-cans.webp",
  "assets/cx-coffee.webp",
  "assets/cx-crew.webp",
  "assets/cx-event.webp",
  "assets/cx-familia.webp",
  "assets/cx-night.webp",
  "assets/cx-party.webp",
  "assets/cx-pop.webp",
  "assets/nayarit.svg",
  "assets/caf-de-olla.webp",
  "assets/cx-cafeton.webp",
  "assets/cx-product-1.webp",
  "assets/cx-product-10.webp",
  "assets/cx-product-11.webp",
  "assets/cx-product-12.webp",
  "assets/cx-product-2.webp",
  "assets/cx-product-3.webp",
  "assets/cx-product-4.webp",
  "assets/cx-product-5.webp",
  "assets/cx-product-6.webp",
  "assets/cx-product-7.webp",
  "assets/cx-product-8.webp",
  "assets/cx-product-9.webp",
  "assets/dm-variable.ttf",
  "assets/dmsans-OFL.txt",
  "assets/event-portrait.webp",
  "assets/event-wide.webp",
  "assets/fraunces-OFL.txt",
  "assets/fraunces-italic.ttf",
  "assets/fraunces.ttf",
  "assets/gather.webp",
  "assets/hero.webp",
  "assets/horchata-latte.webp",
  "assets/logo.png",
  "buyer.css",
  "buyer.js",
  "index.html",
  "poster.css",
  "shop.js",
  "menu/index.html",
  "ourstory/index.html",
  "gallery/index.html",
  "contact-10/index.html",
  "shop/index.html",
  "category/all-products/index.html",
  "404.html",
  "robots.txt",
  ".nojekyll"
]
if __name__ == '__main__':
    for name in FILES:
        path=ROOT/'dist'/name
        path.parent.mkdir(parents=True,exist_ok=True)
        copyfile(ROOT/name,path)
    print('Refreshed the static preview.')
