import type { Metadata } from "next";
import { Gamepad2 } from "lucide-react";
import { Section } from "@/components/section";

export const metadata: Metadata = {
  title: "Playground",
  description: "Small experiments, games and UI bits.",
};

export default function PlaygroundPage() {
  return (
    <>
      <Section>
        <h1 className="flex items-center gap-2">
          Playground
          <Gamepad2 className="size-4 text-muted-foreground" strokeWidth={1.75} />
        </h1>
        <p className="mt-1 text-muted-foreground">Small experiments, games and UI bits.</p>
      </Section>

      <Section delay={50} className="mt-10 space-y-4">
        <p>
          This is where I put things I build for fun: little interactions, motion studies
          and games that don&apos;t belong anywhere else.
        </p>
        <p>Nothing here yet. Check back soon.</p>
      </Section>
    </>
  );
}
