"use client";

import { useSyncExternalStore } from "react";
import { decodeEmail } from "@/lib/email";

const subscribe = () => () => {};

// Renders the email only in the browser, so it isn't in the server-rendered HTML
export function EmailLink({ className, children }: { className?: string; children?: React.ReactNode }) {
  const email = useSyncExternalStore(subscribe, decodeEmail, () => null);

  if (!email) {
    return (
      <span className={className} aria-hidden>
        {children ?? "email"}
      </span>
    );
  }
  return (
    <a href={`mailto:${email}`} className={className}>
      {children ?? email}
    </a>
  );
}
