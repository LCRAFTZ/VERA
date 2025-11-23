import { Button } from "frames.js/next";
import { frames } from "../frames";

const handleRequest = frames(async () => {
  return {
    image: (
      <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", alignItems: "center", justifyContent: "center", padding: "32px", background: "linear-gradient(135deg, #312e81 0%, #6b21a8 100%)", fontFamily: "system-ui, -apple-system, sans-serif" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%", maxWidth: "500px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "24px" }}>
            <img src="/vera-logo.png" alt="VERA" style={{ width: "80px", height: "auto" }} />
            <div style={{ fontSize: "56px", fontWeight: "bold", color: "white" }}>VERA</div>
          </div>
          <div style={{ display: "flex", fontSize: "120px", fontWeight: "800", color: "#fde047", marginBottom: "8px" }}>84</div>
          <div style={{ display: "flex", fontSize: "32px", color: "#d1d5db", marginBottom: "32px" }}>Reputation Score</div>
          <div style={{ display: "flex", flexDirection: "column", width: "100%", padding: "24px", marginBottom: "24px", borderRadius: "16px", backgroundColor: "rgba(0, 0, 0, 0.3)" }}>
            <div style={{ display: "flex", flexDirection: "column", marginBottom: "16px" }}>
              <div style={{ display: "flex", fontSize: "22px", fontWeight: "600", color: "white", marginBottom: "4px" }}>⭐ Signal: 88</div>
              <div style={{ display: "flex", fontSize: "16px", color: "#9ca3af" }}>High-quality replies from experts</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", marginBottom: "16px" }}>
              <div style={{ display: "flex", fontSize: "22px", fontWeight: "600", color: "white", marginBottom: "4px" }}>🪐 Gravity: 0.92 ↑</div>
              <div style={{ display: "flex", fontSize: "16px", color: "#9ca3af" }}>Deepened 3 threads with 7 unique users</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", fontSize: "22px", fontWeight: "600", color: "white", marginBottom: "4px" }}>🌍 Radius: 4/5</div>
              <div style={{ display: "flex", fontSize: "16px", color: "#9ca3af" }}>Domains: dev, security, governance, crypto</div>
            </div>
          </div>
          <div style={{ display: "flex", fontSize: "20px", color: "#93c5fd", fontWeight: "500" }}>Recursive. Verifiable. On Base.</div>
          <div style={{ display: "flex", fontSize: "14px", color: "#9ca3af", marginTop: "16px" }}>github.com/LCRAFTZ/VERA</div>
        </div>
      </div>
    ),
    buttons: [
      <Button action="post" target="/api/frame/explain">Explain This</Button>,
      <Button action="post" target="/api/frame/eligibility">Check Eligibility</Button>,
    ],
  };
});

export const GET = handleRequest;
export const POST = handleRequest;
