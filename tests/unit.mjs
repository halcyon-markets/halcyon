// Unit tests for the arithmetic that decides what gets signed: amounts in token units,
// Hyperliquid price and size rounding, health factor after an action, CSV cells, revert
// reasons and the text cleaning. Run with: node --test tests/unit.mjs (no install needed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('..', import.meta.url);
const src = (f) => readFileSync(new URL(f, root), 'utf8');

// The app's helpers live inside one closure in the browser, so the tests lift the real
// function text out of the source files and run it here, rather than testing a copy.
function lift(file, names) {
  const s = src(file), out = [];
  for (const n of names) {
    const at = s.search(new RegExp('function ' + n + '\\s*\\('));
    assert.ok(at >= 0, n + ' not found in ' + file);
    let i = s.indexOf('{', at), depth = 0;
    for (; i < s.length; i++) { if (s[i] === '{') depth++; else if (s[i] === '}' && --depth === 0) break; }
    out.push(s.slice(at, i + 1));
  }
  return out.join('\n');
}
function load(parts) {
  const ctx = vm.createContext({ BigInt });
  vm.runInContext(parts.join('\n'), ctx);
  return ctx;
}

const A = load([
  lift('app/20-swap.js', ['toUnits', 'fromUnits']),
  lift('app/31-borrow.js', ['hfAfter']),
  lift('app/00-core.js', ['csvCell', 'csvRow', 'clean', 'safeUrl', 'isAddr']).replace('function clean', "var SAFE_CH = { '<': '\\u2039', '>': '\\u203a', '\"': '\\u201d', \"'\": '\\u2019', '`': '\\u02cb', '&': '\\uff06' };\nfunction clean"),
  lift('wallet/src/main.jsx', ['fmtPx', 'fmtSpotPx', 'fmtSz']),
]);

test('toUnits: decimal strings to token units, no float rounding', () => {
  assert.equal(A.toUnits('1', 18), 10n ** 18n);
  assert.equal(A.toUnits('0.1', 6), 100000n);
  assert.equal(A.toUnits('1,234.5', 6), 1234500000n);
  assert.equal(A.toUnits('.5', 6), 500000n);
  assert.equal(A.toUnits('0.1234567', 6), 123456n, 'extra decimals are cut, never rounded up');
  assert.equal(A.toUnits('123456789.123456789123456789', 18), 123456789123456789123456789n);
  for (const bad of ['', '.', 'abc', '1e5', '-1', '1.2.3']) assert.equal(A.toUnits(bad, 6), 0n, bad);
});

test('fromUnits: token units back to a number', () => {
  assert.equal(A.fromUnits(1500000n, 6), 1.5);
  assert.equal(A.fromUnits('1', 18), 1e-18);
  assert.equal(A.fromUnits(0n, 6), 0);
  assert.equal(A.fromUnits(10n ** 18n * 42n, 18), 42);
});

test('fmtPx: perps prices, 5 significant figures, at most 6 - szDecimals decimals', () => {
  assert.equal(A.fmtPx(3000, 4), '3000');
  assert.equal(A.fmtPx(97123.456, 5), '97123');
  assert.equal(A.fmtPx(1.234567, 2), '1.2346');
  assert.equal(A.fmtPx(0.000123456, 0), '0.000123');
  assert.equal(A.fmtPx(12.3456, 5), '12.3', 'szDecimals 5 leaves 1 decimal');
});

test('fmtSpotPx: spot prices, at most 8 - szDecimals decimals', () => {
  assert.equal(A.fmtSpotPx(0.0000123456, 2), '0.000012');
  assert.equal(A.fmtSpotPx(25.123456, 2), '25.123');
  assert.equal(A.fmtSpotPx(42, 2), '42');
});

test('fmtSz: sizes are floored to szDecimals, never rounded up past the balance', () => {
  assert.equal(A.fmtSz(1.23456, 3), '1.234');
  assert.equal(A.fmtSz(0.9999, 2), '0.99');
  assert.equal(A.fmtSz(5, 0), '5');
  assert.equal(A.fmtSz(0.0004, 3), '0');
});

const acc = { collateralUsd: 10000, liqThreshold: 80, ltv: 75, debtUsd: 4000 };
const usdc = { price: 1, ltv: 75, liqThreshold: 80 };
const noColl = { price: 1, ltv: 0, liqThreshold: 0 };

