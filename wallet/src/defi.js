/* Borrow, Earn and OTC run on existing audited protocols; Halcyon deploys no contracts.
   Aave v3 (Arbitrum, Base) for lending and borrowing, CoW Protocol for OTC-style limit orders.
   Addresses come from bgd-labs/aave-address-book and were checked on-chain
   (PoolAddressesProvider.getPool, GPv2Settlement.vaultRelayer). */
import { createPublicClient, http, fallback, encodeFunctionData, parseAbi, maxUint256, keccak256, toHex } from 'viem';
import { urls } from './rpc.js';
import { clean } from './clean.js';
import { elysium } from './chains.js';
import { arbitrum, base, mainnet } from 'viem/chains';

// main.jsx sets window.HWallet; imports run first, so look it up on use
const hw = () => window.HWallet;

const hyperevm = { id: 999, name: 'HyperEVM', nativeCurrency: { name: 'HYPE', symbol: 'HYPE', decimals: 18 }, rpcUrls: { default: { http: urls(999) } }, contracts: { multicall3: { address: '0xcA11bde05977b3631167028862bE2a173976CA11' } } };
const VCHAIN = { 42161: arbitrum, 8453: base, 1: mainnet, 999: hyperevm, 99901: elysium };
const clients = {};
function pc(id) {
  if (!clients[id]) clients[id] = createPublicClient({ chain: VCHAIN[id], transport: fallback(urls(id).map((u) => http(u, { timeout: 8000, retryCount: 1 }))), batch: { multicall: true } });
  return clients[id];
}

const ERC20 = parseAbi([
  'function balanceOf(address) view returns (uint256)',
  'function allowance(address,address) view returns (uint256)',
  'function approve(address,uint256) returns (bool)',
  'function totalSupply() view returns (uint256)',
]);
const WETH_ABI = parseAbi(['function deposit() payable', 'function withdraw(uint256)']);
// Aave's WrappedTokenGatewayV3: lets ETH (or HYPE on HyperLend) go in and out of the pool unwrapped
const GW_ABI = parseAbi([
  'function depositETH(address pool, address onBehalfOf, uint16 referralCode) payable',
  'function withdrawETH(address pool, uint256 amount, address to)',
  // Aave v3.2 dropped stable rates, and the deployed gateways dropped the rate-mode argument with them
  'function repayETH(address pool, uint256 amount, address onBehalfOf) payable',
  'function borrowETH(address pool, uint256 amount, uint16 referralCode)',
]);
const DEBT_ABI = parseAbi(['function approveDelegation(address delegatee, uint256 amount)', 'function borrowAllowance(address fromUser, address toUser) view returns (uint256)']);

async function approveIfShort(chainId, token, spender, need) {
  const have = await pc(chainId).readContract({ address: token, abi: ERC20, functionName: 'allowance', args: [hw().address, spender] });
  if (have >= need) return;
  const h = await hw().sendTx({ chainId, to: token, data: encodeFunctionData({ abi: ERC20, functionName: 'approve', args: [spender, need] }) });
  await hw().waitTx(h, chainId);
}
async function send(chainId, to, data, value) {
  const h = await hw().sendTx({ chainId, to, data, value });
  await hw().waitTx(h, chainId);
  return h;
}

/* ------------------------------------------------------------------ Aave v3 */
const POOL_ABI = parseAbi([
  'function getReserveData(address asset) view returns ((uint256 configuration, uint128 liquidityIndex, uint128 currentLiquidityRate, uint128 variableBorrowIndex, uint128 currentVariableBorrowRate, uint128 currentStableBorrowRate, uint40 lastUpdateTimestamp, uint16 id, address aTokenAddress, address stableDebtTokenAddress, address variableDebtTokenAddress, address interestRateStrategyAddress, uint128 accruedToTreasury, uint128 unbacked, uint128 isolationModeTotalDebt))',
  'function getUserAccountData(address user) view returns (uint256 totalCollateralBase, uint256 totalDebtBase, uint256 availableBorrowsBase, uint256 currentLiquidationThreshold, uint256 ltv, uint256 healthFactor)',
  'function supply(address asset, uint256 amount, address onBehalfOf, uint16 referralCode)',
  'function withdraw(address asset, uint256 amount, address to) returns (uint256)',
  'function borrow(address asset, uint256 amount, uint256 interestRateMode, uint16 referralCode, address onBehalfOf)',
  'function repay(address asset, uint256 amount, uint256 interestRateMode, address onBehalfOf) returns (uint256)',
  'function setUserUseReserveAsCollateral(address asset, bool useAsCollateral)',
  'function getUserConfiguration(address user) view returns ((uint256 data))',
  'function getReservesList() view returns (address[])',
]);
const ORACLE_ABI = parseAbi(['function getAssetPrice(address asset) view returns (uint256)']);

