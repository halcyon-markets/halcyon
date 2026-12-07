/* Halcyon wallet + Hyperliquid bridge.
   Exposes window.HWallet (connect via Privy, or an injected wallet when no Privy App ID is set)
   and window.HL (Hyperliquid info, websocket and signed trading through an approved agent key). */
import './rpc.js';
import { clean, safeUrl, cleaned } from './clean.js';
import { hyperevm, elysium } from './chains.js';
import { createWalletClient, custom } from 'viem';
import { arbitrum, mainnet, base, optimism } from 'viem/chains';
import { generatePrivateKey, privateKeyToAccount } from 'viem/accounts';
import { HttpTransport, WebSocketTransport, InfoClient, SubscriptionClient, ExchangeClient } from '@nktkas/hyperliquid';

const CFG = window.HALCYON_CONFIG || {};
const APP_ID = (CFG.privyAppId || '').trim();
const HAS_PRIVY = APP_ID && !/YOUR_PRIVY_APP_ID/i.test(APP_ID);

/* ------------------------------------------------------------------ wallet state */
const listeners = new Set();
const NATIVE_SYM = { 1: 'ETH', 10: 'ETH', 8453: 'ETH', 42161: 'ETH', 999: 'HYPE', 99901: 'HYPE' };
let midsAt = 0, midsP = null;
async function nativePx(sym) {
  if (!midsP || Date.now() - midsAt > 60000) { midsAt = Date.now(); midsP = info.allMids(); }
  try { return +(await midsP)[sym] || 0; } catch (e) { midsP = null; return 0; }
}
// Base and Optimism also charge for posting the transaction to Ethereum; their gas price oracle gives an upper bound
const OP_STACK = { 8453: 1, 10: 1 };
async function l1Fee(chainId, data) {
  if (!OP_STACK[chainId]) return 0n;
  const size = Math.ceil(((data || '0x').length - 2) / 2) + 120; // calldata plus the rest of a signed transaction
  const r = await window.HRpc.call(chainId, 'eth_call', [{ to: '0x420000000000000000000000000000000000000F', data: '0xf1c7a58b' + size.toString(16).padStart(64, '0') }, 'latest']).catch(() => '0x0');
  try { return BigInt(r || '0x0'); } catch (e) { return 0n; }
}
async function feeUsd(chainId, gas, data) {
  const sym = NATIVE_SYM[chainId]; if (!sym) return null;
  const [gp, px, l1] = await Promise.all([window.HRpc.call(chainId, 'eth_gasPrice', []), nativePx(sym), l1Fee(chainId, data)]);
  const native = Number(BigInt(gas) * BigInt(gp) + l1) / 1e18;
  return { chainId, sym, native, usd: px ? native * px : null };
}
const W = {
  mode: HAS_PRIVY ? 'privy' : 'injected',
  ready: !HAS_PRIVY,
  address: null,
  label: null,
  _provider: null,
  _login: null,
  _logout: null,
  on(fn) { listeners.add(fn); fn(W); return () => listeners.delete(fn); },
  _emit() { listeners.forEach((fn) => { try { fn(W); } catch (e) { console.error(e); } }); },
  async connect() {
    if (W.mode === 'privy') {
      await loadPrivy();
      for (let i = 0; i < 100 && !(W.ready && W._login); i++) await new Promise((r) => setTimeout(r, 100));
      if (!W.ready || !W._login) throw new Error('Wallet is still loading, try again in a moment.');
      W._login();
      return;
    }
    const eth = window.ethereum;
    if (!eth) throw new Error('No wallet found. Install a browser wallet, or set a Privy App ID to enable email and embedded wallets.');
    const accs = await eth.request({ method: 'eth_requestAccounts' });
    W._provider = eth; W.address = accs[0] || null; W.label = 'Browser wallet';
    W._emit();
  },
  async disconnect() {
    if (W.mode === 'privy' && W._logout) await W._logout();
    W.address = null; W._provider = null; W.label = null;
    W._emit();
  },
  provider() { if (!W._provider) throw new Error('Connect a wallet first.'); return W._provider; },
  async chainId() { return parseInt(await W.provider().request({ method: 'eth_chainId' }), 16); },
  async switchChain(id) {
    const p = W.provider(), hex = '0x' + id.toString(16);
    if ((await W.chainId()) === id) return;
    try { await p.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: hex }] }); }
    catch (e) {
      const ch = { 1: mainnet, 42161: arbitrum, 8453: base, 10: optimism, 999: hyperevm, 99901: elysium }[id];
      if (e && (e.code === 4902 || /unrecognized|not added/i.test(e.message || '')) && ch) {
        await p.request({ method: 'wallet_addEthereumChain', params: [{ chainId: hex, chainName: ch.name, nativeCurrency: ch.nativeCurrency, rpcUrls: ch.rpcUrls.default.http, blockExplorerUrls: [ch.blockExplorers.default.url] }] });
      } else throw e;
    }
  },
  async walletClient() {
    const id = await W.chainId();
    return createWalletClient({ account: W.address, chain: { id, name: 'chain-' + id, nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 }, rpcUrls: { default: { http: [] } } }, transport: custom(W.provider()) });
  },
  async sendTx(tx) {
    // tx: { to, data, value, gasLimit?, chainId }
    if (tx.chainId) await W.switchChain(tx.chainId);
    const params = { from: W.address, to: tx.to, data: tx.data || '0x' };
    if (tx.value && BigInt(tx.value) > 0n) params.value = '0x' + BigInt(tx.value).toString(16);
    // dry run first: a transaction that would revert is stopped here, before it costs gas
    if (!tx.skipSim) {
      const id = tx.chainId || (await W.chainId());
      const est = await window.HRpc.simulate(id, params);
      if (est && !tx.gasLimit) params.gas = '0x' + ((est * 125n) / 100n).toString(16);
      // what the network fee comes to in dollars, shown before the wallet asks (never holds the transaction up)
      if (est) await Promise.race([feeUsd(id, est, params.data).then((f) => { if (f) window.dispatchEvent(new CustomEvent('hwallet-fee', { detail: f })); }).catch(() => {}), new Promise((r) => setTimeout(r, 2500))]);
    }
    if (tx.gasLimit) params.gas = '0x' + BigInt(tx.gasLimit).toString(16);
    return await W.provider().request({ method: 'eth_sendTransaction', params: [params] });
  },
  async waitTx(hash, chainId) {
    // poll the wallet provider for the receipt; every few tries ask a public node too, in case the wallet's is stuck
    if (!chainId) chainId = await W.chainId().catch(() => null);
    for (let i = 0; i < 180; i++) {
      let r = await W.provider().request({ method: 'eth_getTransactionReceipt', params: [hash] }).catch(() => null);
      if (!r && chainId && i % 3 === 2) r = await window.HRpc.call(chainId, 'eth_getTransactionReceipt', [hash]).catch(() => null);
      if (r) { if (r.status === '0x0') throw new Error('Transaction reverted'); return r; }
      await new Promise((s) => setTimeout(s, 2000));
    }
    throw new Error('Timed out waiting for confirmation');
  },
  async rpc(method, params) { return await W.provider().request({ method, params }); },
};
window.HWallet = W;
window.HClean = { clean, safeUrl };
W.feeUsd = feeUsd;

