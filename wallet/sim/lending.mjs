// node sim/lending.mjs: every lending action Halcyon offers, built by the real HAave code and
// executed in order on live state (eth_simulateV1). No keys, no signatures, nothing is sent.
import { holder, useAddress, take, simulate } from './harness.mjs';

const A = window.HAave;
let failed = 0;

async function flow(chain, stable, nat) {
  const mk = await A.markets(chain);
  const usd = mk.find((m) => m.s === stable), eth = mk.find((m) => m.s === nat);
  const who = await holder(chain, usd.a, 10n ** BigInt(usd.d) * 5000n);
  useAddress(who);
  const U = 10n ** BigInt(usd.d), E = 10n ** 18n;
  const steps = [];
  const step = async (name, fn) => { await fn(); steps.push([name, take()]); };
  await step('supply ' + stable, () => A.supply(chain, usd, 2000n * U));
  await step('supply ' + nat + ' (native)', () => A.supply(chain, eth, E));
  await step('borrow ' + stable, () => A.borrow(chain, usd, 100n * U));
  await step('borrow ' + nat + ' (native)', () => A.borrow(chain, eth, E / 100n));
  await step('repay ' + stable + ' max', () => A.repay(chain, usd, 'max', 100n * U));
  await step('repay ' + nat + ' max (native)', () => A.repay(chain, eth, 'max', E / 100n));
  await step('collateral off ' + nat, () => A.setCollateral(chain, eth, false));
  await step('withdraw ' + stable + ' max', () => A.withdraw(chain, usd, 'max', 2000n * U));
  await step('withdraw ' + nat + ' max (native)', () => A.withdraw(chain, eth, 'max', E));
  const res = await simulate(chain, who, steps.flatMap((s) => s[1]));
  let k = 0;
  console.log('\n' + A.chains[chain].proto + ' on ' + A.chains[chain].name + ', as ' + who);
  for (const [name, txs] of steps) {
    const r = res.slice(k, k += txs.length), ok = r.every((x) => x.ok);
    if (!ok) failed++;
    console.log((ok ? '  ok   ' : '  FAIL ') + name.padEnd(30) + r.map((x) => x.sel + (x.ok ? ' ' + x.gas : ' ' + x.err)).join(', '));
  }
}

for (const [c, s, n] of [[42161, 'USDC', 'ETH'], [8453, 'USDC', 'ETH'], [999, 'USDC', 'HYPE']]) {
  try { await flow(c, s, n); } catch (e) { failed++; console.log('\n' + c + ' error: ' + e.message); }
}
console.log(failed ? '\n' + failed + ' failed' : '\nall lending actions ran');
process.exit(failed ? 1 : 0);
