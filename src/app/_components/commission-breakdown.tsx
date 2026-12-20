import { formatRupiah } from "@/lib/marketplace";

export interface CommissionBreakdownProps {
  grossAmount: number;
  commissionFee: number;
  netSellerAmount: number;
  commissionRate?: number;
  title?: string;
  compact?: boolean;
}

export function CommissionBreakdown({
  grossAmount,
  commissionFee,
  netSellerAmount,
  commissionRate = 0.06,
  title = "Simulasi Komisi Platform vs Pendapatan Bersih",
  compact = false,
}: CommissionBreakdownProps) {
  const ratePct = Math.round(commissionRate * 100);
  const netPct = 100 - ratePct;

  return (
    <div
      className={`rounded-xl border border-seller/25 bg-seller-soft/70 ${
        compact ? "p-3.5" : "p-5"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold tracking-wide text-seller uppercase">
          {title}
        </p>
        <span className="rounded-full bg-seller/15 px-2 py-0.5 text-[11px] font-semibold text-seller tabular-nums">
          {ratePct}% Fee
        </span>
      </div>

      {/* Stacked proportion bar (6% platform commission vs 94% seller payout) */}
      <div
        className="mt-3 flex h-2.5 w-full overflow-hidden rounded-full bg-muted"
        role="img"
        aria-label={`${netPct}% untuk penjual, ${ratePct}% komisi platform`}
      >
        <div className="h-full basis-[94%] bg-primary transition-all" />
        <div className="h-full basis-[6%] bg-seller transition-all" />
      </div>

      <dl className="mt-3 space-y-2 text-sm">
        <div className="flex items-center justify-between gap-2">
          <dt className="text-muted-foreground">Penjualan Bruto (Produk)</dt>
          <dd className="font-semibold text-foreground tabular-nums">
            {formatRupiah(grossAmount)}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="flex items-center gap-1.5 text-muted-foreground">
            <span
              className="h-2 w-2 rounded-full bg-seller"
              aria-hidden="true"
            />
            Potongan Komisi Platform ({ratePct}%)
          </dt>
          <dd className="font-semibold text-seller tabular-nums">
            − {formatRupiah(commissionFee)}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-seller/20 pt-2">
          <dt className="flex items-center gap-1.5 font-semibold text-foreground">
            <span
              className="h-2 w-2 rounded-full bg-primary"
              aria-hidden="true"
            />
            Pendapatan Bersih Penjual ({netPct}%)
          </dt>
          <dd className="text-base font-bold text-primary tabular-nums">
            {formatRupiah(netSellerAmount)}
          </dd>
        </div>
      </dl>
    </div>
  );
}
