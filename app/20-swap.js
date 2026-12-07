/* app/20-swap.js: Swap and bridge through LI.FI, plus the RPC helpers the DeFi pages reuse. */
  /* =====================================================================
     SWAP — live, routed by LI.FI, signed in the user's wallet
     ===================================================================== */
  var LIFI = 'https://li.quest/v1';
  var CHAINS = [
    { id: 42161, n: 'Arbitrum', rpc: 'https://arb1.arbitrum.io/rpc', def: ['USDC', 'ETH'] },
    { id: 8453, n: 'Base', rpc: 'https://base-rpc.publicnode.com', def: ['USDC', 'ETH'] },
    { id: 1, n: 'Ethereum', rpc: 'https://ethereum-rpc.publicnode.com', def: ['USDC', 'ETH'] },
    { id: 10, n: 'Optimism', rpc: 'https://optimism-rpc.publicnode.com', def: ['USDC', 'ETH'] },
    { id: 999, n: 'HyperEVM', rpc: 'https://rpc.hyperliquid.xyz/evm', def: ['USDT0', 'HYPE'] },
    { id: 99901, n: 'Elysium', rpc: 'https://rpc.elysium.kinetiq.xyz', def: ['USDCe', 'HYPE'] }
  ];
  var POPULAR = ['ETH', 'WETH', 'USDC', 'USDCe', 'USDT', 'USDT0', 'WBTC', 'cbBTC', 'DAI', 'ARB', 'OP', 'HYPE', 'WHYPE', 'LINK', 'UNI', 'AAVE', 'USDe', 'PENDLE', 'GMX', 'AERO', 'DEGEN', 'cbETH', 'wstETH', 'weETH', 'LDO', 'CRV', 'ENA', 'MKR', 'PEPE'];
  var HL_MAP = { WETH: 'ETH', ETH: 'ETH', WBTC: 'BTC', cbBTC: 'BTC', tBTC: 'BTC', WHYPE: 'HYPE', HYPE: 'HYPE', cbETH: 'ETH', wstETH: 'ETH', weETH: 'ETH' };
  var STABLE = /^(USDC|USDCe|USDT|USDT0|DAI|USDe|USDS|USDC\.e|FRAX|PYUSD|USDbC|USDH)$/;
  var NATIVE = '0x0000000000000000000000000000000000000000';
  var S = { chain: CHAINS[0], tokens: {}, tin: null, tout: null, slip: .5, range: '1d', dchain: null, q: null, routes: [], bal: {}, busy: false, seq: 0, err: null };

  function chainTokens() { return S.tokens[S.chain.id] || []; }
  function toUnits(str, d) {
    str = String(str).replace(/,/g, '').trim(); if (!/^\d*\.?\d*$/.test(str) || !str || str === '.') return 0n;
    var p = str.split('.'), w = p[0] || '0', f = (p[1] || '').slice(0, d).padEnd(d, '0');
    return BigInt(w) * (10n ** BigInt(d)) + BigInt(f || '0');
  }
  function fromUnits(v, d) { v = BigInt(v); var s = v.toString().padStart(d + 1, '0'); return parseFloat(s.slice(0, -d) + '.' + s.slice(-d)); }
  function tkIcon(t, cls) {
    if (!t) return '';
    if (HP[t.symbol]) return ic(t.symbol, cls);
    return '<span class="ic icw ' + (cls || '') + '" data-l="' + t.symbol[0] + '">' + (t.logoURI ? '<img src="' + t.logoURI + '" alt="" loading="lazy">' : '') + '</span>';
  }
  async function rpc(chain, method, params) {
    if (window.HRpc) return HRpc.call(chain.id, method, params);
    var r = await fetch(chain.rpc, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: method, params: params }) });
    var j = await r.json(); if (j.error) throw new Error(j.error.message); return j.result;
  }
  function pad(a) { return a.toLowerCase().replace(/^0x/, '').padStart(64, '0'); }
  async function balanceOf(chain, token, owner) {
    if (token.address === NATIVE) return BigInt(await rpc(chain, 'eth_getBalance', [owner, 'latest']));
    return BigInt(await rpc(chain, 'eth_call', [{ to: token.address, data: '0x70a08231' + pad(owner) }, 'latest']) || '0x0');
  }
  async function allowance(chain, token, owner, spender) {
    return BigInt(await rpc(chain, 'eth_call', [{ to: token.address, data: '0xdd62ed3e' + pad(owner) + pad(spender) }, 'latest']) || '0x0');
  }
  async function loadTokens(chain) {
    if (S.tokens[chain.id]) return;
    var r = await fetch(LIFI + '/tokens?chains=' + chain.id); var j = await r.json();
    // a token list is other people's data: keep well-formed entries only, with inert names and https logos
    var list = ((j.tokens && j.tokens[chain.id]) || []).filter(function (t) { return t && isAddr(t.address) && t.decimals >= 0 && t.decimals <= 36 && t.symbol; });
    list.forEach(function (t) { t.symbol = clean(t.symbol).slice(0, 24); t.name = clean(t.name).slice(0, 60); t.logoURI = safeUrl(t.logoURI); t.coinKey = clean(t.coinKey); });
    list.forEach(function (t) { t.rank = POPULAR.indexOf(t.symbol); if (t.rank < 0) t.rank = 999; if (t.verificationStatus !== 'verified') t.rank += 500; });
    // one entry per popular symbol: the verified one with a USD price
    list.sort(function (a, b) { return a.rank - b.rank || (+b.priceUSD > 0) - (+a.priceUSD > 0); });
    S.tokens[chain.id] = list;
  }
  function outTokens() { return S.tokens[(S.dchain || S.chain).id] || []; }
  function isCross() { return S.dchain && S.dchain.id !== S.chain.id; }
  function findTokIn(l, sym) { for (var i = 0; i < l.length; i++) if (l[i].symbol === sym && l[i].verificationStatus === 'verified') return l[i]; for (i = 0; i < l.length; i++) if (l[i].symbol === sym) return l[i]; return l[0]; }
  function chainLabel() { $('#toChainBtn').innerHTML = (S.dchain || S.chain).n + ' <span class="cv">▼</span>'; }
  async function setDest(id) {
    var c = CHAINS.filter(function (x) { return x.id === id; })[0]; if (!c) return;
    S.dchain = c; chainLabel(); S.q = null; S.routes = []; renderSwap();
    try { await loadTokens(c); } catch (e) { S.err = 'Could not load tokens for ' + c.n; renderSwap(); return; }
    var sym = S.tout && S.tout.symbol, l = outTokens(), t = sym && findTokIn(l, sym);
    S.tout = t && t.symbol === sym ? t : findTokIn(l, c.def[1]);
    loadBalances(); requote(true); swChart();
  }
  function findTok(sym) { var l = chainTokens(); for (var i = 0; i < l.length; i++) if (l[i].symbol === sym && l[i].verificationStatus === 'verified') return l[i]; for (i = 0; i < l.length; i++) if (l[i].symbol === sym) return l[i]; return l[0]; }
  // open Swap on `chainId` buying `tok` (by address, added to the list if LI.FI doesn't know it yet)
  function swapTo(chainId, tok) { S.want = { chain: chainId, tok: tok }; if (curPage === 'swap') setChain(chainId); else location.hash = '#/app/swap'; }
  async function setChain(id) {
    var follow = !S.dchain || S.dchain.id === S.chain.id;
    S.chain = CHAINS.filter(function (c) { return c.id === id; })[0] || CHAINS[0];
    if (follow) S.dchain = S.chain;
    $$('#swChains button').forEach(function (b) { b.classList.toggle('on', +b.dataset.c === S.chain.id); });
    S.q = null; S.routes = []; renderSwap();
    try { await loadTokens(S.chain); } catch (e) { S.err = 'Could not load tokens for ' + S.chain.n; renderSwap(); return; }
    S.tin = findTok(S.chain.def[0]);
    if (follow) S.tout = findTok(S.chain.def[1]);
    if (S.want && S.want.chain === S.chain.id) {
      var w = S.want.tok, l = S.tokens[S.chain.id], have = l.filter(function (x) { return x.address.toLowerCase() === w.address.toLowerCase(); })[0];
      if (!have) { have = { address: w.address, symbol: w.symbol, name: w.name, decimals: w.decimals, priceUSD: w.priceUSD, chainId: S.chain.id, rank: 0 }; l.unshift(have); }
      S.tout = have; S.dchain = S.chain; S.want = null;
    }
    chainLabel(); loadBalances(); requote(); swChart();
  }
  async function loadBalances() {
    var a = window.HWallet && HWallet.address; S.bal = {};
    if (!a || !S.tin) { renderSwap(); return; }
    var ps = [[S.chain, S.tin, 'in'], [S.dchain || S.chain, S.tout, 'out']];
    await Promise.all(ps.map(async function (x) { if (!x[1]) return; try { S.bal[x[2]] = await balanceOf(x[0], x[1], a); } catch (e) {} }));
    renderSwap();
  }
  var rqTimer;
  function requote(now) { clearTimeout(rqTimer); rqTimer = setTimeout(getQuote, now ? 0 : 450); }
  async function getQuote() {
    var amt = S.tin ? toUnits($('#swIn').value, S.tin.decimals) : 0n, my = ++S.seq;
    S.err = null;
    var dc = (S.dchain || S.chain).id;
    if (!amt || !S.tin || !S.tout || (S.tin.address === S.tout.address && dc === S.chain.id)) { S.q = null; S.routes = []; renderSwap(); return; }
    S.loading = true; renderSwap();
    var from = (window.HWallet && HWallet.address) || '0x0000000000000000000000000000000000000001';
    var qs = 'fromChain=' + S.chain.id + '&toChain=' + dc + '&fromToken=' + S.tin.address + '&toToken=' + S.tout.address + '&fromAmount=' + amt + '&fromAddress=' + from + '&slippage=' + (S.slip / 100) + '&integrator=halcyon';
    var body = { fromChainId: S.chain.id, toChainId: dc, fromTokenAddress: S.tin.address, toTokenAddress: S.tout.address, fromAmount: String(amt), fromAddress: from, options: { slippage: S.slip / 100, order: 'CHEAPEST', integrator: 'halcyon', allowSwitchChain: false } };
    try {
      var res = await Promise.all([
        fetch(LIFI + '/quote?' + qs).then(function (r) { return r.json(); }),
        fetch(LIFI + '/advanced/routes', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) { return r.json(); }).catch(function () { return { routes: [] }; })
      ]);
      if (my !== S.seq) return;
      if (!res[0].estimate) throw new Error(res[0].message || 'No route found for this pair and size');
      S.q = res[0]; S.q.amt = amt; S.q.at = Date.now(); S.routes = (res[1].routes || []).slice(0, 5);
    } catch (e) { if (my !== S.seq) return; S.q = null; S.routes = []; S.err = errMsg(e); }
    S.loading = false; renderSwap();
  }
  /* A LI.FI quote is built by someone else's server; before anything is signed, check that it does
     what was asked: same chains, tokens, amount, sender and receiver, the spender is the contract
     being called, and no native coin rides along with an ERC-20. Throws with a plain reason. */
  function lifiCheck(q, e) {
    var x = q && q.action, tx = q && q.transactionRequest, lc = function (v) { return String(v || '').toLowerCase(); };
    if (!x || !tx || !tx.to || !tx.data) throw new Error('LI.FI sent an incomplete route. Try again.');
    var bad = +x.fromChainId !== e.fromChain ? 'source chain' : +x.toChainId !== e.toChain ? 'destination chain'
      : lc(x.fromToken && x.fromToken.address) !== lc(e.fromToken) ? 'token sold' : e.toToken && lc(x.toToken && x.toToken.address) !== lc(e.toToken) ? 'token bought'
      : String(x.fromAmount) !== String(e.amount) ? 'amount' : lc(x.fromAddress) !== lc(e.from) || (tx.from && lc(tx.from) !== lc(e.from)) ? 'sender'
      : lc(x.toAddress || x.fromAddress) !== lc(e.from) ? 'receiver'
      : q.estimate && q.estimate.approvalAddress && lc(q.estimate.approvalAddress) !== lc(tx.to) ? 'spender'
      : lc(e.fromToken) !== NATIVE.toLowerCase() && BigInt(tx.value || 0) !== 0n ? 'native value'
      : lc(e.fromToken) === NATIVE.toLowerCase() && BigInt(tx.value || 0) > BigInt(e.amount) ? 'native value' : '';
    if (bad) throw new Error('The route from LI.FI doesn\'t match your order (' + bad + '), so it was not sent. Try again.');
  }
  function stepTools(q) {
    var st = (q.includedSteps || []).filter(function (s) { return s.type === 'swap' || s.type === 'cross'; });
    return (st.length ? st.map(function (s) { return s.toolDetails ? s.toolDetails.name : s.tool; }) : [q.toolDetails ? q.toolDetails.name : q.tool]).map(function (x) { return clean(x).slice(0, 40); });
  }
  function renderSwap() {
    var ti = S.tin, to = S.tout, q = S.q;
    $('#tokIn').innerHTML = ti ? tkIcon(ti) + ti.symbol + ' <span class="cv">▼</span>' : 'Select <span class="cv">▼</span>';
    $('#tokOut').innerHTML = to ? tkIcon(to) + to.symbol + ' <span class="cv">▼</span>' : 'Select <span class="cv">▼</span>';
    var conn = !!(window.HWallet && HWallet.address);
    var bi = ti && S.bal.in, bo = to && S.bal.out;
    $('#balIn').textContent = conn && bi != null ? fmt(fromUnits(bi, ti.decimals), 4) : '—';
    $('#balOut').textContent = conn && bo != null ? fmt(fromUnits(bo, to.decimals), 4) : '—';
    var a = ti ? num($('#swIn').value) : 0;
    $('#usdIn').textContent = ti && +ti.priceUSD ? '≈ ' + usd(a * ti.priceUSD) : '';
    var out = q ? fromUnits(q.estimate.toAmount, to.decimals) : 0, mn = q ? fromUnits(q.estimate.toAmountMin, to.decimals) : 0, dO = out > 1000 ? 2 : out > 1 ? 4 : 6;
    $('#swOut').value = q ? fmt(out, dO) : '';
    $('#usdOut').textContent = q ? '≈ ' + usd(+q.estimate.toAmountUSD || out * to.priceUSD) : (S.loading ? 'Finding the best route…' : '');
    if (q && a) { var r = out / a; $('#rateTx').innerHTML = (S.inv ? '1 ' + to.symbol + ' = ' + fmt(1 / r, dec(1 / r)) + ' ' + ti.symbol : '1 ' + ti.symbol + ' = ' + fmt(r, dec(r)) + ' ' + to.symbol) + ' <span class="q">⇄</span>'; }
    else $('#rateTx').innerHTML = S.err ? '<span class="down">' + clean(S.err) + '</span>' : '—';
    var inUsd = q ? +q.estimate.fromAmountUSD : 0, outUsd = q ? +q.estimate.toAmountUSD : 0, imp = inUsd && outUsd ? (1 - outUsd / inUsd) * 100 : 0;
    $('#impTx').innerHTML = q ? '<span class="' + (imp < .5 ? 'impact-ok' : imp < 2 ? 'impact-mid' : 'impact-hi') + '">' + (imp < .01 ? '<0.01' : imp.toFixed(2)) + '%</span>' : '—';
    $('#minTx').textContent = q ? fmt(mn, dO) + ' ' + to.symbol : '—';
    var gas = q ? (q.estimate.gasCosts || []).reduce(function (s, g) { return s + (+g.amountUSD || 0); }, 0) : 0;
    var fees = q ? (q.estimate.feeCosts || []).reduce(function (s, g) { return s + (+g.amountUSD || 0); }, 0) : 0;
    $('#feeTx').textContent = q ? (fees ? usd(fees) : '$0.00') : '—';
    $('#gasTx').textContent = q ? '≈ ' + usd(gas) : '—';
    var dur = q && q.estimate.executionDuration;
    $('#routeTx').textContent = q ? stepTools(q).join(' → ') + (isCross() && dur ? ' · about ' + Math.max(1, Math.round(dur / 60)) + ' min' : '') : '—';
    $('#slipTx').textContent = S.slip.toFixed(S.slip < 1 ? 2 : 1) + '%';
    var btn = $('#swBtn'), units = ti ? toUnits($('#swIn').value, ti.decimals) : 0n;
    if (!conn) { btn.disabled = false; btn.textContent = 'Connect wallet'; btn.dataset.act = 'connect'; }
    else {
      btn.dataset.act = 'swap';
      var low = bi != null && units > bi;
      btn.disabled = S.busy || !q || low;
      btn.textContent = S.busy ? S.busy : !units ? 'Enter an amount' : low ? 'Insufficient ' + ti.symbol + ' balance' : S.loading && !q ? 'Finding route…' : !q ? 'No route' : (isCross() ? 'Bridge ' : 'Swap ') + fmt(a, a < 1 ? 6 : 2) + ' ' + ti.symbol + ' for ' + to.symbol + (isCross() ? ' on ' + S.dchain.n : '');
    }
    renderRoutes();
  }
  function renderRoutes() {
    var to = S.tout, box = $('#routeViz'), rs = S.routes.length ? S.routes : (S.q ? [{ toAmount: S.q.estimate.toAmount, steps: [{ toolDetails: S.q.toolDetails }], gasCostUSD: 0 }] : []);
    $$('.tk', box).forEach(function (n) { n.remove(); });
    if (!box.clientWidth) return;
    var m = mount(box), W = m.W, H = m.H, out = '';
    if (!rs.length) { m.s.innerHTML = '<text x="' + W / 2 + '" y="' + H / 2 + '" fill="#8E9AA1" font-size="13" text-anchor="middle">' + (S.loading ? 'Comparing routes…' : 'Enter an amount to compare routes') + '</text>'; $('#venueTbl').innerHTML = ''; return; }
    var top = rs.slice(0, 3), x0 = 96, x1 = W - 96, ys = top.length === 1 ? [H / 2] : top.length === 2 ? [H * .3, H * .7] : [H * .2, H * .5, H * .8];
    var best = BigInt(rs[0].toAmount);
    top.forEach(function (r, i) {
      var y = ys[i], d = 'M' + x0 + ' ' + H / 2 + ' C ' + (x0 + 80) + ' ' + H / 2 + ', ' + (W / 2 - 90) + ' ' + y + ', ' + W / 2 + ' ' + y + ' S ' + (x1 - 80) + ' ' + H / 2 + ', ' + x1 + ' ' + H / 2;
      var nm = clean((r.steps[0].toolDetails || {}).name || 'Route').slice(0, 40);
      out += '<path d="' + d + '" fill="none" stroke="' + (i ? 'rgba(211,216,218,.28)' : '#E6D38A') + '" stroke-width="' + (i ? 2 : 4) + '" stroke-linecap="round"/>' +
        '<path d="' + d + '" fill="none" stroke="#FFF7D6" stroke-width="1.6" stroke-dasharray="4 14" style="animation:dash ' + (1.2 + i * .5) + 's linear infinite" opacity="' + (i ? .45 : .9) + '"/>' +
        '<rect x="' + (W / 2 - 75) + '" y="' + (y - 13) + '" width="150" height="26" rx="13" fill="#20272C" stroke="' + (i ? 'rgba(211,216,218,.18)' : 'rgba(230,211,138,.6)') + '"/>' +
        '<text x="' + W / 2 + '" y="' + (y + 4) + '" text-anchor="middle" fill="' + (i ? '#C6CDD1' : '#E6D38A') + '" font-size="12" font-weight="600">' + (nm.length > 18 ? nm.slice(0, 17) + '…' : nm) + '</text>';
    });
    m.s.innerHTML = out;
    var mk2 = function (t, x) { return '<span class="tk" style="position:absolute;top:50%;transform:translateY(-50%);' + x + '">' + tkIcon(t) + t.symbol + '</span>'; };
    box.insertAdjacentHTML('beforeend', mk2(S.tin, 'left:0') + mk2(S.tout, 'right:0'));
    $('#venueTbl').innerHTML = '<thead><tr><th>Route</th><th>You receive</th><th>Network cost</th><th>vs best</th></tr></thead><tbody>' + rs.map(function (r, i) {
      var o = fromUnits(r.toAmount, to.decimals), diff = best ? Number(BigInt(r.toAmount) * 100000n / best) / 1000 - 100 : 0, td = r.steps[0].toolDetails || {}; td = { name: clean(td.name || '?').slice(0, 40), logoURI: safeUrl(td.logoURI) };
      var path = r.steps.map(function (s) { return clean((s.toolDetails || {}).name || s.tool).slice(0, 40); }).join(' → ');
      return '<tr' + (i ? '' : ' class="me"') + '><td><span class="nm">' + (td.logoURI ? '<span class="ic icw sm" data-l="' + (td.name || '?')[0] + '"><img src="' + td.logoURI + '" alt=""></span>' : '') + path + '</span></td><td>' + fmt(o, o > 1000 ? 2 : o > 1 ? 4 : 6) + ' ' + to.symbol + '</td><td>' + (r.gasCostUSD ? usd(+r.gasCostUSD) : '—') + '</td><td>' + (!i ? '<span class="tag gd">Best</span>' : Math.abs(diff) < .001 ? '<span class="q">same</span>' : '<span class="' + (diff < 0 ? 'down' : 'up') + '">' + pct(diff, 3) + '</span>') + '</td></tr>';
    }).join('') + '</tbody>';
  }
  async function swChart() {
    if (!S.tin || !S.tout) return;
    var base = STABLE.test(S.tin.symbol) ? S.tout : S.tin, quoteT = base === S.tin ? S.tout : S.tin;
    var coin = HL_MAP[base.symbol] || base.symbol;
    $('#swPairTx').innerHTML = base.symbol + ' / ' + (STABLE.test(quoteT.symbol) ? 'USD' : quoteT.symbol);
    var box = $('#swChart');
    if (!window.HL) { whenHL(swChart); return; }
    var m = P.byName && P.byName[coin];
    if (!P.mkts.length) { try { await loadMarkets(); } catch (e) {} m = P.byName[coin]; }
    if (!m) { $('#swPairPx').innerHTML = (+base.priceUSD ? usd(+base.priceUSD, dec(+base.priceUSD)) : '') + ' <span class="q">· no chart for this token</span>'; box.innerHTML = '<div class="tip" id="swTip"></div>'; return; }
    var iv = { '1h': ['1m', 60, 6e4], '1d': ['15m', 96, 9e5], '1w': ['1h', 168, 36e5], '1m': ['4h', 180, 144e5] }[S.range];
    try {
      var raw = await hl().info.candleSnapshot({ coin: coin, interval: iv[0], startTime: Date.now() - iv[1] * iv[2], endTime: Date.now() });
      var vals = raw.map(function (c) { return +c.c; }), ts = raw.map(function (c) { return c.t; });
      if (!vals.length) return;
      var ch = (vals[vals.length - 1] / vals[0] - 1) * 100, p = vals[vals.length - 1];
      $('#swPairPx').innerHTML = usd(p, dec(p)) + ' <span class="' + (ch >= 0 ? 'up' : 'down') + '">' + pct(ch) + '</span> <span class="q">· Hyperliquid ' + coin + ' perp</span>';
      area(box, vals, { color: ch >= 0 ? '#7FDDB0' : '#FF9A90', fy: function (v) { return fmt(v, dec(v)); }, tip: function (i, v) { return '<b>' + usd(v, dec(v)) + '</b><br><span class="q">' + new Date(ts[i]).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</span>'; } });
    } catch (e) {}
  }
  function tokenPicker(which) {
    var pc = which === 'out' ? (S.dchain || S.chain) : S.chain, toks = which === 'out' ? outTokens : chainTokens;
    var b = modal('Select a token on ' + pc.n, '<input class="srch" placeholder="Search symbol, name or paste address" id="tSearch"><div class="tlist" id="tList"></div>');
    var draw = function () {
      var q = ($('#tSearch').value || '').trim().toLowerCase(), l = toks();
      var res = q ? l.filter(function (t) { return t.symbol.toLowerCase().indexOf(q) > -1 || (t.name || '').toLowerCase().indexOf(q) > -1 || t.address.toLowerCase() === q; }) : l;
      $('#tList').innerHTML = res.slice(0, 60).map(function (t, i) {
        return '<button data-i="' + l.indexOf(t) + '">' + tkIcon(t, 'lg') + '<span class="nm2"><b>' + t.symbol + (t.verificationStatus === 'verified' ? '' : ' <span class="tag mu">unverified</span>') + '</b><small>' + (t.name || '') + ' · ' + t.address.slice(0, 6) + '…' + t.address.slice(-4) + '</small></span><span class="bal num">' + (+t.priceUSD ? usd(+t.priceUSD, dec(+t.priceUSD)) : '') + '</span></button>';
      }).join('') || '<div class="empty">No token found on ' + pc.n + '.</div>';
    };
    draw(); $('#tSearch').addEventListener('input', draw); setTimeout(function () { $('#tSearch').focus(); }, 50);
    b.addEventListener('click', function (e) {
      var t = e.target.closest('[data-i]'); if (!t) return;
      var k = toks()[+t.dataset.i], other = which === 'in' ? 'tout' : 'tin', mine = which === 'in' ? 'tin' : 'tout';
      if (!isCross() && S[other] && S[other].address === k.address) S[other] = S[mine];
      S[mine] = k; closeModal(); loadBalances(); requote(true); swChart();
    });
  }
  var HKEY = function () { return 'halcyon.swaps.' + ((window.HWallet && HWallet.address) || '').toLowerCase(); };
  function mySwaps() { try { return JSON.parse(localStorage.getItem(HKEY()) || '[]').map(function (x) { ['c', 'a', 'b', 'r', 's'].forEach(function (k) { if (x[k] != null) x[k] = clean(x[k]); }); if (x.h && !/^0x[0-9a-fA-F]{64}$/.test(x.h)) x.h = ''; if (x.rh && !/^0x[0-9a-fA-F]{64}$/.test(x.rh)) x.rh = ''; return x; }); } catch (e) { return []; } }
  function renderRecent() {
    var list = mySwaps(), conn = !!(window.HWallet && HWallet.address);
    $('#swCount').textContent = conn ? list.length : '—';
    $('#recentSw').innerHTML = !conn ? '<tbody><tr><td class="q" style="text-align:left;padding:18px 0">Connect a wallet to see swaps made from this browser.</td></tr></tbody>' : !list.length ? '<tbody><tr><td class="q" style="text-align:left;padding:18px 0">No swaps yet. Your swaps appear here with a link to the transaction.</td></tr></tbody>' :
      '<thead><tr><th>Time</th><th>Chain</th><th>Sold</th><th>Received (est.)</th><th>Route</th><th>Status</th><th>Transaction</th></tr></thead><tbody>' + list.map(function (x) {
        return '<tr><td class="q">' + new Date(x.t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</td><td>' + x.c + '</td><td>' + x.a + '</td><td>' + x.b + '</td><td>' + x.r + '</td><td class="' + (x.s === 'Confirmed' ? 'up' : x.s === 'Failed' || x.s === 'Refunded' ? 'down' : 'gold') + '">' + x.s + '</td><td><a class="lnk" href="https://scan.li.fi/tx/' + x.h + '" target="_blank" rel="noopener">' + x.h.slice(0, 10) + '… ↗</a></td></tr>';
      }).join('') + '</tbody>';
  }
  function resumeBridges() { mySwaps().forEach(function (x) { if (x.x && (x.s === 'Bridging' || x.s === 'Pending') && Date.now() - x.t < 864e5) trackBridge(x); }); }
  function saveSwap(rec) { var l = mySwaps(), i = l.findIndex(function (x) { return x.h === rec.h; }); if (i > -1) l[i] = Object.assign(l[i], rec); else l.unshift(rec); localStorage.setItem(HKEY(), JSON.stringify(l.slice(0, 30))); renderRecent(); }
  /* bridges finish on the other chain later: ask LI.FI until it says done */
  var tracking = {};
  async function trackBridge(rec) {
    if (tracking[rec.h]) return; tracking[rec.h] = 1;
    for (var i = 0; i < 240; i++) {
      await new Promise(function (r) { setTimeout(r, 10000); });
      try {
        var s = await (await fetch(LIFI + '/status?txHash=' + rec.h + '&fromChain=' + rec.fc + '&toChain=' + rec.tc)).json();
        if (s.status === 'DONE') { rec.s = s.substatus === 'REFUNDED' ? 'Refunded' : s.substatus === 'PARTIAL' ? 'Done, other token' : 'Confirmed'; if (s.receiving && s.receiving.txHash) rec.rh = s.receiving.txHash; saveSwap(rec); toast(rec.s === 'Confirmed' ? 'Arrived on the other chain: ' + rec.b : 'Bridge finished: ' + rec.s.toLowerCase()); break; }
        if (s.status === 'FAILED') { rec.s = 'Failed'; saveSwap(rec); toast('The bridge failed. Check the transaction on LI.FI\'s explorer.'); break; }
      } catch (e) {}
    }
    delete tracking[rec.h];
  }
  async function doSwap() {
    var q = S.q, ti = S.tin, to = S.tout, a = HWallet.address, ch = S.chain;
    // a quote taken before the wallet connected was priced for a placeholder sender: take a fresh one
    if (Date.now() - q.at > 25000 || String(q.action && q.action.fromAddress).toLowerCase() !== a.toLowerCase()) { await getQuote(); q = S.q; if (!q) throw new Error('Quote expired and no new route was found'); }
    lifiCheck(q, { fromChain: ch.id, toChain: (S.dchain || ch).id, fromToken: ti.address, toToken: to.address, amount: q.amt, from: a });
    if (ti.address !== NATIVE) {
      var spender = q.estimate.approvalAddress, al = await allowance(ch, ti, a, spender);
      if (al < q.amt) {
        S.busy = 'Approve ' + ti.symbol + ' in your wallet…'; renderSwap();
        var ah = await HWallet.sendTx({ chainId: ch.id, to: ti.address, data: '0x095ea7b3' + pad(spender) + q.amt.toString(16).padStart(64, '0') });
        S.busy = 'Waiting for approval…'; renderSwap();
        await HWallet.waitTx(ah);
      }
    }
    S.busy = 'Confirm the swap in your wallet…'; renderSwap();
    var tx = q.transactionRequest;
    var h = await HWallet.sendTx({ chainId: ch.id, to: tx.to, data: tx.data, value: tx.value || '0x0', gasLimit: tx.gasLimit });
    var out = fromUnits(q.estimate.toAmount, to.decimals), ain = fromUnits(q.amt, ti.decimals);
    var cross = isCross(), dch = S.dchain;
    var rec = { t: Date.now(), c: cross ? ch.n + ' → ' + dch.n : ch.n, fc: ch.id, tc: dch.id, x: cross ? 1 : 0, a: fmt(ain, ain < 1 ? 6 : 4) + ' ' + ti.symbol, b: fmt(out, out < 1 ? 6 : 4) + ' ' + to.symbol, r: stepTools(q).join(' → '), s: 'Pending', h: h };
    saveSwap(rec); toast('Swap submitted. Waiting for confirmation…');
    S.busy = 'Waiting for confirmation…'; renderSwap();
    try {
      await HWallet.waitTx(h);
      if (cross) { rec.s = 'Bridging'; saveSwap(rec); toast('Sent. LI.FI is bridging it to ' + dch.n + '.'); trackBridge(rec); }
      else { rec.s = 'Confirmed'; toast('Swap confirmed: ' + rec.b); }
    }
    catch (e) { rec.s = 'Failed'; throw e; }
    finally { saveSwap(rec); }
  }
  function initSwap() {
    $('#swChains').innerHTML = CHAINS.map(function (c) { return '<button data-c="' + c.id + '">' + c.n + '</button>'; }).join('');
    $('#swChains').addEventListener('click', function (e) { var b = e.target.closest('[data-c]'); if (b) setChain(+b.dataset.c); });
    fetch(LIFI + '/tools').then(function (r) { return r.json(); }).then(function (t) { $('#swVenues').textContent = t.exchanges.length; }).catch(function () {});
    $('#swIn').value = '100';
    $('#swIn').addEventListener('input', function () { renderSwap(); requote(); });
    $('#maxIn').addEventListener('click', function () { var b = S.tin && S.bal.in; if (b == null) return; var v = fromUnits(b, S.tin.decimals); if (S.tin.address === NATIVE) v = Math.max(0, v * .98); $('#swIn').value = String(+v.toFixed(Math.min(S.tin.decimals, 8))); renderSwap(); requote(true); });
    $('#swFlip').addEventListener('click', function () {
      var t = S.tin; S.tin = S.tout; S.tout = t;
      if (isCross()) { var c = S.chain; S.chain = S.dchain; S.dchain = c; $$('#swChains button').forEach(function (b) { b.classList.toggle('on', +b.dataset.c === S.chain.id); }); chainLabel(); } var o = num($('#swOut').value); if (o) $('#swIn').value = String(+o.toFixed(6)); loadBalances(); requote(true); swChart(); });
    $('#tokIn').addEventListener('click', function (e) { e.preventDefault(); tokenPicker('in'); });
    $('#tokOut').addEventListener('click', function (e) { e.preventDefault(); tokenPicker('out'); });
    $('#toChainBtn').addEventListener('click', function (e) {
      e.preventDefault();
      var b = modal('Receive on', '<div class="tlist">' + CHAINS.map(function (c) { return '<button data-dc="' + c.id + '"><span class="nm2"><b>' + c.n + '</b><small>' + (c.id === S.chain.id ? 'Same chain, a plain swap' : 'Bridged from ' + S.chain.n + ' by LI.FI') + '</small></span>' + (c.id === (S.dchain || S.chain).id ? '<span class="bal">✓</span>' : '') + '</button>'; }).join('') + '</div>');
      b.addEventListener('click', function (ev) { var x = ev.target.closest('[data-dc]'); if (!x) return; closeModal(); setDest(+x.dataset.dc); });
    });
    $('#rateTx').addEventListener('click', function () { S.inv = !S.inv; renderSwap(); });
    $('#slipBtn').addEventListener('click', function (e) { e.stopPropagation(); $('#slipPop').classList.toggle('on'); });
    $$('#slipChips button').forEach(function (b) { b.addEventListener('click', function () { $$('#slipChips button').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); S.slip = +b.dataset.s; requote(true); }); });
    tabs($('#swRange'), function (b) { S.range = b.dataset.r; swChart(); });
    $('#swBtn').addEventListener('click', function () {
      if (this.dataset.act === 'connect') return connectWallet();
      if (!S.q || S.busy) return;
      S.busy = 'Preparing…'; renderSwap();
      doSwap().catch(function (e) { console.error(e); toast(errMsg(e)); })
        .finally(function () { S.busy = false; loadBalances(); requote(true); });
    });
    drawers.swap = function () { renderSwap(); swChart(); };
    setInterval(function () { if (curPage === 'swap' && !S.busy) requote(true); }, 20000);
    if (window.HWallet) HWallet.on(function () { loadBalances(); renderRecent(); requote(); resumeBridges(); }); else window.addEventListener('hwallet-ready', function () { HWallet.on(function () { loadBalances(); renderRecent(); requote(); resumeBridges(); }); });
    renderRecent(); setChain(S.want ? S.want.chain : 42161);
  }
