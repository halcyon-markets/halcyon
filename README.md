# Halcyon

A front end for trading perps on [Hyperliquid](https://hyperliquid.xyz) and swapping tokens through [LI.FI](https://li.fi). Live at **[enterhalcyon.markets](https://enterhalcyon.markets)**.

![Halcyon landing page](docs/images/hero.jpg)

There is no backend and no smart contract. The site reads market data straight from Hyperliquid and LI.FI, and every order or swap is signed by the user's own wallet. Halcyon adds no fee.

What works today:

- **Perps**: every Hyperliquid market, with a live chart, order book, trades and funding. Market, limit, post-only, stop, TWAP and scale orders. Cross or isolated margin, TP/SL on entry or on an open position, editable limit orders, fill notifications, and USDC withdrawals to Arbitrum. Real orders on mainnet.
- **Swap**: Arbitrum, Base, Ethereum, Optimism and HyperEVM, on one chain or across two (LI.FI picks the bridge). Routes are compared side by side, approvals are for the exact amount, and bridges are tracked until they land.
- **Sign-in**: [Privy](https://privy.io), with an existing wallet or with email (Privy creates the wallet).

What doesn't, yet: OTC, Borrow, Earn and Rewards. They have pages that explain how they will work, and none of their buttons can move money. They need contracts and an audit first.

## Screenshots

![Perps](docs/images/app-perps.jpg)

![Swap](docs/images/app-swap.jpg)

| | |
|---|---|
| ![Borrow preview](docs/images/app-borrow.jpg) | ![Docs](docs/images/docs.jpg) |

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

`wallet/` is bundled with esbuild into `wallet/dist/` (the entry file is about 125 KB; Privy is loaded only when an App ID is set). `build.py` then stitches the HTML, CSS and JS into a single `site/index.html`, embeds token logos from `data/logos.json`, refreshes the price snapshot from CoinGecko, applies the dusk palette, and copies the wallet bundle, `404.html`, `terms.html`, `privacy.html`, `og.jpg` and `CNAME` into `site/`.

Set `HALCYON_THEME=pagi` to build with the original morning palette instead.

The Privy App ID lives in the `CONFIG` block of `build.py`. The App ID is public by design; never put the App *secret* anywhere in this repo.

## Where things are

| File | What it does |
|---|---|
| `index.html`, `main.js`, `style.css` | Landing page and the WebGL sea |
| `docs.html`, `docs.css` | The docs, including About and Changelog |
| `app-views.html`, `app.css`, `app.js` | The app: Perps, Swap and the four preview pages |
| `anim.js` | The little motion there is: section fade-ins, the line between pages, price ticks, the sky following local time |
| `prices.js` | Live prices for the landing page |
| `wallet/src/main.jsx` | `window.HWallet` (connect, switch chain, send) and `window.HL` (Hyperliquid client, trading key, orders) |
| `wallet/src/privy.jsx` | Privy setup |
| `terms.html`, `privacy.html`, `404.html` | Standalone pages, copied as they are |
| `brand/` | Logo, mark, X header, profile picture and the social card (`og.jpg`) |
| `.github/workflows/pages.yml` | Deploys `site/` to GitHub Pages on every push to `main` |

## How trading works

Perps: the first time, the user signs one `approveAgent` message. That creates a trading key that is stored in the browser's `localStorage` and can place and cancel orders but cannot withdraw. Orders are signed with it and sent to Hyperliquid. Prices are rounded to five significant figures and at most `6 - szDecimals` decimals, which is what Hyperliquid accepts. The wallet menu has a *Forget trading key* button for shared computers.

TWAP, scale, TP/SL on a position (`positionTpsl` grouping), order edits and isolated margin changes are signed with the trading key as well. Withdrawals (`withdraw3`) are signed by the main wallet, because agents can't move funds.

Swap: quotes come from `li.quest/v1/quote` and `/v1/advanced/routes`. If the allowance is short, the user approves the exact amount to LI.FI's approval address, then signs the transaction LI.FI returns. Quotes refresh every 20 seconds and expire after 25. For cross-chain swaps the page polls `/v1/status` every 10 seconds until LI.FI reports the bridge done or failed, and picks unfinished ones back up on the next visit.

Deposits to Hyperliquid are left to Hyperliquid's own page. Its legacy bridge is deprecated, and deposits under 5 USDC are lost, so we don't try to handle them here.

The first time someone opens the app they are asked to confirm they are not in a restricted region and accept the Terms. That answer is kept in `localStorage` under `halcyon.ack.v1`.

## Deploying

GitHub Pages builds from `.github/workflows/pages.yml`. In the repo settings, Pages → Source must be **GitHub Actions**, the custom domain is `enterhalcyon.markets`, and Enforce HTTPS is on.

DNS is at Spaceship: four `A` records for `@` pointing at `185.199.108.153`, `.109.153`, `.110.153` and `.111.153`, and a `CNAME` from `www` to `halcyon-markets.github.io`.

## Known gaps

- Nobody has placed a real-money order, TWAP, withdrawal or swap through this yet. The `approveAgent` signature is accepted by Hyperliquid and LI.FI quotes come back fine, but test with a small amount first.
- Public RPCs and CoinGecko's keyless API can rate-limit under load.
- The Terms and Privacy pages are a plain-language starting point, not reviewed by a lawyer.
- No revenue: there is no builder fee and no integrator fee.

## Disclaimer

Halcyon is software, not a broker or an exchange, and nothing here is financial advice. Leveraged trading can lose you everything you put in. Check that using it is legal where you live.

Copyright © 2026 Halcyon. All rights reserved.
