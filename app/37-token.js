/* app/37-token.js: the token page. Off until HALCYON_CONFIG.token holds the official details
   (name, ticker, chainId, address, decimals); while it is null the tab stays hidden and
   #/app/token falls back to Perps. Every figure is read live: price from LI.FI, supply and
   the visitor's balance from the chain. */
  var TK = { cfg: null, onchain: null, price: null, supply: null, bal: null, err: null };
  function tkCfg() {
    var c = (window.HALCYON_CONFIG || {}).token;
    if (!c || !isAddr(c.address) || !/^[A-Za-z0-9]{1,12}$/.test(c.ticker || '') || !c.name || !(c.decimals >= 0 && c.decimals <= 36)) return null;
    var ch = CHAINS.filter(function (x) { return x.id === +c.chainId; })[0];
    return ch ? { name: clean(String(c.name)).slice(0, 40), ticker: c.ticker, address: c.address, decimals: +c.decimals, chain: ch } : null;
  }
  // read a string returned by symbol(): ABI-encoded (offset, length, bytes)
  function abiStr(hex) {
    try { var h = hex.replace(/^0x/, ''), len = parseInt(h.slice(64, 128), 16), b = h.slice(128, 128 + len * 2), s = ''; for (var i = 0; i < b.length; i += 2) s += String.fromCharCode(parseInt(b.substr(i, 2), 16)); return clean(s).slice(0, 24); } catch (e) { return ''; }
  }
  async function tkLoad() {
    var c = TK.cfg, t = { address: c.address }, a = me();
    TK.err = null; tkRender();
    try {
      var r = await Promise.all([
        rpc(c.chain, 'eth_call', [{ to: c.address, data: '0x95d89b41' }, 'latest']),   // symbol()
        rpc(c.chain, 'eth_call', [{ to: c.address, data: '0x313ce567' }, 'latest']),   // decimals()
        rpc(c.chain, 'eth_call', [{ to: c.address, data: '0x18160ddd' }, 'latest']),   // totalSupply()
      ]);
      TK.onchain = { symbol: abiStr(r[0]), decimals: parseInt(r[1], 16) };
      TK.supply = fromUnits(BigInt(r[2]), TK.onchain.decimals);
    } catch (e) { TK.err = 'Could not read the contract on ' + c.chain.n + '.'; }
    try { var p = await (await fetch(LIFI + '/token?chain=' + c.chain.id + '&token=' + c.address)).json(); TK.price = +p.priceUSD > 0 ? +p.priceUSD : null; } catch (e) { TK.price = null; }
    if (a) { try { TK.bal = fromUnits(await balanceOf(c.chain, t, a), c.decimals); } catch (e) { TK.bal = null; } } else TK.bal = null;
    tkRender();
  }
  // the contract must say what the config says before anyone is sent to buy it
  function tkOk() { var o = TK.onchain; return !!o && o.symbol === TK.cfg.ticker && o.decimals === TK.cfg.decimals; }
  function tkRender() {
    var c = TK.cfg; if (!c) return;
    $('#tkName').textContent = c.name; $('#tkTicker').textContent = c.ticker; $('#tkChain').textContent = c.chain.n;
    $('#tkPx').textContent = TK.price != null ? usd(TK.price, TK.price < 1 ? 6 : 4) : '—';
    $('#tkSup').textContent = TK.supply != null ? fmt(TK.supply, 0) : '—';
    $('#tkMcap').textContent = TK.price != null && TK.supply != null ? usd(TK.price * TK.supply, 0) : '—';
    $('#tkBal').textContent = !me() ? 'Connect a wallet' : TK.bal != null ? fmt(TK.bal, 4) + ' ' + c.ticker : '—';
    $('#tkAddr').textContent = c.address;
    $('#tkScan').href = 'https://elysium.kinetiq.xyz/explorer/address/' + c.address;
    var ok = tkOk(), b = $('#tkBuy');
    b.disabled = !ok; b.textContent = ok ? 'Buy ' + c.ticker + ' on ' + c.chain.n : TK.onchain ? 'The contract doesn\'t match, so buying is off' : 'Checking the contract…';
    $('#tkWarn').textContent = TK.err || (TK.onchain && !ok ? 'The contract reports ' + (TK.onchain.symbol || '?') + ' with ' + TK.onchain.decimals + ' decimals, not ' + c.ticker + ' with ' + c.decimals + '. Halcyon won\'t send anyone to buy it until that is fixed.' : '');
  }
  function initToken() {
    $('#tkCopy').addEventListener('click', function () { try { navigator.clipboard.writeText(TK.cfg.address); toast('Contract address copied.'); } catch (e) {} });
    $('#tkBuy').addEventListener('click', function () { if (!tkOk()) return; swapTo(TK.cfg.chain.id, { address: TK.cfg.address, symbol: TK.cfg.ticker, name: TK.cfg.name, decimals: TK.cfg.decimals, priceUSD: TK.price || 0 }); });
    onWallet(tkLoad);
    tkLoad();
  }
  TK.cfg = tkCfg();
