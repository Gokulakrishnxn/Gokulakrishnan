"use client";

import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { isSoundOn, playSound, setSoundOn } from "@/lib/sound";

export function SoundToggle() {
  const [on, setOn] = useState(true);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- the saved choice is only readable on the client
  useEffect(() => setOn(isSoundOn()), []);

  return (
    <button
      type="button"
      onClick={() => {
        setSoundOn(!on);
        setOn(!on);
        if (!on) playSound("toggle", { emphasis: "subtle" });
      }}
      aria-label={on ? "Turn sound off" : "Turn sound on"}
      aria-pressed={on}
      className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:text-foreground"
    >
      {/* transitions.dev "Icon swap" */}
      <span className="t-icon-swap" data-state={on ? "a" : "b"}>
        <Volume2 className="t-icon size-3.5" data-icon="a" />
        <VolumeX className="t-icon size-3.5" data-icon="b" />
      </span>
    </button>
  );
}
