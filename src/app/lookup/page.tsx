"use client";

import { AlertTriangle, FileDown, KeyRound, Lock } from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

interface BonusClueItem {
  name: string;
  description?: string;
  url: string;
}

function CaseLookupForm() {
  const searchParams = useSearchParams();
  const initialCaseCode = searchParams.get("code") || "";

  const [orderCode, setOrderCode] = useState("");
  const [caseCode, setCaseCode] = useState(initialCaseCode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [clues, setClues] = useState<BonusClueItem[]>([]);

  useEffect(() => {
    if (initialCaseCode) {
      setCaseCode(initialCaseCode.toUpperCase());
    }
  }, [initialCaseCode]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setNotice(null);
    setClues([]);

    try {
      const res = await fetch("/api/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderCode: orderCode.trim().toUpperCase(),
          caseCode: caseCode.trim().toUpperCase(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not unlock bonus clues.");
        return;
      }
      if (data.notice) setNotice(data.notice);
      setClues(data.files || []);
    } catch {
      setError("Network error while verifying codes.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="dossier-card rounded-sm p-6 sm:p-8 space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <label
              htmlFor="order-code"
              className="block font-mono text-xs uppercase tracking-widest text-paper"
            >
              Order Code
            </label>
            <input
              id="order-code"
              type="text"
              required
              placeholder="e.g. CC-8K4P2M"
              value={orderCode}
              onChange={(e) => setOrderCode(e.target.value)}
              className="w-full rounded-sm border border-dossier-border bg-noir px-4 py-3 font-mono text-sm uppercase text-ink placeholder:text-ink-muted/60"
            />
            <p className="text-xs text-ink-muted">
              Found in your order confirmation email or receipt.
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="case-code"
              className="block font-mono text-xs uppercase tracking-widest text-paper"
            >
              Case Code
            </label>
            <input
              id="case-code"
              type="text"
              required
              placeholder="e.g. CASE-001"
              value={caseCode}
              onChange={(e) => setCaseCode(e.target.value)}
              className="w-full rounded-sm border border-dossier-border bg-noir px-4 py-3 font-mono text-sm uppercase text-ink placeholder:text-ink-muted/60"
            />
            <p className="text-xs text-ink-muted">
              Printed on your dossier cover or pre-filled by a QR code.
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-sm border border-crimson/70 bg-crimson/15 p-3.5 text-xs text-ink flex items-start gap-2.5"
          >
            <AlertTriangle className="h-4 w-4 text-crimson shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {notice && (
          <div className="rounded-sm border border-brass/50 bg-brass/10 p-3.5 font-mono text-xs text-paper">
            {notice}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-sm bg-crimson hover:bg-crimson-hover px-6 py-3.5 font-mono text-xs uppercase tracking-widest text-ink font-bold transition-colors disabled:opacity-50"
        >
          <KeyRound className="h-4 w-4" aria-hidden="true" />
          {loading ? "Verifying Clearance…" : "Unlock Bonus Clue Files"}
        </button>
      </form>

      {clues.length > 0 && (
        <section className="dossier-card rounded-sm p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-brass" aria-hidden="true" />
            <h2 className="font-serif text-2xl text-ink">Unlocked Evidence Files</h2>
          </div>
          <p className="text-xs font-mono text-ink-muted">
            Signed links are valid for 15 minutes. Refresh verification if a link expires.
          </p>
          <ul className="space-y-3">
            {clues.map((file) => (
              <li
                key={file.name}
                className="rounded-sm border border-dossier-border bg-noir/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="font-mono text-sm font-bold text-paper">{file.name}</p>
                  {file.description && (
                    <p className="text-xs text-ink-muted mt-0.5">{file.description}</p>
                  )}
                </div>
                <a
                  href={file.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-sm border border-brass/60 bg-surface-elevated hover:bg-surface px-4 py-2 font-mono text-xs uppercase tracking-wider text-paper shrink-0"
                >
                  <FileDown className="h-3.5 w-3.5 text-brass" aria-hidden="true" />
                  Open File
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export default function LookupPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="space-y-3 border-b border-dossier-border pb-6 mb-8">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-crimson">
          RESTRICTED ARCHIVE // QR BONUS EVIDENCE
        </p>
        <h1 className="font-serif text-4xl text-ink">Case Lookup</h1>
        <p className="text-ink-muted max-w-2xl">
          Enter your Order Code and Case Code to access sealed digital bonus clues linked from QR
          codes inside your case file.
        </p>
      </div>

      <Suspense fallback={<p className="font-mono text-sm text-ink-muted">Loading lookup…</p>}>
        <CaseLookupForm />
      </Suspense>
    </div>
  );
}