const AAVE = {
  42161: {
    name: 'Arbitrum', proto: 'Aave v3', pool: '0x794a61358D6845594F94dc1DB02A252b5b4814aD', oracle: '0xb56c2F0B653B2e0b10C9b928C8580Ac5Df02C7C7', gateway: '0x5283BEcEd7ADF6D003225C13896E536f2D4264FF',
    assets: [
      { s: 'ETH', a: '0x82aF49447D8a07e3bd95BD0d56f35241523fBab1', d: 18, native: 1 },
      { s: 'USDC', a: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831', d: 6 },
      { s: 'WETH', a: '0x82aF49447D8a07e3bd95BD0d56f35241523fBab1', d: 18, weth: 1 },
      { s: 'wstETH', a: '0x5979D7b546E38E414F7E9822514be443A4800529', d: 18 },
      { s: 'weETH', a: '0x35751007a407ca6FEFfE80b3cB397736D2cf4dbe', d: 18 },
      { s: 'WBTC', a: '0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f', d: 8 },
      { s: 'ARB', a: '0x912CE59144191C1204E64559FE8253a0e49E6548', d: 18 },
    ],
  },
  8453: {
    name: 'Base', proto: 'Aave v3', pool: '0xA238Dd80C259a72e81d7e4664a9801593F98d1c5', oracle: '0x2Cc0Fc26eD4563A5ce5e8bdcfe1A2878676Ae156', gateway: '0xa0d9C1E9E48Ca30c8d8C3B5D69FF5dc1f6DFfC24',
    assets: [
      { s: 'ETH', a: '0x4200000000000000000000000000000000000006', d: 18, native: 1 },
      { s: 'USDC', a: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', d: 6 },
      { s: 'WETH', a: '0x4200000000000000000000000000000000000006', d: 18, weth: 1 },
      { s: 'cbBTC', a: '0xcbB7C0000aB88B473b1f5aFd9ef808440eed33Bf', d: 8 },
      { s: 'wstETH', a: '0xc1CBa3fCea344f92D9239c08C0568f6F2F0ee452', d: 18 },
      { s: 'weETH', a: '0x04C0599Ae5A44757c0af6F9eC3b93da8976c150A', d: 18 },
      { s: 'cbETH', a: '0x2Ae3F1Ec7F1F5012CFEab0185bfc7aa3cf0DEc22', d: 18 },
    ],
  },
  /* HyperLend: an Aave v3 fork on HyperEVM, the place to borrow against HYPE.
     Addresses from docs.hyperlend.finance, checked with PoolAddressesProvider.getPool/getPriceOracle
     and the gateway's getWETHAddress (WHYPE). */
  999: {
    name: 'HyperEVM', proto: 'HyperLend', pool: '0x00A89d7a5A02160f20150EbEA7a2b5E4879A1A8b', oracle: '0xC9Fb4fbE842d57EAc1dF3e641a281827493A630e', gateway: '0x49558c794ea2aC8974C9F27886DDfAa951E99171',
    assets: [
      { s: 'HYPE', a: '0x5555555555555555555555555555555555555555', d: 18, native: 1 },
      { s: 'USDC', a: '0xb88339CB7199b77E23DB6E890353E22632Ba630f', d: 6 },
      { s: 'USDT0', a: '0xB8CE59FC3717ada4C02eaDF9682A9e934F625ebb', d: 6 },
      { s: 'WHYPE', a: '0x5555555555555555555555555555555555555555', d: 18, weth: 1 },
      { s: 'kHYPE', a: '0xfD739d4e423301CE9385c1fb8850539D657C296D', d: 18 },
      { s: 'wstHYPE', a: '0x94e8396e0869c9F2200760aF0621aFd240E1CF38', d: 18 },
      { s: 'beHYPE', a: '0xd8FC8F0b03eBA61F64D08B0bef69d80916E5DdA9', d: 18 },
      { s: 'UBTC', a: '0x9FDBdA0A5e284c32744D2f17Ee5c74B284993463', d: 8 },
      { s: 'UETH', a: '0xBe6727B535545C67d5cAa73dEa54865B92CF7907', d: 18 },
      { s: 'USDe', a: '0x5d3a1Ff2b6BAb83b63cd9AD0787074081a52ef34', d: 18 },
    ],
  },
  /* HyperLend on Elysium. The pool is deployed but has no reserves yet, so the asset list is read
     from the pool itself (getReservesList, then each token's symbol and decimals): markets show up
     here as soon as HyperLend lists them. Plain ERC-20s only; no native HYPE gateway is used. */
  99901: {
    name: 'Elysium', proto: 'HyperLend', hl: 'elysium', pool: '0xdd254b2EBabd203684F04F085cA147A038BCB025', oracle: '0xF6A149B4D9e120BDD21E20d2Cb42185c1A6C531F',
    assets: [], dyn: true,
  },
};
/* fill c.assets from the pool for chains marked dyn, at most once every 10 minutes */
async function ensureAssets(chainId) {
  const c = AAVE[chainId]; if (!c || !c.dyn) return c;
  if (c.at && Date.now() - c.at < 600000) return c;
  const p = pc(chainId);
  const list = await p.readContract({ address: c.pool, abi: POOL_ABI, functionName: 'getReservesList' });
  const meta = await Promise.all(list.map((a) => Promise.all([
    p.readContract({ address: a, abi: TOK_META, functionName: 'symbol' }),
    p.readContract({ address: a, abi: TOK_META, functionName: 'decimals' }),
  ])));
  c.assets = list.map((a, i) => ({ s: clean(String(meta[i][0])).replace(/[^A-Za-z0-9.\-]/g, '').slice(0, 16) || a.slice(0, 8), a, d: Number(meta[i][1]) }));
  c.at = Date.now();
  return c;
}
Object.keys(AAVE).forEach((k) => { AAVE[k].id = +k; });
const SECS = 31536000;
const apy = (ray) => { const apr = Number(ray) / 1e27; return (Math.pow(1 + apr / SECS, SECS) - 1) * 100; };
const bit = (cfg, n) => ((cfg >> BigInt(n)) & 1n) === 1n;
const units = (v, d) => Number(v) / Math.pow(10, d);

/* HyperLend keeps its own index of pool events, the one its app reads; amounts are raw, so
   decimals and symbols come from our asset list, or from the token contract for anything else */
const TOK_META = parseAbi(['function decimals() view returns (uint8)', 'function symbol() view returns (string)']);
async function hyperlendHistory(c, user, since) {
  const r = await fetch('https://api.hyperlend.finance/data/user/transactionHistory?chain=' + (c.hl || 'hyperEvm') + '&address=' + user + '&limit=1000&skip=0');
  if (!r.ok) throw new Error('HyperLend API ' + r.status);
  const j = clean(await r.json()), rows = (j && j.data) || [];
  const known = {}; c.assets.forEach((x) => { if (!x.native) known[x.a.toLowerCase()] = { s: x.weth ? 'HYPE' : x.s, d: x.d }; });
  const meta = async (a) => {
    a = String(a || '').toLowerCase(); if (known[a]) return known[a];
    if (!/^0x[0-9a-f]{40}$/.test(a)) return { s: '?', d: 18 };
    try { const p = pc(c.id); const [d, s] = await Promise.all([p.readContract({ address: a, abi: TOK_META, functionName: 'decimals' }), p.readContract({ address: a, abi: TOK_META, functionName: 'symbol' })]); known[a] = { s: clean(String(s)).slice(0, 20), d: Number(d) }; }
    catch (e) { known[a] = { s: a.slice(0, 6) + '…' + a.slice(-4), d: 18 }; }
    return known[a];
  };
  const NAME = { Supply: 'Supply', Withdraw: 'Withdraw', Borrow: 'Borrow', Repay: 'Repay', LiquidationCall: 'Liquidated: debt repaid', ReserveUsedAsCollateralEnabled: 'Collateral on', ReserveUsedAsCollateralDisabled: 'Collateral off' };
  const out = [];
  for (const x of rows) {
    const time = (+x.timestamp || 0) * 1000; if (time < since || !NAME[x.event]) continue;
    const d = x.data || {}, liq = x.event === 'LiquidationCall', m = await meta(liq ? d.debtAsset : d.reserve);
    let amt = ''; try { const raw = liq ? d.debtToCover : d.amount; if (raw != null) amt = Number(BigInt(raw)) / 10 ** m.d; } catch (e) {}
    out.push({ time, chain: c.name, proto: c.proto, action: NAME[x.event], asset: m.s, amount: amt, usd: '', hash: x.txHash });
  }
  return out;
}

window.HAave = {
  chains: AAVE,
  /* rates, sizes, prices and risk parameters, straight from the Pool */
  async markets(chainId) {
    const c = await ensureAssets(chainId), p = pc(chainId);
    if (!c.assets.length) return [];
    const rd = await Promise.all(c.assets.map((x) => p.readContract({ address: c.pool, abi: POOL_ABI, functionName: 'getReserveData', args: [x.a] })));
    const px = await Promise.all(c.assets.map((x) => p.readContract({ address: c.oracle, abi: ORACLE_ABI, functionName: 'getAssetPrice', args: [x.a] })));
    const sup = await Promise.all(rd.map((r) => p.readContract({ address: r.aTokenAddress, abi: ERC20, functionName: 'totalSupply' })));
    const bor = await Promise.all(rd.map((r) => p.readContract({ address: r.variableDebtTokenAddress, abi: ERC20, functionName: 'totalSupply' })));
    return c.assets.map((x, i) => {
      const cfg = rd[i].configuration, price = Number(px[i]) / 1e8;
      return {
        ...x, price, id: Number(rd[i].id), aToken: rd[i].aTokenAddress, vToken: rd[i].variableDebtTokenAddress,
        supplyApy: apy(rd[i].currentLiquidityRate), borrowApy: apy(rd[i].currentVariableBorrowRate),
        ltv: Number(cfg & 0xffffn) / 100, liqThreshold: Number((cfg >> 16n) & 0xffffn) / 100,
        active: bit(cfg, 56), frozen: bit(cfg, 57), canBorrow: bit(cfg, 58), paused: bit(cfg, 60),
        supplied: units(sup[i], x.d), borrowed: units(bor[i], x.d),
      };
    });
  },
  /* what one address has: per asset, plus the Pool's own health figures */
  // the totals only, one call: for the portfolio page and the alerts
  /* the account's own history, from Aave's public API (Aave v3 markets only; HyperLend has no such index) */
  async history(chainId, user, since) {
    const c = AAVE[chainId]; if (!c) return [];
    if (c.proto === 'HyperLend') { await ensureAssets(chainId); return hyperlendHistory(c, user, since); }
    const pick = '{ amount { amount { value } usd } reserve { underlyingToken { symbol } } txHash timestamp }';
    const q = 'query H($r: UserTransactionHistoryRequest!){ userTransactionHistory(request:$r){ items { __typename' +
      ' ... on UserSupplyTransaction ' + pick + ' ... on UserWithdrawTransaction ' + pick + ' ... on UserBorrowTransaction ' + pick + ' ... on UserRepayTransaction ' + pick +
      ' ... on UserUsageAsCollateralTransaction { enabled reserve { underlyingToken { symbol } } txHash timestamp }' +
      ' ... on UserLiquidationCallTransaction { collateral { reserve { underlyingToken { symbol } } amount { amount { value } usd } } debtRepaid { reserve { underlyingToken { symbol } } amount { amount { value } usd } } txHash timestamp } } pageInfo { next } } }';
    const NAME = { UserSupplyTransaction: 'Supply', UserWithdrawTransaction: 'Withdraw', UserBorrowTransaction: 'Borrow', UserRepayTransaction: 'Repay' };
    const out = []; let cursor = null;
    for (let page = 0; page < 10; page++) {
      const r = await fetch('https://api.v3.aave.com/graphql', { method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ query: q, variables: { r: { market: c.pool, user, chainId, filter: [], orderBy: { date: 'DESC' }, pageSize: 'FIFTY', cursor } } }) });
      const j = clean(await r.json());
      if (!j || !j.data) throw new Error('Aave API: ' + ((j && j.errors && j.errors[0] && j.errors[0].message) || r.status));
      const h = j.data.userTransactionHistory; let done = false;
      for (const x of h.items) {
        const time = Date.parse(x.timestamp); if (time < since) { done = true; break; }
        const base = { time, chain: c.name, proto: c.proto, hash: x.txHash };
        if (NAME[x.__typename]) out.push({ ...base, action: NAME[x.__typename], asset: x.reserve.underlyingToken.symbol, amount: +x.amount.amount.value, usd: +x.amount.usd });
        else if (x.__typename === 'UserUsageAsCollateralTransaction') out.push({ ...base, action: x.enabled ? 'Collateral on' : 'Collateral off', asset: x.reserve.underlyingToken.symbol, amount: '', usd: '' });
        else if (x.__typename === 'UserLiquidationCallTransaction') {
          out.push({ ...base, action: 'Liquidated: collateral taken', asset: x.collateral.reserve.underlyingToken.symbol, amount: x.collateral.amount ? -x.collateral.amount.amount.value : '', usd: x.collateral.amount ? -x.collateral.amount.usd : '' });
          out.push({ ...base, action: 'Liquidated: debt repaid', asset: x.debtRepaid.reserve.underlyingToken.symbol, amount: x.debtRepaid.amount ? +x.debtRepaid.amount.amount.value : '', usd: x.debtRepaid.amount ? +x.debtRepaid.amount.usd : '' });
        }
      }
      if (done || !h.pageInfo.next) break; cursor = h.pageInfo.next;
    }
    return out;
  },
  async summary(chainId, user) {
    const c = AAVE[chainId];
    const acc = await pc(chainId).readContract({ address: c.pool, abi: POOL_ABI, functionName: 'getUserAccountData', args: [user] });
    return { chainId, proto: c.proto, collateralUsd: Number(acc[0]) / 1e8, debtUsd: Number(acc[1]) / 1e8, availableUsd: Number(acc[2]) / 1e8, health: acc[1] === 0n ? Infinity : Number(acc[5]) / 1e18 };
  },
  async account(chainId, user, mk) {
    const c = AAVE[chainId], p = pc(chainId);
    const [acc, rows, ucfg, eth] = await Promise.all([
      p.readContract({ address: c.pool, abi: POOL_ABI, functionName: 'getUserAccountData', args: [user] }),
      Promise.all(mk.map(async (m) => {
        const [w, s, b] = await Promise.all([
          p.readContract({ address: m.a, abi: ERC20, functionName: 'balanceOf', args: [user] }),
          p.readContract({ address: m.aToken, abi: ERC20, functionName: 'balanceOf', args: [user] }),
          p.readContract({ address: m.vToken, abi: ERC20, functionName: 'balanceOf', args: [user] }),
        ]);
        return { s: m.s, wallet: w, supplied: s, borrowed: b };
      })),
      p.readContract({ address: c.pool, abi: POOL_ABI, functionName: 'getUserConfiguration', args: [user] }),
      p.getBalance({ address: user }),
    ]);
    // bit 2*id+1 of the user configuration: the reserve counts as collateral
    rows.forEach((r, i) => { const m = mk[i]; r.collateral = m.id != null && ((ucfg.data >> BigInt(m.id * 2 + 1)) & 1n) === 1n; if (m.native) r.wallet = eth; });
    return {
      collateralUsd: Number(acc[0]) / 1e8, debtUsd: Number(acc[1]) / 1e8, availableUsd: Number(acc[2]) / 1e8,
      liqThreshold: Number(acc[3]) / 100, ltv: Number(acc[4]) / 100,
      health: acc[1] === 0n ? Infinity : Number(acc[5]) / 1e18, eth, rows,
    };
  },
  async supply(chainId, m, amt) {
    const c = AAVE[chainId];
    await hw().switchChain(chainId);
    if (m.native) return send(chainId, c.gateway, encodeFunctionData({ abi: GW_ABI, functionName: 'depositETH', args: [c.pool, hw().address, 0] }), '0x' + amt.toString(16));
    await approveIfShort(chainId, m.a, c.pool, amt);
    return send(chainId, c.pool, encodeFunctionData({ abi: POOL_ABI, functionName: 'supply', args: [m.a, amt, hw().address, 0] }));
  },
  async withdraw(chainId, m, amt /* bigint, or 'max' */, supplied) {
    const c = AAVE[chainId];
    await hw().switchChain(chainId);
    if (m.native) {
      // the gateway pulls the aTokens, so it needs an allowance for them (a little over, interest accrues)
      await approveIfShort(chainId, m.aToken, c.gateway, amt === 'max' ? supplied + supplied / 1000n + 10n : amt);
      return send(chainId, c.gateway, encodeFunctionData({ abi: GW_ABI, functionName: 'withdrawETH', args: [c.pool, amt === 'max' ? maxUint256 : amt, hw().address] }));
    }
    return send(chainId, c.pool, encodeFunctionData({ abi: POOL_ABI, functionName: 'withdraw', args: [m.a, amt === 'max' ? maxUint256 : amt, hw().address] }));
  },
  async borrow(chainId, m, amt) {
    const c = AAVE[chainId];
    await hw().switchChain(chainId);
    if (m.native) {
      // the gateway borrows on the user's behalf, which needs credit delegation for this amount
      const have = await pc(chainId).readContract({ address: m.vToken, abi: DEBT_ABI, functionName: 'borrowAllowance', args: [hw().address, c.gateway] });
      if (have < amt) await send(chainId, m.vToken, encodeFunctionData({ abi: DEBT_ABI, functionName: 'approveDelegation', args: [c.gateway, amt] }));
      return send(chainId, c.gateway, encodeFunctionData({ abi: GW_ABI, functionName: 'borrowETH', args: [c.pool, amt, 0] }));
    }
    return send(chainId, c.pool, encodeFunctionData({ abi: POOL_ABI, functionName: 'borrow', args: [m.a, amt, 2n, 0, hw().address] }));
  },
  async repay(chainId, m, amt /* bigint, or 'max' with the current debt as debt */, debt) {
    const c = AAVE[chainId];
    await hw().switchChain(chainId);
    // interest keeps accruing between reading the debt and the transaction landing: allow a little extra
    const need = amt === 'max' ? debt + debt / 500n + 10n : amt;
    // native: send a little extra for interest; the gateway refunds what isn't needed
    if (m.native) return send(chainId, c.gateway, encodeFunctionData({ abi: GW_ABI, functionName: 'repayETH', args: [c.pool, amt === 'max' ? maxUint256 : amt, hw().address] }), '0x' + need.toString(16));
    await approveIfShort(chainId, m.a, c.pool, need);
    return send(chainId, c.pool, encodeFunctionData({ abi: POOL_ABI, functionName: 'repay', args: [m.a, amt === 'max' ? maxUint256 : amt, 2n, hw().address] }));
  },
  async setCollateral(chainId, m, on) {
    const c = AAVE[chainId];
    await hw().switchChain(chainId);
    return send(chainId, c.pool, encodeFunctionData({ abi: POOL_ABI, functionName: 'setUserUseReserveAsCollateral', args: [m.a, on] }));
  },
  async wrapEth(chainId, wethAddr, amt) {
    await hw().switchChain(chainId);
    return send(chainId, wethAddr, encodeFunctionData({ abi: WETH_ABI, functionName: 'deposit' }), '0x' + amt.toString(16));
  },
};

