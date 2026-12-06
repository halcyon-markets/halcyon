<div align="center">

<img src="docs/images/logo.svg" width="110" alt="Halcyon">

# Halcyon

**Trade perps at the source. Swap any token. Satu terminal, self-custodial.**

[![Website](https://img.shields.io/badge/website-enterhalcyon.markets-E6D38A?style=flat-square)](https://enterhalcyon.markets)
[![Perps](https://img.shields.io/badge/perps-Hyperliquid%20mainnet-5ED3A3?style=flat-square)](https://hyperliquid.xyz)
[![Swap](https://img.shields.io/badge/swap-LI.FI-8A7CF0?style=flat-square)](https://li.fi)
[![Wallet](https://img.shields.io/badge/wallet-Privy-2A333A?style=flat-square)](https://privy.io)
[![Deploy](https://github.com/halcyon-markets/halcyon/actions/workflows/pages.yml/badge.svg)](https://github.com/halcyon-markets/halcyon/actions/workflows/pages.yml)

[Website](https://enterhalcyon.markets) · [Fitur](#-fitur) · [Mulai cepat](#-mulai-cepat) · [Deploy](#-deploy-dan-domain) · [Arsitektur](#-arsitektur) · [Keamanan](#-keamanan)

<img src="docs/images/banner.jpg" alt="Halcyon: tema senja" width="100%">

</div>

---

## Tentang Halcyon

**Halcyon** adalah antarmuka trading on-chain yang menggabungkan **perpetual futures**, **swap token**, **OTC**, **pinjaman** dan **yield** dalam satu terminal. Tampilannya dibangun di atas background WebGL berupa langit, laut dan matahari yang bergerak pelan.

Prinsipnya sederhana:

- **Self-custodial:** dana selalu ada di dompet atau akun Hyperliquid milik pengguna. Halcyon tidak pernah memegang dana, tidak punya alamat operator, dan tidak punya backend.
- **Langsung ke sumber likuiditas:** order perps masuk langsung ke order book Hyperliquid, dan swap memakai rute terbaik dari puluhan DEX dan aggregator lewat LI.FI.
- **Tanpa biaya tambahan:** Halcyon fee 0%. Pengguna hanya membayar fee protokol dan gas jaringan.

| Modul | Status | Sumber |
|---|---|---|
| **Perps** | 🟢 Live, mainnet | Hyperliquid (REST dan WebSocket, order ditandatangani pengguna) |
| **Swap** | 🟢 Live, mainnet | LI.FI di Arbitrum, Base, Ethereum, Optimism dan HyperEVM |
| **Connect wallet** | 🟢 Live | Privy (dompet yang sudah ada atau email); tanpa App ID memakai dompet browser |
| **OTC** | 🟡 Pratinjau | Harga live, transaksi "Coming soon" |
| **Borrow** | 🟡 Pratinjau | Harga agunan live, transaksi "Coming soon" |
| **Earn** | 🟡 Pratinjau | Contoh data vault, transaksi "Coming soon" |
| **Rewards** | 🟡 Pratinjau | Season 1 belum dimulai |

---

## 🖼 Tampilan

### Dua tema: pagi dan senja
<img src="docs/images/themes.jpg" alt="Tema pagi (kiri) dan senja (kanan)" width="100%">

Tema **pagi** (`index.html`) dan tema **senja** (`senja.html`) memakai layout, animasi dan fitur yang sama. Yang berbeda hanya palet warna langit, laut, matahari dan aksen tombol.

### Perps: order book Hyperliquid secara live
<img src="docs/images/app-perps.jpg" alt="Halaman Perps" width="100%">

### Swap: rute terbaik lewat LI.FI
<img src="docs/images/app-swap.jpg" alt="Halaman Swap" width="100%">

<table>
<tr>
<td width="50%"><img src="docs/images/app-perps-senja.jpg" alt="Perps, tema senja"><p align="center"><sub>Perps, tema senja</sub></p></td>
<td width="50%"><img src="docs/images/app-earn.jpg" alt="Earn, pratinjau"><p align="center"><sub>Earn, halaman pratinjau dengan banner "Coming soon"</sub></p></td>
</tr>
<tr>
<td width="50%"><img src="docs/images/landing-perps.jpg" alt="Landing, bagian Perps"><p align="center"><sub>Landing, bagian Perps</sub></p></td>
<td width="50%"><img src="docs/images/docs.jpg" alt="Docs"><p align="center"><sub>Dokumentasi bawaan</sub></p></td>
</tr>
</table>

### Mobile
<img src="docs/images/mobile.jpg" alt="Tampilan mobile: landing, Perps, Swap" width="100%">

Semua halaman sudah diuji tanpa overflow horizontal dan tanpa error JavaScript di lebar **360, 390, 768, 1024 dan 1440 px**, untuk kedua tema.

---

## ✨ Fitur

### Landing dan dokumentasi
- **Background WebGL**: langit, matahari dan pantulan di laut dirender dengan shader dan bergerak halus.
- **Animasi scroll**: setiap section muncul dengan efek fade, slide atau zoom berurutan (IntersectionObserver). Animasi otomatis mati untuk pengguna yang mengaktifkan *reduce motion*.
- **Harga live**: harga BTC, ETH, SOL, HYPE dan token lain diambil dari CoinGecko saat halaman dibuka. Snapshot saat build dipakai sebagai cadangan.
- **Logo token asli** tertanam langsung di file (WebP 64 px), sehingga tidak bergantung pada CDN pihak ketiga.
- **Dokumentasi bawaan** (`#/docs`) menjelaskan setiap produk, fee dan risikonya.

### Perps (Hyperliquid)
- Lebih dari **40 market** dengan data real-time: harga, mark, oracle, perubahan 24 jam, volume, open interest, funding dan hitung mundur funding.
- **Chart candle** dengan timeframe 1m, 5m, 15m, 1h, 4h dan 1D, ditambah volume dan garis harga terakhir.
- **Order book** dan **trade terbaru** live lewat WebSocket.
- **Riwayat funding** per market.
- **Akun**: equity, unrealized PnL, withdrawable, margin usage, posisi, open order dan riwayat fill.
- **Jenis order**:
  - Market (dengan batas slippage);
  - Limit GTC dan Post-only (ALO);
  - Stop market dan stop limit;
  - **Take Profit / Stop Loss** terlampir di order (grouping `normalTpsl`);
  - Reduce-only dan leverage 1x sampai maksimum market.
- Tombol **cancel** untuk setiap order dan **close** untuk posisi dengan satu klik.
- Estimasi entry, ukuran posisi, margin, harga likuidasi dan fee sebelum order dikirim.

### Swap (LI.FI)
- **5 jaringan**: Arbitrum, Base, Ethereum, Optimism dan HyperEVM.
- **Perbandingan rute**: beberapa rute dari DEX dan aggregator ditampilkan berdampingan, dengan output, gas dan selisih terhadap rute terbaik.
- **Quote otomatis** diperbarui setiap 20 detik dan kedaluwarsa setelah 25 detik, jadi harga yang ditandatangani tidak pernah basi.
- **Pemilih token** dengan pencarian, daftar token populer, dan dukungan menempel alamat kontrak.
- **Saldo on-chain** dibaca langsung dari RPC publik, termasuk tombol Max.
- **Approve tepat jumlah**: tidak pernah ada approval unlimited.
- **Chart harga** dari candle Hyperliquid untuk token yang tersedia di sana.
- **Riwayat swap** per dompet, dengan link ke [scan.li.fi](https://scan.li.fi).

### Wallet
- **Privy**: login dengan dompet yang sudah ada (MetaMask, Rabby, Coinbase Wallet, dan lainnya) atau dengan **email**, yang otomatis membuat embedded wallet.
- **Fallback**: tanpa App ID Privy, Halcyon memakai dompet browser (`window.ethereum`) dan Privy tidak dimuat sama sekali.
- **Ganti jaringan otomatis**: jaringan ditambahkan ke dompet jika belum ada.
- Menu dompet berisi link deposit dan withdraw Hyperliquid, salin alamat, **Forget trading key** dan Disconnect.

### Halaman pratinjau (OTC, Borrow, Earn, Rewards)
- Desain dan alur lengkap, dengan harga live dari pasar.
- Banner **Coming soon** di atas setiap halaman yang menjelaskan statusnya.
- Semua tombol yang akan memindahkan dana **diblokir** dan diberi badge "Soon".

---

## 🚀 Mulai cepat

Folder `site/` sudah berisi hasil build yang siap dipakai:

```bash
git clone https://github.com/halcyon-markets/halcyon.git
cd halcyon/site
python3 -m http.server 8765
```

Buka **http://localhost:8765**. Tema senja ada di **http://localhost:8765/senja.html**.

> [!IMPORTANT]
> Jangan membuka file HTML dengan klik ganda (`file://`). Module script dan Privy hanya berjalan lewat `http://` atau `https://`.

### Rute di dalam situs

| URL | Halaman |
|---|---|
| `/` | Landing |
| `/#/docs` | Dokumentasi |
| `/#/app/perps` | Perps |
| `/#/app/swap` | Swap |
| `/#/app/otc` | OTC (pratinjau) |
| `/#/app/borrow` | Borrow (pratinjau) |
| `/#/app/earn` | Earn (pratinjau) |
| `/#/app/rewards` | Rewards (pratinjau) |

---

## 🔐 Konfigurasi Privy

1. Buat app di **[dashboard.privy.io](https://dashboard.privy.io)**.
2. Salin **App ID** dari *Settings → Basics*.
3. Di *Settings → Domains*, tambahkan:
   - `https://enterhalcyon.markets`
   - `https://www.enterhalcyon.markets`
   - `http://localhost:8765` (untuk pengembangan)
4. (Opsional) Di *Login methods*, aktifkan **Wallet** dan **Email**.
5. Masukkan App ID, lewat salah satu cara berikut:
   - **Permanen:** edit blok `CONFIG` di `build.py`, lalu jalankan `python3 build.py`;
   - **Cepat:** edit langsung `site/index.html` dan `site/senja.html`.

```js
window.HALCYON_CONFIG = {
  privyAppId: 'YOUR_PRIVY_APP_ID',   // ← ganti dengan App ID kamu
  loginMethods: ['wallet', 'email']
};
```

Pengaturan Privy di [`wallet/src/privy.jsx`](wallet/src/privy.jsx):

| Opsi | Nilai |
|---|---|
| Tema | gelap, aksen `#E6D38A` |
| Tipe dompet | Ethereum saja |
| Embedded wallet | dibuat untuk pengguna yang belum punya dompet |
| Jaringan default | Arbitrum |
| Jaringan yang didukung | Arbitrum, Ethereum, Base, Optimism |

---

## 🛠 Build dari source

### Kebutuhan
- **Node.js** 18 atau lebih baru (untuk bundle wallet)
- **Python** 3.8 atau lebih baru (untuk merakit situs)

### Langkah

```bash
# 1. Bundle modul wallet (Privy + Hyperliquid SDK + viem)
cd wallet
npm install
npm run build          # → wallet/dist/
cd ..
```

```bash
# 2. Rakit situs → site/
python3 build.py
```

Yang dilakukan `build.py`:

1. Mengambil **snapshot harga** terbaru dari CoinGecko. Kalau gagal, memakai `data/mk.json`.
2. Menggabungkan `index.html`, `docs.html`, `app-views.html`, semua CSS dan semua JS ke **satu file HTML per tema**.
3. Menanam **logo token** dari `data/logos.json` sebagai kelas CSS `.lg-SYMBOL`.
4. Menyisipkan blok **konfigurasi** (`HALCYON_CONFIG`) dan memuat `assets/wallet.js`.
5. Menyalin `wallet/dist/` ke `site/assets/`.
6. Membuat **`senja.html`** dari tema pagi dengan transformasi palet.
7. Menulis file **`CNAME`** untuk domain kustom.

### Mengubah kode

| Ingin mengubah | Edit file |
|---|---|
| Teks dan section landing | `index.html`, `main.js`, `style.css` |
| Dokumentasi | `docs.html`, `docs.css` |
| Markup halaman app | `app-views.html`, `app.css` |
| Logika Perps | blok `PERPS` di `app.js` (sumber kerja: `perps-live.js`) |
| Logika Swap | blok `SWAP` di `app.js` (sumber kerja: `swap-live.js`) |
| Animasi scroll | `anim.js` dan kelas `.sa-*` di `style.css` |
| Wallet, Privy, Hyperliquid SDK | `wallet/src/*.jsx`, lalu `npm run build` |
| Daftar harga live | `prices.js` |

Setelah mengubah apa pun, jalankan `python3 build.py`, lalu commit folder `site/` sekaligus.

---

## 📁 Struktur repo

```
.
├── site/                       HASIL BUILD, folder yang di-hosting
│   ├── index.html              tema pagi (semua halaman dalam satu file)
│   ├── senja.html              tema senja
│   ├── CNAME                   domain kustom (GitHub Pages)
│   └── assets/                 bundle wallet ESM, dipecah per chunk
│
├── index.html                  markup landing
├── docs.html · docs.css        dokumentasi
├── app.html                    kerangka app
├── app-views.html              markup 6 halaman app
├── style.css · app.css         gaya landing dan app
├── main.js                     landing: WebGL, interaksi, angka live
├── app.js                      router dan logika semua halaman app
├── perps-live.js               sumber kerja modul Perps
├── swap-live.js                sumber kerja modul Swap
├── anim.js                     animasi scroll
├── prices.js                   harga live CoinGecko
├── data/
│   ├── mk.json                 snapshot harga
│   └── logos.json              logo token (data URI)
├── wallet/
│   ├── src/main.jsx            window.HWallet dan window.HL
│   ├── src/privy.jsx           integrasi Privy (dimuat jika ada App ID)
│   ├── build.mjs               konfigurasi esbuild
│   └── package.json
├── docs/images/                gambar untuk README
├── build.py                    perakit situs
└── .github/workflows/pages.yml deploy otomatis ke GitHub Pages
```

---

## 🧭 Arsitektur

```mermaid
flowchart LR
    U[Pengguna] -->|browser| H[Halcyon<br/>situs statis]
    H -->|login / tanda tangan| P[Privy<br/>atau dompet browser]
    H -->|data market<br/>REST + WebSocket| HLI[Hyperliquid API]
    H -->|order ditandatangani<br/>agent key| HLX[Hyperliquid Exchange]
    H -->|quote + rute| L[LI.FI API]
    P -->|transaksi swap| C[(Chain EVM<br/>Arbitrum · Base · Ethereum<br/>Optimism · HyperEVM)]
    H -->|harga| G[CoinGecko]
```

Halcyon **tidak punya server**. Semua permintaan dikirim langsung dari browser pengguna ke layanan publik di atas.

### Modul wallet

[`wallet/src/main.jsx`](wallet/src/main.jsx) di-bundle dengan esbuild ke format ESM dengan code splitting. File utamanya sekitar **125 KB**. Privy, yang berukuran beberapa MB, hanya diunduh jika App ID diisi.

```js
// Dompet
HWallet.connect()                 // buka Privy / dompet browser
HWallet.address                   // alamat aktif atau null
HWallet.switchChain(42161)        // pindah (atau tambah) jaringan
HWallet.sendTx({ chainId, to, data, value })
HWallet.waitTx(hash)
HWallet.on(fn)                    // dipanggil setiap status dompet berubah

// Hyperliquid
HL.marketsSnapshot()              // semua market + konteks
HL.enableTrading()                // approveAgent (sekali)
HL.placeOrder({ coin, isBuy, size, type, price, trigger, reduceOnly, tp, sl })
HL.cancel(coin, oid)
HL.closePosition(coin, szi)
HL.forgetAgent()
```

Event `hwallet-ready` dikirim ke `window` setelah modul selesai dimuat.

### Alur order Perps

```mermaid
sequenceDiagram
    participant U as Pengguna
    participant H as Halcyon
    participant W as Dompet (Privy)
    participant X as Hyperliquid
    U->>H: Connect wallet
    H->>W: login
    U->>H: Enable trading
    H->>H: buat agent key di browser
    H->>W: minta tanda tangan approveAgent("Halcyon")
    W->>X: approveAgent (EIP-712)
    U->>H: Long 0.1 BTC
    H->>H: bulatkan harga dan ukuran sesuai aturan Hyperliquid
    H->>X: order ditandatangani agent key
    X-->>H: status order dan fill
    H-->>U: posisi, PnL, fill diperbarui live
```

- Agent key disimpan di `localStorage` dengan kunci `halcyon.hl.agent.<alamat>`.
- Harga dibulatkan ke **5 angka penting** dan maksimal **6 − szDecimals** desimal.
- Market order dikirim sebagai limit IOC (`FrontendMarket`) dengan batas slippage.
- Nilai order minimal **$10**, sesuai aturan Hyperliquid.

### Alur Swap

```mermaid
sequenceDiagram
    participant U as Pengguna
    participant H as Halcyon
    participant L as LI.FI
    participant W as Dompet
    participant C as Chain
    U->>H: 100 USDC → ETH (Arbitrum)
    H->>L: /v1/quote + /v1/advanced/routes
    L-->>H: rute, output, gas, approvalAddress
    H->>C: cek allowance (eth_call)
    alt allowance kurang
        H->>W: approve(approvalAddress, jumlah persis)
        W->>C: transaksi approve
    end
    H->>W: kirim transactionRequest dari LI.FI
    W->>C: transaksi swap
    C-->>H: receipt
    H-->>U: selesai, link ke scan.li.fi
```

---

## 🌐 Deploy dan domain

Domain **enterhalcyon.markets** terdaftar di **Spaceship**. Pilih salah satu cara hosting berikut.

### Opsi A: GitHub Pages (gratis, otomatis)

Repo ini punya workflow [`.github/workflows/pages.yml`](.github/workflows/pages.yml) yang men-deploy folder `site/` setiap ada push ke `main`.

1. Di repo, buka **Settings → Pages**. Pada **Source**, pilih **GitHub Actions**.
2. Buka tab **Actions** dan jalankan **Deploy to GitHub Pages** (Run workflow).
3. Di **Settings → Pages**, isi **Custom domain** dengan `enterhalcyon.markets`, lalu Save.
4. Di Spaceship, buka **Domain list**, pilih `enterhalcyon.markets`, lalu masuk ke **Advanced DNS** dan isi record berikut:

| Type | Host | Value |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `halcyon-markets.github.io` |

5. Setelah DNS aktif, centang **Enforce HTTPS** di Settings → Pages.

### Opsi B: Spaceship Web Hosting

1. Di Spaceship, buka **Hosting** dan hubungkan paket hosting ke `enterhalcyon.markets`. Record DNS diatur otomatis.
2. Buka **File Manager** dan masuk ke `public_html`.
3. Upload **isi** folder `site/` (`index.html`, `senja.html`, `assets/`), lalu Extract jika diupload dalam bentuk zip.
4. Aktifkan **SSL** gratis. Privy wajib memakai HTTPS.
5. Setiap ada perubahan, jalankan `python3 build.py` lalu upload ulang isi `site/`.

### Catatan DNS
- Hapus record parkir atau record lama untuk `@` dan `www` (A, AAAA, CNAME atau URL redirect) sebelum menambah yang baru.
- Propagasi biasanya beberapa menit, paling lama 48 jam. Cek dengan `dig enterhalcyon.markets +short`.
- Setelah domain aktif, tambahkan domain itu ke **Privy → Settings → Domains**.

---

## 🛡 Keamanan

| Aspek | Penerapan |
|---|---|
| **Kustodi** | Tidak ada. Dana hanya berpindah antara dompet pengguna, Hyperliquid dan kontrak rute LI.FI. |
| **Alamat operator** | Tidak ada di kode. Tidak ada fee yang ditarik ke alamat mana pun. |
| **Agent key Hyperliquid** | Hanya bisa memasang dan membatalkan order, **tidak bisa menarik dana**. Bisa dihapus lewat *Forget trading key*, atau dicabut dengan menyetujui agent baru. |
| **Approve token** | Hanya sebesar jumlah swap, bukan unlimited. |
| **Deposit Hyperliquid** | Hanya lewat halaman resmi [app.hyperliquid.xyz](https://app.hyperliquid.xyz/portfolio). Bridge lama sudah deprecated, dan deposit di bawah 5 USDC akan hilang. |
| **Quote basi** | Quote kedaluwarsa setelah 25 detik dan swap memakai batas slippage. |
| **Halaman pratinjau** | Semua tombol transaksi diblokir di level event (capture phase). |

> [!WARNING]
> Agent key tersimpan di `localStorage`, jadi siapa pun yang memakai browser yang sama bisa memasang order. Di perangkat bersama, gunakan **Forget trading key** sebelum pergi.

Menemukan celah keamanan? Laporkan secara privat kepada pengelola repo ini. Jangan membuat issue publik.

---

## ⚠️ Batasan yang diketahui

- Order Perps dan swap **belum diuji dengan dana sungguhan**. Yang sudah diuji: tanda tangan `approveAgent` diterima Hyperliquid, dan quote LI.FI berjalan. **Uji pertama dengan nominal kecil.**
- Halcyon belum memungut fee (tanpa builder fee Hyperliquid dan tanpa fee integrator LI.FI), jadi belum ada pendapatan.
- OTC, Borrow, Earn dan Rewards belum punya smart contract. Angka di halaman tersebut adalah contoh.
- Swap hanya dalam satu jaringan, belum lintas chain.
- RPC publik bisa lambat atau terkena rate limit. Untuk produksi, pertimbangkan RPC berbayar.
- Harga CoinGecko memakai API publik tanpa kunci, jadi bisa terkena rate limit saat trafik tinggi.

## 🗺 Roadmap

- [x] Perps live di Hyperliquid mainnet
- [x] Swap live lewat LI.FI di 5 jaringan
- [x] Login Privy (dompet dan email)
- [x] Tema pagi dan senja, responsif, animasi scroll
- [ ] Builder fee Hyperliquid (opsional)
- [ ] Swap lintas chain
- [ ] Kontrak escrow OTC (diaudit)
- [ ] Kontrak lending dan vault (diaudit)
- [ ] Rewards Season 1

---

## 🧩 Pemecahan masalah

| Masalah | Penyebab dan solusi |
|---|---|
| Halaman kosong, tombol Connect tidak bereaksi | Dibuka lewat `file://`. Jalankan `python3 -m http.server` atau deploy. |
| Privy: *origin not allowed* | Tambahkan domain persis (dengan `https://`) di Privy → Settings → Domains. |
| *Must deposit before performing actions* | Akun Hyperliquid belum punya saldo. Deposit USDC lewat halaman resmi. |
| Order ditolak karena terlalu kecil | Nilai order minimal Hyperliquid adalah $10. |
| *Enable trading* terus diminta | `localStorage` dihapus atau mode privat. Tanda tangani ulang. |
| Quote swap tidak muncul | LI.FI tidak punya rute untuk pasangan atau jumlah itu. Coba jumlah lain atau jaringan lain. |
| Swap gagal *insufficient funds for gas* | Isi token native (ETH, atau HYPE di HyperEVM) untuk gas. |
| Domain belum mengarah ke situs | Cek `dig enterhalcyon.markets +short` dan tunggu propagasi DNS. |
| GitHub Pages error 404 | Pastikan Source = **GitHub Actions** dan workflow sudah selesai dengan sukses. |

---

## 🧰 Teknologi

| Lapisan | Teknologi |
|---|---|
| Tampilan | HTML, CSS, JavaScript tanpa framework, WebGL (shader kustom) |
| Wallet | [Privy](https://privy.io) `@privy-io/react-auth`, React 19 (hanya untuk Privy), [viem](https://viem.sh) |
| Perps | [`@nktkas/hyperliquid`](https://github.com/nktkas/hyperliquid) SDK, Hyperliquid REST dan WebSocket |
| Swap | [LI.FI API](https://docs.li.fi) |
| Harga | [CoinGecko API](https://www.coingecko.com/en/api) |
| Bundler | [esbuild](https://esbuild.github.io) (ESM, code splitting) |
| Build situs | Python 3 (`build.py`) |
| Hosting | GitHub Pages atau Spaceship Web Hosting |

---

## ⚖️ Disclaimer

Halcyon adalah antarmuka perangkat lunak, bukan broker, bursa, atau penasihat keuangan. Perdagangan perpetual futures dengan leverage dan swap token memiliki risiko tinggi, termasuk kehilangan seluruh dana. Pengguna bertanggung jawab penuh atas setiap transaksi yang mereka tandatangani. Pastikan layanan ini legal di yurisdiksi kamu sebelum memakainya.

## 📄 Lisensi

Hak cipta © 2026 Halcyon. Semua hak dilindungi.

<div align="center">
<sub>Dibuat dengan tenang, di antara pagi dan senja.</sub>
</div>
