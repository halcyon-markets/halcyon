"""Build the static site into site/: index.html (dusk theme by default; HALCYON_THEME=pagi for morning) and assets/ (wallet bundle)."""
import re, os
D = os.path.dirname(os.path.abspath(__file__))
rd = lambda f: open(os.path.join(D, f)).read()
css, dcss, js, acss, ajs, views = rd('style.css'), rd('docs.css'), rd('main.js'), rd('app.css'), '\n'.join(rd('app/' + f) for f in sorted(os.listdir(os.path.join(D, 'app'))) if f.endswith('.js')) + '\n' + rd('anim.js'), rd('app-views.html')
idx, docs = rd('index.html'), rd('docs.html')

LOGO = re.search(r'<a class="logo" href="#top">(.*?)halcyon</a>', idx).group(1)
USDC = '<span class="ic tkl lg-USDC" role="img" aria-label="USDC"></span>'

# ---- price snapshot (CoinGecko) + real token logos ----
import json, subprocess, time
IDS = {'bitcoin': 'BTC', 'ethereum': 'ETH', 'solana': 'SOL', 'hyperliquid': 'HYPE', 'arbitrum': 'ARB', 'kite-2': 'KITE', 'purr-2': 'PURR', 'drift-protocol': 'DRIFT', 'usd-coin': 'USDC'}
mkf = os.path.join(D, 'data', 'mk.json')
try:
    raw = subprocess.run(['curl', '-s', '-m', '20', 'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=' + ','.join(IDS) + '&price_change_percentage=24h'], capture_output=True, text=True).stdout
    mk = json.loads(raw); assert isinstance(mk, list) and len(mk) == len(IDS)
    open(mkf, 'w').write(raw); print('snapshot: fresh')
except Exception:
    mk = json.load(open(mkf)); print('snapshot: cached')
snap = {IDS[c['id']]: {'p': 1 if c['id'] == 'usd-coin' else float(c['current_price']), 'ch': round(float(c['price_change_percentage_24h'] or 0), 3), 'v': float(c['total_volume'] or 0)} for c in mk}
snap_at = int(os.path.getmtime(mkf) * 1000)

# ---- Hyperliquid vault list (vaults.py) ----
import sys; sys.path.insert(0, D)
import vaults
vf = os.path.join(D, 'data', 'vaults.json')
try: print('vaults: fresh', vaults.refresh(vf))
except Exception as e: print('vaults: cached', e)
pjs = rd('prices.js').replace('__SNAP__', json.dumps(snap)).replace('__SNAP_AT__', str(snap_at))
logos = json.load(open(os.path.join(D, 'data', 'logos.json')))
lcss = '.tkl{background:#20272C center/cover no-repeat;color:transparent!important;font-size:0!important}' + ''.join('.lg-%s{background-image:url(%s)}' % (k, v) for k, v in logos.items())
views = views.replace('__LOGO__', LOGO).replace('__USDC__', USDC)

dh = docs[docs.index('<header class="dhero">'):docs.index('</header>', docs.index('<header class="dhero">')) + 9]
db = docs[docs.index('<div class="wrap dbody">'):docs.index('<footer')]
db = re.sub(r'href="#([a-z]+)"', r'href="#d-\1"', db)
db = re.sub(r'<section id="([a-z]+)"', r'<section id="d-\1"', db)

bs = idx.index('<body id="top">') + len('<body id="top">')
ne = idx.index('</nav>') + 6
nav, home = idx[bs:ne], idx[ne:idx.index('<footer')]
foot = idx[idx.index('<footer'):idx.index('</footer>') + 9]

def fix(s):
    s = s.replace('href="docs.html"', 'href="#/docs"')
    s = re.sub(r'href="app\.html#(perps|spot|swap|otc|borrow|earn|rewards|portfolio)"', r'href="#/app/\1"', s)
    s = re.sub(r'href="app\.html(#markets)?"', 'href="#/app/perps"', s)
    s = re.sub(r'<a href="#(perps|swap|otc|borrow|earn)"><h3>', r'<a href="#/app/\1"><h3>', s)   # hero strip "Open X"
    s = s.replace('href="index.html#', 'href="#').replace('href="index.html"', 'href="#top"')
    return s
nav, home, foot, db, dh = map(fix, (nav, home, foot, db, dh))

