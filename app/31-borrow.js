/* app/31-borrow.js: Borrow on Aave v3 and HyperLend. */
  /* ---------------- Borrow (Aave v3) ---------------- */
  var B = { chain: 42161, act: 'supply', asset: 'ETH', mk: null, acc: null, busy: false, max: false };
  function bwM() { return B.mk ? B.mk.filter(function (x) { return x.s === B.asset; })[0] : null; }
  function bwRow(s) { return B.acc ? B.acc.rows.filter(function (r) { return r.s === s; })[0] : null; }
  async function bwLoad() {
    B.mk = null; B.acc = null; bwRender();
    try { B.mk = await HAave.markets(B.chain); if (B.mk.length && !bwM()) B.asset = B.mk[0].s; } catch (e) { console.warn(e); toast('Couldn\'t read Aave on ' + CNAME[B.chain] + '. Retrying…'); setTimeout(bwLoad, 6000); return; }
    bwRender(); bwUser();
  }
  async function bwUser() {
    var a = me(); if (!a || !B.mk) { B.acc = null; bwRender(); return; }
    try { var r = await HAave.account(B.chain, a, B.mk); if (a === me()) B.acc = r; } catch (e) { console.warn(e); }
    bwRender();
  }
  // what the amount box can hold for the current action, in token units
  function bwLimit() {
    var m = bwM(), r = m && bwRow(m.s); if (!m || !r) return null;
    var gas = m.native ? (B.chain === 999 || B.chain === 99901 ? 5n * 10n ** 16n : 2n * 10n ** 15n) : 0n; // leave some for gas
    if (B.act === 'supply') return r.wallet > gas ? r.wallet - gas : 0n;
    if (B.act === 'withdraw') return r.supplied;
    if (B.act === 'repay') { var w = r.wallet > gas ? r.wallet - gas : 0n; return w < r.borrowed ? w : r.borrowed; }
    var u = B.acc.availableUsd / m.price * .99; return unitsOf(u.toFixed(Math.min(m.d, 8)), m.d);
  }
  // health factor and borrow-limit use after an action, from the account totals (pure, unit-tested)
  function hfAfter(a, m, act, v) {
    var w = a.collateralUsd * a.liqThreshold / 100, l = a.collateralUsd * a.ltv / 100, d = a.debtUsd, usdv = v * m.price;
    if (act === 'supply' && m.ltv > 0) { w += usdv * m.liqThreshold / 100; l += usdv * m.ltv / 100; }
    if (act === 'withdraw' && m.ltv > 0) { w -= usdv * m.liqThreshold / 100; l -= usdv * m.ltv / 100; }
    if (act === 'borrow') d += usdv;
    if (act === 'repay') d = Math.max(0, d - usdv);
    return { hf: d <= 0.005 ? Infinity : Math.max(0, w) / d, used: l > 0 ? d / l * 100 : d > 0 ? 100 : 0 };
  }
  function bwAfter(m, v) { return hfAfter(B.acc, m, B.act, v); }
  function bwRender() {
    var m = bwM(), a = B.acc, conn = !!me(), usdc = B.mk && B.mk.filter(function (x) { return /^USDCe?$/.test(x.s); })[0];
    var proto = window.HAave ? HAave.chains[B.chain].proto : 'Aave v3'; $('#bwProtoK').textContent = proto; $('#bwChainK').textContent = CNAME[B.chain]; $('#bwPosChain').textContent = proto + ' · ' + CNAME[B.chain];
    $('#bwUsdcK').textContent = usdc ? usdc.borrowApy.toFixed(2) + '%' : '—';
    $('#bwHfK').textContent = a ? hfText(a.health) : '—'; $('#bwHfK').className = a ? hfCls(a.health) : '';
    $('#bwDebtK').textContent = a ? usd(a.debtUsd) : '—'; $('#bwAvailK').textContent = a ? usd(a.availableUsd) + ' more available' : ' ';
    $('#bwTok').innerHTML = m ? aIc(m.s) + m.s + ' <span class="cv">▼</span>' : '—';
    var lim = bwLimit(), v = num($('#bwAmt').value);
    $('#bwAmtLb').textContent = { supply: 'Supply', borrow: 'Borrow', repay: 'Repay', withdraw: 'Withdraw' }[B.act];
    $('#bwBalLb').textContent = { supply: 'Wallet', borrow: 'Available', repay: 'Owed', withdraw: 'Supplied' }[B.act];
    var shown = B.act === 'repay' && bwRow(B.asset) ? bwRow(B.asset).borrowed : lim;
    $('#bwBal').textContent = conn && m && shown != null ? amtStr(fromUnits(shown, m.d), m.d) : '—';
    $('#bwUsd').textContent = m && v ? '≈ ' + usd(v * m.price) : ' ';
    var borrowing = B.act === 'borrow' || B.act === 'repay';
    $('#bwRateLb').textContent = borrowing ? 'Borrow APY' : 'Supply APY';
    $('#bwRate').textContent = m ? (borrowing ? m.borrowApy : m.supplyApy).toFixed(2) + '%' : '—';
    $('#bwLtv').textContent = m ? (m.ltv ? m.ltv.toFixed(0) + '% · ' + m.liqThreshold.toFixed(0) + '%' : 'not collateral') : '—';
    var after = a && m ? bwAfter(m, v) : null;
    $('#bwHf').innerHTML = a ? (v ? '<span class="' + hfCls(a.health) + '">' + hfText(a.health) + '</span> → <span class="' + hfCls(after.hf) + '">' + hfText(after.hf) + '</span>' : '<span class="' + hfCls(a.health) + '">' + hfText(a.health) + '</span>') : '—';
    var used0 = a ? bwAfter(m || { price: 0, ltv: 0 }, 0).used : 0;
    $('#bwUsed').textContent = a ? (v ? used0.toFixed(1) + '% → ' + after.used.toFixed(1) + '%' : used0.toFixed(1) + '%') : '—';
    // position panel
    $('#bwHfBig').textContent = a ? hfText(a.health) : '—'; $('#bwHfBig').className = a ? hfCls(a.health) : '';
    $('#bwMeter').style.width = a ? clamp(used0, 0, 100) + '%' : '0%';
    $('#bwColl').textContent = a ? usd(a.collateralUsd) : '—'; $('#bwDebt').textContent = a ? usd(a.debtUsd) : '—'; $('#bwAvail').textContent = a ? usd(a.availableUsd) : '—';
    var NAT = {}; (B.mk || []).forEach(function (x) { if (x.native) NAT[x.s] = 1; });
    var mine = a ? a.rows.filter(function (r) { return !NAT[r.s] && (r.supplied > 0n || r.borrowed > 0n); }) : [];
    $('#bwMine').innerHTML = !conn ? '<tbody><tr><td class="q" style="text-align:left;padding:14px 0">Connect a wallet to see your Aave position.</td></tr></tbody>' : !a ? '<tbody><tr><td class="q" style="text-align:left;padding:14px 0">Reading your position…</td></tr></tbody>' : !mine.length ? '<tbody><tr><td class="q" style="text-align:left;padding:14px 0">Nothing supplied or borrowed on ' + CNAME[B.chain] + '.</td></tr></tbody>' :
      '<thead><tr><th>Asset</th><th>Supplied</th><th>Borrowed</th><th>Collateral</th></tr></thead><tbody>' + mine.map(function (r) {
        var mm = B.mk.filter(function (x) { return x.s === r.s; })[0], s = fromUnits(r.supplied, mm.d), b = fromUnits(r.borrowed, mm.d);
        return '<tr><td><span class="nm">' + aIc(r.s) + r.s + '</span></td><td>' + (s ? amtStr(s, mm.d) + '<small class="q" style="display:block">' + usd(s * mm.price) + '</small>' : '—') + '</td><td>' + (b ? amtStr(b, mm.d) + '<small class="q" style="display:block">' + usd(b * mm.price) + '</small>' : '—') + '</td><td>' + (r.supplied > 0n && mm.ltv ? '<button class="sw' + (r.collateral ? ' on' : '') + '" data-coll="' + r.s + '" aria-label="Use ' + r.s + ' as collateral"></button>' : '<span class="q">—</span>') + '</td></tr>';
      }).join('') + '</tbody>';
    $('#bwMkts').innerHTML = !B.mk ? '<tbody><tr><td class="q" style="text-align:left;padding:14px 0">Reading the Aave pool on ' + CNAME[B.chain] + '…</td></tr></tbody>' :
      '<thead><tr><th>Asset</th><th>Price</th><th>Supply APY</th><th>Borrow APY</th><th>Max LTV</th><th>Liquidation at</th><th>Supplied</th><th>Borrowed</th></tr></thead><tbody>' + B.mk.filter(function (x) { return !x.native; }).map(function (x) {
        return '<tr data-pick="' + x.s + '" style="cursor:pointer"><td><span class="nm">' + aIc(x.s) + x.s + '</span></td><td>' + usd(x.price, dec(x.price)) + '</td><td class="up">' + x.supplyApy.toFixed(2) + '%</td><td>' + (x.canBorrow ? x.borrowApy.toFixed(2) + '%' : '<span class="q">not borrowable</span>') + '</td><td>' + (x.ltv ? x.ltv.toFixed(0) + '%' : '<span class="q">—</span>') + '</td><td>' + (x.liqThreshold ? x.liqThreshold.toFixed(0) + '%' : '<span class="q">—</span>') + '</td><td>' + compact(x.supplied * x.price) + '</td><td>' + compact(x.borrowed * x.price) + '</td></tr>';
      }).join('') + '</tbody>';
    // button
    var btn = $('#bwBtn'), note = '', units = m ? unitsOf($('#bwAmt').value, m.d) : 0n;
    if (!conn) { btn.disabled = false; btn.textContent = 'Connect wallet'; btn.dataset.act = 'connect'; $('#bwNote').textContent = ''; return; }
    btn.dataset.act = 'go';
    var bad = '';
    if (!m || !a) bad = 'Loading…';
    else if (m.paused || !m.active) bad = m.s + ' is paused on Aave';
    else if (m.frozen && (B.act === 'supply' || B.act === 'borrow')) bad = m.s + ' is frozen on Aave';
    else if (B.act === 'borrow' && !m.canBorrow) bad = 'Aave doesn\'t lend ' + m.s + ' here';
    else if (!units) bad = 'Enter an amount';
    else if (!B.max && lim != null && units > lim && B.act !== 'borrow') bad = 'More than you have';
    else if (B.act === 'borrow' && v * m.price > a.availableUsd) bad = 'Over your borrow limit';
    else if ((B.act === 'borrow' || B.act === 'withdraw') && a.debtUsd > 0 && after.hf < 1.01) bad = 'That would get you liquidated';
    if (!bad && a && after && after.hf < 1.5 && after.hf !== Infinity && (B.act === 'borrow' || B.act === 'withdraw')) note = 'Health factor under 1.5: a ' + Math.round((1 - 1 / after.hf) * 100) + '% drop in your collateral would liquidate you.';
    if (!bad && B.act === 'supply' && m && !m.ltv) note = m.s + ' earns interest here but doesn\'t count as collateral.';
    btn.disabled = B.busy || !!bad;
    btn.textContent = B.busy ? B.busy : bad || ({ supply: 'Supply ', borrow: 'Borrow ', repay: 'Repay ', withdraw: 'Withdraw ' }[B.act] + (B.max ? 'all' : $('#bwAmt').value.trim()) + ' ' + m.s);
    $('#bwNote').textContent = note;
  }
  function bwGo() {
    var m = bwM(), units = unitsOf($('#bwAmt').value, m.d), r = bwRow(m.s);
    var amt = B.max && (B.act === 'repay' || B.act === 'withdraw') ? 'max' : units;
    var label = { supply: 'Supplied ', borrow: 'Borrowed ', repay: 'Repaid ', withdraw: 'Withdrew ' }[B.act] + (amt === 'max' ? 'all ' : $('#bwAmt').value + ' ') + m.s;
    run(B, bwRender, async function () {
      B.busy = 'Confirm in your wallet…'; bwRender();
      if (B.act === 'supply') await HAave.supply(B.chain, m, units);
      else if (B.act === 'borrow') await HAave.borrow(B.chain, m, units);
      else if (B.act === 'repay') await HAave.repay(B.chain, m, amt, r.borrowed);
      else await HAave.withdraw(B.chain, m, amt, r.supplied);
      $('#bwAmt').value = ''; B.max = false;
    }, label, function () { bwLoad(); });
  }
  // HyperLend on Elysium has a pool but no markets yet: its tabs appear once it lists some
  function elyLend() {
    if (!window.HAave || elyLend.done) return; elyLend.done = 1;
    HAave.markets(99901).then(function (mk) {
      if (!mk.length) return;
      var b = $('#bwChains [data-c="99901"]'); if (b) b.hidden = false;
      if (mk.some(function (x) { return /^USDCe?$/.test(x.s); })) { var e = $('#eaChains [data-c="99901"]'); if (e) e.hidden = false; }
    }).catch(function (e) { console.warn(e); });
  }
  function bwPick() {
    if (!B.mk) return;
    var list = B.act === 'borrow' ? B.mk.filter(function (x) { return x.canBorrow; }) : B.mk;
    var b = modal('Pick an asset on ' + CNAME[B.chain], '<div class="tlist">' + list.map(function (x) {
      var r = bwRow(x.s), bal = r ? fromUnits(B.act === 'withdraw' ? r.supplied : B.act === 'repay' ? r.borrowed : r.wallet, x.d) : 0;
      return '<button data-a="' + x.s + '">' + aIc(x.s, 'lg') + '<span class="nm2"><b>' + x.s + (x.native ? ' <span class="tag mu">from your wallet</span>' : '') + '</b><small>' + (B.act === 'borrow' || B.act === 'repay' ? 'borrow ' + x.borrowApy.toFixed(2) + '%' : 'supply ' + x.supplyApy.toFixed(2) + '%') + (x.ltv ? ' · max LTV ' + x.ltv.toFixed(0) + '%' : '') + '</small></span><span class="bal num">' + (bal ? amtStr(bal, x.d) : '') + '</span></button>';
    }).join('') + '</div>');
    b.addEventListener('click', function (e) { var t = e.target.closest('[data-a]'); if (!t) return; B.asset = t.dataset.a; B.max = false; $('#bwAmt').value = ''; closeModal(); bwRender(); });
  }
  function initBorrow() {
    elyLend();
    tabs($('#bwChains'), function (b) { B.chain = +b.dataset.c; B.asset = B.chain === 999 ? 'HYPE' : B.chain === 99901 ? '' : 'ETH'; B.max = false; $('#bwAmt').value = ''; bwLoad(); });
    tabs($('#bwAct'), function (b) {
      B.act = b.dataset.a; B.max = false; $('#bwAmt').value = '';
      if (B.act === 'borrow' || B.act === 'repay') { var r = B.acc && B.acc.rows.filter(function (x) { return x.borrowed > 0n; })[0]; B.asset = B.act === 'repay' && r ? r.s : 'USDC'; }
      else if (B.act === 'withdraw') { var s = B.acc && B.acc.rows.filter(function (x) { return x.supplied > 0n; })[0]; if (s) B.asset = s.s; }
      bwRender();
    });
    $('#bwAmt').addEventListener('input', function () { B.max = false; bwRender(); });
    $('#bwMax').addEventListener('click', function () {
      var m = bwM(), lim = bwLimit(); if (!m || lim == null) return;
      var r = bwRow(m.s);
      B.max = (B.act === 'withdraw' && B.acc.debtUsd === 0) || (B.act === 'repay' && r.wallet >= r.borrowed);
      var v = B.act === 'repay' && B.max ? r.borrowed : lim;
      if (B.act === 'withdraw' && B.acc.debtUsd > 0 && m.ltv) {
        // keep the health factor at 1.5 when there is debt
        var room = (B.acc.collateralUsd * B.acc.liqThreshold / 100 - B.acc.debtUsd * 1.5) / (m.liqThreshold / 100) / m.price;
        var cap = unitsOf(Math.max(0, room).toFixed(Math.min(m.d, 8)), m.d); if (cap < v) v = cap;
      }
      $('#bwAmt').value = String(fromUnits(v, m.d)); bwRender();
    });
    $('#bwTok').addEventListener('click', function (e) { e.preventDefault(); bwPick(); });
    $('#bwMine').addEventListener('click', function (e) {
      var s = e.target.dataset.coll; if (!s || !B.acc) return;
      var m = B.mk.filter(function (x) { return x.s === s && !x.native; })[0], r = bwRow(s), on = !r.collateral;
      if (!on && B.acc.debtUsd > 0) {
        var w = B.acc.collateralUsd * B.acc.liqThreshold / 100 - fromUnits(r.supplied, m.d) * m.price * m.liqThreshold / 100;
        if (w / B.acc.debtUsd < 1.05) return toast('Your loan needs ' + s + ' as collateral. Repay some of it first.');
      }
      run(B, bwRender, function () { B.busy = 'Confirm in your wallet…'; return HAave.setCollateral(B.chain, m, on); }, s + (on ? ' now counts as collateral' : ' no longer counts as collateral'), bwUser);
    });
    $('#bwMkts').addEventListener('click', function (e) { var r = e.target.closest('[data-pick]'); if (!r) return; B.asset = r.dataset.pick; $('#bwAmt').value = ''; bwRender(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
    $('#bwBtn').addEventListener('click', function () { if (this.dataset.act === 'connect') return connectWallet(); bwGo(); });
    whenHL(function () { bwLoad(); HWallet.on(bwUser); });
    setInterval(function () { if (curPage === 'borrow' && !B.busy) bwUser(); }, 20000);
  }
