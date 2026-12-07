/* app/35-vaults.js: Earn: every other Hyperliquid vault, with deposit and withdraw. */
  // The list comes from vaults.json (made at build time from Hyperliquid's full vault file,
  // open trader-run vaults above $50k). Numbers in a vault's window are read live.
  var VX = { list: null, at: 0, mine: [], q: '', d: null, a: null, act: 'dep', busy: false, perps: null };
  async function vxLoad() {
    if (!VX.list) {
      try {
        var j = await (await fetch('vaults.json', { cache: 'no-cache' })).json();
        VX.at = j.at; VX.list = (j.v || []).filter(function (v) { return isAddr(v.a); }).map(function (v) { return { n: clean(v.n), a: v.a, l: isAddr(v.l) ? v.l : '', tvl: +v.tvl || 0, apr: +v.apr || 0, c: +v.c || 0, pm: (v.pm || []).map(Number) }; });
      } catch (e) { VX.list = []; }
    }
    var a = me();
    if (a && window.HL) { try { VX.mine = (await hl().vaultEquities(a)) || []; } catch (e) {} } else VX.mine = [];
    vxRender();
  }
  function vxMine(addr) { for (var i = 0; i < VX.mine.length; i++) if (VX.mine[i].vaultAddress.toLowerCase() === addr) return VX.mine[i]; return null; }
  function vxRows() {
    var q = VX.q.trim().toLowerCase(), l = (VX.list || []).filter(function (v) { return v.a !== HLP; });
    // vaults you are in come first, also ones that are too small for the list
    VX.mine.forEach(function (m) { var a = m.vaultAddress.toLowerCase(); if (a !== HLP && !l.some(function (v) { return v.a === a; })) l.unshift({ n: short(a), a: a, l: '', tvl: 0, apr: 0, c: 0, pm: [], extra: 1 }); });
    if (q) l = l.filter(function (v) { return v.n.toLowerCase().indexOf(q) > -1 || v.a === q || v.l === q; });
    return l.sort(function (x, y) { return (vxMine(y.a) ? 1 : 0) - (vxMine(x.a) ? 1 : 0); });
  }
  function vxRender() {
    var tb = $('#vxTbl'); if (!tb) return;
    if (!VX.list) { tb.innerHTML = '<tbody><tr><td class="q" style="text-align:left;padding:14px 0">Loading vaults…</td></tr></tbody>'; return; }
    var rows = vxRows(), q = VX.q.trim().toLowerCase();
    $('#vxAt').textContent = VX.at ? 'List as of ' + new Date(VX.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + '. Open a vault for live numbers.' : '';
    if (!rows.length) {
      tb.innerHTML = '<tbody><tr><td class="q" style="text-align:left;padding:14px 0">' + (isAddr(q) ? '<button class="lnk" style="background:none;border:0;padding:0;font:inherit;cursor:pointer" data-open="' + q + '">Open vault ' + short(q) + '</button>' : 'No vault matches. Paste a vault address to open one that isn’t listed.') + '</td></tr></tbody>';
      return;
    }
    tb.innerHTML = '<thead><tr><th>Vault</th><th>Size</th><th>APR, 30 days</th><th>Last 30 days</th><th>Running since</th><th>Yours</th><th></th></tr></thead><tbody>' + rows.slice(0, 60).map(function (v) {
      var m = vxMine(v.a), up = v.pm.length > 1 && v.pm[v.pm.length - 1] >= v.pm[0];
      return '<tr data-open="' + v.a + '" style="cursor:pointer"><td><span class="nm2"><b>' + v.n + '</b><small class="q">' + (v.l ? 'led by ' + short(v.l) : short(v.a)) + '</small></span></td>' +
        '<td>' + (v.tvl ? compact(v.tvl) : '—') + '</td><td class="' + (v.apr > 0 ? 'up' : v.apr < 0 ? 'down' : '') + '">' + (v.extra ? '—' : (v.apr * 100).toFixed(1) + '%') + '</td>' +
        '<td>' + (v.pm.length > 1 ? spark(v.pm, up) : '—') + '</td><td class="q">' + (v.c ? new Date(v.c).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : '—') + '</td>' +
        '<td>' + (m ? usd(+m.equity) : '—') + '</td><td><span class="lnk">Open</span></td></tr>';
    }).join('') + '</tbody>';
  }
  async function vxOpen(addr) {
    VX.a = addr; VX.d = null; VX.act = 'dep'; VX.perps = null;
    var b = modal('Vault', '<div id="vxBody"><p class="q">Loading from Hyperliquid…</p></div>');
    try {
      var a = me(), r = await hl().vault(addr, a);
      if (VX.a !== addr) return;
      if (!r.d) throw new Error('No vault at this address.');
      VX.d = r.d; VX.mineEq = r.mine;
      if (a) try { VX.perps = await hl().info.clearinghouseState({ user: a }); } catch (e) {}
    } catch (e) { b.innerHTML = '<p class="q">' + clean(e.message || 'Could not load this vault.') + '</p>'; return; }
    vxDlg();
  }
  function vxDlg() {
    var d = VX.d, m = VX.mineEq, conn = !!me(), b = $('#vxBody'); if (!b || !d) return;
    $('#mdlT').textContent = d.name;
    var hist = (d.portfolio.filter(function (x) { return x[0] === 'month'; })[0] || [0, {}])[1].accountValueHistory || [];
    var tvl = hist.length ? +hist[hist.length - 1][1] : 0, lock = m && m.lockedUntilTimestamp, locked = lock && lock > Date.now();
    var mine = m ? +m.equity : 0, free = VX.perps ? +VX.perps.withdrawable : 0, maxW = d.maxWithdrawable != null ? Math.min(+d.maxWithdrawable, mine) : mine;
    b.innerHTML = '<p class="q" style="margin:-4px 0 12px">' + (d.description ? d.description.slice(0, 280) : 'No description from the leader.') + '</p>' +
      '<div class="ch" id="vxChart" style="height:130px"><div class="tip"></div></div>' +
      '<div class="kv2">' +
      '<div class="r"><span>Size</span><b class="num">' + (tvl ? compact(tvl) : '—') + '</b></div>' +
      '<div class="r"><span>APR, recent</span><b class="num">' + (d.apr != null ? (+d.apr * 100).toFixed(1) + '%' : '—') + '</b></div>' +
      '<div class="r"><span>Leader</span><b class="num"><a href="https://app.hyperliquid.xyz/vaults/' + d.vaultAddress + '" target="_blank" rel="noopener">' + short(d.leader) + '</a></b></div>' +
      '<div class="r"><span>Leader keeps</span><b class="num">' + (d.leaderCommission != null ? (+d.leaderCommission * 100).toFixed(0) + '% of profits' : '—') + '</b></div>' +
      '<div class="r"><span>Leader\'s own stake</span><b class="num">' + (d.leaderFraction != null ? (+d.leaderFraction * 100).toFixed(1) + '%' : '—') + '</b></div>' +
      '<div class="r"><span>Your deposit</span><b class="num">' + (conn ? usd(mine) : '—') + '</b></div>' +
      (m ? '<div class="r"><span>Locked until</span><b class="num">' + (locked ? new Date(lock).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'unlocked') + '</b></div>' : '') +
      '</div>' +
      '<div class="tabs2 sm" id="vxAct" style="margin:14px 0 10px"><button data-a="dep" class="' + (VX.act === 'dep' ? 'on' : '') + '">Deposit</button><button data-a="wd" class="' + (VX.act === 'wd' ? 'on' : '') + '">Withdraw</button></div>' +
      '<label class="inp s"><span class="lb"><span>Amount</span><span>' + (VX.act === 'dep' ? 'Free in perps' : 'Can withdraw') + ' <span class="num">' + (conn ? usd(VX.act === 'dep' ? free : maxW) : '—') + '</span> <span class="lnk" id="vxMax">Max</span></span></span><span class="rw"><input id="vxAmt" inputmode="decimal" placeholder="0"><span class="sx">USDC</span></span></label>' +
      '<button class="btn" id="vxGo" style="margin-top:12px"></button>' +
      '<p class="hint">A trader runs this vault, not Hyperliquid and not Halcyon. It can lose money, and the leader keeps a share of profits. Deposits are locked for a day; a withdrawal can be smaller than asked if the vault has to close positions to pay it.</p>';
    var pv = hist.map(function (x) { return +x[1]; });
    if (pv.length > 1) area($('#vxChart'), pv, { color: pv[pv.length - 1] >= pv[0] ? '#7FDDB0' : '#FF9A90', fy: compact, labels: [[0, '30 days ago'], [pv.length - 1, 'now']], tip: function (i, v) { return '<b>' + compact(v) + '</b> in the vault<br><span class="q">' + new Date(hist[i][0]).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + '</span>'; } });
    tabs($('#vxAct'), function (x) { VX.act = x.dataset.a; vxDlg(); });
    $('#vxAmt').addEventListener('input', vxBtn);
    $('#vxMax').addEventListener('click', function () { var v = VX.act === 'dep' ? free : maxW; $('#vxAmt').value = String(Math.floor(v * 100) / 100); vxBtn(); });
    $('#vxGo').addEventListener('click', function () {
      if (!me()) return connectWallet();
      var v = num($('#vxAmt').value), dep = VX.act === 'dep', addr = d.vaultAddress, nm = d.name;
      run(VX, vxBtn, function () { return hl().vaultTransfer(addr, dep, v); }, (dep ? 'Deposited ' : 'Withdrew ') + usd(v) + (dep ? ' into ' : ' from ') + nm, function () { setTimeout(function () { if (VX.a === addr) vxOpen(addr); vxLoad(); }, 1500); });
    });
    VX.lim = { free: free, maxW: maxW, locked: locked, lock: lock };
    vxBtn();
  }
  function vxBtn() {
    var bt = $('#vxGo'), d = VX.d; if (!bt || !d) return;
    if (!me()) { bt.disabled = false; bt.textContent = 'Connect wallet'; return; }
    var v = num($('#vxAmt').value), dep = VX.act === 'dep', L = VX.lim, bad = '';
    if (!v) bad = 'Enter an amount';
    else if (dep && d.isClosed) bad = 'This vault is closed';
    else if (dep && d.allowDeposits === false) bad = 'This vault isn\'t taking deposits';
    else if (dep && v < 5) bad = 'At least 5 USDC';
    else if (dep && v > L.free + 1e-6) bad = L.free ? 'More than your free perps balance' : 'Deposit USDC on Hyperliquid first';
    else if (!dep && v > L.maxW + 1e-6) bad = 'More than you can withdraw';
    else if (!dep && L.locked) bad = 'Locked until ' + new Date(L.lock).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    bt.disabled = VX.busy || !!bad;
    bt.textContent = VX.busy ? 'Signing…' : bad || (dep ? 'Deposit ' : 'Withdraw ') + usd(v);
  }
  function vxInit() {
    $('#vxQ').addEventListener('input', function () { VX.q = this.value; vxRender(); });
    $('#vxTbl').addEventListener('click', function (e) { var t = e.target.closest('[data-open]'); if (t && isAddr(t.dataset.open)) vxOpen(t.dataset.open.toLowerCase()); });
    whenHL(function () { vxLoad(); HWallet.on(vxLoad); });
    vxRender();
  }