test('hfAfter: health factor after each action', () => {
  assert.equal(A.hfAfter(acc, usdc, 'supply', 0).hf, 2);
  assert.equal(A.hfAfter(acc, usdc, 'supply', 5000).hf, 3);
  assert.equal(A.hfAfter(acc, usdc, 'borrow', 4000).hf, 1);
  assert.equal(A.hfAfter(acc, usdc, 'withdraw', 5000).hf, 1);
  assert.equal(A.hfAfter(acc, usdc, 'repay', 4000).hf, Infinity, 'repaying everything leaves no debt');
  assert.equal(A.hfAfter(acc, usdc, 'repay', 9000).hf, Infinity, 'repaying more than owed is not negative debt');
  assert.equal(A.hfAfter(acc, noColl, 'supply', 5000).hf, 2, 'a non-collateral asset does not raise it');
  assert.equal(A.hfAfter(acc, usdc, 'withdraw', 20000).hf, 0, 'never negative');
  assert.equal(A.hfAfter({ collateralUsd: 0, liqThreshold: 0, ltv: 0, debtUsd: 0 }, usdc, 'supply', 0).hf, Infinity);
});

test('hfAfter: borrow limit use', () => {
  assert.equal(Math.round(A.hfAfter(acc, usdc, 'borrow', 0).used * 100) / 100, 53.33);
  assert.equal(A.hfAfter(acc, usdc, 'borrow', 3500).used, 100);
  assert.equal(A.hfAfter({ collateralUsd: 0, liqThreshold: 0, ltv: 0, debtUsd: 5 }, usdc, 'borrow', 0).used, 100);
});

test('CSV: quoting and formula injection', () => {
  assert.equal(A.csvRow(['a', 1.5, -2, null]), 'a,1.5,-2,');
  assert.equal(A.csvCell('x,y'), '"x,y"');
  assert.equal(A.csvCell('say "hi"'), '"say ""hi"""');
  assert.equal(A.csvCell('a\nb'), '"a\nb"');
  assert.equal(A.csvCell('=HYPERLINK("x")'), '"\'=HYPERLINK(""x"")"');
  assert.equal(A.csvCell('+1+1'), "'+1+1");
  assert.equal(A.csvCell('@SUM(A1)'), "'@SUM(A1)");
  assert.equal(A.csvCell('-cmd'), "'-cmd");
  assert.equal(A.csvCell('-12.5'), '-12.5', 'a negative number in text stays a number');
});

