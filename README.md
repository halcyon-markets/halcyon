<div align="center">

<img src="docs/images/logo.svg" width="110" alt="Halcyon">

# Halcyon

**Trade perps at the source. Swap any token. One self-custodial terminal.**

[![Website](https://img.shields.io/badge/website-enterhalcyon.markets-E6D38A?style=flat-square)](https://enterhalcyon.markets)
[![Perps](https://img.shields.io/badge/perps-Hyperliquid%20mainnet-5ED3A3?style=flat-square)](https://hyperliquid.xyz)
[![Swap](https://img.shields.io/badge/swap-LI.FI-8A7CF0?style=flat-square)](https://li.fi)
[![Wallet](https://img.shields.io/badge/wallet-Privy-2A333A?style=flat-square)](https://privy.io)
[![Deploy](https://github.com/halcyon-markets/halcyon/actions/workflows/pages.yml/badge.svg)](https://github.com/halcyon-markets/halcyon/actions/workflows/pages.yml)

[Website](https://enterhalcyon.markets) · [Features](#-features) · [Quick start](#-quick-start) · [Deployment](#-deployment-and-domain) · [Architecture](#-architecture) · [Security](#-security)

<img src="docs/images/banner.jpg" alt="Halcyon, dusk theme" width="100%">

</div>

---

## About

**Halcyon** is an on-chain trading interface that brings **perpetual futures**, **token swaps**, **OTC**, **lending** and **yield** into a single terminal. It is set against a slow-moving WebGL scene of sky, sea and sun.

The principles are simple:

- **Self-custodial.** Funds always stay in the user's own wallet or Hyperliquid account. Halcyon never holds funds, has no operator address and runs no backend.
- **Straight to the liquidity.** Perp orders go directly to the Hyperliquid order book. Swaps take the best route across dozens of DEXs and aggregators through LI.FI.
- **No added fees.** Halcyon charges 0%. Users pay only protocol fees and network gas.

| Module | Status | Source |
|---|---|---|
| **Perps** | 🟢 Live, mainnet | Hyperliquid (REST and WebSocket, orders signed by the user) |
| **Swap** | 🟢 Live, mainnet | LI.FI on Arbitrum, Base, Ethereum, Optimism and HyperEVM |
| **Connect wallet** | 🟢 Live | Privy (existing wallet or email); falls back to the browser wallet without an App ID |
| **OTC** | 🟡 Preview | Live prices, transactions "Coming soon" |
| **Borrow** | 🟡 Preview | Live collateral prices, transactions "Coming soon" |
| **Earn** | 🟡 Preview | Example vault data, transactions "Coming soon" |
| **Rewards** | 🟡 Preview | Season 1 has not started |

---

## 🖼 Screenshots

### Two themes: morning and dusk
<img src="docs/images/themes.jpg" alt="Morning theme (left) and dusk theme (right)" width="100%">

The **morning** theme (`index.html`) and the **dusk** theme (`senja.html`) share the same layout, animations and features. Only the palette changes: sky, sea, sun and button accents.

### Perps: the Hyperliquid order book, live
<img src="docs/images/app-perps.jpg" alt="Perps page" width="100%">

### Swap: best route through LI.FI
<img src="docs/images/app-swap.jpg" alt="Swap page" width="100%">

<table>
<tr>
<td width="50%"><img src="docs/images/app-perps-senja.jpg" alt="Perps, dusk theme"><p align="center"><sub>Perps, dusk theme</sub></p></td>
<td width="50%"><img src="docs/images/app-earn.jpg" alt="Earn, preview"><p align="center"><sub>Earn, preview page with its "Coming soon" banner</sub></p></td>
</tr>
<tr>
<td width="50%"><img src="docs/images/landing-perps.jpg" alt="Landing, Perps section"><p align="center"><sub>Landing, Perps section</sub></p></td>
<td width="50%"><img src="docs/images/docs.jpg" alt="Docs"><p align="center"><sub>Built-in documentation</sub></p></td>
</tr>
</table>

### Mobile
<img src="docs/images/mobile.jpg" alt="Mobile: landing, Perps, Swap" width="100%">

Every page has been tested with no horizontal overflow and no JavaScript errors at **360, 390, 768, 1024 and 1440 px**, in both themes.

---

## ✨ Features

### Landing and documentation
- **WebGL background:** the sky, the sun and its reflection on the sea are rendered with custom shaders and move gently.
- **Scroll animations:** each section fades, slides or zooms in with a staggered reveal (IntersectionObserver). Animations are switched off automatically for users who prefer *reduced motion*.
- **Live prices:** BTC, ETH, SOL, HYPE and other prices are fetched from CoinGecko on page load. A build-time snapshot is used as the fallback.
- **Real token logos** are embedded in the file (64 px WebP), with no dependency on third-party CDNs.
- **Built-in docs** (`#/docs`) explain each product, its fees and its risks.

### Perps (Hyperliquid)
- **40+ markets** with real-time data: price, mark, oracle, 24h change, volume, open interest, funding and funding countdown.
- **Candle chart** with 1m, 5m, 15m, 1h, 4h and 1D timeframes, plus volume and a last-price line.
- **Order book** and **recent trades** streamed over WebSocket.
- **Funding history** for each market.
- **Account:** equity, unrealized PnL, withdrawable, margin usage, positions, open orders and fill history.
- **Order types:**
  - Market (with a slippage cap);
  - Limit GTC and Post-only (ALO);
  - Stop market and stop limit;
  - **Take profit / stop loss** attached to the order (`normalTpsl` grouping);
  - Reduce-only, and leverage from 1x up to the market maximum.
- One-click **cancel** for any order and **close** for any position.
- Estimated entry, position size, margin, liquidation price and fee before the order is sent.

### Swap (LI.FI)
- **5 networks:** Arbitrum, Base, Ethereum, Optimism and HyperEVM.
- **Route comparison:** several routes from DEXs and aggregators side by side, with output, gas and the difference against the best route.
- **Auto-refreshing quotes** every 20 seconds, expiring after 25 seconds, so a stale price is never signed.
- **Token picker** with search, popular tokens and pasting a contract address.
- **On-chain balances** read directly from public RPCs, with a Max button.
- **Exact-amount approvals:** never an unlimited approval.
- **Price chart** from Hyperliquid candles for tokens listed there.
- **Swap history** per wallet, with links to [scan.li.fi](https://scan.li.fi).

### Wallet
- **Privy:** sign in with an existing wallet (MetaMask, Rabby, Coinbase Wallet and others) or with **email**, which creates an embedded wallet automatically.
- **Fallback:** without a Privy App ID, Halcyon uses the browser wallet (`window.ethereum`) and never loads Privy.
- **Automatic network switching:** the network is added to the wallet if it is missing.
- The wallet menu holds a Hyperliquid deposit and withdraw link, Copy address, **Forget trading key** and Disconnect.

### Preview pages (OTC, Borrow, Earn, Rewards)
- Full design and flow, with live market prices.
- A **Coming soon** banner at the top of each page explains its status.
- Every button that would move funds is **blocked** and carries a "Soon" badge.

---

## 🚀 Quick start

The `site/` folder already holds a ready-to-serve build:

```bash
git clone https://github.com/halcyon-markets/halcyon.git
cd halcyon/site
python3 -m http.server 8765
```

Open **http://localhost:8765**. The dusk theme is at **http://localhost:8765/senja.html**.

> [!IMPORTANT]
> Do not open the HTML files by double-clicking them (`file://`). Module scripts and Privy only work over `http://` or `https://`.

### Routes

| URL | Page |
|---|---|
| `/` | Landing |
| `/#/docs` | Documentation |
| `/#/app/perps` | Perps |
| `/#/app/swap` | Swap |
| `/#/app/otc` | OTC (preview) |
| `/#/app/borrow` | Borrow (preview) |
| `/#/app/earn` | Earn (preview) |
| `/#/app/rewards` | Rewards (preview) |

---

## 🔐 Privy configuration

1. Create an app at **[dashboard.privy.io](https://dashboard.privy.io)**.
2. Copy the **App ID** from *Settings → Basics*.
3. Under *Settings → Domains*, add:
   - `https://enterhalcyon.markets`
   - `https://www.enterhalcyon.markets`
   - `http://localhost:8765` (for development)
4. (Optional) Under *Login methods*, enable **Wallet** and **Email**.
5. Set the App ID in one of two ways:
   - **Permanent:** edit the `CONFIG` block in `build.py`, then run `python3 build.py`.
   - **Quick:** edit `site/index.html` and `site/senja.html` directly.

```js
window.HALCYON_CONFIG = {
  privyAppId: 'YOUR_PRIVY_APP_ID',   // ← replace with your App ID
  loginMethods: ['wallet', 'email']
};
```

Privy settings in [`wallet/src/privy.jsx`](wallet/src/privy.jsx):

| Option | Value |
|---|---|
| Theme | dark, accent `#E6D38A` |
| Wallet type | Ethereum only |
| Embedded wallet | created for users without a wallet |
| Default chain | Arbitrum |
| Supported chains | Arbitrum, Ethereum, Base, Optimism |

---

## 🛠 Building from source

### Requirements
- **Node.js** 18 or later (for the wallet bundle)
- **Python** 3.8 or later (to assemble the site)

### Steps

```bash
# 1. Bundle the wallet module (Privy + Hyperliquid SDK + viem)
cd wallet
npm install
npm run build          # → wallet/dist/
cd ..
```

```bash
# 2. Assemble the site → site/
python3 build.py
```

What `build.py` does:

1. Fetches a fresh **price snapshot** from CoinGecko, falling back to `data/mk.json` if that fails.
2. Merges `index.html`, `docs.html`, `app-views.html` and all CSS and JS into **one HTML file per theme**.
3. Embeds **token logos** from `data/logos.json` as `.lg-SYMBOL` CSS classes.
4. Injects the **configuration** block (`HALCYON_CONFIG`) and loads `assets/wallet.js`.
5. Copies `wallet/dist/` to `site/assets/`.
6. Generates **`senja.html`** from the morning theme with a palette transform.
7. Writes the **`CNAME`** file for the custom domain.

### Where to make changes

| To change | Edit |
|---|---|
| Landing copy and sections | `index.html`, `main.js`, `style.css` |
| Documentation | `docs.html`, `docs.css` |
| App page markup | `app-views.html`, `app.css` |
| Perps logic | the `PERPS` block in `app.js` (working source: `perps-live.js`) |
| Swap logic | the `SWAP` block in `app.js` (working source: `swap-live.js`) |
| Scroll animations | `anim.js` and the `.sa-*` classes in `style.css` |
| Wallet, Privy, Hyperliquid SDK | `wallet/src/*.jsx`, then `npm run build` |
| Live price list | `prices.js` |

After any change, run `python3 build.py` and commit the `site/` folder along with it.

---

## 📁 Repository layout

```
.
├── site/                       BUILD OUTPUT, the folder that gets hosted
│   ├── index.html              morning theme (every page in one file)
│   ├── senja.html              dusk theme
│   ├── CNAME                   custom domain (GitHub Pages)
│   └── assets/                 ESM wallet bundle, split into chunks
│
├── index.html                  landing markup
├── docs.html · docs.css        documentation
├── app.html                    app shell
├── app-views.html              markup for the 6 app pages
├── style.css · app.css         landing and app styles
├── main.js                     landing: WebGL, interactions, live figures
├── app.js                      router and logic for every app page
├── perps-live.js               working source of the Perps module
├── swap-live.js                working source of the Swap module
├── anim.js                     scroll animations
├── prices.js                   live CoinGecko prices
├── data/
│   ├── mk.json                 price snapshot
│   └── logos.json              token logos (data URIs)
├── wallet/
│   ├── src/main.jsx            window.HWallet and window.HL
│   ├── src/privy.jsx           Privy integration (loaded only with an App ID)
│   ├── build.mjs               esbuild configuration
│   └── package.json
├── docs/images/                README images
├── build.py                    site assembler
└── .github/workflows/pages.yml automatic deployment to GitHub Pages
```

---

## 🧭 Architecture

```mermaid
flowchart LR
    U[User] -->|browser| H[Halcyon<br/>static site]
    H -->|sign-in / signatures| P[Privy<br/>or browser wallet]
    H -->|market data<br/>REST + WebSocket| HLI[Hyperliquid API]
    H -->|orders signed<br/>by agent key| HLX[Hyperliquid Exchange]
    H -->|quotes + routes| L[LI.FI API]
    P -->|swap transactions| C[(EVM chains<br/>Arbitrum · Base · Ethereum<br/>Optimism · HyperEVM)]
    H -->|prices| G[CoinGecko]
```

Halcyon has **no server**. Every request goes straight from the user's browser to the public services above.

### Wallet module

[`wallet/src/main.jsx`](wallet/src/main.jsx) is bundled with esbuild as ESM with code splitting. The entry file is about **125 KB**. Privy, which weighs several MB, is downloaded only when an App ID is set.

```js
// Wallet
HWallet.connect()                 // open Privy / the browser wallet
HWallet.address                   // active address or null
HWallet.switchChain(42161)        // switch (or add) a network
HWallet.sendTx({ chainId, to, data, value })
HWallet.waitTx(hash)
HWallet.on(fn)                    // called whenever the wallet state changes

// Hyperliquid
HL.marketsSnapshot()              // every market with its context
HL.enableTrading()                // approveAgent (once)
HL.placeOrder({ coin, isBuy, size, type, price, trigger, reduceOnly, tp, sl })
HL.cancel(coin, oid)
HL.closePosition(coin, szi)
HL.forgetAgent()
```

A `hwallet-ready` event is dispatched on `window` once the module has loaded.

### Perps order flow

```mermaid
sequenceDiagram
    participant U as User
    participant H as Halcyon
    participant W as Wallet (Privy)
    participant X as Hyperliquid
    U->>H: Connect wallet
    H->>W: sign in
    U->>H: Enable trading
    H->>H: create agent key in the browser
    H->>W: request approveAgent("Halcyon") signature
    W->>X: approveAgent (EIP-712)
    U->>H: Long 0.1 BTC
    H->>H: round price and size to Hyperliquid rules
    H->>X: order signed by the agent key
    X-->>H: order status and fills
    H-->>U: positions, PnL and fills update live
```

- The agent key is stored in `localStorage` under `halcyon.hl.agent.<address>`.
- Prices are rounded to **5 significant figures** and at most **6 − szDecimals** decimals.
- Market orders are sent as IOC limits (`FrontendMarket`) with a slippage cap.
- The minimum order value is **$10**, per Hyperliquid rules.

### Swap flow

```mermaid
sequenceDiagram
    participant U as User
    participant H as Halcyon
    participant L as LI.FI
    participant W as Wallet
    participant C as Chain
    U->>H: 100 USDC → ETH (Arbitrum)
    H->>L: /v1/quote + /v1/advanced/routes
    L-->>H: routes, output, gas, approvalAddress
    H->>C: check allowance (eth_call)
    alt allowance too low
        H->>W: approve(approvalAddress, exact amount)
        W->>C: approve transaction
    end
    H->>W: send LI.FI transactionRequest
    W->>C: swap transaction
    C-->>H: receipt
    H-->>U: done, with a scan.li.fi link
```

---

## 🌐 Deployment and domain

The domain **enterhalcyon.markets** is registered with **Spaceship**. Pick one of the hosting options below.

### Option A: GitHub Pages (free, automatic)

This repository ships a workflow, [`.github/workflows/pages.yml`](.github/workflows/pages.yml), that deploys the `site/` folder on every push to `main`.

1. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
2. Open the **Actions** tab and run **Deploy to GitHub Pages** (Run workflow).
3. In **Settings → Pages**, set **Custom domain** to `enterhalcyon.markets` and save.
4. In Spaceship, open **Domain list**, select `enterhalcyon.markets`, go to **Advanced DNS** and add:

| Type | Host | Value |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `halcyon-markets.github.io` |

5. Once DNS resolves, tick **Enforce HTTPS** in Settings → Pages.

### Option B: Spaceship Web Hosting

1. In Spaceship, open **Hosting** and connect the hosting plan to `enterhalcyon.markets`. DNS records are set automatically.
2. Open the **File Manager** and go to `public_html`.
3. Upload the **contents** of the `site/` folder (`index.html`, `senja.html`, `assets/`). If you upload a zip, extract it there.
4. Turn on the free **SSL** certificate. Privy requires HTTPS.
5. After every change, run `python3 build.py` and upload the contents of `site/` again.

### DNS notes
- Remove any parking or old records for `@` and `www` (A, AAAA, CNAME or URL redirect) before adding the new ones.
- Propagation usually takes minutes and at most 48 hours. Check with `dig enterhalcyon.markets +short`.
- Once the domain is live, add it under **Privy → Settings → Domains**.

---

## 🛡 Security

| Area | Implementation |
|---|---|
| **Custody** | None. Funds only move between the user's wallet, Hyperliquid and LI.FI route contracts. |
| **Operator address** | None in the code. No fee is taken to any address. |
| **Hyperliquid agent key** | Can place and cancel orders only; it **cannot withdraw**. Remove it with *Forget trading key*, or revoke it by approving a new agent. |
| **Token approvals** | Exactly the swap amount, never unlimited. |
| **Hyperliquid deposits** | Only through the official [app.hyperliquid.xyz](https://app.hyperliquid.xyz/portfolio) page. The legacy bridge is deprecated, and deposits under 5 USDC are lost. |
| **Stale quotes** | Quotes expire after 25 seconds and swaps carry a slippage limit. |
| **Preview pages** | Every transaction button is blocked at the event level (capture phase). |

> [!WARNING]
> The agent key is stored in `localStorage`, so anyone using the same browser can place orders. On shared devices, use **Forget trading key** before you leave.

Found a vulnerability? Please report it privately to the maintainers. Do not open a public issue.

---

## ⚠️ Known limitations

- Perp orders and swaps **have not been tested with real funds yet**. What has been verified: Hyperliquid accepts the `approveAgent` signature, and LI.FI quotes work. **Start with a small amount.**
- Halcyon charges no fees (no Hyperliquid builder fee, no LI.FI integrator fee), so it has no revenue yet.
- OTC, Borrow, Earn and Rewards have no smart contracts yet. Figures on those pages are examples.
- Swaps are single-chain; cross-chain is not supported yet.
- Public RPCs can be slow or rate-limited. Consider a paid RPC for production.
- CoinGecko prices use the keyless public API, which can be rate-limited under heavy traffic.

## 🗺 Roadmap

- [x] Perps live on Hyperliquid mainnet
- [x] Swap live through LI.FI on 5 networks
- [x] Privy sign-in (wallet and email)
- [x] Morning and dusk themes, responsive layout, scroll animations
- [ ] Hyperliquid builder fee (optional)
- [ ] Cross-chain swaps
- [ ] OTC escrow contract (audited)
- [ ] Lending and vault contracts (audited)
- [ ] Rewards Season 1

---

## 🧩 Troubleshooting

| Problem | Cause and fix |
|---|---|
| Blank page, Connect does nothing | Opened via `file://`. Run `python3 -m http.server` or deploy. |
| Privy: *origin not allowed* | Add the exact domain (with `https://`) under Privy → Settings → Domains. |
| *Must deposit before performing actions* | The Hyperliquid account has no balance. Deposit USDC through the official page. |
| Order rejected as too small | Hyperliquid's minimum order value is $10. |
| *Enable trading* keeps coming back | `localStorage` was cleared or the browser is in private mode. Sign again. |
| No swap quote | LI.FI has no route for that pair or amount. Try another amount or network. |
| Swap fails with *insufficient funds for gas* | Top up the native token (ETH, or HYPE on HyperEVM) for gas. |
| Domain does not reach the site | Check `dig enterhalcyon.markets +short` and wait for DNS propagation. |
| GitHub Pages returns 404 | Make sure Source is **GitHub Actions** and the workflow finished successfully. |

---

## 🧰 Tech stack

| Layer | Technology |
|---|---|
| Interface | Framework-free HTML, CSS and JavaScript; WebGL (custom shaders) |
| Wallet | [Privy](https://privy.io) `@privy-io/react-auth`, React 19 (for Privy only), [viem](https://viem.sh) |
| Perps | [`@nktkas/hyperliquid`](https://github.com/nktkas/hyperliquid) SDK, Hyperliquid REST and WebSocket |
| Swap | [LI.FI API](https://docs.li.fi) |
| Prices | [CoinGecko API](https://www.coingecko.com/en/api) |
| Bundler | [esbuild](https://esbuild.github.io) (ESM, code splitting) |
| Site build | Python 3 (`build.py`) |
| Hosting | GitHub Pages or Spaceship Web Hosting |

---

## ⚖️ Disclaimer

Halcyon is a software interface, not a broker, exchange or financial adviser. Trading leveraged perpetual futures and swapping tokens carries high risk, including the loss of all funds. Users are solely responsible for every transaction they sign. Make sure this service is legal in your jurisdiction before using it.

## 📄 License

Copyright © 2026 Halcyon. All rights reserved.

<div align="center">
<sub>Built calmly, somewhere between morning and dusk.</sub>
</div>
