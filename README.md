# Sistem Verifikasi Ijazah On-Chain

Sistem verifikasi ijazah digital berbasis blockchain menggunakan smart contract Solidity di jaringan **Ethereum Sepolia Testnet**. Proyek ini dikembangkan untuk mata kuliah Teknologi Blockchain, Program Studi Sistem Informasi, Institut Teknologi PLN.

## Deskripsi Singkat

Sistem ini mencatat hash SHA-256 dari dokumen ijazah ke dalam smart contract sehingga keasliannya dapat diverifikasi oleh siapa pun secara publik, tanpa perlu menghubungi pihak universitas. File PDF asli **tidak pernah** disimpan on-chain maupun di server — hanya hash-nya yang dicatat.

## Anggota Kelompok

| NIM | Nama | Kontribusi |
|---|---|---|
| 202332037 | Fabianus Hans Hamonangan Lumban T | Tinjauan pustaka, kriptografi, diagram arsitektur |
| 202332041 | Thaheera Heiza Syarifatunnisa | Analisis studi kasus, justifikasi blockchain |
| 202332048 | Amanda Putri Allycia | Smart contract, front-end, UI, Alchemy, MetaMask |
| 202332054 | Elisabeth Hermina Tania Tanaboleng | Dokumentasi laporan, pengujian fungsional |

Dosen Pengampu: Riani Saputri Abadi, S.T., M.Kom

## Tech Stack

- **Smart Contract:** Solidity 0.8.19
- **IDE Deployment:** Remix IDE
- **Jaringan:** Ethereum Sepolia Testnet (Chain ID: 11155111)
- **RPC Provider:** Alchemy
- **Wallet:** MetaMask
- **Front-end:** HTML, CSS, JavaScript vanilla
- **Library Web3:** Ethers.js v6

## Struktur Folder

```
verifikasi-ijazah-blockchain/
├── contracts/
│   └── CertificateVerification.sol   # Smart contract utama
├── pages/
│   ├── index.html                    # Halaman verifikasi publik
│   ├── admin_gate.html               # Login admin (MetaMask)
│   └── admin_dashboard.html          # Dashboard kelola sertifikat
├── css/
│   ├── global.css
│   ├── public.css
│   └── admin.css
├── js/
│   ├── config.js                     # Alamat contract & ALLOWED_ADMINS
│   ├── contract.js                   # ABI & inisialisasi contract instance
│   ├── verify-public.js              # Logika 3 mode verifikasi
│   ├── admin-gate.js                 # Logika login & pengecekan owner
│   ├── admin-dashboard.js            # Logika tambah/update/revoke
│   └── hash-utils.js                 # Fungsi hitung SHA-256 di browser
├── docs/
│   └── LAPORAN_UAS_BLOCKCHAIN_KELOMPOK3.pdf
└── README.md
```

## Informasi Deployment

| Komponen | Keterangan |
|---|---|
| Jaringan | Ethereum Sepolia Testnet |
| Contract Address | `0x684f00Ff9741E7949d0Fc4c422bf6773a1f25cCf` |
| Wallet Owner | `0x36D09bc3b171D40A456c13eE83a4DaaD81a1c3E4` |
| Explorer | [Sepolia Etherscan](https://sepolia.etherscan.io) |

## Cara Menjalankan Proyek (Setup Lokal)

### Prasyarat
- Browser modern (Chrome/Brave/Edge) dengan ekstensi [MetaMask](https://metamask.io) terpasang
- Akun MetaMask sudah diarahkan ke jaringan **Sepolia Testnet**
- Saldo Sepolia ETH (opsional, hanya diperlukan admin untuk transaksi tulis) — bisa didapat gratis dari [Sepolia Faucet](https://sepoliafaucet.com)
- [Visual Studio Code](https://code.visualstudio.com/) dengan ekstensi **Live Server**
- (Opsional) [Git](https://git-scm.com/) untuk clone repository

### Langkah Instalasi

1. **Clone repository**
   ```bash
   git clone https://github.com/USERNAME/verifikasi-ijazah-blockchain.git
   cd verifikasi-ijazah-blockchain
   ```

2. **Atur konfigurasi contract**

   Buka `js/config.js`, pastikan isinya sesuai berikut:
   ```javascript
   const CONTRACT_ADDRESS = "0x684f00Ff9741E7949d0Fc4c422bf6773a1f25cCf";
   const RPC_URL = "https://eth-sepolia.g.alchemy.com/v2/YOUR_ALCHEMY_API_KEY";
   const ALLOWED_ADMINS = [
     "0x36D09bc3b171D40A456c13eE83a4DaaD81a1c3E4"
   ];
   ```
   > Ganti `YOUR_ALCHEMY_API_KEY` dengan API key Alchemy milik kalian sendiri (daftar gratis di [alchemy.com](https://www.alchemy.com)). Jangan commit API key asli ke repository publik.

3. **Jalankan dengan Live Server**
   - Buka folder proyek di VS Code
   - Klik kanan pada `pages/index.html` → **Open with Live Server**
   - Browser otomatis terbuka di `http://127.0.0.1:5500/pages/index.html`

4. **Akses sebagai Publik (Verifikasi)**
   - Buka `index.html` — tidak perlu MetaMask
   - Pilih salah satu dari 3 mode: Verifikasi NIM / Verifikasi PDF / Verifikasi Gabungan

5. **Akses sebagai Admin (Kelola Sertifikat)**
   - Buka `admin_gate.html`
   - Klik **Hubungkan MetaMask**
   - Pastikan wallet yang connect adalah wallet owner contract (lihat tabel deployment di atas)
   - Setelah lolos verifikasi, kalian akan diarahkan otomatis ke `admin_dashboard.html`

### Deploy Ulang Smart Contract (opsional)

Jika ingin deploy contract versi kalian sendiri:
1. Buka [Remix IDE](https://remix.ethereum.org)
2. Buat file baru, salin isi `contracts/CertificateVerification.sol`
3. Compile dengan compiler versi **0.8.19**
4. Pada tab **Deploy & Run Transactions**, pilih environment **Injected Provider - MetaMask**
5. Pastikan MetaMask berada di jaringan **Sepolia**
6. Klik **Deploy** dan konfirmasi transaksi di MetaMask
7. Salin contract address baru, update di `js/config.js`

## Fungsi Smart Contract

| Fungsi | Tipe | Deskripsi |
|---|---|---|
| `addCertificate` | Write / onlyOwner | Menambahkan data ijazah baru |
| `verifyCertificate` | Read / public | Verifikasi data ijazah berdasarkan NIM |
| `revokeCertificate` | Write / onlyOwner | Mencabut status validitas ijazah |
| `updateCertificate` | Write / onlyOwner | Memperbarui data ijazah |
| `getTotalCertificates` | Read / public | Jumlah total sertifikat tersimpan |
| `getCertificateByIndex` | Read / public | Mengambil data berdasarkan index |

## Pengujian

9 skenario pengujian fungsional (sukses & gagal) telah dilakukan dan didokumentasikan lengkap pada laporan (`docs/LAPORAN_UAS_BLOCKCHAIN_KELOMPOK3.pdf`, Bab VII).

## Keterbatasan & Pengembangan Selanjutnya

Lihat Bab VIII pada laporan untuk detail refleksi keamanan, keterbatasan sistem (mis. belum ada transfer ownership, data masih plaintext on-chain), dan arah pengembangan (integrasi IPFS, migrasi ke Layer 2, dsb).

## Lisensi

Proyek ini dibuat untuk keperluan akademik (Tugas Akhir Mata Kuliah Teknologi Blockchain) dan bersifat proof-of-concept, belum production-ready.
