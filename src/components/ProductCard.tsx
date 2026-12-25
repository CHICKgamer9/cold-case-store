import Image from "next/image";
import Link from "next/link";
import { Clock, FileText, Package, Users } from "lucide-react";
import { formatAud } from "@/lib/format";
import type { Product } from "@/types/store";

export function ProductCard({ product }: { product: Product }) {
  const cover = product.images[0] || {
    url: "/images/case-001-cover.svg",
    alt: product.title,
  };

  return (
    <article className="dossier-card rounded-sm overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:border-brass/50">
      <Link href={`/cases/${product.slug}`} className="block relative aspect-[4/3] bg-noir overflow-hidden">
        <Image
          src={cover.url}
          alt={cover.alt}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 hover:scale-[1.02]"
        />
        <span className="absolute top-3 left-3 bg-noir/85 border border-dossier-border px-2.5 py-1 font-mono text-[11px] uppercase tracking-widest text-paper">
          {product.caseCode}
        </span>
        <span className="absolute top-3 right-3 bg-crimson/90 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-ink">
          {product.difficulty}
        </span>
      </Link>

      <div className="p-5 flex-1 flex flex-col gap-4">
        <div className="space-y-1.5">
          <Link href={`/cases/${product.slug}`} className="group">
            <h3 className="font-serif text-xl text-ink group-hover:text-paper transition-colors">
              {product.title}
            </h3>
          </Link>
          <p className="text-sm text-ink-muted line-clamp-3 leading-relaxed">
            {product.description}
          </p>
        </div>

        <div className="flex flex-wrap gap-3 font-mono text-xs text-ink-muted border-y border-dossier-border py-2.5">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-brass" aria-hidden="true" />
            {product.playTime}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-brass" aria-hidden="true" />
            {product.playerCount}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs font-mono">
          {product.formats.digital.enabled && (
            <div className="rounded-sm border border-dossier-border bg-noir/60 p-2.5">
              <div className="flex items-center gap-1.5 text-ink-muted">
                <FileText className="h-3.5 w-3.5 text-brass" aria-hidden="true" />
                <span>Digital PDF</span>
              </div>
              <p className="mt-1 text-sm font-bold text-paper">
                {formatAud(product.formats.digital.priceCents)}
              </p>
            </div>
          )}
          {product.formats.physical.enabled && (
            <div className="rounded-sm border border-dossier-border bg-noir/60 p-2.5">
              <div className="flex items-center gap-1.5 text-ink-muted">
                <Package className="h-3.5 w-3.5 text-brass" aria-hidden="true" />
                <span>Posted Pack</span>
              </div>
              <p className="mt-1 text-sm font-bold text-paper">
                {formatAud(product.formats.physical.priceCents)}
              </p>
            </div>
          )}
        </div>

        <div className="mt-auto pt-1">
          <Link
            href={`/cases/${product.slug}`}
            className="block w-full text-center rounded-sm bg-crimson hover:bg-crimson-hover px-4 py-2.5 font-mono text-xs uppercase tracking-widest text-ink font-bold transition-colors"
          >
            Inspect Case File
          </Link>
        </div>
      </div>
    </article>
  );
}
