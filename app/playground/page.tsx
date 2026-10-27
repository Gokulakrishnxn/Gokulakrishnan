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
        <p className="mt-1 text-muted-foreground">Building things is my hobby.</p>
      </Section>

      <Section delay={50} className="mt-10 space-y-4">
        <p>
          This is where I build for fun. Some of it is a little crazy, and some of it is
          the kind of small tool you might actually need, like something that helps you
          write content or describe things.
        </p>
      </Section>
    </>
  );
}
