/* app/33-otc.js: OTC: CoW Protocol limit orders. */
  /* ---------------- OTC (CoW Protocol limit orders) ---------------- */
  var O = { chain: 42161, tin: null, tout: null, mkt: null, orders: [], bal: null, exp: 86400, busy: false, qseq: 0 };
  function otChainObj() { return CHAINS.filter(function (c) { return c.id === O.chain; })[0]; }
  function otToks() { return (S.tokens[O.chain] || []).filter(function (t) { return t.address !== NATIVE && !/^0xeeee/i.test(t.address); }); }
  function otFind(sym) { var l = otToks(); for (var i = 0; i < l.length; i++) if (l[i].symbol === sym && l[i].verificationStatus === 'verified') return l[i]; for (i = 0; i < l.length; i++) if (l[i].symbol === sym) return l[i]; return l[0]; }
  function otTokByAddr(a) { a = a.toLowerCase(); var l = S.tokens[O.chain] || []; for (var i = 0; i < l.length; i++) if (l[i].address.toLowerCase() === a) return l[i]; return null; }
  async function otSetChain(id) {
    O.chain = id; O.mkt = null; O.orders = []; O.bal = null; otRender();
    try { await loadTokens(otChainObj()); } catch (e) { toast('Couldn\'t load tokens for ' + CNAME[id]); return; }
    O.tin = otFind('WETH'); O.tout = otFind('USDC'); $('#otPx').value = '';
    otBal(); otQuote(); otOrders();
  }
  async function otBal() { var a = me(); O.bal = null; if (a && O.tin) { try { O.bal = await HCow.balance(O.chain, O.tin.address, a); } catch (e) {} } otRender(); }
  var otT;
  function otQuote() { clearTimeout(otT); otT = setTimeout(otQuote2, 400); }
  async function otQuote2() {
    if (!O.tin || !O.tout) return;
    var my = ++O.qseq, amt = unitsOf($('#otAmt').value || '0', O.tin.decimals);
    if (!amt) { var p = +O.tin.priceUSD; amt = unitsOf((p ? Math.max(1, 1000 / p) : 1).toFixed(Math.min(6, O.tin.decimals)), O.tin.decimals); }
    try {
      var q = await HCow.quote(O.chain, O.tin.address, O.tout.address, amt, me());
      if (my !== O.qseq) return;
      O.mkt = fromUnits(q.buyAmount, O.tout.decimals) / fromUnits(BigInt(q.sellAmount) + BigInt(q.feeAmount), O.tin.decimals);
      if (!num($('#otPx').value)) $('#otPx').value = String(+O.mkt.toPrecision(6));
    } catch (e) { if (my === O.qseq) O.mkt = null; }
    otRender();
  }
  async function otOrders() {
    var a = me(); if (!a) { O.orders = []; otRender(); return; }
    try { var l = await HCow.orders(O.chain, a); if (a === me()) O.orders = l || []; } catch (e) { console.warn(e); }
    otRender();
  }
  function otRender() {
    var ti = O.tin, to = O.tout, conn = !!me(), a = num($('#otAmt').value), px = num($('#otPx').value);
    $('#otChainK').textContent = CNAME[O.chain];
    $('#otTokIn').innerHTML = ti ? tkIcon(ti) + ti.symbol + ' <span class="cv">▼</span>' : '—';
    $('#otTokOut').innerHTML = to ? tkIcon(to) + to.symbol + ' <span class="cv">▼</span>' : '—';
    $('#otPxU').textContent = ti && to ? to.symbol + ' per ' + ti.symbol : '—';
    $('#otBal').textContent = conn && O.bal != null && ti ? amtStr(fromUnits(O.bal, ti.decimals), ti.decimals) : '—';
    $('#otUsd').textContent = ti && a && +ti.priceUSD ? '≈ ' + usd(a * ti.priceUSD) : ' ';
    var out = a * px; $('#otOut').value = out ? amtStr(out, to ? to.decimals : 6) : '';
    $('#otMktPx').textContent = O.mkt && to && ti ? fmt(O.mkt, dec(O.mkt)) + ' ' + to.symbol : '—';
    var diff = O.mkt && px ? (px / O.mkt - 1) * 100 : null;
    $('#otDiff').innerHTML = diff == null ? ' ' : Math.abs(diff) < .05 ? '<span class="q">At the market price</span>' : diff > 0 ? '<span class="up">' + diff.toFixed(2) + '% above market</span><span class="q"> · fills if the price rises to it</span>' : '<span class="down">' + Math.abs(diff).toFixed(2) + '% below market</span><span class="q"> · fills almost at once, and you keep any better price</span>';
    var open = O.orders.filter(function (o) { return o.status === 'open'; });
    $('#otOpenK').textContent = conn ? open.length : '—';
    var btn = $('#otBtn'), units = ti ? unitsOf($('#otAmt').value, ti.decimals) : 0n, bad = '';
    if (!conn) { btn.disabled = false; btn.textContent = 'Connect wallet'; btn.dataset.act = 'connect'; }
    else {
      btn.dataset.act = 'go';
      if (!ti || !to) bad = 'Loading tokens…';
      else if (ti.address.toLowerCase() === to.address.toLowerCase()) bad = 'Pick two different tokens';
      else if (!units) bad = 'Enter an amount';
      else if (O.bal != null && units > O.bal) bad = 'Not enough ' + ti.symbol;
      else if (!px) bad = 'Enter a price';
      btn.disabled = O.busy || !!bad;
      btn.textContent = O.busy ? O.busy : bad || 'Sell ' + amtStr(a, ti.decimals) + ' ' + ti.symbol + ' at ' + fmt(px, dec(px));
    }
    $('#otOrders').innerHTML = !conn ? '<tbody><tr><td class="q" style="text-align:left;padding:14px 0">Connect a wallet to see your orders.</td></tr></tbody>' : !O.orders.length ? '<tbody><tr><td class="q" style="text-align:left;padding:14px 0">No orders on ' + CNAME[O.chain] + ' yet.</td></tr></tbody>' :
      '<thead><tr><th>Placed</th><th>Selling</th><th>For at least</th><th>Price</th><th>Filled</th><th>Status</th><th>Expires</th><th></th></tr></thead><tbody>' + O.orders.slice(0, 30).map(function (o) {
        var si = otTokByAddr(o.sellToken), bo = otTokByAddr(o.buyToken), sd = si ? si.decimals : 18, bd = bo ? bo.decimals : 18;
        var s = fromUnits(o.sellAmount, sd), b = fromUnits(o.buyAmount, bd), f = +o.sellAmount ? Number(BigInt(o.executedSellAmount || '0') * 10000n / BigInt(o.sellAmount)) / 100 : 0, p = s ? b / s : 0;
        var st = o.status === 'open' ? ['Open', 'st-open'] : o.status === 'fulfilled' ? ['Filled', 'st-done'] : o.status === 'cancelled' ? ['Cancelled', 'st-off'] : o.status === 'expired' ? [f > 0 ? 'Expired, part filled' : 'Expired', 'st-off'] : [o.status, 'st-off'];
        return '<tr><td class="q">' + new Date(o.creationDate).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</td><td>' + amtStr(s, sd) + ' ' + (si ? si.symbol : o.sellToken.slice(0, 6)) + '</td><td>' + amtStr(b, bd) + ' ' + (bo ? bo.symbol : o.buyToken.slice(0, 6)) + '</td><td>' + fmt(p, dec(p)) + '</td><td>' + f.toFixed(f && f < 1 ? 2 : 0) + '%</td><td class="' + st[1] + '">' + st[0] + '</td><td class="q">' + new Date(o.validTo * 1000).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</td><td><span class="acts">' + (o.status === 'open' ? '<button class="sbtn" data-cxo="' + o.uid + '">Cancel</button>' : '') + '<a class="sbtn" href="' + HCow.chains[O.chain].explorer + o.uid + '" target="_blank" rel="noopener">View ↗</a></span></td></tr>';
      }).join('') + '</tbody>';
  }
  function otPick(which) {
    var l = otToks();
    var b = modal('Pick a token on ' + CNAME[O.chain], '<input class="srch" placeholder="Search symbol, name or paste address" id="oSearch"><div class="tlist" id="oList"></div>');
    var draw = function () {
      var q = ($('#oSearch').value || '').trim().toLowerCase();
      var res = q ? l.filter(function (t) { return t.symbol.toLowerCase().indexOf(q) > -1 || (t.name || '').toLowerCase().indexOf(q) > -1 || t.address.toLowerCase() === q; }) : l;
      $('#oList').innerHTML = res.slice(0, 60).map(function (t) { return '<button data-i="' + l.indexOf(t) + '">' + tkIcon(t, 'lg') + '<span class="nm2"><b>' + t.symbol + (t.verificationStatus === 'verified' ? '' : ' <span class="tag mu">unverified</span>') + '</b><small>' + (t.name || '') + ' · ' + t.address.slice(0, 6) + '…' + t.address.slice(-4) + '</small></span></button>'; }).join('') || '<div class="empty">No token found.</div>';
    };
    draw(); $('#oSearch').addEventListener('input', draw); setTimeout(function () { $('#oSearch').focus(); }, 50);
    b.addEventListener('click', function (e) {
      var t = e.target.closest('[data-i]'); if (!t) return;
      var k = l[+t.dataset.i]; if (which === 'in') O.tin = k; else O.tout = k;
      closeModal(); $('#otPx').value = ''; O.mkt = null; otBal(); otQuote(); otRender();
    });
  }
  function otPlace() {
    var ti = O.tin, to = O.tout, units = unitsOf($('#otAmt').value, ti.decimals), px = num($('#otPx').value);
    var out = num($('#otAmt').value) * px, buy = unitsOf(out.toFixed(Math.min(to.decimals, 12)), to.decimals);
    if (!buy) return toast('The amount you receive rounds to zero. Raise the size or the price.');
    var reserved = O.orders.filter(function (o) { return o.status === 'open' && o.sellToken.toLowerCase() === ti.address.toLowerCase(); })
      .reduce(function (s, o) { return s + BigInt(o.sellAmount) - BigInt(o.executedSellAmount || '0'); }, 0n);
    run(O, otRender, async function () {
      O.busy = 'Confirm in your wallet…'; otRender();
      await HCow.place(O.chain, { sellToken: ti.address, buyToken: to.address, sellAmount: units, buyAmount: buy, validTo: Math.floor(Date.now() / 1000) + O.exp, partiallyFillable: $('#otPart').classList.contains('on') }, reserved);
      $('#otAmt').value = '';
    }, 'Order placed. It fills when someone meets your price.', function () { otOrders(); otBal(); });
  }
  function initOtc() {
    tabs($('#otChains'), function (b) { otSetChain(+b.dataset.c); });
    $$('#otExp button').forEach(function (b) { b.addEventListener('click', function () { $$('#otExp button').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); O.exp = +b.dataset.e; }); });
    $('#otPart').addEventListener('click', function () { this.classList.toggle('on'); });
    $('#otAmt').addEventListener('input', function () { otRender(); otQuote(); });
    $('#otPx').addEventListener('input', otRender);
    $('#otMkt').addEventListener('click', function () { if (O.mkt) { $('#otPx').value = String(+O.mkt.toPrecision(6)); otRender(); } });
    $('#otMax').addEventListener('click', function () { if (O.bal == null || !O.tin) return; $('#otAmt').value = String(fromUnits(O.bal, O.tin.decimals)); otRender(); otQuote(); });
    $('#otTokIn').addEventListener('click', function (e) { e.preventDefault(); otPick('in'); });
    $('#otTokOut').addEventListener('click', function (e) { e.preventDefault(); otPick('out'); });
    $('#otBtn').addEventListener('click', function () { if (this.dataset.act === 'connect') return connectWallet(); otPlace(); });
    $('#otOrders').addEventListener('click', function (e) {
      var u = e.target.dataset.cxo; if (!u) return;
      run(O, otRender, function () { O.busy = 'Sign the cancellation…'; return HCow.cancel(O.chain, [u]); }, 'Order cancelled', otOrders);
    });
    whenHL(function () { otSetChain(42161); HWallet.on(function () { otBal(); otOrders(); }); });
    setInterval(function () { if (curPage === 'otc' && !O.busy) { otOrders(); otQuote(); } }, 20000);
  }
