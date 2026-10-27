import type { Metadata } from "next";
import { Gamepad2 } from "lucide-react";
import { Section } from "@/components/section";

export const metadata: Metadata = {
  title: "Playground",
  description: "Crazy experiments and small useful things I build for fun.",
};

export default function PlaygroundPage() {
  return (
    <>
      <Section>
        <h1 className="flex items-center gap-2">
          Playground
          <Gamepad2 className="size-4 text-muted-foreground" strokeWidth={1.75} />
        </h1>
        <p className="mt-1 text-muted-foreground">Building is how I think.</p>
      </Section>

      <Section delay={50} className="mt-10 space-y-4">
        <p>
          This is where the experiments live. Some are a little crazy. Some you&apos;ll
          actually use.
        </p>
      </Section>
    </>
  );
}