extra = '''
.view{display:none}.view.on{display:block}
body.in-app>.nav,body.in-app #site-foot{display:none}
'''
router = r'''
(function(){
  var views={home:document.getElementById('view-home'),docs:document.getElementById('view-docs'),app:document.getElementById('view-app')};
  var nav=document.querySelector('.nav'),cur=null;
  function show(){
    var h=location.hash,name=h.indexOf('#/docs')===0?'docs':h.indexOf('#/app')===0?'app':'home';
    Object.keys(views).forEach(function(k){views[k].classList.toggle('on',k===name)});
    document.body.classList.toggle('in-app',name==='app');
    if(name==='app'){window.HApp.show(h.split('/')[2]||'perps');cur='app';return;}
    window.HApp.hide();
    if(name!==cur){cur=name;document.title=name==='docs'?'Docs · Halcyon':document.querySelector('meta[name=htitle]').content;if(!h||h==='#top'||name==='docs')window.scrollTo(0,0);window.dispatchEvent(new Event('resize'));}
    if(name==='home'&&h&&h.length>1&&h.indexOf('#/')!==0){var t=document.querySelector(h);if(t)setTimeout(function(){t.scrollIntoView()},0);}
  }
  window.addEventListener('hashchange',show);show();
  if('serviceWorker' in navigator&&location.protocol==='https:')window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})});
  document.getElementById('upd').textContent=new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
  var links=[].slice.call(document.querySelectorAll('.toc a')),secs=links.map(function(a){return document.querySelector(a.getAttribute('href'))});
  links.forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();var t=document.querySelector(a.getAttribute('href'));window.scrollTo({top:t.getBoundingClientRect().top+scrollY-90,behavior:'smooth'})})});
  document.addEventListener('scroll',function(){
    if(cur!=='docs')return;
    nav.classList.toggle('solid',scrollY>24);
    var y=innerHeight*.3,c=0;secs.forEach(function(s,i){if(s.getBoundingClientRect().top<y)c=i});
    links.forEach(function(a,i){a.classList.toggle('on',i===c)});
  },{passive:true});
})();
'''
head = idx[:idx.index('<body id="top">')]
title = re.search(r'<title>(.*?)</title>', head).group(1)
CONFIG = '''<script>
/* ============ Halcyon configuration ============
   privyAppId: your App ID from https://dashboard.privy.io (Settings > Basics).
   Add this site's domain under Settings > Domains in the Privy dashboard.
   While it is left as YOUR_PRIVY_APP_ID, "Connect wallet" uses the browser wallet (MetaMask, Rabby…). */
window.HALCYON_CONFIG = {
  privyAppId: 'cmxcfiu3y01870giflc3cr87d',
  // Hyperliquid referral code suggested on the Rewards page; empty means none
  referralCode: 'HALCYON',
  // The token page (app/37-token.js). Leave null until the token is live and its details are official;
  // then e.g. { name: 'Name', ticker: 'TICK', chainId: 99901, address: '0x...', decimals: 18 }.
  token: null,
  loginMethods: ['wallet', 'email'],
  // RPC endpoints per chain, tried in order; when one is slow or down the next is used.
  // A paid endpoint (Alchemy, QuickNode, ...) can go first in each list.
  rpcs: {
    42161: ['https://arb1.arbitrum.io/rpc', 'https://arbitrum-one-rpc.publicnode.com', 'https://arbitrum.drpc.org', 'https://1rpc.io/arb'],
    8453: ['https://mainnet.base.org', 'https://base-rpc.publicnode.com', 'https://base.drpc.org', 'https://1rpc.io/base'],
    1: ['https://ethereum-rpc.publicnode.com', 'https://eth.drpc.org', 'https://1rpc.io/eth'],
    10: ['https://mainnet.optimism.io', 'https://optimism-rpc.publicnode.com', 'https://optimism.drpc.org', 'https://1rpc.io/op'],
    999: ['https://rpc.hyperliquid.xyz/evm', 'https://rpc.hypurrscan.io', 'https://hyperliquid.drpc.org'],
    99901: ['https://rpc.elysium.kinetiq.xyz']
  }
};
</script>'''
head = head.replace('<link rel="stylesheet" href="style.css">', CONFIG + '\n<meta name="htitle" content="' + title + '">\n<style>\n' + css + '\n' + dcss + '\n' + acss + '\n' + extra + '\n' + lcss + '\n</style>')
out = (head + '<body id="top">\n' + nav + '\n<div class="view on" id="view-home">' + home + '</div>\n<div class="view" id="view-docs">' + dh + db + '</div>\n'
       + views + '\n<div id="site-foot">' + foot + '</div>\n<script>\n' + pjs + '\n' + js + '\n' + ajs + '\n' + router + '\n</script>\n<script type="module" src="assets/wallet.js"></script>\n</body>\n</html>\n')
for bad in ['docs.html', 'app.html', 'style.css', 'main.js', '__LOGO__', '__USDC__']:
    assert bad not in out, bad