/* ------------------------------------------------------------------ CoW Protocol */
const COW = {
  42161: { api: 'https://api.cow.fi/arbitrum_one/api/v1', explorer: 'https://explorer.cow.fi/arb1/orders/' },
  8453: { api: 'https://api.cow.fi/base/api/v1', explorer: 'https://explorer.cow.fi/base/orders/' },
  1: { api: 'https://api.cow.fi/mainnet/api/v1', explorer: 'https://explorer.cow.fi/orders/' },
};
const SETTLEMENT = '0x9008D19f58AAbD9eD0D60971565AA8510560ab41';
const RELAYER = '0xC92E8bdf79f0507f65a392b0ab4667716BFE0110';
const APP_DATA = JSON.stringify({ appCode: 'Halcyon', metadata: {}, version: '1.4.0' });
const DOMAIN_T = [{ name: 'name', type: 'string' }, { name: 'version', type: 'string' }, { name: 'chainId', type: 'uint256' }, { name: 'verifyingContract', type: 'address' }];
const ORDER_T = [
  { name: 'sellToken', type: 'address' }, { name: 'buyToken', type: 'address' }, { name: 'receiver', type: 'address' },
  { name: 'sellAmount', type: 'uint256' }, { name: 'buyAmount', type: 'uint256' }, { name: 'validTo', type: 'uint32' },
  { name: 'appData', type: 'bytes32' }, { name: 'feeAmount', type: 'uint256' }, { name: 'kind', type: 'string' },
  { name: 'partiallyFillable', type: 'bool' }, { name: 'sellTokenBalance', type: 'string' }, { name: 'buyTokenBalance', type: 'string' },
];
async function signTyped(chainId, primaryType, types, message) {
  await hw().switchChain(chainId);
  const data = { domain: { name: 'Gnosis Protocol', version: 'v2', chainId, verifyingContract: SETTLEMENT }, primaryType, types: { EIP712Domain: DOMAIN_T, ...types }, message };
  return hw().provider().request({ method: 'eth_signTypedData_v4', params: [hw().address, JSON.stringify(data)] });
}
async function cowFetch(chainId, path, opt) {
  const r = await fetch(COW[chainId].api + path, opt);
  const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) {}
  if (!r.ok) throw new Error(clean(String((j && (j.description || j.errorType)) || t || ('CoW API ' + r.status))).slice(0, 200));
  return clean(j);
}

