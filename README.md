# Halcyon

🌐 **https://enterhalcyon.markets**

Halcyon adalah antarmuka trading on-chain dengan background langit, laut dan matahari dari WebGL. Tersedia dalam dua tema, **pagi** dan **senja**.

- **Perps** live di **Hyperliquid mainnet**: order sungguhan yang ditandatangani dompet pengguna.
- **Swap** live lewat **LI.FI**: rute terbaik dari banyak DEX dan aggregator.
- **Connect wallet** memakai **Privy** (dompet yang sudah ada, atau email dengan embedded wallet).
- **OTC, Borrow, Earn, Rewards** berupa halaman pratinjau: harga live, tombol transaksi "Coming soon".

Situs ini statis (HTML, CSS dan JS). Tidak butuh server backend, dan Halcyon tidak pernah memegang dana pengguna.

---

## Daftar isi
1. [Fitur](#fitur)
2. [Struktur repo](#struktur-repo)
3. [Mulai cepat](#mulai-cepat)
4. [Konfigurasi Privy](#konfigurasi-privy)
5. [Build dari source](#build-dari-source)
6. [Deploy dan domain (DNS)](#deploy-dan-domain-dns)
7. [Cara kerja](#cara-kerja)
8. [Keamanan](#keamanan)
9. [Batasan yang diketahui](#batasan-yang-diketahui)
10. [Pemecahan masalah](#pemecahan-masalah)

---

## Fitur

### Landing dan Docs
- Background WebGL berupa langit, laut dan matahari yang bergerak, dengan dua tema (`index.html` pagi, `senja.html` senja).
- Animasi muncul saat scroll di setiap section (IntersectionObserver). Animasi otomatis mati kalau perangkat memakai *reduce motion*.
- Harga token live dari CoinGecko, dengan snapshot saat build sebagai cadangan. Logo token asli sudah tertanam di file.
- Responsif: sudah dicek di lebar 360, 390, 768, 1024 dan 1440px.

### Perps (Hyperliquid)
- Lebih dari 40 market dengan data live lewat WebSocket: harga, mark, oracle, perubahan 24 jam dan funding.
- Chart candle (1m sampai 1D), order book, trade terbaru dan riwayat funding.
- Akun pengguna: equity, PnL, withdrawable, margin usage, posisi, open order dan fill.
- Jenis order: Market, Limit (GTC dan Post-only) dan Stop, dengan **Take Profit / Stop Loss**, leverage dan reduce-only.
- Tombol cancel order dan close posisi.

### Swap (LI.FI)
- Jaringan: **Arbitrum, Base, Ethereum, Optimism dan HyperEVM**.
- Quote live dengan perbandingan beberapa rute. Quote diperbarui setiap 20 detik dan kedaluwarsa setelah 25 detik.
- Saldo token, pemilih token (bisa ditempel alamat kontrak) dan pengaturan slippage.
- Approve **hanya sebesar jumlah yang di-swap**, lalu swap, lalu menunggu konfirmasi.
- Riwayat swap per dompet (localStorage) dengan link ke `scan.li.fi`.
- Halcyon fee **0%**. Pengguna hanya membayar gas dan fee protokol rute.

### Halaman pratinjau
OTC, Borrow, Earn dan Rewards menampilkan harga live dan contoh data. Semua tombol yang memindahkan dana diblokir dan menampilkan "Coming soon".

---

## Struktur repo

```
.
├── site/                 ← HASIL BUILD, siap deploy (folder ini yang di-hosting)
│   ├── index.html        ← tema pagi
│   ├── senja.html        ← tema senja
│   └── assets/           ← bundle wallet (Privy, Hyperliquid SDK, viem), dipecah per chunk
│
├── index.html            ← markup landing
├── docs.html, docs.css   ← halaman docs
├── app.html              ← kerangka app
├── app-views.html        ← markup 6 halaman app
├── style.css, app.css    ← gaya
├── main.js               ← landing (WebGL, interaksi)
├── app.js                ← router dan logika semua halaman app
├── perps-live.js         ← sumber modul Perps (sudah disalin ke app.js)
├── swap-live.js          ← sumber modul Swap (sudah disalin ke app.js)
├── anim.js               ← animasi scroll
├── prices.js             ← harga live (CoinGecko)
├── data/                 ← snapshot harga (mk.json) dan logo (logos.json)
├── build.py              ← menggabungkan semuanya ke site/
├── wallet/
│   ├── src/main.jsx      ← window.HWallet dan window.HL (wallet, Hyperliquid)
│   ├── src/privy.jsx     ← integrasi Privy (dimuat hanya jika App ID diisi)
│   ├── build.mjs         ← konfigurasi esbuild
│   └── package.json
└── .github/workflows/pages.yml  ← deploy otomatis site/ ke GitHub Pages
```

> `perps-live.js` dan `swap-live.js` adalah salinan kerja. Versi yang dipakai ada di dalam `app.js`, di antara penanda `PERPS`/`SWAP` dan `SWAP`/`OTC`. Kalau salah satunya diubah, salin ulang ke `app.js`.

---

## Mulai cepat

Folder `site/` sudah jadi. Cukup sajikan lewat HTTP:

```bash
cd site
python3 -m http.server 8765
```

Buka http://localhost:8765 (tema senja: http://localhost:8765/senja.html).

> **Jangan buka file HTML dengan klik ganda (`file://`).** Module script dan Privy hanya jalan lewat `http://` atau `https://`.

---

## Konfigurasi Privy

1. Buat app di https://dashboard.privy.io.
2. Salin **App ID** dari Settings → Basics.
3. Di Settings → Domains, tambahkan semua alamat situs, misalnya:
   - `https://enterhalcyon.markets`
   - `https://www.enterhalcyon.markets`
   - `http://localhost:8765` (untuk tes lokal)
4. Isi App ID di `build.py` (blok `CONFIG`) lalu build ulang, **atau** edit langsung `site/index.html` dan `site/senja.html`:

```js
window.HALCYON_CONFIG = {
  privyAppId: 'YOUR_PRIVY_APP_ID',   // ← ganti dengan App ID kamu
  loginMethods: ['wallet', 'email']
};
```

Selama nilainya masih `YOUR_PRIVY_APP_ID`, tombol **Connect wallet** memakai dompet browser (MetaMask, Rabby, dan sejenisnya) dan Privy tidak dimuat sama sekali.

Pengaturan Privy di `wallet/src/privy.jsx`:
- tema gelap, warna aksen `#E6D38A`;
- embedded wallet dibuat otomatis untuk pengguna yang login dengan email;
- jaringan default Arbitrum; jaringan yang didukung Arbitrum, Ethereum, Base dan Optimism.

---

## Build dari source

Kebutuhan: **Node.js 18 atau lebih baru** dan **Python 3.8 atau lebih baru**.

```bash
# 1. bundle wallet (cukup sekali, atau setiap kali wallet/src berubah)
cd wallet
npm install
npm run build        # menghasilkan wallet/dist/
cd ..
```

```bash
# 2. gabungkan semuanya ke site/
python3 build.py
```

`build.py` mengerjakan beberapa hal:
- mengambil snapshot harga terbaru dari CoinGecko (kalau gagal, memakai `data/mk.json`);
- menanam CSS, JS, logo dan views ke satu file HTML per tema;
- menyalin `wallet/dist/` ke `site/assets/`;
- membuat `senja.html` dari `index.html` lewat transformasi warna.

Setelah build, commit folder `site/` supaya hosting bisa langsung men-deploy-nya.

---

## Deploy dan domain (DNS)

Domain dikelola di **Spaceship** (spaceship.com). Ada dua cara untuk meng-hosting situs.

### Opsi A: Spaceship Web Hosting
Pakai cara ini kalau kamu punya paket hosting di Spaceship.

1. Di Spaceship, masuk ke **Hosting**, pilih paket hosting, lalu hubungkan dengan domain kamu. Record DNS-nya diatur otomatis oleh Spaceship.
2. Buka **File Manager** dan masuk ke folder root situs (biasanya `public_html`).
3. Upload **isi** folder `site/`, yaitu `index.html`, `senja.html` dan folder `assets/`, langsung ke `public_html`. Jangan upload folder `site` itu sendiri. Cara mudahnya: zip isi `site/`, upload, lalu pakai **Extract** di File Manager.
4. Aktifkan **SSL** (gratis) di pengaturan hosting supaya situs bisa dibuka lewat `https://`. Privy wajib memakai HTTPS.
5. Setiap kali ada perubahan, jalankan `python3 build.py` lalu upload ulang isi `site/`.

### Opsi B: GitHub Pages (gratis), DNS di Spaceship
Repo ini sudah punya workflow `.github/workflows/pages.yml` yang men-deploy folder `site/` otomatis setiap ada push ke `main`.

1. Di GitHub, buka repo lalu **Settings → Pages**. Pada **Source**, pilih **GitHub Actions**.
2. Push ke `main`, atau jalankan workflow secara manual dari tab **Actions**. Setelah selesai, situs bisa dibuka di `https://USERNAME.github.io/REPO/`.
3. Masih di **Settings → Pages**, isi **Custom domain** dengan `enterhalcyon.markets`, lalu klik Save.
4. Di Spaceship, buka **Domain list**, pilih domain kamu, lalu buka **Advanced DNS** dan tambahkan record berikut:

| Type  | Host  | Value                 |
|-------|-------|-----------------------|
| A     | `@`   | `185.199.108.153`     |
| A     | `@`   | `185.199.109.153`     |
| A     | `@`   | `185.199.110.153`     |
| A     | `@`   | `185.199.111.153`     |
| CNAME | `www` | `USERNAME.github.io`  |

5. Setelah DNS aktif, centang **Enforce HTTPS** di Settings → Pages.

GitHub Pages untuk repo **private** butuh akun GitHub berbayar. Dengan akun gratis, repo harus public.

**Catatan DNS:**
- Di Spaceship, hapus dulu record parkir atau record lama untuk `@` dan `www` (A, AAAA, CNAME atau URL redirect) sebelum menambah yang baru.
- Propagasi biasanya beberapa menit, paling lama 48 jam. Cek dengan `dig enterhalcyon.markets +short`.
- Jangan lupa tambahkan domain ke **Privy → Settings → Domains**, baik dengan maupun tanpa `www`.

---

## Cara kerja

### Wallet (`wallet/src/main.jsx`)
Bundle ESM dibuat dengan esbuild dan dipecah per chunk. File utamanya sekitar 125 KB. Privy (beberapa MB) hanya dimuat jika App ID diisi.

Bundle ini menyediakan dua API global:

- `window.HWallet`: `connect()`, `disconnect()`, `address`, `chainId`, `switchChain()`, `sendTx()`, `waitTx()`, `on(fn)`.
- `window.HL`: klien Hyperliquid (`info`, `getSubs`, `meta`, `marketsSnapshot`, `enableTrading`, `setLeverage`, `placeOrder`, `cancel`, `closePosition`, `forgetAgent`).

Event `hwallet-ready` dikirim ke `window` saat modul siap.

### Alur trading Perps
1. Pengguna connect wallet, lalu deposit USDC ke Hyperliquid lewat halaman resmi: https://app.hyperliquid.xyz/portfolio.
2. **Enable trading**: browser membuat *agent key* baru, lalu pengguna menandatangani `approveAgent` (nama agent `Halcyon`) sekali saja. Key disimpan di `localStorage` (`halcyon.hl.agent.<alamat>`).
3. Order ditandatangani dengan agent key dan dikirim langsung ke API Hyperliquid. Harga dibulatkan sesuai aturan Hyperliquid: 5 angka penting dan maksimal `6 − szDecimals` desimal.
4. Posisi, order dan fill diperbarui live.

### Alur Swap
1. `GET https://li.quest/v1/quote` dan `POST /v1/advanced/routes` (dengan `integrator=halcyon`) mengambil quote dan membandingkan rute.
2. Allowance diperiksa lewat RPC publik. Jika kurang, pengguna diminta `approve` ke `approvalAddress` LI.FI sebesar jumlah yang di-swap.
3. Transaksi `transactionRequest` dari LI.FI dikirim lewat dompet, lalu ditunggu sampai receipt keluar.

### Harga
`prices.js` mengambil CoinGecko `simple/price` dengan timeout 2,5 detik. Hasilnya tersedia di `window.HPRICE` dan promise `window.HLIVE`. Kalau gagal, snapshot saat build yang dipakai.

---

## Keamanan

- **Tanpa custodian:** dana hanya berpindah antara dompet pengguna, Hyperliquid dan kontrak rute LI.FI. Tidak ada alamat operator di kode.
- **Agent key** bisa memasang dan membatalkan order, tapi **tidak bisa menarik dana**. Agent key bisa dicabut kapan saja dari menu dompet di aplikasi, atau dengan menyetujui agent baru di Hyperliquid.
- **Approve token** hanya sebesar jumlah yang di-swap, bukan unlimited.
- **Deposit Hyperliquid** hanya lewat halaman resmi Hyperliquid. Bridge lama sudah deprecated, dan deposit di bawah 5 USDC akan hilang.
- Agent key tersimpan di `localStorage`, jadi siapa pun yang punya akses ke browser itu bisa memasang order. Sarankan pengguna memakai **Forget trading key** di perangkat bersama.

---

## Batasan yang diketahui

- Order Perps dan swap **belum diuji dengan dana sungguhan** oleh pengembang. Yang sudah dicek: tanda tangan `approveAgent` diterima Hyperliquid (yang membalas "harus deposit dulu"), dan quote LI.FI berjalan. **Uji pertama dengan nominal kecil.**
- Halcyon tidak memungut fee (tidak ada builder fee Hyperliquid dan tidak ada fee integrator LI.FI), jadi belum ada sumber pendapatan.
- OTC, Borrow, Earn dan Rewards belum punya smart contract. Isinya hanya contoh.
- Swap hanya dalam satu jaringan (tidak lintas chain).
- RPC publik bisa lambat atau terkena rate limit. Untuk produksi, pertimbangkan RPC berbayar.

---

## Pemecahan masalah

| Masalah | Solusi |
|---|---|
| Halaman kosong atau tombol Connect tidak bereaksi | Jangan buka lewat `file://`. Jalankan `python3 -m http.server` atau deploy. |
| Privy: "origin not allowed" | Tambahkan domain persis (dengan `https://`) di Privy → Settings → Domains. |
| "Must deposit before performing actions" | Akun belum punya saldo di Hyperliquid. Deposit USDC dulu. |
| Order ditolak karena terlalu kecil | Nilai order minimal Hyperliquid adalah $10. |
| Quote swap tidak muncul | Cek saldo dan jaringan. LI.FI mungkin tidak punya rute untuk pasangan atau jumlah itu. |
| Domain belum mengarah ke situs | Cek record DNS (`dig enterhalcyon.markets`) dan tunggu propagasi. |

---

## Lisensi

Hak cipta © Halcyon. Semua hak dilindungi. Tambahkan file `LICENSE` kalau ingin membuka source.
