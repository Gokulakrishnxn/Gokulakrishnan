import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

// Share cards (1200×630) in the site's dark palette, drawn with next/og
export const ogSize = { width: 1200, height: 630 };

async function avatar() {
  "use cache";
  const jpg = await readFile(join(process.cwd(), "public/gokul.jpg"));
  return `data:image/jpeg;base64,${jpg.toString("base64")}`;
}

export async function ogCard({ eyebrow, title, footer }: { eyebrow: string; title: string; footer?: string }) {
  const photo = await avatar();
  const host = new URL(site.url).host;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "84px 96px",
          background: "#0d0d0e",
          color: "#ececec",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, color: "rgba(236,236,236,0.5)" }}>{eyebrow}</div>
        <div
          style={{
            display: "flex",
            fontSize: title.length > 48 ? 64 : 76,
            fontWeight: 600,
            letterSpacing: "-0.03em",
            lineHeight: 1.1,
            maxWidth: 960,
          }}
        >
          {title}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- next/og renders plain img */}
          <img src={photo} width={64} height={64} alt="" style={{ borderRadius: 999 }} />
          <div style={{ display: "flex", flexDirection: "column", fontSize: 26 }}>
            <span>{site.name}</span>
            <span style={{ color: "rgba(236,236,236,0.5)" }}>{footer ?? host}</span>
          </div>
        </div>
      </div>
    ),
    ogSize,
  );
}
