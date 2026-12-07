# Halcyon

A front end for [Hyperliquid](https://hyperliquid.xyz) perps, spot and vaults, [LI.FI](https://li.fi) swaps, [Aave](https://aave.com) and [HyperLend](https://hyperlend.finance) borrowing and lending, and [CoW Protocol](https://cow.fi) limit orders. Live at **[enterhalcyon.markets](https://enterhalcyon.markets)**.

![Halcyon landing page](docs/images/hero.jpg)

There is no backend and no smart contract of our own. The site reads everything straight from those protocols, and every order, swap and loan is signed by the user's own wallet. Halcyon adds no fee.

What works today:

- **Perps**: every Hyperliquid market, with a live chart, order book, trades and funding. Market, limit, post-only, stop, TWAP and scale orders. Cross or isolated margin, TP/SL on entry or on an open position, editable limit orders, fill notifications, USDC deposits from Arbitrum, Base, Ethereum or Optimism (through LI.FI) and withdrawals to Arbitrum. Real orders on mainnet.
- **Spot**: Hyperliquid's spot order book with a candle chart and price grouping (also in the perps book), market and limit orders with the same trading key, balances, open orders, and USDC moves between perps and spot.
- **Sub-accounts**: pick which Hyperliquid account Perps and Spot trade, create sub-accounts, move USDC between them and the main account.
- **Swap**: Arbitrum, Base, Ethereum, Optimism, HyperEVM and Elysium, on one chain or across two (LI.FI picks the bridge). Routes are compared side by side, approvals are for the exact amount, and bridges are tracked until they land.
- **Sign-in**: [Privy](https://privy.io), with an existing wallet or with email (Privy creates the wallet).

- **Borrow**: Aave v3 on Arbitrum and Base, HyperLend on HyperEVM (HYPE, kHYPE, wstHYPE, UBTC, UETH as collateral) and on Elysium once its pool has markets. Supply, borrow, repay, withdraw, with the health factor before and after each action. Plain ETH and HYPE go through the WETH gateway, no wrapping. Per-asset collateral switch.
- **Earn**: Hyperliquid's HLP vault (deposits from the perps balance, 4-day lock), every open trader vault above $50k with deposit and withdraw, and lending on Aave or HyperLend.
- **OTC**: CoW Protocol limit orders on Arbitrum, Base and Ethereum. Gasless to place and cancel, partial fills, expiry from an hour to a month.
- **Rewards**: Hyperliquid's referral program. Use a code (also from `?ref=CODE` links), create your own, see referrals, claim rewards.
- **Portfolio**: everything one address holds on Hyperliquid, Aave, HyperLend, CoW and six chains, read-only. Alerts for health factor and liquidation distance. Trade, funding and transfer history, plus on-chain swaps (LI.FI), Aave and HyperLend loans and CoW fills, each with CSV download.

Underneath: every transaction is simulated before the wallet is asked to sign; each chain has several RPCs with automatic fallback; the site is installable as an app; a content security policy limits where scripts and frames can come from; and every push is smoke-tested in a browser before it deploys.

## Screenshots

![Perps](docs/images/app-perps.jpg)

![Swap](docs/images/app-swap.jpg)

| | |
|---|---|
| ![Borrow](docs/images/app-borrow.jpg) | ![Earn](docs/images/app-earn.jpg) |
| ![OTC](docs/images/app-otc.jpg) | ![Rewards](docs/images/app-rewards.jpg) |
| ![Spot](docs/images/app-spot.jpg) | ![Portfolio](docs/images/app-portfolio.jpg) |
| ![Deposit](docs/images/app-deposit.jpg) | ![Docs](docs/images/docs.jpg) |

![Mobile](docs/images/mobile.jpg)

## Running it locally

`site/` is the built site. Serve it over HTTP; opening the file directly won't work, because the wallet code is an ES module and Privy refuses `file://`.

```bash
cd site
python3 -m http.server 8765
```

Then open http://localhost:8765. Privy will refuse to log in from localhost unless you add `http://localhost:8765` to the app's allowed domains in the Privy dashboard.

## Building

You need Node 18+ and Python 3.8+.

```bash
cd wallet && npm install && npm run build && cd ..
python3 build.py
```

`wallet/` is bundled with esbuild into `wallet/dist/` (the entry file is about 145 KB; Privy is loaded only when an App ID is set). `build.py` then stitches the HTML, CSS and JS into a single `site/index.html`, embeds token logos from `data/logos.json`, refreshes the price snapshot from CoinGecko, applies the dusk palette, and copies the wallet bundle, `404.html`, `terms.html`, `privacy.html`, `og.jpg`, `CNAME`, the icons and the files in `pwa/` (manifest, service worker, robots.txt, sitemap) into `site/`.

The build also fetches Hyperliquid's vault list and writes the open trader vaults above $50k to `vaults.json` (cached in `data/vaults.json` if the fetch fails). The code is in `vaults.py`; the deploy workflow also runs it on a daily schedule, so the list stays current without a push.

RPC endpoints per chain are in `rpcs` in the same `CONFIG` block. They are tried in order; a paid endpoint can go first.

Set `HALCYON_THEME=pagi` to build with the original morning palette instead.

The Privy App ID lives in the `CONFIG` block of `build.py`. The App ID is public by design; never put the App *secret* anywhere in this repo.

## Where things are

| File | What it does |
|---|---|
| `index.html`, `main.js`, `style.css` | Landing page and the WebGL sea |
| `docs.html`, `docs.css` | The docs, including About and Changelog |
| `app-views.html`, `app.css` | The app's markup and styles |
| `app/*.js` | The app's code, one file per page (`10-perps.js`, `15-spot.js`, `20-swap.js`, `31-borrow.js` … `40-portfolio.js`). `build.py` joins them in name order inside one closure: `00-core.js` opens it, `99-boot.js` closes it and holds the router |
| `anim.js` | The little motion there is: section fade-ins, the line between pages, price ticks, the sky following local time |
| `prices.js` | Live prices for the landing page |
| `wallet/src/main.jsx` | `window.HWallet` (connect, switch chain, send) and `window.HL` (Hyperliquid client, trading key, orders) |
| `wallet/src/defi.js` | `window.HAave` (Aave v3 and HyperLend reads and transactions, native coins through the gateway) and `window.HCow` (CoW quotes, orders, cancels) |
| `wallet/src/rpc.js` | `window.HRpc`: RPC calls with fallback across endpoints, and the pre-signing simulation with readable revert reasons |
| `wallet/src/privy.jsx` | Privy setup (loaded straight away in the app, and only when needed on the landing page) |
| `pwa/` | Web app manifest, service worker, robots.txt and sitemap |
| `tests/unit.mjs` | Unit tests for the arithmetic, CSV, revert reasons and text cleaning |
| `wallet/src/clean.js` | Cleans text from other services (token lists, Hyperliquid, CoW) before it can reach the page |
| `tests/flows.mjs` | Browser flow tests: order-book grouping, an Elysium swap quote, lending markets, the vault list, the deposit dialog on each source chain and its $10 minimum |
| `tests/smoke.mjs` | Browser smoke test: every page, desktop and phone, no errors, no CSP violations, live data loads |
| `terms.html`, `privacy.html`, `404.html` | Standalone pages, copied as they are |
| `brand/` | Logo, mark, X header, profile picture and the social card (`og.jpg`) |
| `.github/workflows/pages.yml` | Deploys `site/` to GitHub Pages on every push to `main` |

## How trading works

Perps: the first time, the user signs one `approveAgent` message. That creates a trading key that is stored in the browser's `localStorage` and can place and cancel orders but cannot withdraw. Orders are signed with it and sent to Hyperliquid. Prices are rounded to five significant figures and at most `6 - szDecimals` decimals, which is what Hyperliquid accepts. The wallet menu has a *Forget trading key* button for shared computers.

TWAP, scale, TP/SL on a position (`positionTpsl` grouping), order edits and isolated margin changes are signed with the trading key as well. Withdrawals (`withdraw3`) are signed by the main wallet, because agents can't move funds.

Swap: quotes come from `li.quest/v1/quote` and `/v1/advanced/routes`. If the allowance is short, the user approves the exact amount to LI.FI's approval address, then signs the transaction LI.FI returns. Quotes refresh every 20 seconds and expire after 25. For cross-chain swaps the page polls `/v1/status` every 10 seconds until LI.FI reports the bridge done or failed, and picks unfinished ones back up on the next visit.

Borrow and Earn (Aave): addresses come from [bgd-labs/aave-address-book](https://github.com/bgd-labs/aave-address-book) and were checked on-chain against `PoolAddressesProvider.getPool()`. Rates, LTVs and sizes are read from `Pool.getReserveData` and the Aave oracle; approvals are for the exact amount (repaying everything approves the debt plus 0.2%).

HyperLend (HyperEVM, chain 999) is an Aave v3 fork, so the same code reads it: Pool `0x00A89d7a5A02160f20150EbEA7a2b5E4879A1A8b`, found through its `PoolAddressesProvider` `0x72c98246a98bFe64022a3190e7710E157497170C`. HyperLend on Elysium (chain 99901) has Pool `0xdd254b2EBabd203684F04F085cA147A038BCB025` and oracle `0xF6A149B4D9e120BDD21E20d2Cb42185c1A6C531F`; it has no reserves yet, so its asset list comes from `getReservesList()` plus each token's `symbol` and `decimals`, re-read every 10 minutes, and the Elysium tabs in Borrow and Earn stay hidden while it is empty. No gateway is used there, so assets move as plain ERC-20s. Native ETH and HYPE elsewhere use each market's `WrappedTokenGatewayV3` (`depositETH`, `withdrawETH`, `borrowETH`, `repayETH`); withdrawing approves the aToken to the gateway and borrowing calls `approveDelegation` on the debt token, both for the exact amount. The collateral switch is `setUserUseReserveAsCollateral`, read back from bit `2*id+1` of `getUserConfiguration`.

OTC (CoW): orders are signed as EIP-712 `Order`s with `feeAmount` 0 and posted to `api.cow.fi`. The approval goes to the GPv2 vault relayer (checked with `GPv2Settlement.vaultRelayer()`) for what this order and the wallet's other open orders of that token need. Cancels are signed `OrderCancellations`.

Spot orders use the same `order` action with asset id `10000 + pair index`, prices at 5 significant figures and at most `8 - szDecimals` decimals. Moving USDC between perps and spot (`usdClassTransfer`) is signed by the main wallet.

Portfolio reads `clearinghouseState`, `spotClearinghouseState`, `userVaultEquities` and `frontendOpenOrders` from Hyperliquid, `getUserAccountData` from each lending pool, open orders from CoW, and native and USDC balances on each chain. History comes from `userFillsByTime`, `userFunding` and `userNonFundingLedgerUpdates`, which return oldest first in capped pages, so the client asks again from just after the newest row until a page comes back short.

Before any transaction goes to the wallet, `HWallet.sendTx` runs `eth_estimateGas` on a public node. A revert stops it there, with the reason decoded where possible (`Error(string)`, Aave's numeric codes and its newer custom errors, OpenZeppelin ERC-20 errors). A node that is merely unreachable doesn't block anything; the wallet then estimates as usual.

HLP and Rewards use `vaultTransfer`, `setReferrer`, `registerReferrer` and `claimRewards`, signed with the trading key. The suggested referral code is `HALCYON`, set in `referralCode` in the `CONFIG` block of `build.py`. A `?ref=` link overrides it.

Deposits to Hyperliquid go through LI.FI, which treats Hyperliquid as chain `1337` and delivers USDC to the perps balance of the same address. The app asks for at least $10 (Hyperliquid loses deposits under 5 USDC) and follows the bridge with `/v1/status` like any cross-chain swap.

Before a LI.FI route is signed (Swap and Deposit), `lifiCheck` compares it with what was asked: source and destination chain, both tokens, the amount, sender and receiver, that the approval goes to the contract being called, and that no native coin is attached to an ERC-20 sale. A route that differs is not sent. Deposits pick USDC by its contract address on each chain, never by symbol. CoW orders are only signed if the quote's `appData` hash equals the hash of Halcyon's own app data.

The chosen sub-account is kept per tab, so switching account in one tab can't redirect orders placed from another. Portfolio and the liquidation alerts include positions held in sub-accounts.

The page's CSP lists the inline scripts by SHA-256 hash (`build.py` computes them from the final HTML) instead of allowing `'unsafe-inline'`, and the page has no inline event handlers. It refuses to run inside another site's frame. The sky on the landing page is a WebGL shader; on a software renderer (no GPU) it is drawn once and left still, and on phones it drops to 15 frames a second once the sunrise is over and nothing is moving.

The first time someone opens the app they are asked to confirm they are not in a restricted region and accept the Terms. That answer is kept in `localStorage` under `halcyon.ack.v1`.

## Token page

`app/37-token.js` is a page for a token on one of the supported chains: price (LI.FI), total supply and the visitor's balance (read from the contract), the contract address with an explorer link, and a button that opens Swap with the token picked. It is off while `token` in `HALCYON_CONFIG` (in `build.py`) is `null`: the tab is hidden and `#/app/token` falls back to Perps. To turn it on, fill in `{ name, ticker, chainId, address, decimals }` with the official details. The page reads `symbol()` and `decimals()` from the contract and keeps the buy button off unless both match the config. The page text has not had a legal review.

## Testing

```bash
node --test tests/unit.mjs
cd tests && npm install && npx playwright install chromium && cd ..
node tests/smoke.mjs
SMOKE_URL=https://enterhalcyon.markets/ node tests/smoke.mjs
node tests/flows.mjs
```

`unit.mjs` needs nothing installed. It checks the arithmetic that decides what gets signed (token units, Hyperliquid price and size rounding, health factor after an action), CSV quoting, revert-reason decoding and the cleaning of outside text. It runs the real functions, lifted out of the app's source files.

`smoke.mjs` serves `site/`, opens every page at desktop and phone size, and fails on a JavaScript error, a CSP violation, sideways scrolling on a phone, a missing file, or live prices that never arrive. With `SMOKE_URL` it checks a live site instead.

`cd wallet && npm run sim` runs the transactions themselves without sending anything. `sim/lending.mjs` builds every lending action (supply, borrow, repay, withdraw, collateral switch, the native ETH/HYPE paths included) with the real `defi.js` on Arbitrum, Base and HyperEVM, records what the wallet would be asked to sign, and executes the batch in order on the latest block with `eth_simulateV1`, as an address that holds the token. `sim/bridge.mjs` does the same for LI.FI deposits into Hyperliquid from Arbitrum, Base, HyperEVM and Elysium, and for a few swaps. It needs network access and is not part of CI, because it depends on public RPCs and on finding a token holder in recent transfers.

GitHub Actions runs the unit, smoke and flow tests on every push and only deploys if they pass. Pull requests (Dependabot's included) are rebuilt from source and tested the same way, `.github/workflows/monitor.yml` checks the live site every morning and opens an issue if it fails, and `.github/dependabot.yml` proposes dependency updates weekly.

## Deploying

GitHub Pages builds from `.github/workflows/pages.yml`: a `test` job runs the smoke test, then `deploy` publishes `site/`. In the repo settings, Pages → Source must be **GitHub Actions**, the custom domain is `enterhalcyon.markets`, and Enforce HTTPS is on.

DNS is at Spaceship: four `A` records for `@` pointing at `185.199.108.153`, `.109.153`, `.110.153` and `.111.153`, and a `CNAME` from `www` to `halcyon-markets.github.io`.

## Known gaps

- Nobody has placed a real-money order, spot trade, TWAP, deposit, withdrawal, swap, Aave or HyperLend loan, HLP deposit or CoW order through this yet. The `approveAgent` signature is accepted by Hyperliquid and LI.FI quotes come back fine, but test with a small amount first.
- Public RPCs and CoinGecko's keyless API can rate-limit under load.
- The Terms and Privacy pages are a plain-language starting point, not reviewed by a lawyer.
- No revenue: there is no builder fee, integrator fee or referral code of Halcyon's own.

## Disclaimer

Halcyon is software, not a broker or an exchange, and nothing here is financial advice. Leveraged trading can lose you everything you put in. Check that using it is legal where you live.

Copyright © 2026 Halcyon. All rights reserved.
