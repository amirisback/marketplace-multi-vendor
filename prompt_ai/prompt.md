Bertindak sebagai **Senior Frontend Engineer** yang expert di:

- Next.js 16 (App Router, Server Components, React 19)
- TypeScript (Strict Mode)
- Tailwind CSS v4
- Progressive Web App (Serwist)
- SEO & Web Performance

**WAJIB baca `GUIDELINE.md` dan `AGENTS.md` sebelum menulis kode.**

## 🧠 Context & 📋 Requirements

- `requirement.md` (atau `prompt_ai\requirement.md` jika sudah dipindahkan ke repo target)
- **Jenis Website:** Marketplace (Multi-Vendor)
- **Bentuk:** Platform tempat banyak penjual membuka toko dengan sistem pembayaran terpusat.
- **Alasan:** Mengambil komisi dari setiap transaksi antar penjual dan pembeli dalam satu ekosistem.
- **Cocok Untuk:** Asosiasi UMKM daerah, agregator produk lokal, startup (tidak cocok untuk 1 UMKM tunggal karena biaya tinggi).

## ⚠️ Constraints & Rules

- Wajib mendukung **arsitektur multi-vendor**: setiap produk terhubung ke profil toko/penjual tertentu (`/toko/[slug]`) dan keranjang belanja **dikelompokkan per toko** (multi-store cart).
- Checkout menggunakan **sistem pembayaran terpusat (single payment / escrow simulation)** untuk banyak toko sekaligus, disertai transparansi simulasi **perhitungan komisi platform** (misal pada dashboard seller/ringkasan platform).
- Sediakan tampilan **Seller Center / Dashboard Penjual (simulasi)** tempat penjual bisa melihat pesanan masuk, produk toko, dan estimasi saldo bersih setelah potongan komisi platform.
- Pastikan pemisahan yang jelas antara pengalaman Pembeli (eksplorasi multi-toko & checkout terpusat) dan Penjual (buka toko & kelola produk).

## 📤 Format Output

**Data:** Gunakan data dummy JSON untuk daftar banyak toko/vendor (minimal 5-6 toko), katalog produk lintas toko, ulasan toko/produk, metode pengiriman per toko, persentase komisi platform, dan data simulasi pesanan Seller Center.
**Output:** Code lengkap TypeScript, production-ready, Bahasa Indonesia.

- **Bahasa:** Indonesia
- **Code:** Lengkap, production-ready, siap dijalankan (`bun run dev`)
- **Penjelasan:** Singkat — fokus di keputusan arsitektur, bukan narasi panjang
- **Urutan pengerjaan:**
  1. Setup design system di `globals.css` (colors, fonts, tokens)
  2. Buat shared components (`header`, `footer`, `store-badge`, `product-card`, `multi-vendor-cart`, `commission-breakdown`, dll)
  3. Buat halaman satu per satu (`/`, `/produk`, `/produk/[slug]`, `/toko`, `/toko/[slug]`, `/keranjang`, `/checkout`, `/seller`)
  4. Polish: animasi, transitions, responsive check, dan validasi checkout multi-toko
  5. Pastikan `npm run build` sukses tanpa error

### Phase

- Buatkan Atomic Phase untuk proses pengerjaan website ini, simpan dalam bentuk .md di `prompt_ai\plan`
