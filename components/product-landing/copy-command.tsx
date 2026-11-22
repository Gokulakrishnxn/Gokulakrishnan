"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import styles from "./landing.module.css";

/** A shell command with a copy button. */
export function CopyCommand({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className={styles.box}>
      <code>
        <span aria-hidden>$ </span>
        {command}
      </code>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(command);
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          } catch {
            /* clipboard blocked: the command is still selectable */
          }
        }}
        aria-label={copied ? "Copied" : "Copy command"}
      >
        {copied ? <Check size={14} /> : <Copy size={14} />}
      </button>
    </div>
  );
}
