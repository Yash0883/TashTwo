import { useState } from "react";
import ResumePreview from "./ResumePreview";

export default function PreviewPanel({ resumeData, onRevise, onExport, onStartOver }) {
  const [feedback, setFeedback] = useState("");
  const [exportFormat, setExportFormat] = useState("docx");
  const [showFeedback, setShowFeedback] = useState(false);

  function handleRevise() {
    if (!feedback.trim()) return alert("Please enter your feedback.");
    onRevise(feedback);
    setFeedback("");
    setShowFeedback(false);
  }

  return (
    <div style={{ display: "flex", minHeight: "calc(100vh - 65px)" }}>

      {/* Left sidebar: controls */}
      <div style={{
        width: 280,
        background: "#12121a",
        borderRight: "1px solid #1e1e2e",
        padding: "28px 20px",
        display: "flex",
        flexDirection: "column",
        gap: 24,
        flexShrink: 0,
      }}>

        {/* Changes summary */}
        {resumeData.changes_summary && (
          <div style={{
            background: "#0d1a0d",
            border: "1px solid #1a3a1a",
            borderRadius: 10,
            padding: "14px 14px",
          }}>
            <div style={{
              fontSize: 11, fontWeight: 700, color: "#22c55e",
              textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8,
            }}>
              ✅ Changes Made
            </div>
            <p style={{ fontSize: 12, color: "#90b890", lineHeight: 1.6 }}>
              {resumeData.changes_summary}
            </p>
          </div>
        )}

        <hr style={{ border: "none", borderTop: "1px solid #1e1e2e" }} />

        {/* Export format toggle */}
        <div>
          <div style={{
            fontSize: 11, fontWeight: 700, color: "#6060808",
            color: "#6060a0",
            textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 12,
          }}>
            Export Format
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {["docx", "pdf"].map(fmt => (
              <button
                key={fmt}
                onClick={() => setExportFormat(fmt)}
                style={{
                  flex: 1,
                  padding: "10px 0",
                  borderRadius: 8,
                  border: exportFormat === fmt ? "1px solid #6c63ff" : "1px solid #2a2a3a",
                  background: exportFormat === fmt ? "#16142a" : "#1a1a24",
                  color: exportFormat === fmt ? "#a090ff" : "#7070a0",
                  fontWeight: 600,
                  fontSize: 13,
                  cursor: "pointer",
                  textTransform: "uppercase",
                }}
              >
                {fmt.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Download button */}
        <button
          onClick={() => onExport(exportFormat)}
          style={{
            background: "linear-gradient(135deg, #6c63ff, #a855f7)",
            color: "#fff",
            border: "none",
            borderRadius: 10,
            padding: "14px 0",
            fontSize: 15,
            fontWeight: 700,
            cursor: "pointer",
            width: "100%",
          }}
        >
          ⬇ Download {exportFormat.toUpperCase()}
        </button>

        <hr style={{ border: "none", borderTop: "1px solid #1e1e2e" }} />

        {/* Needs changes */}
        <div>
          <div style={{
            fontSize: 11, fontWeight: 700, color: "#6060a0",
            textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 12,
          }}>
            Not Happy?
          </div>

          {!showFeedback ? (
            <button
              onClick={() => setShowFeedback(true)}
              style={{
                width: "100%",
                background: "#1a1a24",
                border: "1px solid #2a2a3a",
                borderRadius: 10,
                padding: "12px 0",
                color: "#c0c0d8",
                fontSize: 14,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              🔄 Request Changes
            </button>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Tell me what to fix...\ne.g. Add more cloud skills, make summary shorter, emphasize Python more"
                rows={6}
                style={{
                  background: "#1a1a24",
                  border: "1px solid #2a2a3a",
                  borderRadius: 8,
                  color: "#e8e8f0",
                  padding: "10px 12px",
                  fontSize: 13,
                  resize: "vertical",
                  outline: "none",
                  fontFamily: "inherit",
                  lineHeight: 1.6,
                  width: "100%",
                }}
              />
              <button
                onClick={handleRevise}
                style={{
                  background: "#1e1a3a",
                  border: "1px solid #3a2a6a",
                  borderRadius: 8,
                  padding: "10px 0",
                  color: "#a090ff",
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                ✨ Apply Changes
              </button>
              <button
                onClick={() => setShowFeedback(false)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "#505070",
                  fontSize: 12,
                  cursor: "pointer",
                  textDecoration: "underline",
                }}
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        <hr style={{ border: "none", borderTop: "1px solid #1e1e2e" }} />

        {/* Start over */}
        <button
          onClick={onStartOver}
          style={{
            background: "transparent",
            border: "1px solid #2a2a3a",
            borderRadius: 10,
            padding: "10px 0",
            color: "#505070",
            fontSize: 13,
            cursor: "pointer",
          }}
        >
          ← Start Over
        </button>
      </div>

      {/* Right: resume preview */}
      <div style={{
        flex: 1,
        padding: "32px 40px",
        overflowY: "auto",
        background: "#0f0f13",
      }}>
        <div style={{
          marginBottom: 20,
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}>
          <span style={{
            fontSize: 11, fontWeight: 700, color: "#22c55e",
            background: "#0d1a0d", border: "1px solid #1a3a1a",
            padding: "4px 10px", borderRadius: 20,
            textTransform: "uppercase", letterSpacing: "0.06em",
          }}>
            Preview
          </span>
          <span style={{ fontSize: 13, color: "#505070" }}>
            Review before downloading
          </span>
        </div>
        <ResumePreview data={resumeData} />
      </div>
    </div>
  );
}
