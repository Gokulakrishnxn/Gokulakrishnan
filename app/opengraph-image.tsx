import { ogCard, ogSize } from "@/lib/og";
import { site } from "@/lib/site";

export const alt = `${site.name}, AI Engineer`;
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogCard({
    eyebrow: "AI Engineer · Bnry Labs · Founder, Quarix",
    title: "I build things that think.",
  });
}
