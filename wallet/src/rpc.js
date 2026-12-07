/* Public RPCs fail now and then: rate limits, a node behind, an outage.
   Every read goes through call(): it tries the endpoints for that chain in order,
   gives each a few seconds, and starts with whichever answered last time. */
const CFG = (window.HALCYON_CONFIG || {}).rpcs || {};
const DEFAULT = {
  42161: ['https://arb1.arbitrum.io/rpc', 'https://arbitrum-one-rpc.publicnode.com'],
  8453: ['https://mainnet.base.org', 'https://base-rpc.publicnode.com'],
  1: ['https://ethereum-rpc.publicnode.com', 'https://eth.drpc.org'],
  10: ['https://mainnet.optimism.io', 'https://optimism-rpc.publicnode.com'],
  999: ['https://rpc.hyperliquid.xyz/evm', 'https://rpc.hypurrscan.io'],
  99901: ['https://rpc.elysium.kinetiq.xyz'],
};
export function urls(id) { return (CFG[id] && CFG[id].length ? CFG[id] : DEFAULT[id]) || []; }
const best = {};
const TIMEOUT = 8000;

// errors that mean "the node is fine, the call itself failed": no point asking another node
export function isCallError(e) {
  return !!(e && (e.rpc || /revert|execution|insufficient funds|nonce|gas required exceeds/i.test(e.message || '')));
}

async function once(url, body) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), TIMEOUT);
  try {
    const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body, signal: ac.signal });
    if (r.status === 429 || r.status >= 500) throw new Error('RPC ' + r.status);
    const j = await r.json();
    if (j.error) {
      const e = new Error(j.error.message || 'RPC error'); e.code = j.error.code; e.data = j.error.data;
      // rate limits and "header not found" come back as JSON-RPC errors too: those are the node's fault
      if (!/rate|limit|too many|header not found|unavailable|timeout|capacity/i.test(e.message)) e.rpc = 1;
      throw e;
    }
    return j.result;
  } finally { clearTimeout(t); }
}

export async function call(chainId, method, params) {
  const list = urls(chainId);
  if (!list.length) throw new Error('No RPC for chain ' + chainId);
  const start = best[chainId] || 0, body = JSON.stringify({ jsonrpc: '2.0', id: 1, method, params: params || [] });
  let last;
  for (let k = 0; k < list.length; k++) {
    const i = (start + k) % list.length;
    try { const r = await once(list[i], body); best[chainId] = i; return r; }
    catch (e) { if (e.rpc) throw e; last = e; }
  }
  throw new Error('Could not reach ' + (CHAIN_NAMES[chainId] || 'the network') + '. ' + ((last && last.message) || ''));
}
const CHAIN_NAMES = { 42161: 'Arbitrum', 8453: 'Base', 1: 'Ethereum', 10: 'Optimism', 999: 'HyperEVM', 99901: 'Elysium' };

