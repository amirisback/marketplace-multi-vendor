import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";
import { StoreIcon } from "@/app/_components/icons";
import { StoresDirectoryClient } from "./stores-directory-client";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getCurrentDictionary();
  return generatePageSeo({
    title: dict.marketplace.storesPageTitle,
    description: dict.marketplace.storesPageSubtitle,
    locale,
    pathname: "/toko",
  });
}

export default async function StoresPage() {
  const { dict } = await getCurrentDictionary();

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wider text-primary uppercase">
            Vendor Terverifikasi
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {dict.marketplace.storesPageTitle}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
            {dict.marketplace.storesPageSubtitle}
          </p>
        </div>
        <Link
          href="/seller"
          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-seller px-5 text-sm font-semibold text-seller-foreground transition-opacity hover:opacity-92"
        >
          <StoreIcon className="h-4 w-4" />
          <span>{dict.home.ctaOpenStore}</span>
        </Link>
      </div>

      <StoresDirectoryClient />
    </main>
  );
}
