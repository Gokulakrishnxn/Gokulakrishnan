"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/admin/actions";

export function LoginForm() {
  const [error, action, pending] = useActionState(loginAction, null);

  return (
    <form action={action} className="max-w-xs">
      <h1 className="text-[0.9375rem] font-medium">Dashboard</h1>
      <p className="mt-1 text-muted-foreground">Log in to write.</p>
      <label htmlFor="admin-password" className="sr-only">
        Password
      </label>
      <input
        id="admin-password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        autoFocus
        placeholder="Password"
        className="mt-6 h-10 w-full rounded-lg border border-border bg-surface px-3 text-base outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-faint focus:border-foreground/30 focus:ring-4 focus:ring-foreground/5 sm:text-[0.875rem]"
      />
      {error && (
        <p role="alert" className="mt-2 text-[0.8125rem] text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="mt-3 h-10 w-full rounded-lg bg-foreground text-[0.875rem] text-background transition-opacity duration-150 hover:opacity-85 disabled:opacity-60"
      >
        {pending ? "Checking…" : "Log in"}
      </button>
    </form>
  );
}
