## 🧠 Context

- **Nama Website:** Diserahkan ke AI (sesuai contoh asosiasi UMKM daerah / agregator produk lokal / startup marketplace niche)
- **Jenis Website:** Marketplace (Multi-Vendor)
- **Bentuk:** Platform tempat banyak penjual membuka toko dengan sistem pembayaran terpusat.
- **Alasan:** Mengambil komisi dari setiap transaksi antar penjual dan pembeli dalam satu ekosistem.
- **Cocok Untuk:** Asosiasi UMKM daerah, agregator produk lokal, startup (tidak cocok untuk 1 UMKM tunggal karena biaya tinggi).
- **Objective:** Membangun platform Marketplace Multi-Vendor yang mempertemukan banyak penjual (toko) dan pembeli dalam satu ekosistem lengkap dengan etalase per toko, keranjang multi-toko, sistem pembayaran terpusat, serta dashboard penjual dengan skema komisi platform.
- **Project Base:** Repository ini (`Init-nextjs-app`) — sudah ter-setup dengan Next.js 16, Tailwind CSS v4, TypeScript strict, Serwist PWA
- **Target Audience:** Pembeli produk lokal/UMKM lintas toko dan para penjual/merchant yang ingin membuka etalase dalam satu platform ekosistem.
- **Tujuan Bisnis:** Membangun ekosistem transaksi terpusat antar banyak penjual dan pembeli untuk memperoleh pendapatan dari komisi setiap transaksi yang berhasil.

## 📋 Requirements

### Halaman yang dibutuhkan

1. **Homepage** (`/`) — Hero promo ekosistem marketplace, kategori produk, highlight toko unggulan/terverifikasi, produk terlaris lintas penjual, dan ajakan "Buka Toko Gratis".
2. **Eksplorasi Produk** (`/produk`) — Pencarian global & filter berdasarkan kategori, lokasi toko, harga, rating, dan penjual.
3. **Detail Produk** (`/produk/[slug]`) — Info produk lengkap, varian, kartu info toko penjual (rating, lokasi, tautan ke toko), ulasan, dan tambah ke keranjang.
4. **Direktori & Profil Toko Penjual** (`/toko` & `/toko/[slug]`) — Halaman etalase khusus tiap penjual lengkap dengan banner toko, rating, lokasi, daftar produk milik toko tersebut, dan filter etalase.
5. **Keranjang Multi-Toko & Checkout Terpusat** (`/keranjang` & `/checkout`) — Item keranjang dikelompokkan otomatis berdasarkan toko, pilihan kurir per toko, namun dibayar sekaligus dalam 1 transaksi pembayaran terpusat (simulasi escrow).
6. **Dashboard Penjual / Buka Toko** (`/seller`) — Simulasi Seller Center: tambah produk baru, daftar pesanan masuk, statistik penjualan, serta rincian potongan komisi platform vs pendapatan bersih penjual.

### Fitur Utama
- [ ] Dukungan banyak toko/vendor masing-masing dengan halaman etalase sendiri (`/toko/[slug]`)
- [ ] Keranjang belanja multi-vendor yang mengelompokkan item & ongkir per toko
- [ ] Sistem pembayaran terpusat (1 kali bayar untuk belanja dari berbagai toko sekaligus)
- [ ] Simulasi perhitungan komisi platform & saldo bersih penjual di Dashboard Penjual (`/seller`)
- [ ] Fitur tambah produk toko di simulasi Seller Center yang langsung muncul di etalase (`localStorage`)

### Desain & UI

- **Style:** Modern E-Commerce Ecosystem & Scalable Platform — Serahkan ke AI sesuaikan dengan Thema Website
- **Color Palette:** Segar, terpercaya, dengan hierarki visual jelas membedakan info produk dan identitas toko — Serahkan ke AI sesuaikan dengan Thema Website
- **Typography:** Gunakan Geist (sudah setup) atau font lain dari Google Fonts
- **Layout:** Mobile-first, responsive
- **Dark Mode:** Wajib support

### Referensi Web
- Platform marketplace multi-vendor modern (skala agregator UMKM / produk lokal) dengan alur checkout terpusat yang jelas dan dashboard penjual ringkas.
