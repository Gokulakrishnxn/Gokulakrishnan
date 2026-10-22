"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { playSound } from "@/lib/sound";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- theme is only known on the client
  useEffect(() => setMounted(true), []);

  const dark = mounted && resolvedTheme === "dark";

  return (
    <button
      type="button"
      data-no-tap
      onClick={() => {
        playSound("toggle", { direction: dark ? "forward" : "back" });
        setTheme(dark ? "light" : "dark");
      }}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      className="inline-flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:text-foreground"
    >
      {/* transitions.dev "Icon swap" */}
      <span className="t-icon-swap" data-state={dark ? "b" : "a"}>
        <Sun className="t-icon size-3.5" data-icon="a" />
        <Moon className="t-icon size-3.5" data-icon="b" />
      </span>
    </button>
  );
}
