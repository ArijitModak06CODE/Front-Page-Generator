"""Regenerates index.html and the three generator pages from site.css.
Run from the project root:  python3 source/build.py
(Only HTML/CSS is produced; each generator's app.js is left untouched.)"""
import os, re, json
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HEADCSS = open(os.path.join(ROOT, 'source', 'header.css'), encoding='utf-8').read()
EMBLEM = open(os.path.join(ROOT, 'source', 'emblem.svg'), encoding='utf-8').read()
FOOT = open(os.path.join(ROOT, 'source', 'footer.css'), encoding='utf-8').read()
CSS = open(os.path.join(ROOT, 'source', 'site.css'), encoding='utf-8').read() + '\n' + HEADCSS + FOOT

UNIS = [
 dict(k='jadavpur', short='JU', name='Jadavpur University', where='Kolkata · West Bengal', eyebrow='Kolkata · West Bengal',
      c='#8b1a28', tint='#f6e8e8', logo='jadavpur-logo-120.png', logo96='jadavpur-logo-96.png', logo180='jadavpur-logo-180.png',
      desc='Build a university-format assignment cover page.',
      motto='“Yatra Vishwam Bhavatyekanidam — Where the World Makes its Home in a Single Nest”',
      title='Jadavpur University Assignment Front Page Generator',
      meta='Made for Jadavpur University students — enter your roll, registration, paper code and semester to get a print-ready A4 assignment front page.'),
 dict(k='makaut', short='MAKAUT', name='MAKAUT, WB', where='Maulana Abul Kalam Azad University of Technology',
      eyebrow='Maulana Abul Kalam Azad University of Technology',
      c='#1a4f96', tint='#e9eef6', logo='makaut-logo-120.png', logo96='makaut-logo-96.png', logo180='makaut-logo-180.png',
      desc='Create a ready-to-print MAKAUT assignment cover.',
      motto='“In Pursuit of Knowledge and Excellence”',
      title='MAKAUT Assignment Front Page Generator',
      meta='Made for MAKAUT students — enter your roll, registration, paper code and semester to get a print-ready A4 assignment front page.'),
 dict(k='calcutta', short='CU', name='University of Calcutta', where='Kolkata · West Bengal', eyebrow='Kolkata · West Bengal',
      c='#0f5f2e', tint='#e8efe9', logo='calcutta-logo-120.png', logo96='calcutta-logo-96.png', logo180='calcutta-logo-180.png',
      desc='Prepare a clean, print-ready Calcutta assignment front page.',
      motto='“Advancement of Learning”',
      title='University of Calcutta Assignment Front Page Generator',
      meta='Made for University of Calcutta students — enter your roll, registration, paper code and semester to get a print-ready A4 assignment front page.'),
]
from PIL import Image
for u in UNIS:
    u['dims'] = Image.open(os.path.join(ROOT, u['k'], u['logo'])).size
    u['dims96'] = Image.open(os.path.join(ROOT, u['k'], u['logo96'])).size

def ic(d, extra=''):
    return f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"{extra}>{d}</svg>'
I = dict(
 arrow=ic('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>'),
 back=ic('<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>'),
 file=ic('<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5Z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h8"/>'),
 printer=ic('<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v8H6z"/>'),
 download=ic('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>'),
 reset=ic('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'),
 mail=ic('<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-10 6L2 7"/>'),
 github=ic('<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65S8.93 17.38 9 18v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>'),
)

def head(title, desc, theme, extra_icons, ld, preload=True, path='/', og='home', robots='index, follow', gate=True):
    seo = ''
    if path:
        seo = f'''  <link rel="canonical" href="__SITE_URL__{path}" />
  <meta property="og:url" content="__SITE_URL__{path}" />
  <meta property="og:image" content="__SITE_URL__/og/{og}.jpg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="{title}" />
  <meta name="twitter:image" content="__SITE_URL__/og/{og}.jpg" />
'''
        if isinstance(ld, dict) and '@graph' not in ld:
            ld = dict(ld, url=f'__SITE_URL__{path}', inLanguage='en')
    ldtag = f'<script type="application/ld+json">\n  {json.dumps(ld, indent=2)}\n  </script>' if ld else ''
    gatetag = '<script src="/gate.js" defer></script>' if gate else ''
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{title}</title>
  <meta name="description" content="{desc}" />
  <meta name="robots" content="{robots}" />
  <meta name="author" content="Arijit Modak" />
  <meta name="theme-color" content="{theme}" />
  {extra_icons}
{seo}  <meta property="og:title" content="{title}" />
  <meta property="og:description" content="{desc}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="University Portal" />
  <meta property="og:locale" content="en_IN" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="{title}" />
  <meta name="twitter:description" content="{desc}" />
  <link rel="preload" href="/fonts/inter-latin-wght.woff2" as="font" type="font/woff2" crossorigin />
  {ldtag}
  {gatetag}
  <style>
{CSS}
  </style>