if (!HAS_PRIVY && window.ethereum) {
  // restore an already authorised injected wallet silently
  window.ethereum.request({ method: 'eth_accounts' }).then((a) => {
    if (a && a[0]) { W._provider = window.ethereum; W.address = a[0]; W.label = 'Browser wallet'; W._emit(); }
  }).catch(() => {});
  window.ethereum.on && window.ethereum.on('accountsChanged', (a) => { W.address = (a && a[0]) || null; W._provider = W.address ? window.ethereum : null; W._emit(); });
}

/* Privy is the heaviest part of the page. Load it at once in the app or when there is a session to restore;
   on the landing page wait until someone heads for the app or asks to connect. */
let privyP = null;
function loadPrivy() {
  if (!HAS_PRIVY) return Promise.resolve();
  if (!privyP) privyP = import('./privy.jsx').then((m) => m.mount(W, APP_ID, CFG)).catch((e) => { console.error('Privy failed to load', e); privyP = null; W.ready = false; W._emit(); });
  return privyP;
}
W.loadPrivy = loadPrivy;
if (HAS_PRIVY) {
  let session = false;
  try { session = Object.keys(localStorage).some((k) => k.startsWith('privy:')); } catch (e) {}
  const inApp = () => (location.hash || '').indexOf('#/app') === 0;
  if (session || inApp()) loadPrivy();
  else window.addEventListener('hashchange', function h() { if (inApp()) { window.removeEventListener('hashchange', h); loadPrivy(); } });
}