# The CSP's script-src lists each inline script by hash instead of allowing 'unsafe-inline':
# an injected <script> or on*="" attribute then doesn't run. Run on the final HTML, after every replace.
import base64 as _b64, hashlib
def harden(html):
    hs = []
    for m in re.finditer(r'<script([^>]*)>(.*?)</script>', html, re.S):
        attrs, body = m.group(1), m.group(2)
        if 'src=' in attrs or 'ld+json' in attrs: continue
        hs.append("'sha256-" + _b64.b64encode(hashlib.sha256(body.encode()).digest()).decode() + "'")
    assert re.search(r'\son[a-z]+="', html) is None, 'inline event handler left in the page'
    head = "script-src 'self' 'unsafe-inline'"
    assert html.count(head) == 1, 'CSP script-src not found'
    return html.replace(head, "script-src 'self' " + ' '.join(hs))
SITE = os.path.join(D, 'site')
import shutil
shutil.rmtree(SITE, ignore_errors=True)
shutil.copytree(os.path.join(D, 'wallet', 'dist'), os.path.join(SITE, 'assets'))
THEME = os.environ.get('HALCYON_THEME', 'senja')  # 'senja' (dusk, default) or 'pagi' (morning)
if THEME == 'pagi':
    open(os.path.join(SITE, 'index.html'), 'w').write(harden(out))
open(os.path.join(SITE, 'CNAME'), 'w').write('enterhalcyon.markets\n')
shutil.copy(os.path.join(D, '404.html'), os.path.join(SITE, '404.html'))
shutil.copy(os.path.join(D, 'brand', 'og.jpg'), os.path.join(SITE, 'og.jpg'))
for f in ['terms.html', 'privacy.html']:
    shutil.copy(os.path.join(D, f), os.path.join(SITE, f))
# installable app + crawlers
import hashlib
shutil.copy(vf, os.path.join(SITE, 'vaults.json'))
for f in ['manifest.webmanifest', 'robots.txt', 'sitemap.xml']:
    shutil.copy(os.path.join(D, 'pwa', f), os.path.join(SITE, f))
shutil.copytree(os.path.join(D, 'brand', 'icons'), os.path.join(SITE, 'icons'))
ver = hashlib.sha1(out.encode() + rd('wallet/dist/wallet.js').encode()).hexdigest()[:10]
open(os.path.join(SITE, 'sw.js'), 'w').write(rd('pwa/sw.js').replace('__VERSION__', ver))

# ---------------- dusk variant ----------------
h = out
def R(a, b, count=None):
    global h
    n = h.count(a); assert n > 0, ('missing', a)
    if count is not None: assert n == count, (a, n)
    h = h.replace(a, b)
R("'uniform vec2 R;uniform float T,HZ,SX,EL,U,DAY,DEPTH,FADE,GAIN;'", "'uniform vec2 R;uniform float T,HZ,SX,EL,U,DAY,DEPTH,FADE,GAIN,ST;'", 1)
R("float rad=54.;", "float rad=64.;", 1)
R("'  c=vec3(.247,.290,.325);',", "'  c=vec3(.102,.090,.188);',", 1)
for a, b in [("vec3(.373,.420,.455)", "vec3(.200,.157,.290)"), ("vec3(.545,.592,.620)", "vec3(.420,.227,.369)"), ("vec3(.725,.753,.753)", "vec3(.706,.337,.416)"),
             ("vec3(.867,.855,.776)", "vec3(.910,.502,.306)"), ("vec3(.949,.918,.796)", "vec3(.984,.722,.408)"), ("vec3(1.,.973,.863)", "vec3(1.,.70,.45)"),
             ("vec3(1.,.988,.922)", "vec3(1.,.80,.55)"), ("vec3(1.,.996,.965)", "vec3(1.,.90,.74)"),
             ("vec3(.812,.808,.733)", "vec3(.890,.604,.431)"), ("vec3(.663,.686,.671)", "vec3(.722,.455,.439)"), ("vec3(.506,.553,.576)", "vec3(.494,.329,.439)"),
             ("vec3(.361,.416,.451)", "vec3(.306,.235,.361)"), ("vec3(.243,.290,.322)", "vec3(.180,.157,.251)"), ("vec3(.137,.165,.188)", "vec3(.098,.090,.141)"),
             ("vec3 gc=vec3(1.,.969,.847);", "vec3 gc=vec3(1.,.80,.56);"), ("vec3(.937,.894,.741)", "vec3(.95,.58,.40)")]:
    R(a, b, 1)
R("'  c=mix(c,c*1.1+vec3(.05,.045,.02),DAY);',",
  "'  c*=1.-.45*DAY;',"
  "'  vec2 sp=floor(px/2.);float sr=fract(sin(dot(sp,vec2(12.9898,78.233)))*43758.5453);float sk=fract(sin(dot(sp,vec2(39.346,11.135)))*24634.6345);',"
  "'  c+=step(.9975,sr)*ST*1.4*(.55+.45*sin(T*2.2+sk*40.))*smoothstep(.85,.2,t)*vec3(1.,.94,.88);',", 1)
