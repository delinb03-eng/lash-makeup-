import { ImageResponse } from "next/og";

export const alt = "Lash Makeup Studios — Dallas–Fort Worth makeup artistry";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 76px",
          background: "#101c2a",
          color: "#f7f3eb",
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <div
            style={{
              width: 92,
              height: 92,
              border: "2px solid #e0c795",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#e0c795",
              fontSize: 42,
              fontStyle: "italic",
            }}
          >
            lm.
          </div>
          <div style={{ display: "flex", flexDirection: "column", letterSpacing: 5, fontSize: 22 }}>
            <span>LASH MAKEUP</span>
            <span style={{ fontSize: 14, letterSpacing: 7, marginTop: 8 }}>STUDIOS</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", maxWidth: 900 }}>
          <div style={{ color: "#e0c795", fontSize: 22, letterSpacing: 4, textTransform: "uppercase" }}>
            Dallas–Fort Worth
          </div>
          <div style={{ fontSize: 76, lineHeight: 1.02, marginTop: 20 }}>
            Makeup for your moment.
          </div>
          <div style={{ color: "#c7c7be", fontSize: 25, marginTop: 24, fontFamily: "Arial, sans-serif" }}>
            Bridal · Editorial · Commercial · Film &amp; Television
          </div>
        </div>

        <div style={{ width: "100%", height: 2, background: "#e0c795" }} />
      </div>
    ),
    { ...size },
  );
}