/* ------------------------------------------------------------------ Hyperliquid */
const http = new HttpTransport();
const info = cleaned(new InfoClient({ transport: http }));
let subs = null;
function getSubs() { if (!subs) subs = cleaned(new SubscriptionClient({ transport: new WebSocketTransport() })); return subs; }

let metaCache = null;
async function meta() {
  if (!metaCache) {
    const [m, ctx] = await info.metaAndAssetCtxs();
    metaCache = { universe: m.universe, ctx };
  }
  return metaCache;
}
async function marketsSnapshot() {
  const [m, ctx] = await info.metaAndAssetCtxs();
  metaCache = { universe: m.universe, ctx };
  return m.universe.map((u, i) => ({ ...u, i, ...ctx[i] }));
}
function assetOf(coin) {
  const i = metaCache.universe.findIndex((u) => u.name === coin);
  if (i < 0) throw new Error('Unknown market ' + coin);
  return { a: i, sz: metaCache.universe[i].szDecimals, maxLev: metaCache.universe[i].maxLeverage };
}
// Hyperliquid price rules: max 5 significant figures and at most (6 - szDecimals) decimals for perps
function fmtPx(px, szDec) {
  if (Number.isInteger(px)) return String(px);
  let s = Number(px.toPrecision(5));
  const maxDec = Math.max(0, 6 - szDec);
  s = Number(s.toFixed(maxDec));
  return s.toString();
}
// spot prices: 5 significant figures and at most (8 - szDecimals) decimals
function fmtSpotPx(px, szDec) {
  if (Number.isInteger(px)) return String(px);
  return String(Number(Number(px.toPrecision(5)).toFixed(Math.max(0, 8 - szDec))));
}
let spotCache = null;
async function spotMarkets() {
  const [m, ctx] = await info.spotMetaAndAssetCtxs();
  const tok = {}; m.tokens.forEach((t) => { tok[t.index] = t; });
  const byCoin = {}; ctx.forEach((c) => { byCoin[c.coin] = c; });
  spotCache = {};
  return m.universe.map((u) => {
    const b = tok[u.tokens[0]], q = tok[u.tokens[1]];
    const r = { ...(byCoin[u.name] || {}), coin: u.name, a: 10000 + u.index, base: b.name, quote: q.name, szDecimals: b.szDecimals, canonical: u.isCanonical };
    spotCache[u.name] = r; return r;
  });
}
async function spotOf(coin) { if (!spotCache || !spotCache[coin]) await spotMarkets(); const x = spotCache[coin]; if (!x) throw new Error('Unknown spot market'); return x; }
function fmtSz(sz, szDec) { const f = Math.pow(10, szDec); return (Math.floor(sz * f) / f).toFixed(szDec).replace(/\.?0+$/, '') || '0'; }