/* ---------- simulate before signing ---------- */
const PANIC = { 0x01: 'assertion failed', 0x11: 'arithmetic overflow', 0x12: 'division by zero', 0x32: 'array out of bounds' };
// Aave v3 error codes (Errors.sol) that people actually hit
const AAVE = {
  '26': 'the amount is zero', '27': 'not enough to withdraw', '28': 'the asset is not active', '29': 'the asset is frozen', '30': 'the asset is paused',
  '31': 'borrowing is disabled for this asset', '33': 'there is no collateral in the account', '34': 'the collateral can’t cover this loan',
  '35': 'the health factor would fall below 1', '36': 'this asset can’t be borrowed against itself', '39': 'there is no debt to repay',
  '43': 'there is no collateral balance', '45': 'that would reduce collateral too far', '50': 'the supply cap is reached', '51': 'the borrow cap is reached',
  '57': 'this asset can only be supplied in isolation mode', '58': 'the asset’s debt ceiling is reached',
};
// newer Aave (and HyperLend) revert with custom errors; these are their selectors
const CUSTOM = {
  '0xe43ec917': 'there is no collateral in the account', '0x6679996d': 'the health factor would fall below 1',
  '0x911ceb81': 'the collateral can\u2019t cover this loan', '0x47bc4b2c': 'not enough to withdraw',
  '0xf0788fb2': 'there is no debt to repay', '0x2c5211c6': 'the amount is not valid', '0x90cd6f24': 'the asset is not active',
  '0x6d305815': 'the asset is frozen', '0xd37f5f1c': 'the asset is paused', '0x53587745': 'borrowing is disabled for this asset',
  '0xf58f733a': 'the supply cap is reached', '0x77a6a896': 'the borrow cap is reached', '0xe24734c2': 'the asset\u2019s debt ceiling is reached',
  '0xc27f9abe': 'this asset can only be borrowed on its own', '0x30d1eeb9': 'this asset can\u2019t be borrowed in isolation mode',
  '0x5fe10377': 'there is nothing to withdraw', '0x5b263df7': 'that would leave the account under its loan-to-value',
  '0x56cf8a0a': 'this asset can\u2019t be borrowed against itself', '0x91037009': 'borrowing is paused for a moment by the price sentinel',
  '0x0cafc072': 'this asset can\u2019t be collateral in your current mode', '0x57db5bba': 'this asset can\u2019t be borrowed in your e-mode category',
  '0xe450d38c': 'the wallet doesn\u2019t hold enough of the token', '0xfb8f41b2': 'the approval is too small',
};
function hexToUtf8(h) { try { return new TextDecoder().decode(new Uint8Array(h.match(/../g).map((x) => parseInt(x, 16)))); } catch (e) { return ''; } }
export function revertReason(e) {
  let d = e && e.data; if (d && typeof d === 'object') d = d.data || d.result;
  if (typeof d === 'string' && d.startsWith('0x08c379a0') && d.length >= 138) {
    const len = parseInt(d.slice(74, 138), 16), msg = hexToUtf8(d.slice(138, 138 + len * 2)).replace(/\0/g, '');
    return AAVE[msg] || (/exceeds balance/i.test(msg) ? 'the wallet doesn\u2019t hold enough of the token' : /allowance/i.test(msg) ? 'the approval is too small' : msg);
  }
  if (typeof d === 'string' && CUSTOM[d.slice(0, 10)]) return CUSTOM[d.slice(0, 10)];
  if (typeof d === 'string' && d.startsWith('0x4e487b71')) return PANIC[parseInt(d.slice(-2), 16)] || 'the contract panicked';
  const m = /reverted(?: with reason string)?:?\s*'?([^']*)'?/i.exec((e && e.message) || '');
  if (m && m[1]) return AAVE[m[1].trim()] || m[1].trim();
  return '';
}

// Ask a public node whether the transaction would go through. Returns the gas estimate.
// A node can be a block behind a just-confirmed approval, so a revert is retried before it counts.
export async function simulate(chainId, tx) {
  const p = { from: tx.from, to: tx.to, data: tx.data || '0x' };
  if (tx.value && BigInt(tx.value) > 0n) p.value = '0x' + BigInt(tx.value).toString(16);
  let err;
  for (let i = 0; i < 3; i++) {
    try { return BigInt(await call(chainId, 'eth_estimateGas', [p])); }
    catch (e) {
      if (!isCallError(e)) return null; // the node is the problem, not the transaction: let the wallet decide
      err = e; await new Promise((r) => setTimeout(r, 1500));
    }
  }
  const why = revertReason(err);
  if (/insufficient funds/i.test(err.message || '')) throw Object.assign(new Error('Not enough ' + (chainId === 999 || chainId === 99901 ? 'HYPE' : 'ETH') + ' to pay for gas.'), { simulated: 1 });
  throw Object.assign(new Error('This transaction would fail' + (why ? ': ' + why : '') + '. Nothing was sent.'), { simulated: 1 });
}

window.HRpc = { call, urls, simulate, revertReason };
