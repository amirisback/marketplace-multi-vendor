import Link from "next/link";
import { BrandLogoIcon, ShieldCheckIcon } from "./icons";

export interface SiteFooterLabels {
  copyright: string;
  buyerTitle: string;
  sellerTitle: string;
  ecosystemTitle: string;
  escrowNote: string;
  products: string;
  stores: string;
  cart: string;
  checkout: string;
  sellerCenter: string;
}

export function SiteFooter({ labels }: { labels: SiteFooterLabels }) {
  const year = new Date().getFullYear().toString();

  return (
    <footer className="mt-16 border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-primary"
            >
              <BrandLogoIcon className="h-8 w-8" />
              <span className="text-base font-bold tracking-tight text-foreground">
                PasarKarya Nusantara
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Agregator marketplace multi-vendor untuk produk UMKM &amp;
              kerajinan lokal Indonesia dengan alur pembayaran terpusat dan
              perhitungan komisi transparan.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-foreground">
              {labels.buyerTitle}
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/produk" className="hover:text-primary">
                  {labels.products}
                </Link>
              </li>
              <li>
                <Link href="/toko" className="hover:text-primary">
                  {labels.stores}
                </Link>
              </li>
              <li>
                <Link href="/keranjang" className="hover:text-primary">
                  {labels.cart}
                </Link>
              </li>
              <li>
                <Link href="/checkout" className="hover:text-primary">
                  {labels.checkout}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-foreground">
              {labels.sellerTitle}
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/seller" className="hover:text-seller">
                  {labels.sellerCenter}
                </Link>
              </li>
              <li>
                <Link
                  href="/seller#tambah-produk"
                  className="hover:text-seller"
                >
                  Tambah Produk Baru
                </Link>
              </li>
              <li>
                <Link href="/toko/tenun-sari-ntt" className="hover:text-seller">
                  Contoh Etalase Vendor
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
              <ShieldCheckIcon className="h-4 w-4 text-primary" />
              {labels.ecosystemTitle}
            </h2>
            <p className="mt-3 rounded-xl border border-primary/20 bg-primary-soft/60 p-3.5 text-xs leading-relaxed text-muted-foreground">
              {labels.escrowNote}
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>{labels.copyright.replace("{year}", year)}</p>
          <p>Komisi Platform 6% • 94% Pendapatan Bersih Penjual</p>
        </div>
      </div>
    </footer>
  );
}
