import { play, setEnabled, setVolume, unlock, type PlayOptions, type SoundName } from "cuelume";

// Sound is opt-out and remembered per browser; it only plays on main actions
// (command menu, theme, reactions, copy, filters, contact form), never on hover.
const KEY = "sound";
let ready = false;

function init() {
  if (ready || typeof window === "undefined") return;
  ready = true;
  setVolume(0.6);
  try {
    setEnabled(window.localStorage.getItem(KEY) !== "off");
  } catch {
    // storage blocked: keep the default (on)
  }
}

export function playSound(name: SoundName, options?: PlayOptions) {
  init();
  play(name, options);
}

export function isSoundOn() {
  try {
    return window.localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

export function setSoundOn(on: boolean) {
  init();
  setEnabled(on);
  if (on) unlock();
  try {
    window.localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // storage blocked: the choice lasts for this page only
  }
}
