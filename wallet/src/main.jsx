/* Halcyon wallet + Hyperliquid bridge.
   Exposes window.HWallet (connect via Privy, or an injected wallet when no Privy App ID is set)
   and window.HL (Hyperliquid info, websocket and signed trading through an approved agent key). */
import { createWalletClient, custom } from 'viem';
import { arbitrum, mainnet, base, optimism } from 'viem/chains';
import { generatePrivateKey, privateKeyToAccount } from 'viem/accounts';
import { HttpTransport, WebSocketTransport, InfoClient, SubscriptionClient, ExchangeClient } from '@nktkas/hyperliquid';

const CFG = window.HALCYON_CONFIG || {};
const APP_ID = (CFG.privyAppId || '').trim();
const HAS_PRIVY = APP_ID && !/YOUR_PRIVY_APP_ID/i.test(APP_ID);

/* ------------------------------------------------------------------ wallet state */
const listeners = new Set();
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
      const ch = { 1: mainnet, 42161: arbitrum, 8453: base, 10: optimism }[id];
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
    if (tx.gasLimit) params.gas = '0x' + BigInt(tx.gasLimit).toString(16);
    return await W.provider().request({ method: 'eth_sendTransaction', params: [params] });
  },
  async waitTx(hash, rpc) {
    // poll the wallet provider for the receipt
    for (let i = 0; i < 180; i++) {
      const r = await W.provider().request({ method: 'eth_getTransactionReceipt', params: [hash] }).catch(() => null);
      if (r) { if (r.status === '0x0') throw new Error('Transaction reverted'); return r; }
      await new Promise((s) => setTimeout(s, 2000));
    }
    throw new Error('Timed out waiting for confirmation');
  },
  async rpc(method, params) { return await W.provider().request({ method, params }); },
};
window.HWallet = W;

if (!HAS_PRIVY && window.ethereum) {
  // restore an already authorised injected wallet silently
  window.ethereum.request({ method: 'eth_accounts' }).then((a) => {
    if (a && a[0]) { W._provider = window.ethereum; W.address = a[0]; W.label = 'Browser wallet'; W._emit(); }
  }).catch(() => {});
  window.ethereum.on && window.ethereum.on('accountsChanged', (a) => { W.address = (a && a[0]) || null; W._provider = W.address ? window.ethereum : null; W._emit(); });
}

if (HAS_PRIVY) import('./privy.jsx').then((m) => m.mount(W, APP_ID, CFG)).catch((e) => { console.error('Privy failed to load', e); W.ready = false; W._emit(); });

/* ------------------------------------------------------------------ Hyperliquid */
const http = new HttpTransport();
const info = new InfoClient({ transport: http });
let subs = null;
function getSubs() { if (!subs) subs = new SubscriptionClient({ transport: new WebSocketTransport() }); return subs; }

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
function fmtSz(sz, szDec) { const f = Math.pow(10, szDec); return (Math.floor(sz * f) / f).toFixed(szDec).replace(/\.?0+$/, '') || '0'; }

const AGENT_KEY = (u) => 'halcyon.hl.agent.' + u.toLowerCase();
async function agentExchange(approveIfNeeded = true) {
  if (!W.address) throw new Error('Connect a wallet first.');
  let rec = null;
  try { rec = JSON.parse(localStorage.getItem(AGENT_KEY(W.address)) || 'null'); } catch (e) {}
  if (rec && rec.pk) {
    const acc = privateKeyToAccount(rec.pk);
    // check it is still approved on Hyperliquid
    const agents = await info.extraAgents({ user: W.address }).catch(() => []);
    const ok = agents.some((x) => x.address.toLowerCase() === acc.address.toLowerCase() && (!x.validUntil || x.validUntil > Date.now()));
    if (ok) return new ExchangeClient({ transport: http, wallet: acc });
  }
  if (!approveIfNeeded) return null;
  const pk = generatePrivateKey(), acc = privateKeyToAccount(pk);
  const userEx = new ExchangeClient({ transport: http, wallet: await W.walletClient() });
  await userEx.approveAgent({ agentAddress: acc.address, agentName: 'Halcyon' });
  localStorage.setItem(AGENT_KEY(W.address), JSON.stringify({ pk, at: Date.now() }));
  return new ExchangeClient({ transport: http, wallet: acc });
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
    await meta(); const x = assetOf(coin), ex = await agentExchange();
    return ex.updateLeverage({ asset: x.a, isCross: cross, leverage: Math.min(lev, x.maxLev) });
  },
  /* o: { coin, isBuy, size (in coin), price?, type: 'market'|'limit'|'stop', trigger?, reduceOnly?, tp?, sl?, slippage? } */
  async placeOrder(o) {
    await meta(); const x = assetOf(o.coin), ex = await agentExchange();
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
  async cancel(coin, oid) { await meta(); const x = assetOf(coin), ex = await agentExchange(); return ex.cancel({ cancels: [{ a: x.a, o: oid }] }); },
  async closePosition(coin, szi) {
    const s = parseFloat(szi); if (!s) return;
    return window.HL.placeOrder({ coin, isBuy: s < 0, size: Math.abs(s), type: 'market', reduceOnly: true, slippage: 0.02 });
  },
  forgetAgent() { if (W.address) localStorage.removeItem(AGENT_KEY(W.address)); },
};
window.dispatchEvent(new Event('hwallet-ready'));
