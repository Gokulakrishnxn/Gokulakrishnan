import type { Metadata } from "next";
import { Playground } from "@/components/playground/playground";

export const metadata: Metadata = {
  title: "Playground",
  description: "A small 3D world of things I build. Walk up to a beacon to open it.",
};

export default function PlaygroundPage() {
  return <Playground />;
}
