"use client";

import { useState } from "react";

type Status = "idle" | "loading" | "success" | "error";

interface FormState {
  firstName: string;
  lastName: string;
  email: string;
  walletAddress: string;
}

const initialForm: FormState = {
  firstName: "Ada",
  lastName: "Lovelace",
  email: "ada@example.com",
  walletAddress: "0x1a2b3c4d5e6f7890abcdef1234567890abcdef12",
};

export default function Home() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [status, setStatus] = useState<Status>("idle");
  const [response, setResponse] = useState<any>(null);

  const requestBody = JSON.stringify(form, null, 2);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setResponse(null);
    try {
      const res = await fetch("/api/issuing/applications/user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: requestBody,
      });
      const data = await res.json();
      setResponse({ httpStatus: res.status, body: data });
      setStatus(res.ok ? "success" : "error");
    } catch (err) {
      setResponse({ httpStatus: 0, body: { error: "network_error" } });
      setStatus("error");
    }
  }

  return (
    <main className="min-h-screen">
      <header className="border-b border-line">
        <div className="mx-auto max-w-6xl px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-rain status-dot" />
            <span className="font-display font-semibold tracking-tight text-[15px]">
              issuing.sandbox
            </span>
          </div>
          <span className="font-code text-xs text-mono">
            unofficial integration demo
          </span>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 pt-12 pb-6">
        <p className="font-code text-xs text-rain uppercase tracking-[0.14em] mb-3">
          01 — create user application
        </p>
        <h1 className="font-display text-3xl md:text-4xl font-semibold tracking-tight max-w-2xl leading-[1.15]">
          Sign up a user, issue a card, see the exact contract underneath.
        </h1>
        <p className="mt-4 max-w-xl text-mono text-[15px] leading-relaxed">
          This form calls a mocked version of the card issuing endpoint,
          shaped to match Rain&apos;s publicly documented sandbox flow. The
          panel on the right shows the raw request and response, because the
          words on the left are only half the interface.
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-20 grid md:grid-cols-2 gap-6">
        {/* Left: human-facing form */}
        <form
          onSubmit={handleSubmit}
          className="bg-paper border border-line rounded-lg p-6 space-y-5"
        >
          <div className="grid grid-cols-2 gap-4">
            <Field
              label="First name"
              value={form.firstName}
              onChange={(v) => setForm({ ...form, firstName: v })}
            />
            <Field
              label="Last name"
              value={form.lastName}
              onChange={(v) => setForm({ ...form, lastName: v })}
              hint='"approved" skips KYC'
            />
          </div>
          <Field
            label="Email"
            type="email"
            value={form.email}
            onChange={(v) => setForm({ ...form, email: v })}
          />
          <Field
            label="Wallet address"
            value={form.walletAddress}
            onChange={(v) => setForm({ ...form, walletAddress: v })}
            mono
          />

          <button
            type="submit"
            disabled={status === "loading"}
            className="w-full bg-ink text-paper font-display font-medium text-sm rounded-md py-3 tracking-tight hover:bg-rain transition-colors disabled:opacity-50"
          >
            {status === "loading" ? "Submitting…" : "Create application"}
          </button>

          {status === "success" && response?.body?.status === "approved" && (
            <div className="border border-rain/30 bg-rain-dim/40 rounded-md p-4">
              <p className="font-code text-xs text-mono mb-1">
                card issued
              </p>
              <p className="font-code text-lg tracking-widest">
                •••• •••• •••• {response.body.card.last4}
              </p>
              <p className="font-code text-xs text-mono mt-1">
                {response.body.card.brand} · expires{" "}
                {response.body.card.expiryMonth}/{response.body.card.expiryYear}
              </p>
            </div>
          )}

          {status === "success" && response?.body?.status === "pending_review" && (
            <div className="border border-line bg-ink/[0.03] rounded-md p-4">
              <p className="font-code text-xs text-mono">
                {response.body.message}
              </p>
            </div>
          )}

          {status === "error" && (
            <div className="border border-rain/40 bg-rain-dim/40 rounded-md p-4">
              <p className="font-code text-xs text-ink">
                {response?.body?.message ?? "Something went wrong."}
              </p>
            </div>
          )}
        </form>

        {/* Right: raw request/response console */}
        <div className="bg-ink rounded-lg overflow-hidden flex flex-col">
          <div className="flex items-center gap-1.5 px-4 py-3 border-b border-white/10">
            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
            <span className="font-code text-[11px] text-white/40 ml-2">
              POST /issuing/applications/user
            </span>
          </div>
          <div className="p-4 font-code text-[12.5px] leading-relaxed overflow-auto flex-1">
            <p className="text-white/40 mb-1">// request body</p>
            <pre className="text-rain-dim whitespace-pre-wrap break-all">
              {requestBody}
            </pre>
            <p className="text-white/40 mt-5 mb-1">
              // response {response ? `(${response.httpStatus})` : ""}
            </p>
            <pre className="text-[#9FE870] whitespace-pre-wrap break-all">
              {status === "idle" && "// submit the form to see a response"}
              {status === "loading" && "// waiting…"}
              {response && JSON.stringify(response.body, null, 2)}
            </pre>
          </div>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto max-w-6xl px-6 py-6 text-xs text-mono font-code leading-relaxed">
          Mocked locally — no request leaves this app. Field names, the KYC
          shortcut, and the response shape follow Rain&apos;s publicly
          documented sandbox pattern. See{" "}
          <code className="text-ink">docs/integration-guide.md</code> in this
          repo for the write-up.
        </div>
      </footer>
    </main>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  mono = false,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  mono?: boolean;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between">
        <span className="text-xs font-medium text-ink/80">{label}</span>
        {hint && (
          <span className="font-code text-[10px] text-rain">{hint}</span>
        )}
      </span>
      <input
        required
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`mt-1.5 w-full rounded-md border border-line bg-white px-3 py-2 text-sm outline-none focus:border-rain focus:ring-2 focus:ring-rain/20 ${
          mono ? "font-code text-[12.5px]" : ""
        }`}
      />
    </label>
  );
}
