import { ImageResponse } from "next/og";

export const alt = "Webtrix — We build what runs your business";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#fbfaff", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 64, height: 64, borderRadius: 18, background: "#534AB7", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 40, fontWeight: 800 }}>W</div>
          <div style={{ fontSize: 40, fontWeight: 800, color: "#14122b", display: "flex" }}>webtrix<span style={{ color: "#E0602F" }}>.pk</span></div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 88, fontWeight: 800, color: "#14122b", lineHeight: 1, letterSpacing: -3 }}>We build what runs</div>
          <div style={{ fontSize: 88, fontWeight: 800, color: "#534AB7", lineHeight: 1.05, letterSpacing: -3 }}>your business.</div>
          <div style={{ fontSize: 30, color: "#5d5a7a", marginTop: 28 }}>Websites · Custom software · Stores · AI · Automation · SEO</div>
        </div>
        <div style={{ display: "flex", gap: 14 }}>
          {["Fixed quotes", "Weekly previews", "100% code ownership"].map((t) => (
            <div key={t} style={{ fontSize: 24, padding: "10px 22px", borderRadius: 999, background: "#f3f1fd", color: "#2c2950" }}>{t}</div>
          ))}
        </div>
      </div>
    ),
    size
  );
}
