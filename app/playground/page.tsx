import type { Metadata } from "next";
import { Playground } from "@/components/playground/playground";

export const metadata: Metadata = {
  title: "Playground",
  description: "A small 3D city of things I build. Every poster says why it matters.",
};

export default function PlaygroundPage() {
  return <Playground />;
}