const AGENT_KEY = (u) => 'halcyon.hl.agent.' + u.toLowerCase();
// USDC amounts for user-signed actions: at most 6 decimals, never exponent notation
const usdStr = (n) => (Math.floor(+n * 1e6) / 1e6).toFixed(6).replace(/\.?0+$/, '');
/* sub-accounts: the trading key signs for the main account; with vaultAddress set, the same
   signature acts on one of its sub-accounts. The chosen one is remembered per main address. */
const SUB_KEY = (u) => 'halcyon.hl.sub.' + u.toLowerCase();
// read from storage once per tab, then kept in memory: switching account in another tab must not
// redirect orders placed from this one, whose screen still shows the old account
const SUBS = {};
function SUB() {
  if (!W.address) return null;
  const k = W.address.toLowerCase();
  if (!(k in SUBS)) { let v = null; try { v = localStorage.getItem(SUB_KEY(k)); } catch (e) {} SUBS[k] = /^0x[0-9a-f]{40}$/.test(v || '') ? v : null; }
  return SUBS[k];
}
async function agentExchange(approveIfNeeded = true, sub = null) {
  const ex = await agentExchange0(approveIfNeeded);
  return ex && sub ? new ExchangeClient({ transport: http, wallet: ex.config_wallet, defaultVaultAddress: sub }) : ex;
}
async function agentExchange0(approveIfNeeded = true) {
  if (!W.address) throw new Error('Connect a wallet first.');
  let rec = null;
  try { rec = JSON.parse(localStorage.getItem(AGENT_KEY(W.address)) || 'null'); } catch (e) {}
  if (rec && rec.pk) {
    const acc = privateKeyToAccount(rec.pk);
    // check it is still approved on Hyperliquid
    const agents = await info.extraAgents({ user: W.address }).catch(() => []);
    const ok = agents.some((x) => x.address.toLowerCase() === acc.address.toLowerCase() && (!x.validUntil || x.validUntil > Date.now()));
    if (ok) return Object.assign(new ExchangeClient({ transport: http, wallet: acc }), { config_wallet: acc });
  }
  if (!approveIfNeeded) return null;
  const pk = generatePrivateKey(), acc = privateKeyToAccount(pk);
  const userEx = new ExchangeClient({ transport: http, wallet: await W.walletClient() });
  await userEx.approveAgent({ agentAddress: acc.address, agentName: 'Halcyon' });
  localStorage.setItem(AGENT_KEY(W.address), JSON.stringify({ pk, at: Date.now() }));
  return Object.assign(new ExchangeClient({ transport: http, wallet: acc }), { config_wallet: acc });
}
function orderErr(res) {
  const st = res && res.response && res.response.data && res.response.data.statuses;
  if (st) for (const s of st) if (s && s.error) throw new Error(s.error);
  return st;
}