R("'  c=mix(c,c*1.08+vec3(.03,.03,.02),DAY*.6);',", "'  c*=1.-.35*DAY;',", 1)
R("'R T HZ SX EL U DAY DEPTH FADE GAIN'", "'R T HZ SX EL U DAY DEPTH FADE GAIN ST'", 1)
R("gl.uniform1f(U.GAIN, s.gain);", "gl.uniform1f(U.GAIN, s.gain); gl.uniform1f(U.ST, s.star || 0);", 1)
R("s.elev = -1.7 + 1.7 * e + 1.05 * heroP - ptr.y * .12;", "s.elev = 2.1 + (window.HSKY || 0) - 1.4 * e - 1.9 * heroP - ptr.y * .12;", 1)
R("s.day = .14 * heroP;", "s.day = .4 * heroP; s.star = Math.max(.6 * heroP, window.HSTAR || 0);", 1)
R("step: function (s) { s.elev = .15 + 2.25 * accP; s.day = .22 + .5 * accP; }",
  "step: function (s) { s.elev = 1.6 - 1.85 * accP; s.day = .04 + .28 * accP; s.star = clamp((accP - .3) / .6, 0, 1); }", 1)
R("var s = { elev: -1.7,", "var s = { elev: 2.1, star: 0,", 1)
R("linear-gradient(180deg,#3F4A53 0%,#5F6B74 30%,#8B979E 58%,#B9C0C0 80%,#DDDAC6 93%,#F2EACB 100%)", "linear-gradient(180deg,#1A1730 0%,#33284A 30%,#6B3A5E 58%,#B4566A 80%,#E8804E 93%,#FBB868 100%)")
R("linear-gradient(180deg,#CFCEBB 0%,#A9AFAB 3%,#818D93 9%,#5C6A73 22%,#3E4A52 45%,#232A30 80%,#1B2126 100%)", "linear-gradient(180deg,#E39A6E 0%,#B87470 3%,#7E5470 9%,#4E3C5C 22%,#2E2840 45%,#1D1A26 80%,#1C1A23 100%)")
R("background:#FFFDF6;box-shadow:0 0 60px 20px rgba(255,247,214,.55)", "background:#FFD7A8;box-shadow:0 0 70px 26px rgba(255,150,90,.55)")
R("#1E252B 0%,#2A333A 34%,#39444C 47%,#1B2126 49%,#161B1F 100%", "#17151F 0%,#2B2236 34%,#5A3446 47%,#1C1A23 49%,#16151C 100%")
pal = [('#161B1F', '#16151C'), ('#1B2126', '#1C1A23'), ('#20272C', '#23202B'), ('#2A333A', '#2F2A38'), ('#171C20', '#18161E'),
       ('#38434B', '#433B4F'), ('#1C2228', '#1D1A24'), ('#232A30', '#25212C'), ('#333D45', '#3A3444'), ('#262E34', '#2A2531'),
       ('#181D21', '#19171F'), ('#1A1F23', '#1B1921'), ('#2B3339', '#302A38'), ('#1C2226', '#1D1A22'), ('#3A444C', '#403849'), ('#56616A', '#5E566A'),
       ('rgba(22,27,31', 'rgba(22,21,28'), ('rgba(32,39,44', 'rgba(35,32,43'),
       ('#6E7A82', '#7A7082'), ('#8E9AA1', '#9C93A3'), ('#AAB4BA', '#B6ADB8'), ('#C6CDD1', '#D0C9CF'), ('#D3D8DA', '#DCD5D9'), ('#E1E5E5', '#ECE5E3'), ('#EEF0EE', '#F4EEEA'),
       ('rgba(238,240,238', 'rgba(244,238,234'), ('rgba(211,216,218', 'rgba(220,213,217'),
       ('#E6D38A', '#F2A65A'), ('#EFDF9E', '#F6BD7E'), ('#FFF7D6', '#FFE2B8'), ('#FFFDF6', '#FFF1DC'),
       ('rgba(230,211,138', 'rgba(242,166,90'), ('rgba(255,247,214', 'rgba(255,214,170'), ('rgba(255,248,220', 'rgba(255,190,140'),
       ('#9CA7AD', '#B49AA0'), ('#6F8691', '#7B6A92'), ('#91A6B0', '#A391B5'), ('#9FB2BB', '#A897BA'), ('#A9B1B5', '#C2A8A6'),
       ('%23161B1F', '%2316151C'), ('%23FFF7D6', '%23FFC98A'), ('%23EEF0EE', '%23F4EEEA')]
for a, b in pal: h = h.replace(a, b)
h = h.replace('<path d="M11 11a8 8 0 0 1 16 0Z" fill="#FFE2B8"/>', '<path d="M11 11a8 8 0 0 1 16 0Z" fill="#FFC98A"/>')
if THEME != 'pagi':
    open(os.path.join(SITE, 'index.html'), 'w').write(harden(h))
print('built', len(out), len(h))
