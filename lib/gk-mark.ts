// Shared geometry and timeline for the GK monogram, used by the nav logo (CSS keyframes
// in globals.css) and the animated favicon (canvas), so both move the same way.

export const GK_VIEWBOX = { x: 255, y: 320, w: 470, h: 340 };
export const GK_PATHS = {
  g: "M520.1 349.1A170 170 0 1 0 572.2 575L514.2 541.5A103 103 0 1 1 474.9 399.9Z",
  arm: "M637 320H725L610 455H520Z",
  leg: "M430 455H520L695 660H605Z",
};
export const GK_G_CENTER = { x: 425, y: 490 };
export const GK_PERIOD = 4800;

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const easeOutBack = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;

// out-and-back offset between two points of the cycle (0..1)
function pulse(p: number, start: number, peak: number, end: number) {
  if (p <= start || p >= end) return 0;
  if (p <= peak) return easeInOut((p - start) / (peak - start));
  return 1 - easeOutBack((p - peak) / (end - peak));
}

// Matches the gk-* keyframes: G spins once, then the K's arm and leg spring out and back
export function gkFrame(ms: number) {
  const p = (ms % GK_PERIOD) / GK_PERIOD;
  const spin = p < 0.19 ? easeInOut(p / 0.19) * 360 : 0;
  const arm = pulse(p, 0.12, 0.21, 0.31);
  const leg = pulse(p, 0.14, 0.23, 0.33);
  return {
    rotate: spin,
    arm: { x: 30 * arm, y: -35 * arm },
    leg: { x: 28 * leg, y: 33 * leg },
    moving: p < 0.34,
  };
}
