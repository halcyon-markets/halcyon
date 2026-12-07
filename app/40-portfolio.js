/* app/40-portfolio.js: Portfolio (everything the connected address holds), risk alerts, and history with CSV export. */
  /* =====================================================================
     PORTFOLIO — read-only. Every number comes from the protocol that holds it.
     ===================================================================== */
  var PF = { d: null, at: 0, busy: false, hk: 'fills', hr: 30, hist: {}, hbusy: false };
  var PF_USDC = { 99901: '0xb47c4C8F73F009CC0C0d3f92B388d13E293F0B65', 42161: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831', 8453: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', 1: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', 10: '0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85', 999: '0xb88339CB7199b77E23DB6E890353E22632Ba630f' };
  var PF_LOANS = [42161, 8453, 999, 99901], PF_COW = [42161, 8453, 1];
  var HLP_ADDR = '0xdfc24b077bc1425ad1dea75bcb6f8158e10df303';
  function settle(p) { return p.then(function (v) { return { ok: 1, v: v }; }, function (e) { return { ok: 0, e: e }; }); }

  // open perps positions held in sub-accounts, tagged with the sub-account's name (already cleaned by the info client)
  function subPos(list) {
    var out = [];
    (list || []).forEach(function (x) { ((x.clearinghouseState && x.clearinghouseState.assetPositions) || []).forEach(function (ap) { var p = ap.position; if (+p.szi !== 0) { p.acct = String(x.name || 'sub-account').slice(0, 30); out.push(p); } }); });
    return out;
  }
  async function pfData(a) {
    if (!SP.mkts.length) { try { await spLoadMarkets(); } catch (e) {} }
    var r = await Promise.all([
      settle(hl().info.clearinghouseState({ user: a })), settle(hl().spotState(a)), settle(hl().vaultEquities(a)),
      settle(hl().info.frontendOpenOrders({ user: a })), settle(hl().info.allMids()), settle(hl().subAccounts(a)),
      settle(Promise.all(PF_LOANS.map(function (c) { return settle(HAave.summary(c, a)); }))),
      settle(Promise.all(PF_COW.map(function (c) { return settle(HCow.orders(c, a)); }))),
      settle(Promise.all(CHAINS.map(function (c) {
        return Promise.all([settle(rpc(c, 'eth_getBalance', [a, 'latest'])), settle(balanceOf(c, { address: PF_USDC[c.id] }, a))]);
      })))
    ]);
    var mids = r[4].ok ? r[4].v : {}; SP.mids = mids;
    var px = function (s) { return s === 'USDC' || s === 'USDT0' || s === 'USDT' ? 1 : +(mids[s] || (HP[s] && HP[s].p) || 0); };
    var d = { a: a, at: Date.now(), errs: [] };
    // Hyperliquid
    d.cs = r[0].ok ? r[0].v : null; if (!r[0].ok) d.errs.push('Hyperliquid perps');
    d.perps = d.cs ? +d.cs.marginSummary.accountValue : 0;
    d.pos = d.cs ? d.cs.assetPositions.map(function (x) { return x.position; }).filter(function (p) { return +p.szi !== 0; }) : [];
    d.spot = (r[1].ok ? r[1].v.balances : []).filter(function (b) { return +b.total > 0; }).map(function (b) { var p = b.coin === 'USDC' ? 1 : spTokPx(b.coin); return { coin: b.coin, amt: +b.total, px: p, usd: +b.total * p }; }).sort(function (x, y) { return y.usd - x.usd; });
    if (!r[1].ok) d.errs.push('Hyperliquid spot');
    d.vaults = (r[2].ok ? r[2].v : []).map(function (v) { return { addr: v.vaultAddress, usd: +v.equity, lock: v.lockedUntilTimestamp }; }).filter(function (v) { return v.usd > 0.005; });
    d.hlOrders = r[3].ok ? r[3].v : [];
    // sub-accounts: perps equity plus spot balances at the same prices as above
    d.subs = (r[5].ok ? r[5].v || [] : []).map(function (x) {
      var sp = (x.spotState && x.spotState.balances || []).reduce(function (s, b) { return s + +b.total * (b.coin === 'USDC' ? 1 : spTokPx(b.coin)); }, 0);
      return { name: x.name, addr: x.subAccountUser, usd: +(x.clearinghouseState && x.clearinghouseState.marginSummary.accountValue || 0) + sp };
    });
    if (!r[5].ok) d.errs.push('Hyperliquid sub-accounts');
    d.pos = d.pos.concat(subPos(r[5].ok ? r[5].v : []));
    // loans
    d.loans = []; if (r[6].ok) r[6].v.forEach(function (x, i) { if (x.ok && (x.v.collateralUsd > 0.01 || x.v.debtUsd > 0.01)) d.loans.push(x.v); else if (!x.ok) d.errs.push(CNAME[PF_LOANS[i]] + ' lending'); });
    // CoW
    d.cow = []; if (r[7].ok) r[7].v.forEach(function (x, i) { if (x.ok) (x.v || []).filter(function (o) { return o.status === 'open'; }).forEach(function (o) { o.chainId = PF_COW[i]; d.cow.push(o); }); });
    // wallets
    d.wallet = []; if (r[8].ok) r[8].v.forEach(function (pair, i) {
      var c = CHAINS[i], nat = c.id === 999 || c.id === 99901 ? 'HYPE' : 'ETH';
      if (pair[0].ok) { var n = fromUnits(BigInt(pair[0].v), 18); if (n > 1e-7) d.wallet.push({ chain: c.n, sym: nat, amt: n, usd: n * px(nat) }); } else d.errs.push(c.n + ' wallet');
      if (pair[1].ok) { var u = fromUnits(pair[1].v, 6); if (u > 0.001) d.wallet.push({ chain: c.n, sym: 'USDC', amt: u, usd: u }); }
    });
    var sum = function (l, k) { return l.reduce(function (s, x) { return s + (x[k] || 0); }, 0); };
    d.tHl = d.perps + sum(d.spot, 'usd') + sum(d.vaults, 'usd') + sum(d.subs, 'usd');
    d.tLoans = d.loans.reduce(function (s, x) { return s + x.collateralUsd - x.debtUsd; }, 0);
    d.tWallet = sum(d.wallet, 'usd');
    d.total = d.tHl + d.tLoans + d.tWallet;
    return d;
  }
  async function pfLoad() {
    var a = me(); if (!a) { PF.d = null; pfRender(); return; }
    if (PF.busy) return; PF.busy = true; pfRender();
    try { var d = await pfData(a); if (a === me()) { PF.d = d; alertCheck(d); } } catch (e) { console.warn(e); toast('Couldn\'t read everything. Trying again shortly.'); }
    PF.busy = false; pfRender();
  }
  function pfDist(p) { var m = P.byName[p.coin], mark = m ? pxOf(m) : +p.entryPx, l = +p.liquidationPx; return l ? Math.abs(mark - l) / mark * 100 : null; }
  function pfEmpty(t) { return '<div class="empty">' + t + '</div>'; }
  function pfRender() {
    var d = PF.d, conn = !!me();
    $('#pfTotK').textContent = d ? usd(d.total) : '—'; $('#pfHlK').textContent = d ? usd(d.tHl) : '—'; $('#pfLnK').textContent = d ? usd(d.tLoans) : '—'; $('#pfWlK').textContent = d ? usd(d.tWallet) : '—';
    $('#pfAt').textContent = PF.busy ? 'Reading…' : d ? 'Read at ' + new Date(d.at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + (d.errs.length ? ' · couldn\'t reach ' + d.errs.join(', ') : '') : '';
    // allocation bar
    var parts = d ? [['Perps', d.perps, '#F2A65A'], ['Spot', d.spot.reduce(function (s, x) { return s + x.usd; }, 0), '#F6BD7E'], ['Vaults', d.vaults.reduce(function (s, x) { return s + x.usd; }, 0), '#B4566A'], ['Sub-accounts', d.subs.reduce(function (s, x) { return s + x.usd; }, 0), '#D98C6A'], ['Lending, net', Math.max(0, d.tLoans), '#7B6A92'], ['Wallets', d.tWallet, '#A391B5']].filter(function (x) { return x[1] > 0.01; }) : [];
    var tot = parts.reduce(function (s, x) { return s + x[1]; }, 0);
    $('#pfBar').innerHTML = tot ? parts.map(function (x) { return '<i style="flex:' + x[1] / tot + ';background:' + x[2] + '" title="' + x[0] + ': ' + usd(x[1]) + '"></i>'; }).join('') : '<i style="flex:1;background:var(--well)"></i>';
    $('#pfLeg').innerHTML = parts.map(function (x) { return '<span><i style="background:' + x[2] + '"></i>' + x[0] + ' <b class="num">' + (x[1] / tot * 100).toFixed(0) + '%</b></span>'; }).join('');
    var wait = !conn ? 'Connect a wallet to see what this address holds.' : !d ? 'Reading Hyperliquid, Aave, HyperLend, CoW and six chains…' : '';
    // positions
    $('#pfPos').innerHTML = wait ? pfEmpty(wait) : !d.pos.length ? pfEmpty('No open perps positions.') : '<table class="t"><thead><tr><th>Market</th><th>Size</th><th>Entry</th><th>Mark</th><th>PnL</th><th>Liquidation</th></tr></thead><tbody>' + d.pos.map(function (p) {
      var s = +p.szi, m = P.byName[p.coin], mark = m ? pxOf(m) : +p.entryPx, dd = dec(mark), pnl = +p.unrealizedPnl, dist = pfDist(p);
      return '<tr><td><span class="nm">' + ic(p.coin, 'sm') + '<span>' + p.coin + '<small class="' + (s > 0 ? 'up' : 'down') + '">' + (s > 0 ? 'Long ' : 'Short ') + p.leverage.value + 'x' + (p.acct ? ' · ' + p.acct : '') + '</small></span></span></td><td>' + usd(+p.positionValue) + '</td><td>' + fmt(+p.entryPx, dd) + '</td><td>' + fmt(mark, dd) + '</td><td class="' + (pnl >= 0 ? 'up' : 'down') + '">' + (pnl >= 0 ? '+' : '') + usd(pnl) + '</td><td>' + (p.liquidationPx ? fmt(+p.liquidationPx, dd) + '<small class="' + (dist < 10 ? 'down' : dist < 25 ? 'gold' : 'q') + '" style="display:block">' + dist.toFixed(1) + '% away</small>' : '—') + '</td></tr>';
    }).join('') + '</tbody></table>';
    // loans
    $('#pfLoans').innerHTML = wait ? pfEmpty(wait) : !d.loans.length ? pfEmpty('Nothing supplied or borrowed on Aave or HyperLend.') : '<table class="t"><thead><tr><th>Market</th><th>Collateral</th><th>Debt</th><th>Health</th></tr></thead><tbody>' + d.loans.map(function (l) {
      return '<tr><td>' + l.proto + '<small class="q" style="display:block">' + CNAME[l.chainId] + '</small></td><td>' + usd(l.collateralUsd) + '</td><td>' + (l.debtUsd > 0.005 ? usd(l.debtUsd) : '—') + '</td><td class="' + hfCls(l.health) + '">' + hfText(l.health) + '</td></tr>';
    }).join('') + '</tbody></table>';
    // Hyperliquid balances
    var hb = d ? [{ k: 'Perps account', s: 'USDC margin and PnL', usd: d.perps }].concat(d.spot.map(function (x) { return { k: x.coin, s: 'Spot · ' + fmt(x.amt, x.amt < 1 ? 6 : 4) + (x.px ? '' : ' · no reliable price, not counted'), usd: x.usd, ic: x.coin, keep: !x.px }; }), d.vaults.map(function (v) { return { k: v.addr.toLowerCase() === HLP_ADDR ? 'HLP vault' : 'Vault ' + short(v.addr), s: v.lock && v.lock > Date.now() ? 'locked until ' + new Date(v.lock).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'unlocked', usd: v.usd }; }), d.subs.map(function (x) { return { k: x.name, s: 'Sub-account · ' + short(x.addr), usd: x.usd }; })).filter(function (x) { return x.usd > 0.005 || x.keep; }) : [];
    $('#pfHl').innerHTML = wait ? pfEmpty(wait) : !hb.length ? pfEmpty('Nothing on Hyperliquid yet.') : '<table class="t"><tbody>' + hb.map(function (x) { return '<tr><td><span class="nm">' + (x.ic ? aIc(x.ic, 'sm') : '') + '<span>' + x.k + '<small class="q">' + x.s + '</small></span></span></td><td>' + (x.keep ? '—' : usd(x.usd)) + '</td></tr>'; }).join('') + '</tbody></table>';
    // wallets
    $('#pfWal').innerHTML = wait ? pfEmpty(wait) : !d.wallet.length ? pfEmpty('No ETH, HYPE or USDC in this wallet on the six chains we check.') : '<table class="t"><tbody>' + d.wallet.map(function (x) { return '<tr><td><span class="nm">' + aIc(x.sym, 'sm') + '<span>' + x.sym + '<small class="q">' + x.chain + '</small></span></span></td><td>' + fmt(x.amt, x.amt < 1 ? 6 : 4) + '</td><td>' + usd(x.usd) + '</td></tr>'; }).join('') + '</tbody></table>';
    // orders
    var ol = d ? d.hlOrders.map(function (o) { var sp = SP.by[o.coin]; return { w: sp ? 'Spot' : 'Perps', m: sp ? spName(sp) : o.coin + '-USD', side: o.side === 'B' ? 'Buy' : 'Sell', px: +o.limitPx, sz: +o.sz, link: sp ? '#/app/spot' : '#/app/perps' }; }).concat(d.cow.map(function (o) { return { w: 'OTC · ' + CNAME[o.chainId], m: 'CoW order', side: 'Sell', px: null, sz: null, link: '#/app/otc', exp: o.validTo }; })) : [];
    $('#pfOrd').innerHTML = wait ? pfEmpty(wait) : !ol.length ? pfEmpty('No open orders.') : '<table class="t"><thead><tr><th>Where</th><th>Market</th><th>Side</th><th>Price</th><th></th></tr></thead><tbody>' + ol.map(function (o) { return '<tr><td>' + o.w + '</td><td>' + o.m + '</td><td class="' + (o.side === 'Buy' ? 'up' : 'down') + '">' + o.side + '</td><td>' + (o.px ? fmt(o.px, dec(o.px)) : o.exp ? 'until ' + new Date(o.exp * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '—') + '</td><td><a class="sbtn" href="' + o.link + '">Open</a></td></tr>'; }).join('') + '</tbody></table>';
    pfHistRender();
  }

  /* ---------- history + CSV ---------- */
  var HK = {
    fills: { cols: ['Time', 'Market', 'Direction', 'Price', 'Size', 'Value (USDC)', 'Fee', 'Fee token', 'Closed PnL', 'Tx hash'],
      row: function (f) { var sp = SP.by[f.coin]; return [f.time, sp ? spName(sp) : f.coin, f.dir, +f.px, +f.sz, +f.px * +f.sz, +f.fee, f.feeToken || 'USDC', +f.closedPnl, f.hash]; } },
    funding: { cols: ['Time', 'Market', 'Position size', 'Rate', 'Payment (USDC)', 'Tx hash'],
      row: function (f) { var x = f.delta; return [f.time, x.coin, +x.szi, +x.fundingRate, +x.usdc, f.hash]; } },
    ledger: { cols: ['Time', 'Type', 'Amount (USDC)', 'Detail', 'Tx hash'],
      row: function (f) {
        var x = f.delta, t = x.type, amt = x.usdc != null ? +x.usdc : x.amount != null ? +x.amount : x.requestedUsd != null ? +x.requestedUsd : x.usdcValue != null ? +x.usdcValue : '';
        var name = { deposit: 'Deposit', withdraw: 'Withdrawal', internalTransfer: 'Transfer', subAccountTransfer: 'Sub-account transfer', spotTransfer: 'Spot transfer', accountClassTransfer: x.toPerp ? 'Spot → Perps' : 'Perps → Spot', vaultDeposit: 'Vault deposit', vaultWithdraw: 'Vault withdrawal', vaultCreate: 'Vault created', vaultDistribution: 'Vault payout', liquidation: 'Liquidation', rewardsClaim: 'Rewards claimed', send: 'Send', cStakingTransfer: 'Staking transfer' }[t] || t;
        var det = x.vault ? 'vault ' + x.vault : x.destination ? 'to ' + x.destination : x.token && x.token !== 'USDC' ? x.token : '';
        if (t === 'withdraw' || t === 'vaultDeposit' || (t === 'accountClassTransfer' && !x.toPerp)) amt = amt === '' ? '' : -Math.abs(amt);
        return [f.time, name, amt, det, f.hash];
      } }
  };
  // on-chain history: swaps from LI.FI's record of the wallet, loans from Aave's API, CoW fills from CoW's order book
  var CHN = { 1: 'Ethereum', 10: 'Optimism', 56: 'BNB Chain', 137: 'Polygon', 8453: 'Base', 42161: 'Arbitrum', 999: 'HyperEVM', 99901: 'Elysium', 43114: 'Avalanche', 324: 'zkSync', 59144: 'Linea', 534352: 'Scroll', 130: 'Unichain' };
  function chn(id) { return CHN[id] || 'Chain ' + (+id || '?'); }
  function units(v, d) { try { return fromUnits(BigInt(v || 0), +d || 0); } catch (e) { return ''; } }
  HK.swaps = { cols: ['Time', 'Route', 'Sent', 'Sent token', 'Received', 'Received token', 'Value (USD)', 'Status', 'Via', 'Tx hash'],
    load: async function (a, since) {
      var j = clean2(await (await fetch(LIFI + '/analytics/transfers?wallet=' + a + '&fromTimestamp=' + Math.floor(since / 1000))).json());
      return (j.transfers || []).map(function (t) {
        var s = t.sending || {}, r = t.receiving || {}, st = s.token || {}, rt = r.token || {};
        return { time: (s.timestamp || r.timestamp || 0) * 1000, route: s.chainId === r.chainId || !r.chainId ? chn(s.chainId) : chn(s.chainId) + ' → ' + chn(r.chainId),
          sent: units(s.amount, st.decimals), st: st.symbol || '', got: r.amount ? units(r.amount, rt.decimals) : '', rt: rt.symbol || '', usd: s.amountUSD ? +s.amountUSD : '',
          status: t.status === 'DONE' ? (t.substatus === 'PARTIAL' ? 'Done, partly' : t.substatus === 'REFUNDED' ? 'Refunded' : 'Done') : t.status === 'FAILED' ? 'Failed' : 'Pending', via: t.tool || '', hash: s.txHash || '' };
      }).filter(function (x) { return x.time >= since; }).sort(function (x, y) { return y.time - x.time; });
    },
    row: function (x) { return [x.time, x.route, x.sent, x.st, x.got, x.rt, x.usd, x.status, x.via, x.hash]; } };
  HK.lending = { cols: ['Time', 'Protocol', 'Chain', 'Action', 'Asset', 'Amount', 'Value (USD)', 'Tx hash'],
    load: async function (a, since) {
      var r = await Promise.all([42161, 8453, 999, 99901].map(function (c) { return HAave.history(c, a, since).catch(function (e) { console.warn(e); toast('Couldn\'t load the ' + CNAME[c] + ' lending history.'); return []; }); }));
      return [].concat.apply([], r).sort(function (x, y) { return y.time - x.time; });
    },
    row: function (x) { return [x.time, x.proto, x.chain, x.action, x.asset, x.amount, x.usd, x.hash]; } };
  HK.cow = { cols: ['Time', 'Chain', 'Sold', 'Sold token', 'Bought', 'Bought token', 'Filled', 'Status', 'Order id'],
    load: async function (a, since) {
      var out = [];
      await Promise.all([42161, 8453, 1].map(async function (c) {
        var os = await HCow.orders(c, a).catch(function () { return []; });
        os = os.filter(function (o) { return Date.parse(o.creationDate) >= since && BigInt(o.executedSellAmount || '0') > 0n; });
        if (!os.length) return;
        if (typeof loadTokens === 'function') await loadTokens({ id: c }).catch(function () {});
        var tk = function (ad) { ad = String(ad).toLowerCase(); var l = S.tokens[c] || []; for (var i = 0; i < l.length; i++) if (l[i].address.toLowerCase() === ad) return l[i]; return null; };
        os.forEach(function (o) {
          var si = tk(o.sellToken), bi = tk(o.buyToken), sd = si ? si.decimals : 18, bd = bi ? bi.decimals : 18;
          var f = +o.sellAmount ? Number(BigInt(o.executedSellAmount || '0') * 10000n / BigInt(o.sellAmount)) / 100 : 0;
          out.push({ time: Date.parse(o.creationDate), chain: chn(c), sold: units(o.executedSellAmount, sd), st: si ? si.symbol : short(o.sellToken), got: units(o.executedBuyAmount, bd), bt: bi ? bi.symbol : short(o.buyToken),
            f: f, status: o.status === 'fulfilled' ? 'Filled' : o.status === 'open' ? 'Open, part filled' : 'Ended, part filled', uid: o.uid });
        });
      }));
      return out.sort(function (x, y) { return y.time - x.time; });
    },
    row: function (x) { return [x.time, x.chain, x.sold, x.st, x.got, x.bt, x.f + '%', x.status, x.uid]; } };
  // LI.FI's answer is outside text too
  function clean2(o, d) { d = d || 0; if (typeof o === 'string') return clean(o); if (!o || typeof o !== 'object' || d > 8) return o; if (Array.isArray(o)) return o.map(function (v) { return clean2(v, d + 1); }); var r = {}; Object.keys(o).forEach(function (k) { r[clean(k)] = clean2(o[k], d + 1); }); return r; }
  var HSRC = { fills: 'Hyperliquid', funding: 'Hyperliquid', ledger: 'Hyperliquid', swaps: 'LI.FI', lending: 'Aave', cow: 'CoW Protocol' };

  async function pfHist() {
    var a = me(); if (!a) { PF.hist = {}; pfHistRender(); return; }
    var key = PF.hk + PF.hr, k = PF.hk;
    if (PF.hist[key] && PF.hist[key].a === a) return pfHistRender();
    PF.hbusy = true; pfHistRender();
    try { var since = Date.now() - PF.hr * 864e5, rows = HK[k].load ? await HK[k].load(a, since) : await hl().history(k, a, since); if (a === me()) PF.hist[key] = { a: a, rows: rows }; }
    catch (e) { console.warn(e); toast('Couldn\'t load the history from ' + HSRC[k] + '.'); }
    PF.hbusy = false; pfHistRender();
  }
  function pfHistRender() {
    var box = $('#pfHist'); if (!box) return;
    var h = PF.hist[PF.hk + PF.hr], def = HK[PF.hk], btn = $('#pfCsv');
    btn.disabled = !h || !h.rows.length;
    $('#pfHistN').textContent = h ? h.rows.length + ' rows' : '';
    if (!me()) { box.innerHTML = pfEmpty('Connect a wallet to see your history.'); return; }
    if (PF.hbusy || !h) { box.innerHTML = pfEmpty('Loading from ' + HSRC[PF.hk] + '…'); return; }
    if (!h.rows.length) { box.innerHTML = pfEmpty('Nothing in this period.'); return; }
    var shown = h.rows.slice(0, 100);
    box.innerHTML = '<table class="t"><thead><tr>' + def.cols.slice(0, -1).map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead><tbody>' + shown.map(function (f) {
      var r = def.row(f);
      return '<tr>' + r.slice(0, -1).map(function (v, i) {
        if (i === 0) return '<td>' + new Date(v).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit' }) + '</td>';
        if (typeof v === 'number') { var cls = (PF.hk === 'funding' && i === 4) || (PF.hk === 'fills' && i === 8) || (PF.hk === 'ledger' && i === 2) ? (v > 0 ? 'up' : v < 0 ? 'down' : '') : ''; return '<td class="' + cls + '">' + (PF.hk === 'funding' && i === 3 ? (v * 100).toFixed(4) + '%' : fmt(v, Math.abs(v) >= 1000 ? 2 : Math.abs(v) >= 1 ? 4 : 6)) + '</td>'; }
        return '<td>' + (v || '—') + '</td>';
      }).join('') + '</tr>';
    }).join('') + '</tbody></table>' + (h.rows.length > 100 ? '<p class="hint">Showing the latest 100. The CSV has all ' + h.rows.length + '.</p>' : '');
  }
  function pfCsv() {
    var h = PF.hist[PF.hk + PF.hr], def = HK[PF.hk]; if (!h) return;
    var lines = [def.cols.join(',')].concat(h.rows.map(function (f) { var r = def.row(f); r[0] = new Date(r[0]).toISOString(); return csvRow(r); }));
    var blob = new Blob([lines.join('\n') + '\n'], { type: 'text/csv' }), url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = 'halcyon-' + PF.hk + '-' + short(me()).replace('…', '-') + '-' + new Date().toISOString().slice(0, 10) + '.csv';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }

  /* ---------- alerts: checked in the background while Halcyon is open ---------- */
  var AL = { on: false, hf: 1.3, liq: 10 }, alLast = {}, alTimer = null;
  try { Object.assign(AL, JSON.parse(localStorage.getItem('halcyon.alerts') || '{}')); } catch (e) {}
  function alSave() { try { localStorage.setItem('halcyon.alerts', JSON.stringify(AL)); } catch (e) {} }
  function alNotify(key, msg) {
    if (alLast[key] && Date.now() - alLast[key] < 30 * 60e3) return; // once per half hour per item
    alLast[key] = Date.now();
    toast(msg);
    if ('Notification' in window && Notification.permission === 'granted') try { new Notification('Halcyon', { body: msg, tag: key }); } catch (e) {}
  }
  function alertCheck(d) {
    if (!AL.on || !d) return;
    d.pos.forEach(function (p) { var dist = pfDist(p); if (dist != null && dist < AL.liq) alNotify('liq-' + (p.acct || '') + p.coin, p.coin + ' ' + (+p.szi > 0 ? 'long' : 'short') + (p.acct ? ' in ' + p.acct : '') + ' is ' + dist.toFixed(1) + '% from liquidation at ' + fmt(+p.liquidationPx, dec(+p.liquidationPx)) + '.'); });
    d.loans.forEach(function (l) { if (l.debtUsd > 0.01 && l.health < AL.hf) alNotify('hf-' + l.chainId, l.proto + ' on ' + CNAME[l.chainId] + ': health factor ' + hfText(l.health) + '. Below 1, collateral gets sold.'); });
    $('#alLast').textContent = 'Last checked ' + new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  }
  async function alTick() {
    if (!AL.on || !me()) return;
    if (curPage === 'portfolio') return pfLoad(); // pfLoad runs the check itself
    var a = me();
    try {
      var r = await Promise.all([hl().info.clearinghouseState({ user: a }).catch(function () { return null; }), hl().subAccounts(a).catch(function () { return []; }), Promise.all(PF_LOANS.map(function (c) { return HAave.summary(c, a).catch(function () { return null; }); }))]);
      alertCheck({ pos: (r[0] ? r[0].assetPositions.map(function (x) { return x.position; }).filter(function (p) { return +p.szi !== 0; }) : []).concat(subPos(r[1])), loans: r[2].filter(Boolean) });
    } catch (e) {}
  }
  function alStart() { clearInterval(alTimer); if (AL.on) { alTimer = setInterval(alTick, 60e3); alTick(); } }
  function alRender() {
    $('#alOn').classList.toggle('on', AL.on); $('#alOn').setAttribute('aria-pressed', AL.on);
    $('#alHf').value = AL.hf; $('#alLiq').value = AL.liq;
    var perm = 'Notification' in window ? Notification.permission : 'unsupported';
    $('#alPerm').textContent = !AL.on ? 'Off. Turn it on to be warned while Halcyon is open in a tab.' : perm === 'granted' ? 'On. Browser notifications are allowed, so you get them even with the tab in the background.' : perm === 'denied' ? 'On, in this tab only. Your browser blocks notifications for this site.' : 'On, in this tab only. Allow notifications to get them in the background.';
  }

  function initPortfolio() {
    $('#pfRefresh').addEventListener('click', pfLoad);
    tabs($('#pfHk'), function (b) { PF.hk = b.dataset.k; pfHist(); });
    tabs($('#pfHr'), function (b) { PF.hr = +b.dataset.r; pfHist(); });
    $('#pfCsv').addEventListener('click', pfCsv);
    $('#alOn').addEventListener('click', function () {
      AL.on = !AL.on; alSave(); alRender(); alStart();
      if (AL.on && 'Notification' in window && Notification.permission === 'default') try { Notification.requestPermission().then(alRender); } catch (e) {}
    });
    $('#alHf').addEventListener('change', function (e) { AL.hf = clamp(num(e.target.value) || 1.3, 1.01, 5); e.target.value = AL.hf; alSave(); });
    $('#alLiq').addEventListener('change', function (e) { AL.liq = clamp(num(e.target.value) || 10, 1, 90); e.target.value = AL.liq; alSave(); });
    alRender();
    whenHL(function () {
      if (!P.mkts || !P.mkts.length) loadMarkets().then(pfRender).catch(function () {});
      pfLoad(); pfHist();
      onWallet(function () { PF.d = null; PF.hist = {}; pfLoad(); pfHist(); });
      setInterval(function () { if (curPage === 'portfolio' && !document.hidden) pfLoad(); }, 60e3);
    });
  }
  // alerts run on every page, not only on Portfolio
  whenHL(function () { alStart(); });
