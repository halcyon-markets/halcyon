/* app/34-rewards.js: Rewards: Hyperliquid referrals. */
  /* ---------------- Rewards (Hyperliquid referrals) ---------------- */
  var R = { ref: null, busy: false };
  var REFQ = (location.search.match(/[?&]ref=([A-Za-z0-9_-]{1,20})/) || [])[1];
  if (REFQ) try { localStorage.setItem('halcyon.ref', REFQ.toUpperCase()); } catch (e) {}
  function refDefault() { try { return localStorage.getItem('halcyon.ref') || (window.HALCYON_CONFIG || {}).referralCode || ''; } catch (e) { return ''; } }
  async function rwLoad() {
    var a = me(); if (!a) { R.ref = null; rwRender(); return; }
    try { var r = await hl().referral(a); if (a === me()) R.ref = r; } catch (e) { console.warn(e); }
    rwRender();
  }
  function rwRender() {
    var r = R.ref, conn = !!me();
    $('#rwVolK').textContent = r ? compact(+r.cumVlm) : '—';
    $('#rwUnK').textContent = r ? usd(+r.unclaimedRewards) : '—'; $('#rwUn').textContent = r ? usd(+r.unclaimedRewards) : '—';
    $('#rwClK').textContent = r ? usd(+r.claimedRewards) : '—';
    var st = r && r.referrerState, refs = st && st.stage === 'ready' ? st.data.referralStates || [] : [];
    $('#rwNK').textContent = r ? (st && st.stage === 'ready' ? st.data.nReferrals : 0) : '—';
    if (!conn) $('#rwBy').textContent = 'Connect a wallet to see whether your account already has a code.';
    else if (!r) $('#rwBy').textContent = 'Reading your Hyperliquid account…';
    else if (r.referredBy) $('#rwBy').innerHTML = 'Your account uses the code <b>' + r.referredBy.code + '</b>. Your fees are 4% lower until you reach $25M in volume.';
    else $('#rwBy').textContent = 'Your account doesn\'t use a code yet.';
    $('#rwUseBox').style.display = conn && r && r.referredBy ? 'none' : '';
    var ub = $('#rwUse'), code = ($('#rwCode').value || '').trim();
    if (!conn) { ub.disabled = false; ub.textContent = 'Connect wallet'; ub.dataset.act = 'connect'; }
    else { ub.dataset.act = 'go'; ub.disabled = R.busy || !code || !r; ub.textContent = R.busy ? 'Signing…' : !code ? 'Enter a code' : 'Use ' + code.toUpperCase(); }
    var box = $('#rwMine'), html;
    if (!conn) html = '<p class="rwst">Connect a wallet to see your code.</p>';
    else if (!r) html = '<p class="rwst">Reading…</p>';
    else if (st.stage === 'ready') {
      var link = location.origin + '/?ref=' + encodeURIComponent(st.data.code) + '#/app/rewards';
      html = '<div class="rwcode"><b>' + st.data.code + '</b><button class="sbtn" id="rwCopy">Copy link</button></div><p class="rwlink">' + link + '</p>';
    } else if (st.stage === 'needToCreateCode') html = '<p class="rwst">You can create a code. Pick something short; it can\'t be changed later.</p><label class="inp s"><span class="lb">Your code</span><span class="rw"><input id="rwNew" autocomplete="off" spellcheck="false" maxlength="20"></span></label><button class="btn" id="rwCreate" style="margin-top:10px">Create code</button>';
    else html = '<p class="rwst">Trade ' + usd(+st.data.required, 0) + ' more on Hyperliquid and you can create a code of your own.</p>';
    if (box.dataset.h !== html) { box.innerHTML = html; box.dataset.h = html; }
    var cb = $('#rwClaim'); cb.disabled = R.busy || !r || !(+r.unclaimedRewards > 0); cb.textContent = r && +r.unclaimedRewards > 0 ? 'Claim ' + usd(+r.unclaimedRewards) : 'Nothing to claim yet';
    $('#rwRefs').innerHTML = !conn ? '<tbody><tr><td class="q" style="text-align:left;padding:14px 0">Connect a wallet to see who you referred.</td></tr></tbody>' : !refs.length ? '<tbody><tr><td class="q" style="text-align:left;padding:14px 0">Nobody yet. Share your link once you have a code.</td></tr></tbody>' :
      '<thead><tr><th>Account</th><th>Joined</th><th>Their volume</th><th>Earned from them</th></tr></thead><tbody>' + refs.map(function (x) {
        return '<tr><td>' + x.user.slice(0, 6) + '…' + x.user.slice(-4) + '</td><td class="q">' + new Date(x.timeJoined).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) + '</td><td>' + compact(+x.cumVlm) + '</td><td class="up">' + usd(+x.cumFeesRewardedToReferrer) + '</td></tr>';
      }).join('') + '</tbody>';
  }
  function initRewards() {
    $('#rwCode').value = refDefault();
    $('#rwCode').addEventListener('input', rwRender);
    $('#rwUse').addEventListener('click', function () {
      if (this.dataset.act === 'connect') return connectWallet();
      var code = $('#rwCode').value.trim().toUpperCase();
      run(R, rwRender, function () { return hl().setReferrer(code); }, 'Code ' + code + ' added. Your fees are 4% lower from now on.', rwLoad);
    });
    $('#rwMine').addEventListener('click', function (e) {
      if (e.target.id === 'rwCopy') { var l = $('.rwlink').textContent; (navigator.clipboard ? navigator.clipboard.writeText(l) : Promise.reject()).then(function () { toast('Link copied'); }, function () { toast(l); }); }
      if (e.target.id === 'rwCreate') {
        var c = ($('#rwNew').value || '').trim().toUpperCase(); if (!c) return;
        run(R, rwRender, function () { return hl().registerReferrer(c); }, 'Your code ' + c + ' is ready to share.', rwLoad);
      }
    });
    $('#rwClaim').addEventListener('click', function () { run(R, rwRender, function () { return hl().claimRewards(); }, 'Rewards claimed to your perps balance', rwLoad); });
    whenHL(function () { HWallet.on(rwLoad); });
    rwRender();
  }
