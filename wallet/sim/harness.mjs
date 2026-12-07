// Runs Halcyon's real defi.js against live chain state with eth_simulateV1.
// A stub wallet records every transaction the app would ask the user to sign;
// the recorded batch is then executed in order on top of the latest block.
globalThis.window = globalThis;
const recorded = [];
window.HWallet = {
  address: null,
  async switchChain() {},
  async sendTx(tx) { recorded.push(tx); return '0x' + String(recorded.length).padStart(64, '0'); },
  async waitTx() { return { status: 'success' }; },
};
await import('/home/user/halcyon/wallet/src/defi.js');
import { createPublicClient, http, parseAbiItem, decodeErrorResult, parseAbi, formatUnits } from 'viem';

const RPC = { 42161: 'https://arbitrum-one-rpc.publicnode.com', 8453: 'https://base-rpc.publicnode.com', 999: 'https://hyperliquid.drpc.org', 99901: 'https://rpc.elysium.kinetiq.xyz', 1: 'https://ethereum-rpc.publicnode.com' };
// some nodes cap getLogs ranges hard; these answer wider ones
const LOGS = { 42161: 'https://arb1.arbitrum.io/rpc', 999: 'https://rpc.hyperliquid.xyz/evm' };
const ERC20 = parseAbi(['function balanceOf(address) view returns (uint256)']);
const pcs = {};
const pc = (id) => (pcs[id] ||= createPublicClient({ transport: http(RPC[id], { timeout: 30000 }) }));

async function rpc(id, method, params) {
  const r = await fetch(RPC[id], { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) });
  const j = await r.json(); if (j.error) throw new Error(method + ': ' + JSON.stringify(j.error).slice(0, 300)); return j.result;
}

// an address without code that holds plenty of `token`, found from recent transfers
export async function holder(id, token, min) {
  const p = pc(id), lp = LOGS[id] ? createPublicClient({ transport: http(LOGS[id], { timeout: 30000 }) }) : p, head = await lp.getBlockNumber();
  const ev = parseAbiItem('event Transfer(address indexed from, address indexed to, uint256 value)');
  let logs = [];
  for (const span of [5000n, 1000n, 200n, 50n]) { try { logs = await lp.getLogs({ address: token, event: ev, fromBlock: head - span, toBlock: head }); if (logs.length) break; } catch (e) {} }
  const seen = [...new Set(logs.map((l) => l.args.to))].slice(-400);
  let best = null;
  for (const a of seen) {
    const b = await p.readContract({ address: token, abi: ERC20, functionName: 'balanceOf', args: [a] });
    if (b < min) continue;
    const code = await p.getCode({ address: a });
    if (code && code !== '0x') continue;
    if (!best || b > best.b) best = { a, b };
    if (best && best.b > min * 10n) break;
  }
  if (!best) throw new Error('no holder for ' + token + ' on ' + id);
  return best.a;
}

export function useAddress(a) { window.HWallet.address = a; }
export function take() { return recorded.splice(0); }

// run txs in order from `from`, with 1000 native coins added for gas and value
export async function simulate(id, from, txs) {
  const calls = txs.map((t) => ({ from, to: t.to, data: t.data || '0x', value: t.value ? '0x' + BigInt(t.value).toString(16) : '0x0' }));
  const res = await rpc(id, 'eth_simulateV1', [{ blockStateCalls: [{ stateOverrides: { [from]: { balance: '0x' + (10n ** 21n).toString(16) } }, calls }], validation: false }, 'latest']);
  return res[0].calls.map((c, i) => ({ to: calls[i].to, sel: calls[i].data.slice(0, 10), ok: c.status === '0x1', gas: parseInt(c.gasUsed, 16), err: c.status === '0x1' ? '' : (c.error && c.error.message) || c.returnData }));
}
export { rpc, pc, formatUnits };
