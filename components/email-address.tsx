"use client";

import { useSyncExternalStore } from "react";
import { decodeEmail } from "@/lib/email";

const subscribe = () => () => {};

// The address as plain text, filled in by the browser (see lib/email.ts)
export function EmailAddress({ className }: { className?: string }) {
  const email = useSyncExternalStore(subscribe, decodeEmail, () => null);
  return (
    <span className={className ?? "truncate transition-opacity duration-150 group-hover:opacity-60"}>
      {email ?? "…"}
    </span>
  );
}
