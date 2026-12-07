/* app/32-earn.js: Earn: HLP vault and lending. */
  /* ---------------- Earn (HLP + Aave USDC) ---------------- */
  var HLP = '0xdfc24b077bc1425ad1dea75bcb6f8158e10df303';
  var E = { chain: 42161, act: 'supply', hact: 'dep', v: null, mine: null, perps: null, mk: null, acc: null, busy: false, hbusy: false };
  async function erLoad() {
    var a = me();
    try { var r = await hl().vault(HLP, a); E.v = r.d; E.mine = r.mine; } catch (e) { console.warn(e); }
    if (a) { try { E.perps = await hl().info.clearinghouseState({ user: a }); } catch (e) {} } else { E.perps = null; E.mine = null; }
    erRender(); erChart();
  }
  // the market's own decimals (6 for every USDC so far; Elysium's markets are read from the chain)
  function eaD() { return E.mk && E.mk.d != null ? E.mk.d : 6; }
  async function eaLoad() {
    try { var mk = await HAave.markets(E.chain); E.mk = mk.filter(function (x) { return /^USDCe?$/.test(x.s); })[0]; } catch (e) { console.warn(e); }
    var a = me();
    if (a && E.mk) { try { E.acc = (await HAave.account(E.chain, a, [E.mk])).rows[0]; } catch (e) {} } else E.acc = null;
    erRender();
  }
  function hlpTvl() { var p = E.v && E.v.portfolio.filter(function (x) { return x[0] === 'day'; })[0]; var h = p && p[1].accountValueHistory; return h && h.length ? +h[h.length - 1][1] : 0; }
  function erChart() {
    var box = $('#hlpChart'); if (!E.v || !box.clientWidth) return;
    var p = E.v.portfolio.filter(function (x) { return x[0] === 'month'; })[0]; if (!p) return;
    var h = p[1].pnlHistory, base = h.length ? +h[0][1] : 0, vals = h.map(function (x) { return +x[1] - base; }), ts = h.map(function (x) { return x[0]; });
    if (vals.length < 2) return;
    area(box, vals, { color: vals[vals.length - 1] >= 0 ? '#7FDDB0' : '#FF9A90', fy: function (v) { return compact(Math.abs(v)).replace('$', v < 0 ? '−$' : '$'); },
      labels: [[0, '30 days ago'], [vals.length - 1, 'now']], tip: function (i, v) { return '<b>' + (v >= 0 ? '+' : '−') + compact(Math.abs(v)) + '</b> profit since<br><span class="q">' + new Date(ts[i]).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + '</span>'; } });
  }
  function erRender() {
    var conn = !!me(), apr = E.v ? E.v.apr * 100 : null, tvl = hlpTvl(), mineH = E.mine ? +E.mine.equity : 0;
    var eaMine = E.acc ? fromUnits(E.acc.supplied, eaD()) : 0;
    $('#erHlpK').textContent = apr != null ? apr.toFixed(1) + '%' : '—'; $('#hlApr').textContent = apr != null ? apr.toFixed(2) + '%' : '—';
    $('#erTvlK').textContent = tvl ? compact(tvl) : '—';
    $('#erAaveK').textContent = E.mk ? E.mk.supplyApy.toFixed(2) + '%' : '—'; $('#erAaveKc').textContent = 'supply APY, ' + CNAME[E.chain]; if (window.HAave) $('#eaProto').textContent = HAave.chains[E.chain].proto + ' · lend to borrowers';
    $('#erMineK').textContent = conn ? usd(mineH + eaMine) : '—';
    $('#hlMine').textContent = conn ? usd(mineH) : '—';
    var lock = E.mine && E.mine.lockedUntilTimestamp, locked = lock && lock > Date.now();
    $('#hlLock').textContent = !conn || !E.mine ? '—' : locked ? new Date(lock).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'unlocked';
    var free = E.perps ? +E.perps.withdrawable : 0, dep = E.hact === 'dep';
    $('#hlAvLb').textContent = dep ? 'Free in perps' : 'In HLP';
    $('#hlAv').textContent = conn ? usd(dep ? free : mineH) : '—';
    var hb = $('#hlBtn'), hv = num($('#hlAmt').value), hbad = '';
    if (!conn) { hb.disabled = false; hb.textContent = 'Connect wallet'; hb.dataset.act = 'connect'; }
    else {
      hb.dataset.act = 'go';
      if (!hv) hbad = 'Enter an amount';
      else if (dep && hv > free + 1e-6) hbad = free ? 'More than your free perps balance' : 'Deposit USDC on Hyperliquid first';
      else if (!dep && hv > mineH + 1e-6) hbad = 'More than you have in HLP';
      else if (!dep && locked) hbad = 'Locked until ' + new Date(lock).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
      else if (dep && E.v && !E.v.allowDeposits) hbad = 'HLP isn\'t taking deposits right now';
      hb.disabled = E.hbusy || !!hbad;
      hb.textContent = E.hbusy ? 'Signing…' : hbad || (dep ? 'Deposit ' : 'Withdraw ') + usd(hv) + (dep ? ' into HLP' : ' from HLP');
    }
    // Aave side
    $('#eaApy').textContent = E.mk ? E.mk.supplyApy.toFixed(2) + '%' : '—';
    $('#eaSize').textContent = E.mk ? compact(E.mk.supplied) + ' · ' + (E.mk.supplied ? (E.mk.borrowed / E.mk.supplied * 100).toFixed(0) + '%' : '—') : '—';
    $('#eaMine').textContent = conn ? (E.acc ? usd(eaMine) : '…') : '—';
    var sup = E.act === 'supply', wal = E.acc ? fromUnits(E.acc.wallet, eaD()) : 0;
    $('#eaAvLb').textContent = sup ? 'Wallet' : 'Supplied';
    $('#eaAv').textContent = conn && E.acc ? fmt(sup ? wal : eaMine, 2) : '—';
    var eb = $('#eaBtn'), ev = num($('#eaAmt').value), ebad = '';
    if (!conn) { eb.disabled = false; eb.textContent = 'Connect wallet'; eb.dataset.act = 'connect'; return; }
    eb.dataset.act = 'go';
    if (!E.mk || !E.acc) ebad = 'Loading…';
    else if (!ev) ebad = 'Enter an amount';
    else if (!E.max && ev > (sup ? wal : eaMine) + 1e-9) ebad = sup ? 'Not enough USDC on ' + CNAME[E.chain] : 'More than you supplied';
    eb.disabled = E.busy || !!ebad;
    eb.textContent = E.busy ? E.busy : ebad || (sup ? 'Supply ' : 'Withdraw ') + (E.max ? 'all' : fmt(ev, 2)) + ' USDC';
  }
  function initEarn() {
    elyLend();
    tabs($('#hlAct'), function (b) { E.hact = b.dataset.a; $('#hlAmt').value = ''; erRender(); });
    tabs($('#eaAct'), function (b) { E.act = b.dataset.a; E.max = false; $('#eaAmt').value = ''; erRender(); });
    tabs($('#eaChains'), function (b) { E.chain = +b.dataset.c; E.mk = null; E.acc = null; erRender(); eaLoad(); });
    $('#hlAmt').addEventListener('input', erRender);
    $('#eaAmt').addEventListener('input', function () { E.max = false; erRender(); });
    $('#hlMax').addEventListener('click', function () { var v = E.hact === 'dep' ? (E.perps ? +E.perps.withdrawable : 0) : (E.mine ? +E.mine.equity : 0); $('#hlAmt').value = String(Math.floor(v * 100) / 100); erRender(); });
    $('#eaMax').addEventListener('click', function () { if (!E.acc) return; E.max = E.act === 'withdraw'; $('#eaAmt').value = String(fromUnits(E.act === 'supply' ? E.acc.wallet : E.acc.supplied, eaD())); erRender(); });
    $('#hlBtn').addEventListener('click', function () {
      if (this.dataset.act === 'connect') return connectWallet();
      var v = num($('#hlAmt').value), dep = E.hact === 'dep';
      var st = { get busy() { return E.hbusy; }, set busy(x) { E.hbusy = x; } };
      run(st, erRender, function () { return hl().vaultTransfer(HLP, dep, v); }, (dep ? 'Deposited ' : 'Withdrew ') + usd(v) + (dep ? ' into HLP' : ' from HLP'), function () { $('#hlAmt').value = ''; setTimeout(erLoad, 1500); });
    });
    $('#eaBtn').addEventListener('click', function () {
      if (this.dataset.act === 'connect') return connectWallet();
      var u = unitsOf($('#eaAmt').value, eaD()), sup = E.act === 'supply', m = E.mk;
      run(E, erRender, async function () {
        E.busy = 'Confirm in your wallet…'; erRender();
        if (sup) await HAave.supply(E.chain, m, u); else await HAave.withdraw(E.chain, m, E.max ? 'max' : u);
        $('#eaAmt').value = ''; E.max = false;
      }, sup ? 'USDC supplied to ' + HAave.chains[E.chain].proto : 'USDC withdrawn from ' + HAave.chains[E.chain].proto, eaLoad);
    });
    drawers.earn = erChart; vxInit();
    whenHL(function () { erLoad(); eaLoad(); HWallet.on(function () { erLoad(); eaLoad(); }); });
    setInterval(function () { if (curPage === 'earn' && !E.busy && !E.hbusy) { erLoad(); eaLoad(); } }, 30000);
  }
