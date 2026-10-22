"use client";

import { useEffect, useState } from "react";

function format(timeZone: string) {
  return new Date()
    .toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone })
    .replace(" ", "")
    .toLowerCase();
}

export function LocalTime({ timeZone }: { timeZone: string }) {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => setTime(format(timeZone));
    tick();
    // align to the start of the next minute, then tick every minute
    const now = new Date();
    let interval: number | undefined;
    const timeout = window.setTimeout(
      () => {
        tick();
        interval = window.setInterval(tick, 60_000);
      },
      (60 - now.getSeconds()) * 1000 - now.getMilliseconds(),
    );
    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(interval);
    };
  }, [timeZone]);

  return (
    <time className="tabular-nums" suppressHydrationWarning>
      {time ?? " ".repeat(6)}
    </time>
  );
}
