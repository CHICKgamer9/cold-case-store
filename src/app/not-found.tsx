import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 text-center space-y-5">
      <span className="stamp">FILE MISSING // 404</span>
      <h1 className="font-serif text-4xl text-ink">Case File Not Found</h1>
      <p className="text-ink-muted">
        The dossier you requested has been sealed, moved, or never existed in this archive.
      </p>
      <Link
        href="/shop"
        className="inline-block rounded-sm bg-crimson hover:bg-crimson-hover px-6 py-3 font-mono text-xs uppercase tracking-widest text-ink font-bold"
      >
        Return to Case Files
      </Link>
    </div>
  );
}
