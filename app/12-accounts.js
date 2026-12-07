/* app/12-accounts.js: Hyperliquid sub-accounts: pick which account Perps and Spot trade, create one, move USDC. */
  var AC = { subs: null, main: null, busy: false };
  function acName() {
    var s = window.HL && HL.account && HL.account();
    if (!s) return 'Main account';
    var x = (AC.subs || []).filter(function (v) { return v.subAccountUser.toLowerCase() === s; })[0];
    return x ? x.name : 'Sub-account ' + short(s);
  }
  function acLabel() {
    var on = !!me(), n = acName(), sub = !!(window.HL && HL.account && HL.account());
    $$('.acctsw').forEach(function (b) { b.style.display = on ? '' : 'none'; $('b', b).textContent = n; b.classList.toggle('sub', sub); });
    var wd = $('#wdBtn'); if (wd) { wd.disabled = sub; wd.title = sub ? 'Withdrawals go from the main account' : ''; }
  }
  async function acLoad() {
    var a = me(); if (!a || !window.HL) { AC.subs = null; acLabel(); return; }
    try {
      var r = await Promise.all([hl().subAccounts(a), hl().info.clearinghouseState({ user: a })]);
      if (a !== me()) return;
      AC.subs = r[0]; AC.main = r[1];
      // a remembered sub-account that no longer belongs to this wallet is dropped
      var s = hl().account(); if (s && !AC.subs.some(function (v) { return v.subAccountUser.toLowerCase() === s; })) hl().setAccount(null);
    } catch (e) { console.warn(e); }
    acLabel();
  }
  function acEq(cs) { return cs ? +cs.marginSummary.accountValue : 0; }
  function acFree(cs) { return cs ? +cs.withdrawable : 0; }
  function acDlg() {
    if (!me()) return connectWallet();
    var b = modal('Hyperliquid accounts', '<div id="acBody"><p class="q">Loading…</p></div>');
    acLoad().then(acDraw);
    b.addEventListener('click', function (e) {
      var t = e.target.closest('[data-acc]'); if (!t) return;
      hl().setAccount(t.dataset.acc || null); acDraw();
    });
  }
  function acDraw() {
    var box = $('#acBody'); if (!box) return;
    var cur = hl().account() || '', subs = AC.subs || [];
    var rows = [{ n: 'Main account', a: '', cs: AC.main, s: short(me()) }].concat(subs.map(function (x) { return { n: x.name, a: x.subAccountUser.toLowerCase(), cs: x.clearinghouseState, s: short(x.subAccountUser) }; }));
    box.innerHTML = '<p class="q" style="margin:-4px 0 12px">Perps and Spot trade the account picked here. Each one has its own margin and positions, so a loss in one can\'t liquidate another.</p>' +
      '<div class="aclist">' + rows.map(function (r) {
        return '<button type="button" class="acrow' + (r.a === cur ? ' on' : '') + '" data-acc="' + r.a + '"><span><b>' + r.n + '</b><small class="q">' + r.s + '</small></span><span class="num">' + usd(acEq(r.cs)) + '</span></button>';
      }).join('') + '</div>' +
      (subs.length ? '<h3 class="ach">Move USDC</h3><div class="acmv"><label class="inp s"><span class="lb"><span>From</span></span><span class="rw"><select id="acFrom">' + rows.map(function (r) { return '<option value="' + r.a + '">' + r.n + '</option>'; }).join('') + '</select></span></label>' +
        '<label class="inp s"><span class="lb"><span>To</span></span><span class="rw"><select id="acTo">' + rows.map(function (r, i) { return '<option value="' + r.a + '"' + (i === 1 ? ' selected' : '') + '>' + r.n + '</option>'; }).join('') + '</select></span></label></div>' +
        '<label class="inp s" style="margin-top:10px"><span class="lb"><span>Amount</span><span>Free <span class="num" id="acFree">—</span> <span class="lnk" id="acMax">Max</span></span></span><span class="rw"><input id="acAmt" inputmode="decimal" placeholder="0"><span class="sx">USDC</span></span></label>' +
        '<button class="btn" id="acGo" style="margin-top:12px">Enter an amount</button><p class="hint">Perps USDC, between the main account and its sub-accounts. Free, and signed by your trading key. Moves between two sub-accounts go through the main account.</p>' : '') +
      '<h3 class="ach">New sub-account</h3><div class="acnew"><label class="inp s"><span class="rw"><input id="acName" maxlength="16" placeholder="Name, up to 16 characters" aria-label="Sub-account name" style="font-size:16px"></span></label><button class="btn" id="acMk" type="button" style="width:auto;margin:0;padding:0 22px">Create</button></div>' +
      '<p class="hint">Hyperliquid only lets an account open sub-accounts after it has traded $100k in total. Withdrawals to your wallet always go from the main account.</p>';
    var byA = {}; rows.forEach(function (r) { byA[r.a] = r; });
    var upd = function () {
      var f = $('#acFrom'), t = $('#acTo'), g = $('#acGo'); if (!f) return;
      var fr = byA[f.value], free = acFree(fr.cs), v = num($('#acAmt').value), bad = '';
      $('#acFree').textContent = usd(free);
      if (f.value === t.value) bad = 'Pick two different accounts';
      else if (f.value && t.value) bad = 'Move to the main account first';
      else if (!v) bad = 'Enter an amount';
      else if (v > free + 1e-6) bad = 'More than is free in ' + fr.n;
      else if (v < 1) bad = 'At least 1 USDC';
      g.disabled = AC.busy || !!bad; g.textContent = AC.busy ? 'Signing…' : bad || 'Move ' + usd(v);
    };
    if ($('#acFrom')) {
      ['#acFrom', '#acTo'].forEach(function (s) { $(s).addEventListener('change', upd); });
      $('#acAmt').addEventListener('input', upd);
      $('#acMax').addEventListener('click', function () { $('#acAmt').value = String(Math.floor(acFree(byA[$('#acFrom').value].cs) * 100) / 100); upd(); });
      $('#acGo').addEventListener('click', function () {
        var f = $('#acFrom').value, t = $('#acTo').value, v = num($('#acAmt').value), dep = !f, sub = dep ? t : f;
        run(AC, upd, function () { return hl().subTransfer(sub, dep, v); }, 'Moved ' + usd(v) + ' to ' + byA[t].n, function () { $('#acAmt').value = ''; setTimeout(function () { acLoad().then(acDraw); loadUser(); }, 1200); });
      });
      upd();
    }
    $('#acMk').addEventListener('click', function () {
      var n = ($('#acName').value || '').trim();
      if (!n) return toast('Give the sub-account a name.');
      run(AC, function () { var m = $('#acMk'); if (m) { m.disabled = AC.busy; m.textContent = AC.busy ? 'Signing…' : 'Create'; } }, function () { return hl().createSubAccount(n); }, 'Created ' + n, function () { acLoad().then(acDraw); });
    });
  }
  function initAccounts() {
    if (inited.accounts) return; inited.accounts = true;
    $$('.acctsw').forEach(function (b) { b.addEventListener('click', acDlg); });
    window.addEventListener('hl-account', function () {
      P.user = null; renderPos(); acct(); loadUser(); watchFills(); acLabel();
      if (inited.spot) spUser();
      toast('Trading as ' + acName());
    });
    whenHL(function () { acLoad(); HWallet.on(acLoad); });
    acLabel();
  }