test('clean (app): markup from outside cannot survive', () => {
  for (const s of ['<img src=x onerror=alert(1)>', '"><script>alert(1)</script>', "' onmouseover='x", '`${x}`', '&lt;b&gt;']) {
    assert.doesNotMatch(A.clean(s), /[<>"'`&]/, s);
  }
  assert.equal(A.clean('USDC'), 'USDC');
  assert.equal(A.clean(null), '');
  assert.equal(A.safeUrl('https://x.io/a.png'), 'https://x.io/a.png');
  for (const u of ['javascript:alert(1)', 'http://x.io/a.png', 'https://x.io/a.png" onerror="x', 'data:image/png;base64,AA', 42]) assert.equal(A.safeUrl(u), '', String(u));
  assert.equal(A.isAddr('0x' + 'a'.repeat(40)), true);
  assert.equal(A.isAddr('0x' + 'a'.repeat(39) + '"'), false);
});

test('clean (wallet bundle): deep, keys included, wraps API clients', async () => {
  const { clean, cleaned } = await import(new URL('wallet/src/clean.js', root));
  const r = clean({ name: '<b>', list: [{ coin: 'a"b' }], n: 5, ok: true, nil: null, ['<k>']: 1 });
  assert.deepEqual(r, { name: '‹b›', list: [{ coin: 'a”b' }], n: 5, ok: true, nil: null, ['‹k›']: 1 });
  const api = cleaned({ async meta() { return { universe: [{ name: '<x>' }] }; }, sub(p, cb) { cb({ coin: "'" }); return { id: 1 }; }, v: 3 });
  assert.equal((await api.meta()).universe[0].name, '‹x›');
  let got; await api.sub({}, (d) => { got = d; });
  assert.equal(got.coin, '’');
  assert.equal(api.v, 3);
});

test('revertReason: Aave, HyperLend and ERC-20 reverts read as sentences', async () => {
  globalThis.window = {};
  const { revertReason } = await import(new URL('wallet/src/rpc.js', root));
  const errString = (msg) => {
    const hex = Buffer.from(msg).toString('hex');
    return '0x08c379a0' + '20'.padStart(64, '0') + msg.length.toString(16).padStart(64, '0') + hex.padEnd(Math.ceil(hex.length / 64) * 64, '0');
  };
  assert.equal(revertReason({ data: errString('35') }), 'the health factor would fall below 1');
  assert.equal(revertReason({ data: { data: errString('ERC20: transfer amount exceeds balance') } }), 'the wallet doesn’t hold enough of the token');
  assert.equal(revertReason({ data: errString('something else') }), 'something else');
  assert.equal(revertReason({ data: '0x6679996d' }), 'the health factor would fall below 1');
  assert.equal(revertReason({ data: '0xe450d38c' + '0'.repeat(192) }), 'the wallet doesn’t hold enough of the token');
  assert.equal(revertReason({ data: '0x4e487b71' + '11'.padStart(64, '0') }), 'arithmetic overflow');
  assert.equal(revertReason({ message: "execution reverted: '29'" }), 'the asset is frozen');
  assert.equal(revertReason({ message: 'timeout' }), '');
  assert.equal(revertReason(null), '');
});

test('lifiCheck: a LI.FI route is only sent if it does what was asked', () => {
  const ctx = load([lift('app/20-swap.js', ['lifiCheck'])]);
  ctx.NATIVE = '0x0000000000000000000000000000000000000000';
  const me = '0x2b804617c6f63c040377e95bb276811747006f4b', usdc = '0xaf88d065e77c8cC2239327C5EDb3A432268e5831', diamond = '0x1231DEB6f5749EF6cE6943a275A1D3E7486F4EaE';
  const want = { fromChain: 42161, toChain: 1337, fromToken: usdc, toToken: usdc, amount: 50000000n, from: me };
  const good = () => ({
    action: { fromChainId: 42161, toChainId: 1337, fromToken: { address: usdc }, toToken: { address: usdc }, fromAmount: '50000000', fromAddress: me, toAddress: me },
    estimate: { approvalAddress: diamond }, transactionRequest: { to: diamond, from: me, data: '0xabcdef', value: '0x0' },
  });
  ctx.lifiCheck(good(), want);
  const bad = (f, why) => { const q = good(); f(q); assert.throws(() => ctx.lifiCheck(q, want), new RegExp(why)); };
  bad((q) => { q.action.toAddress = '0x000000000000000000000000000000000000dEaD'; }, 'receiver');
  bad((q) => { q.action.fromAmount = '60000000'; }, 'amount');
  bad((q) => { q.action.toChainId = 42161; }, 'destination chain');
  bad((q) => { q.action.fromToken.address = '0x000000000000000000000000000000000000beef'; }, 'token sold');
  bad((q) => { q.action.toToken.address = '0x000000000000000000000000000000000000beef'; }, 'token bought');
  bad((q) => { q.estimate.approvalAddress = '0x000000000000000000000000000000000000beef'; }, 'spender');
  bad((q) => { q.transactionRequest.value = '0x1'; }, 'native value');
  bad((q) => { q.transactionRequest.from = '0x000000000000000000000000000000000000beef'; }, 'sender');
  bad((q) => { delete q.transactionRequest; }, 'incomplete');
  // selling the native coin: value may carry the amount, not more
  const nat = { ...want, fromToken: ctx.NATIVE, amount: 10n ** 18n };
  const n = good(); n.action.fromToken.address = ctx.NATIVE; n.action.fromAmount = String(10n ** 18n); delete n.estimate.approvalAddress; n.transactionRequest.value = '0x' + (10n ** 18n).toString(16);
  ctx.lifiCheck(n, nat);
  n.transactionRequest.value = '0x' + (2n * 10n ** 18n).toString(16);
  assert.throws(() => ctx.lifiCheck(n, nat), /native value/);
});