window.HL = {
  info, getSubs, meta, marketsSnapshot, assetOf, fmtPx, fmtSz,
  async isTradingEnabled() { return !!(await agentExchange(false)); },
  async enableTrading() { await agentExchange(true); return true; },
  async setLeverage(coin, lev, cross = true) {
    await meta(); const x = assetOf(coin), ex = await agentExchange(true, SUB());
    return ex.updateLeverage({ asset: x.a, isCross: cross, leverage: Math.min(lev, x.maxLev) });
  },
  /* o: { coin, isBuy, size (in coin), price?, type: 'market'|'limit'|'stop', trigger?, reduceOnly?, tp?, sl?, slippage? } */
  async placeOrder(o) {
    await meta(); const x = assetOf(o.coin), ex = await agentExchange(true, SUB());
    const mids = await info.allMids(); const mid = parseFloat(mids[o.coin]);
    const slip = o.slippage || 0.01;
    const orders = [];
    const sz = fmtSz(o.size, x.sz);
    if (parseFloat(sz) <= 0) throw new Error('Size is below the minimum step for ' + o.coin);
    if (o.type === 'market') orders.push({ a: x.a, b: o.isBuy, p: fmtPx(mid * (o.isBuy ? 1 + slip : 1 - slip), x.sz), s: sz, r: !!o.reduceOnly, t: { limit: { tif: 'FrontendMarket' } } });
    else if (o.type === 'limit') orders.push({ a: x.a, b: o.isBuy, p: fmtPx(o.price, x.sz), s: sz, r: !!o.reduceOnly, t: { limit: { tif: o.postOnly ? 'Alo' : 'Gtc' } } });
    else if (o.type === 'stop') orders.push({ a: x.a, b: o.isBuy, p: fmtPx(o.trigger * (o.isBuy ? 1 + slip : 1 - slip), x.sz), s: sz, r: !!o.reduceOnly, t: { trigger: { isMarket: true, triggerPx: fmtPx(o.trigger, x.sz), tpsl: 'sl' } } });
    const tpsl = [];
    if (o.tp) tpsl.push({ a: x.a, b: !o.isBuy, p: fmtPx(o.tp * (o.isBuy ? 1 - slip : 1 + slip), x.sz), s: sz, r: true, t: { trigger: { isMarket: true, triggerPx: fmtPx(o.tp, x.sz), tpsl: 'tp' } } });
    if (o.sl) tpsl.push({ a: x.a, b: !o.isBuy, p: fmtPx(o.sl * (o.isBuy ? 1 - slip : 1 + slip), x.sz), s: sz, r: true, t: { trigger: { isMarket: true, triggerPx: fmtPx(o.sl, x.sz), tpsl: 'sl' } } });
    const res = await ex.order({ orders: orders.concat(tpsl), grouping: tpsl.length ? 'normalTpsl' : 'na' });
    return orderErr(res);
  },
  async cancel(coin, oid) { await meta(); const x = assetOf(coin), ex = await agentExchange(true, SUB()); return ex.cancel({ cancels: [{ a: x.a, o: oid }] }); },
  async closePosition(coin, szi) {
    const s = parseFloat(szi); if (!s) return;
    return window.HL.placeOrder({ coin, isBuy: s < 0, size: Math.abs(s), type: 'market', reduceOnly: true, slippage: 0.02 });
  },
  /* TP/SL that follows the whole position, whatever its size later */
  async positionTpsl(coin, szi, tp, sl) {
    await meta(); const x = assetOf(coin), ex = await agentExchange(true, SUB());
    const s = parseFloat(szi), isBuy = s < 0, slip = 0.05, sz = fmtSz(Math.abs(s), x.sz);
    const o = [];
    if (tp) o.push({ a: x.a, b: isBuy, p: fmtPx(tp * (isBuy ? 1 + slip : 1 - slip), x.sz), s: sz, r: true, t: { trigger: { isMarket: true, triggerPx: fmtPx(tp, x.sz), tpsl: 'tp' } } });
    if (sl) o.push({ a: x.a, b: isBuy, p: fmtPx(sl * (isBuy ? 1 + slip : 1 - slip), x.sz), s: sz, r: true, t: { trigger: { isMarket: true, triggerPx: fmtPx(sl, x.sz), tpsl: 'sl' } } });
    if (!o.length) throw new Error('Enter a take profit or a stop loss price.');
    return orderErr(await ex.order({ orders: o, grouping: 'positionTpsl' }));
  },
  /* change price and size of a resting limit order */
  async modifyOrder(coin, oid, isBuy, price, size, reduceOnly) {
    await meta(); const x = assetOf(coin), ex = await agentExchange(true, SUB());
    return ex.modify({ oid, order: { a: x.a, b: isBuy, p: fmtPx(price, x.sz), s: fmtSz(size, x.sz), r: !!reduceOnly, t: { limit: { tif: 'Gtc' } } } });
  },
  async twap(coin, isBuy, size, minutes, randomize, reduceOnly) {
    await meta(); const x = assetOf(coin), ex = await agentExchange(true, SUB());
    const sz = fmtSz(size, x.sz);
    if (parseFloat(sz) <= 0) throw new Error('Size is below the minimum step for ' + coin);
    return ex.twapOrder({ twap: { a: x.a, b: isBuy, s: sz, r: !!reduceOnly, m: Math.round(minutes), t: !!randomize } });
  },
  async twapCancel(coin, twapId) { await meta(); const x = assetOf(coin), ex = await agentExchange(true, SUB()); return ex.twapCancel({ a: x.a, t: twapId }); },
  async twaps(user) {
    const h = await info.twapHistory({ user });
    const seen = {}, out = [];
    // newest status wins; only those still running
    h.slice().sort((a, b) => b.time - a.time).forEach((r) => { if (r.twapId == null || seen[r.twapId]) return; seen[r.twapId] = 1; if (r.status.status === 'activated') out.push(r); });
    return out;
  },
  /* n limit orders spread evenly between two prices, same size each */
  async scale(coin, isBuy, totalSize, from, to, n, postOnly, reduceOnly) {
    await meta(); const x = assetOf(coin), ex = await agentExchange(true, SUB());
    const each = fmtSz(totalSize / n, x.sz);
    if (parseFloat(each) <= 0) throw new Error('Each order is below the minimum step for ' + coin);
    const orders = [];
    for (let i = 0; i < n; i++) {
      const px = n === 1 ? from : from + (to - from) * i / (n - 1);
      orders.push({ a: x.a, b: isBuy, p: fmtPx(px, x.sz), s: each, r: !!reduceOnly, t: { limit: { tif: postOnly ? 'Alo' : 'Gtc' } } });
    }
    return orderErr(await ex.order({ orders, grouping: 'na' }));
  },
  async isolatedMargin(coin, isBuy, usdDelta) {
    await meta(); const x = assetOf(coin), ex = await agentExchange(true, SUB());
    return ex.updateIsolatedMargin({ asset: x.a, isBuy, ntli: Math.round(usdDelta * 1e6) });
  },
  /* withdrawals need the main wallet: the trading key can't move funds */
  /* spot: same order API, asset id 10000 + pair index */
  spotMarkets,
  async spotOrder(o) { // { coin, isBuy, size (base units), price?, type: 'market'|'limit', postOnly? }
    const x = await spotOf(o.coin), ex = await agentExchange(true, SUB());
    let px = o.price;
    if (o.type === 'market') { const mid = parseFloat((await info.allMids())[o.coin]); if (!mid) throw new Error('No price for this market right now.'); px = mid * (o.isBuy ? 1.02 : 0.98); }
    const sz = fmtSz(o.size, x.szDecimals);
    if (parseFloat(sz) <= 0) throw new Error('Size is below the minimum step for ' + x.base);
    const tif = o.type === 'market' ? 'FrontendMarket' : o.postOnly ? 'Alo' : 'Gtc';
    return orderErr(await ex.order({ orders: [{ a: x.a, b: o.isBuy, p: fmtSpotPx(px, x.szDecimals), s: sz, r: false, t: { limit: { tif } } }], grouping: 'na' }));
  },
  async spotCancel(coin, oid) { const x = await spotOf(coin), ex = await agentExchange(true, SUB()); return ex.cancel({ cancels: [{ a: x.a, o: oid }] }); },
  /* moving USDC between the perps and spot balances needs the main wallet, like withdrawals */
  async usdClassTransfer(amount, toPerp) {
    if (!W.address) throw new Error('Connect a wallet first.');
    const userEx = new ExchangeClient({ transport: http, wallet: await W.walletClient() });
    const sub = SUB();
    return userEx.usdClassTransfer({ amount: usdStr(amount) + (sub ? ' subaccount:' + sub : ''), toPerp });
  },
  /* history for the portfolio page. Hyperliquid returns these oldest first and caps each page,
     so ask again from just after the newest row until a page comes back short. */
  async history(kind, user, startTime) {
    const fn = { fills: (a) => info.userFillsByTime({ user, startTime: a }), funding: (a) => info.userFunding({ user, startTime: a }), ledger: (a) => info.userNonFundingLedgerUpdates({ user, startTime: a }) }[kind];
    let out = [], start = startTime;
    for (let i = 0; i < 25; i++) {
      const page = (await fn(start)) || [];
      out = out.concat(page);
      if (page.length < 500) break;
      start = Math.max(...page.map((x) => x.time)) + 1;
    }
    const seen = new Set();
    return out.filter((x) => { const k = (x.hash || '') + x.time + (x.tid || '') + (x.coin || '') + JSON.stringify(x.delta || ''); if (seen.has(k)) return false; seen.add(k); return true; }).sort((a, b) => b.time - a.time);
  },
  async spotState(user) { return info.spotClearinghouseState({ user }); },
  async vaultEquities(user) { return info.userVaultEquities({ user }); },
  /* sub-accounts */
  account() { return SUB(); },
  setAccount(addr) {
    if (!W.address) return;
    if (addr && !/^0x[0-9a-fA-F]{40}$/.test(addr)) return;
    SUBS[W.address.toLowerCase()] = addr ? addr.toLowerCase() : null;
    try { if (addr) localStorage.setItem(SUB_KEY(W.address), addr.toLowerCase()); else localStorage.removeItem(SUB_KEY(W.address)); } catch (e) {}
    window.dispatchEvent(new CustomEvent('hl-account', { detail: SUB() }));
  },
  async subAccounts(user) { return (await info.subAccounts({ user: user || W.address })) || []; },
  async createSubAccount(name) {
    const ex = await agentExchange(); const r = await ex.createSubAccount({ name });
    return r && r.response && r.response.data;
  },
  // USDC between the main perps account and a sub-account's perps account; free, signed by the trading key
  async subTransfer(sub, isDeposit, usd) {
    const ex = await agentExchange();
    return ex.subAccountTransfer({ subAccountUser: sub, isDeposit, usd: Math.floor(usd * 1e6) });
  },
  async withdraw(amount) {
    if (SUB()) throw new Error('Withdrawals go from the main account. Move the USDC there first.');
    if (!W.address) throw new Error('Connect a wallet first.');
    const userEx = new ExchangeClient({ transport: http, wallet: await W.walletClient() });
    return userEx.withdraw3({ destination: W.address, amount: usdStr(amount) });
  },
  async watchFills(user, fn) {
    return getSubs().userFills({ user }, (d) => { if (!d.isSnapshot) fn(d.fills || []); });
  },
  /* vaults: HLP and any other Hyperliquid vault, deposits come from the perps balance */
  async vault(addr, user) {
    const [d, eq] = await Promise.all([info.vaultDetails({ vaultAddress: addr, user: user || undefined }), user ? info.userVaultEquities({ user }) : Promise.resolve([])]);
    return { d, mine: (eq || []).find((x) => x.vaultAddress.toLowerCase() === addr.toLowerCase()) || null };
  },
  async vaultTransfer(addr, isDeposit, usd) {
    const ex = await agentExchange();
    return ex.vaultTransfer({ vaultAddress: addr, isDeposit, usd: Math.floor(usd * 1e6) });
  },
  /* referrals: Hyperliquid's own program */
  async referral(user) { return info.referral({ user }); },
  async setReferrer(code) { const ex = await agentExchange(); return ex.setReferrer({ code }); },
  async registerReferrer(code) { const ex = await agentExchange(); return ex.registerReferrer({ code }); },
  async claimRewards() { const ex = await agentExchange(); return ex.claimRewards(); },
  forgetAgent() { if (W.address) localStorage.removeItem(AGENT_KEY(W.address)); },
};
import './defi.js';
window.dispatchEvent(new Event('hwallet-ready'));
