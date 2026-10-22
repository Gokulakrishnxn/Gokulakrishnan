"use client";

import { useEffect, useState } from "react";
import { Check, Link2 } from "lucide-react";
import { playSound } from "@/lib/sound";

export function CopyLink() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(id);
  }, [copied]);

  return (
    <button
      type="button"
      data-no-tap
      onClick={() => {
        navigator.clipboard?.writeText(window.location.href.split("#")[0]);
        setCopied(true);
        playSound("success", { emphasis: "subtle" });
      }}
      className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-surface px-3 text-[0.8125rem] text-muted-foreground transition-colors duration-150 hover:text-foreground"
    >
      {/* transitions.dev "Icon swap" */}
      <span className="t-icon-swap" data-state={copied ? "b" : "a"}>
        <Link2 className="t-icon size-3.5" data-icon="a" />
        <Check className="t-icon size-3.5" data-icon="b" />
      </span>
      <span aria-live="polite">{copied ? "Copied" : "Copy link"}</span>
    </button>
  );
}