window.HCow = {
  chains: COW,
  /* the market price right now, for reference next to the user's own price */
  async quote(chainId, sellToken, buyToken, sellAmount, from) {
    const q = await cowFetch(chainId, '/quote', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ sellToken, buyToken, from: from || '0x0000000000000000000000000000000000000001', kind: 'sell', sellAmountBeforeFee: String(sellAmount), priceQuality: 'fast', signingScheme: 'eip712', appData: APP_DATA }),
    });
    return q.quote;
  },
  async orders(chainId, owner) { return cowFetch(chainId, '/account/' + owner + '/orders?limit=50'); },
  /* o: { sellToken, buyToken, sellAmount (bigint), buyAmount (bigint), validTo (unix s), partiallyFillable } */
  async place(chainId, o, alsoReserved /* bigint: what other open orders of this token still need */) {
    await hw().switchChain(chainId);
    await approveIfShort(chainId, o.sellToken, RELAYER, o.sellAmount + (alsoReserved || 0n));
    const appDataHash = (await window.HCow.quote(chainId, o.sellToken, o.buyToken, o.sellAmount, hw().address).catch(() => null) || {}).appDataHash;
    if (!appDataHash) throw new Error('CoW could not price this pair. Try a bigger size, or another token.');
    // the signed order commits to this hash: it must be our own app data (no partner fee, no hooks), not whatever the API says
    if (appDataHash.toLowerCase() !== keccak256(toHex(APP_DATA)).toLowerCase()) throw new Error('CoW returned unexpected order data, so nothing was signed.');
    const msg = {
      sellToken: o.sellToken, buyToken: o.buyToken, receiver: hw().address,
      sellAmount: o.sellAmount.toString(), buyAmount: o.buyAmount.toString(), validTo: o.validTo,
      appData: appDataHash, feeAmount: '0', kind: 'sell', partiallyFillable: !!o.partiallyFillable,
      sellTokenBalance: 'erc20', buyTokenBalance: 'erc20',
    };
    const signature = await signTyped(chainId, 'Order', { Order: ORDER_T }, msg);
    return cowFetch(chainId, '/orders', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...msg, appData: APP_DATA, appDataHash, signingScheme: 'eip712', signature, from: hw().address }),
    });
  },
  /* off-chain cancel: free, and solvers stop filling it at once */
  async cancel(chainId, uids) {
    const signature = await signTyped(chainId, 'OrderCancellations', { OrderCancellations: [{ name: 'orderUids', type: 'bytes[]' }] }, { orderUids: uids });
    return cowFetch(chainId, '/orders', { method: 'DELETE', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ orderUids: uids, signature, signingScheme: 'eip712' }) });
  },
  async allowance(chainId, token, owner) { return pc(chainId).readContract({ address: token, abi: ERC20, functionName: 'allowance', args: [owner, RELAYER] }); },
  async balance(chainId, token, owner) { return pc(chainId).readContract({ address: token, abi: ERC20, functionName: 'balanceOf', args: [owner] }); },
};
