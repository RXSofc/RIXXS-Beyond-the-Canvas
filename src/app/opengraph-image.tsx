import { ImageResponse } from "next/og";

export const dynamic = "force-static";
export const alt = "RIXXS — Beyond the Canvas: The Everdream";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social preview generated at build time — pastel dream, gilded frame. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background:
            "linear-gradient(180deg, #141A30 0%, #262040 42%, #3A2F47 74%, #57453A 100%)",
          color: "#E9E1D2",
          fontFamily: "Georgia, serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            border: "3px solid #B89B62",
            outline: "1px solid #D8BD91",
            outlineOffset: "10px",
            padding: "56px 84px",
            background: "rgba(10,12,24,0.35)",
          }}
        >
          <div style={{ fontSize: 26, letterSpacing: 14, opacity: 0.75 }}>
            THE EVERDREAM
          </div>
          <div style={{ fontSize: 118, letterSpacing: 26, marginTop: 10 }}>
            RIXXS
          </div>
          <div style={{ fontSize: 34, letterSpacing: 16, marginTop: 6 }}>
            BEYOND THE CANVAS
          </div>
          <div
            style={{
              fontSize: 25,
              fontStyle: "italic",
              marginTop: 26,
              opacity: 0.85,
            }}
          >
            a portfolio you discover, not read
          </div>
        </div>
      </div>
    ),
    size,
  );
}