</head>
<body>
'''

def header():
    return f'''<header class="portal-header">
  <a class="portal-brand" href="/">{EMBLEM}<strong>University Portal</strong><span>Assignment front page generators</span></a>
</header>
'''

def footer():
    unis = ''.join(f'<a href="/{u["k"]}/index.html"><span class="fl">{u["name"]}</span><span class="fs">{u["short"]}</span></a>' for u in UNIS)
    return f'''<footer class="site-footer">
  <div class="container">
    <div class="foot-top">
      <div class="foot-brand"><strong><a href="/">University Portal</a></strong><span>West Bengal, India</span></div>
      <nav class="foot-unis" aria-label="Universities">{unis}</nav>
    </div>
    <div class="foot-mid">
      <div class="foot-by"><span>Designed &amp; Developed by <strong>Arijit Modak</strong></span><small>Student of MAKAUT UNIVERSITY</small></div>
      <div class="foot-links">
        <a href="https://arijit-pfolio.vercel.app" target="_blank" rel="noopener noreferrer">Portfolio</a>
        <a href="mailto:arijitmodak19age@gmail.com">{I['mail']}Email</a>
        <a href="https://github.com/ArijitModak06CODE" target="_blank" rel="noopener noreferrer">{I['github']}GitHub</a>
        <a href="https://www.linkedin.com/in/arijit-modak--web26" target="_blank" rel="noopener noreferrer">LinkedIn</a>
      </div>
    </div>
    <p class="foot-note">Made for students across West Bengal</p>
  </div>
</footer>
'''

# ---------------- landing ----------------
def landing():
    desc = 'Create a free, print-ready A4 assignment front page for MAKAUT, Jadavpur University, or University of Calcutta.'
    title = 'Assignment Front Page Generator | MAKAUT, Jadavpur & Calcutta'
    ld = {"@context":"https://schema.org","@type":"WebSite","name":"University Portal",
          "description":"Assignment front page generators for MAKAUT, Jadavpur University, and University of Calcutta.",
          "hasPart":[{"@type":"WebApplication","name":u['title'],"url":f"__SITE_URL__/{u['k']}/index.html","applicationCategory":"EducationApplication",
                      "offers":{"@type":"Offer","price":"0","priceCurrency":"USD"}} for u in UNIS]}
    icons = '<link rel="icon" type="image/png" href="/favicon-32.png" />\n  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />'
    h = head(title, desc, '#8b1a28', icons, ld, path='/', og='home')
    h = h.replace('crossorigin />\n  <script type="application/ld+json">','crossorigin />\n  <link rel="preload" href="/fonts/playfair-latin-wght.woff2" as="font" type="font/woff2" crossorigin />\n  <script type="application/ld+json">',1)
    h += header() + '<main>\n<div class="container">\n<section class="hero">\n'
    h += '<p class="pill">Three West Bengal Universities</p>\n'
    h += '<h1><span class="display-title">Front Page Generator</span> <span class="sub-title">Choose Your <em>University</em></span></h1>\n'
    h += '<p class="lede">Assignment front page generators for three universities in West Bengal — pick your institution and build a print-ready A4 front page in seconds.</p>\n</section>\n<div class="cards">\n'
    for u in UNIS:
        w, hh = u['dims']
        h += f'''<article class="card" style="--c:{u['c']};--tint:{u['tint']}">
  <div class="card-band"><span class="short">{u['short']}</span><img src="/{u['k']}/{u['logo']}" alt="{u['name']} emblem" width="{w}" height="{hh}" decoding="async" /></div>
  <div class="card-body">
    <p class="where">{u['where']}</p>
    <h2>{u['name']}</h2>
    <p class="desc">{u['desc']}</p>
    <p class="motto">{u['motto']}</p>
    <a class="btn-open" href="/{u['k']}/index.html">Open generator {I['arrow']}</a>
  </div>
