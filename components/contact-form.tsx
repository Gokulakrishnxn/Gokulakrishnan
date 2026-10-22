"use client";

import { useId, useState } from "react";
import { ArrowRight, Check, ChevronDown } from "lucide-react";
import { playSound } from "@/lib/sound";
import { decodeEmail } from "@/lib/email";
import { cn } from "@/lib/utils";

const NEEDS = ["Website", "AI agent or automation", "Mobile app", "SaaS or web app", "Something else"];
const WHENS = ["As soon as possible", "In 1–3 months", "Flexible"];

type Status = "idle" | "sending" | "sent" | "error";

const field =
  "h-10 w-full rounded-lg border border-border bg-surface px-3 text-base outline-none sm:text-[0.875rem] transition-[border-color,box-shadow] duration-150 placeholder:text-faint focus:border-foreground/30 focus:ring-4 focus:ring-foreground/5";

export function ContactForm() {
  const [currency, setCurrency] = useState<"USD" | "INR">("USD");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setStatus("sending");
    setError("");
    playSound("tap");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...data, currency }),
      });
      if (res.status === 503) {
        // no inbox configured yet: hand the brief to the visitor's mail app instead
        const body = [
          `${data.name}${data.company ? ` · ${data.company}` : ""}`,
          `Need: ${data.need}`,
          `When: ${data.when}`,
          `Budget: ${data.budget ? `${currency} ${data.budget}` : "—"}`,
          "",
          data.details,
        ].join("\n");
        window.location.href = `mailto:${decodeEmail()}?subject=${encodeURIComponent(`Project: ${data.need}`)}&body=${encodeURIComponent(body)}`;
        setStatus("idle");
        return;
      }
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? "Something went wrong.");
      playSound("success");
      setStatus("sent");
      form.reset();
    } catch (err) {
      playSound("error", { emphasis: "subtle" });
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="t-reveal rounded-2xl border border-border bg-surface p-6 text-center">
        <span className="mx-auto flex size-10 items-center justify-center rounded-full bg-foreground text-background">
          <Check className="size-5" />
        </span>
        <p className="mt-4">Thanks, it&apos;s on its way.</p>
        <p className="mt-1 text-sm text-muted-foreground">
          I read every message and usually reply within a day or two.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-5 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          Send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-10">
      <Group title="You">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name">
            <input name="name" required autoComplete="name" placeholder="Your name" className={field} />
          </Field>
          <Field label="Email">
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="name@company.com"
              className={field}
            />
          </Field>
        </div>
        <Field label="Company" hint="Optional">
          <input name="company" autoComplete="organization" placeholder="Optional" className={field} />
        </Field>
      </Group>

      <Group title="Project">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Need">
            <Select name="need" options={NEEDS} />
          </Field>
          <Field label="When">
            <Select name="when" options={WHENS} />
          </Field>
        </div>
        <Field label="Budget">
          <div className="flex gap-2">
            <div role="group" aria-label="Currency" className="flex h-10 shrink-0 rounded-lg border border-border bg-surface p-1">
              {(["USD", "INR"] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={currency === c}
                  onClick={() => {
                    if (c !== currency) playSound("select", { emphasis: "subtle" });
                    setCurrency(c);
                  }}
                  className={cn(
                    "rounded-md px-2.5 font-mono text-xs transition-colors duration-150",
                    currency === c ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
            <div className="relative flex-1">
              <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground">
                {currency === "USD" ? "$" : "₹"}
              </span>
              <input
                name="budget"
                required
                inputMode="decimal"
                placeholder={currency === "USD" ? "8,000" : "6,50,000"}
                className={cn(field, "pl-7 tabular-nums")}
              />
            </div>
          </div>
        </Field>
      </Group>

      <Group title="Note">
        <Field label="What are you building?" hint="A short brief is enough. I'll ask the rest.">
          <textarea
            name="details"
            required
            rows={5}
            placeholder="Who it's for, what exists already, and any links."
            className={cn(field, "h-auto resize-y py-2.5 leading-relaxed")}
          />
        </Field>
      </Group>

      {/* honeypot */}
      <label htmlFor="contact-website" className="sr-only" aria-hidden>
        Website
        <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" />
      </label>

      <div className="flex flex-col-reverse items-stretch gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className={cn("text-sm", status === "error" ? "text-destructive" : "text-muted-foreground")} aria-live="polite">
          {status === "error" ? error : "Usually replies within a day or two."}
        </p>
        <button
          type="submit"
          disabled={status === "sending"}
          className="group inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-foreground px-5 text-sm text-background transition-opacity duration-150 hover:opacity-85 disabled:opacity-60"
        >
          {status === "sending" ? "Sending…" : "Send"}
          <ArrowRight className="size-4 transition-transform duration-200 ease-[var(--ease-snappy)] group-hover:translate-x-0.5" />
        </button>
      </div>
    </form>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className="grid gap-4 sm:grid-cols-[6.5rem_1fr] sm:gap-6">
      <h2 id={id} className="text-sm text-muted-foreground sm:pt-7">
        {title}
      </h2>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-baseline justify-between gap-3 text-[0.8125rem]">
        <span>{label}</span>
        {hint && <span className="text-faint">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

function Select({ name, options }: { name: string; options: string[] }) {
  return (
    <span className="relative block">
      <select
        name={name}
        required
        defaultValue=""
        onChange={() => playSound("select", { emphasis: "subtle" })}
        className={cn(field, "appearance-none pr-9 invalid:text-faint")}
      >
        <option value="" disabled>
          Choose
        </option>
        {options.map((option) => (
          <option key={option} value={option} className="text-foreground">
            {option}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
    </span>
  );
}
