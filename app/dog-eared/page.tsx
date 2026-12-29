import type { Metadata } from "next";
import { FoldName } from "@/components/fold-name";
import { Footer } from "@/components/footer";
import { SectionPill } from "@/components/section-pill";
import { Pages } from "@/components/dog-eared";
import { leaves } from "@/lib/content";
import "./dog-eared.css";

export const metadata: Metadata = {
  title: "Dog-eared",
  description: "The pages I folded so I could find them again: thoughts, essays, books, passages, and the questions that keep coming back.",
};

export default function DogEared() {
  return (
    <main className="page" id="top">
      <FoldName />
      <Pages leaves={leaves()} />
      <Footer />
      <SectionPill title="Dog-eared" />
    </main>
  );
}