</article>
'''
    h += '</div>\n</div>\n</main>\n' + footer() + '</body>\n</html>\n'
    return h

# ---------------- generator ----------------
FONTS_GEN = ''.join(
    '@font-face{font-family:"%s";font-style:normal;font-weight:%s;font-display:swap;src:url(/fonts/%s) format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}\n' % t
    for t in (('Inter','100 900','inter-latin-wght.woff2'),('Poppins','500','poppins-500.woff2'),('Poppins','600','poppins-600.woff2'),('Caveat','600','caveat-600.woff2')))
GEN_EXTRA = """
body{padding-bottom:0}
.grid>*{min-width:0}
.site-footer{margin-top:3.5rem}
.actions .btn{height:36px;padding:0 14px;font-size:13px;font-weight:500;gap:8px;border-radius:6px;box-shadow:0 1px 3px rgba(60,40,30,.12)}
.actions .btn svg{width:15px;height:15px}
.actions .btn-pdf{background:#8b1a28;border-color:#8b1a28;color:#fff}
.actions .btn-pdf:hover{filter:brightness(1.12);border-color:#8b1a28;color:#fff}
.t-short{display:none}
@media(max-width:640px){
.ch-preview{flex-wrap:wrap}
.ch-details{flex-wrap:nowrap;gap:.6rem}
.ch-details>div:not(.card-icon){flex:1;min-width:0}
.ch-details .btn{flex:none;height:34px;padding:0 12px;margin-left:auto}
.t-full,.hint-preview{display:none}
.t-short{display:inline}
.actions{flex:1 1 100%;display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-left:0;margin-top:6px}
.actions .btn{justify-content:center;height:42px}
}
"""

def generator(u):
    ld = {"@context":"https://schema.org","@type":"WebApplication","name":u['title'],"applicationCategory":"EducationApplication",
          "operatingSystem":"Any","description":f"Generate a print-ready {u['name']} assignment front page in A4 format.",
          "offers":{"@type":"Offer","price":"0","priceCurrency":"USD"}}
    app = {k2: v2 for k2, v2 in ld.items() if k2 != "@context"}
    app.update({"url": f"__SITE_URL__/{u['k']}/index.html", "inLanguage": "en", "isAccessibleForFree": True})
    crumbs = {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "University Portal", "item": "__SITE_URL__/"},
        {"@type": "ListItem", "position": 2, "name": u['name'], "item": f"__SITE_URL__/{u['k']}/index.html"}]}
    ld = {"@context": "https://schema.org", "@graph": [app, crumbs]}
    icons = f'<link rel="icon" type="image/png" href="/{u["k"]}/{u["logo96"]}" />\n  <link rel="apple-touch-icon" href="/{u["k"]}/{u["logo180"]}" />'
    gcss = open(os.path.join(ROOT,'source','generators',u['k']+'.css'),encoding='utf-8').read()
    body = open(os.path.join(ROOT,'source','generators',u['k']+'.html'),encoding='utf-8').read()
    body = body.replace('{{FOOTER}}', footer()).replace('{{PRINT_ICON}}', I['printer']).replace('{{DOWNLOAD_ICON}}', I['download'])
    h = head(u['title'], u['meta'], u['c'], icons, ld, path=f"/{u['k']}/index.html", og=u['k'])
    h = re.sub(r'<style>.*?</style>', lambda m: '<style>\n'+FONTS_GEN+gcss+GEN_EXTRA+FOOT+'\n  </style>', h, count=1, flags=re.S)
    h = h.replace('<link rel="preload" href="/fonts/inter-latin-wght.woff2" as="font" type="font/woff2" crossorigin />','<link rel="preload" href="/fonts/inter-latin-wght.woff2" as="font" type="font/woff2" crossorigin />\n  <link rel="preload" href="/fonts/poppins-600.woff2" as="font" type="font/woff2" crossorigin />')
    h += '<noscript><p style="margin:0;padding:14px 20px;background:#fff4d6;color:#4a3a00;text-align:center;font:14px/1.5 system-ui,sans-serif">This generator needs JavaScript to build your front page. Please enable JavaScript and reload the page.</p></noscript>\n'
    h += body + f'\n<script src="/{u["k"]}/app.js" defer></script>\n</body>\n</html>\n'
    return h


def notfound():
    h = head('Page not found | University Portal', 'The page you are looking for does not exist.', '#8b1a28',
             '<link rel="icon" type="image/png" href="/favicon-32.png" />\n  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />',
             None, path=None, robots='noindex, nofollow', gate=False)
    h += header() + '<main>\n<div class="container">\n<section class="hero">\n<p class="pill">Error 404</p>\n<h1><span class="display-title">Page not found</span></h1>\n'
    h += '<p class="lede">The page you are looking for does not exist or has moved. Head back home and pick your university.</p>\n'
    h += f'<p><a class="btn-open" href="/">Go to home {I["arrow"]}</a></p>\n</section>\n</div>\n</main>\n' + footer() + '</body>\n</html>\n'
    return h

LASTMOD = '2026-12-10'
def sitemap():
    urls = ['/'] + [f"/{u['k']}/index.html" for u in UNIS]
    body = ''.join(f"  <url>\n    <loc>__SITE_URL__{p}</loc>\n    <lastmod>{LASTMOD}</lastmod>\n  </url>\n" for p in urls)
    return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + body + '</urlset>\n'

open(os.path.join(ROOT, '404.html'), 'w', encoding='utf-8').write(notfound())
open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8').write(sitemap())
open(os.path.join(ROOT, 'robots.txt'), 'w', encoding='utf-8').write('User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: __SITE_URL__/sitemap.xml\n')
open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8').write(landing())
for u in UNIS:
    open(os.path.join(ROOT, u['k'], 'index.html'), 'w', encoding='utf-8').write(generator(u))
print('built', 2 + len(UNIS), 'pages')
