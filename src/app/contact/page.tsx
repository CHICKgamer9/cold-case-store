"use client";

import { Mail, Send } from "lucide-react";
import { useState } from "react";
import { BRAND } from "@/config/brand";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({
          type: "err",
          text: data.error || `Could not send message. You can email ${BRAND.contactEmail} directly.`,
        });
        return;
      }
      setStatus({ type: "ok", text: data.message || "Message sent! We'll get back to you soon." });
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setStatus({
        type: "err",
        text: `Network error. Please email ${BRAND.contactEmail} directly.`,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="space-y-3 border-b border-dossier-border pb-6 mb-10">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-crimson">
          COMMUNICATIONS DESK
        </p>
        <h1 className="font-serif text-4xl text-ink">Contact</h1>
        <p className="text-ink-muted">
          Order questions, missing clue sheets, wholesale enquiries, or feedback—send a dispatch.
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-12">
        <div className="md:col-span-5 space-y-4">
          <div className="dossier-card rounded-sm p-6 space-y-3">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-brass">
              <Mail className="h-4 w-4" aria-hidden="true" />
              Direct Email
            </div>
            <p className="font-mono text-sm text-paper break-all">{BRAND.contactEmail}</p>
            <p className="text-xs text-ink-muted leading-relaxed">
              Based in {BRAND.location}. We aim to reply within 1–2 business days.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="md:col-span-7 dossier-card rounded-sm p-6 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="contact-name" className="block font-mono text-xs uppercase tracking-widest text-paper">
              Name
            </label>
            <input
              id="contact-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-sm border border-dossier-border bg-noir px-4 py-2.5 text-sm text-ink"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contact-email" className="block font-mono text-xs uppercase tracking-widest text-paper">
              Email
            </label>
            <input
              id="contact-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-sm border border-dossier-border bg-noir px-4 py-2.5 text-sm text-ink"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contact-message" className="block font-mono text-xs uppercase tracking-widest text-paper">
              Message
            </label>
            <textarea
              id="contact-message"
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-sm border border-dossier-border bg-noir px-4 py-2.5 text-sm text-ink"
            />
          </div>

          {status && (
            <p
              role="status"
              className={`rounded-sm border p-3 font-mono text-xs ${
                status.type === "ok"
                  ? "border-brass/60 bg-brass/10 text-paper"
                  : "border-crimson/70 bg-crimson/15 text-ink"
              }`}
            >
              {status.text}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-sm bg-crimson hover:bg-crimson-hover px-6 py-3 font-mono text-xs uppercase tracking-widest text-ink font-bold disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            {submitting ? "Sending…" : "Send Message"}
          </button>
        </form>
      </div>
    </div>
  );
}
