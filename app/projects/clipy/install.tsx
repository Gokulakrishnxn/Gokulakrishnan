"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import styles from "./clipy.module.css";

export const BREW = "brew install --cask gokulakrishnxn/clipy/clipy";

/** The Homebrew command with a copy button. */
export function InstallCommand() {
  const [copied, setCopied] = useState(false);
  return (
    <div className={styles.command}>
      <code><span aria-hidden>$ </span>{BREW}</code>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(BREW);
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          } catch {
            /* clipboard blocked: the command is still selectable */
          }
        }}
        aria-label={copied ? "Copied" : "Copy install command"}
      >
        {copied ? <Check size={14} /> : <Copy size={14} />}
      </button>
    </div>
  );
}
