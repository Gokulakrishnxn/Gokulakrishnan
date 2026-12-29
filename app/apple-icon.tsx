import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** The GK mark for phone home screens. The browser tab uses icon.svg. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#fdfdfc" }}>
        <svg width="112" height="81" viewBox="255 320 470 340" fill="#111">
          <path d="M520.1 349.1A170 170 0 1 0 572.2 575L514.2 541.5A103 103 0 1 1 474.9 399.9Z" />
          <path d="M637 320H725L610 455H520Z" />
          <path d="M430 455H520L695 660H605Z" />
        </svg>
      </div>
    ),
    size,
  );
}
