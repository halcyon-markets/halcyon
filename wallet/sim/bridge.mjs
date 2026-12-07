// node sim/bridge.mjs: LI.FI deposits into Hyperliquid and swaps, built the way the app builds them
// (approve with the same calldata, then the quote's transactionRequest) and executed on live state.
import { holder, simulate } from './harness.mjs';

const LIFI = 'https://li.quest/v1';
const HL = { chain: 1337, usdc: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831' };
const pad = (a) => a.toLowerCase().replace(/^0x/, '').padStart(64, '0');
const NATIVE = '0x0000000000000000000000000000000000000000';
const CASES = [
  ['deposit Arbitrum USDC → Hyperliquid', 42161, '0xaf88d065e77c8cC2239327C5EDb3A432268e5831', 6, HL.chain, HL.usdc],
  ['deposit Base USDC → Hyperliquid', 8453, '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', 6, HL.chain, HL.usdc],
  ['deposit HyperEVM USDC → Hyperliquid', 999, '0xb88339CB7199b77E23DB6E890353E22632Ba630f', 6, HL.chain, HL.usdc],
  ['deposit Elysium USDCe → Hyperliquid', 99901, '0xb47c4C8F73F009CC0C0d3f92B388d13E293F0B65', 6, HL.chain, HL.usdc],
  ['swap Arbitrum USDC → ETH', 42161, '0xaf88d065e77c8cC2239327C5EDb3A432268e5831', 6, 42161, NATIVE],
  ['swap Elysium USDCe → HYPE', 99901, '0xb47c4C8F73F009CC0C0d3f92B388d13E293F0B65', 6, 99901, NATIVE],
  ['bridge Base USDC → Elysium USDCe', 8453, '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', 6, 99901, '0xb47c4C8F73F009CC0C0d3f92B388d13E293F0B65'],
];

let failed = 0;
for (const [name, from, tok, d, to, toTok] of CASES) {
  try {
    const amt = 25n * 10n ** BigInt(d);
    const who = await holder(from, tok, amt * 4n);
    const q = await (await fetch(LIFI + '/quote?fromChain=' + from + '&toChain=' + to + '&fromToken=' + tok + '&toToken=' + toTok + '&fromAmount=' + amt + '&fromAddress=' + who + '&slippage=0.005&integrator=halcyon')).json();
    if (!q.transactionRequest) throw new Error('no route: ' + (q.message || 'unknown'));
    const txs = [];
    if (q.estimate.approvalAddress) txs.push({ to: tok, data: '0x095ea7b3' + pad(q.estimate.approvalAddress) + amt.toString(16).padStart(64, '0') });
    const tx = q.transactionRequest;
    txs.push({ to: tx.to, data: tx.data, value: tx.value || '0x0' });
    const r = await simulate(from, who, txs), ok = r.every((x) => x.ok);
    if (!ok) failed++;
    const tools = (q.includedSteps || []).map((s) => s.tool).filter((t) => t !== 'feeCollection').join('+');
    console.log((ok ? 'ok   ' : 'FAIL ') + name.padEnd(38) + (tools + ', 25 in, ' + (Number(q.estimate.toAmount) / 10 ** q.action.toToken.decimals).toFixed(4) + ' ' + q.action.toToken.symbol + ' out').padEnd(48) + r.map((x) => x.ok ? x.gas : x.err).join(', '));
  } catch (e) { failed++; console.log('FAIL ' + name.padEnd(38) + e.message); }
}
console.log(failed ? failed + ' failed' : 'all routes ran');
process.exit(failed ? 1 : 0);
