import { useState, useRef } from "react";

export default function InputPanel({ onGenerate }) {
  const [resumeFile, setResumeFile] = useState(null);
  const [jd, setJd] = useState("");
  const [instructions, setInstructions] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  function handleFile(file) {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      alert("Please upload a PDF file.");
      return;
    }
    setResumeFile(file);
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!resumeFile) return alert("Please upload your resume PDF.");
    if (!jd.trim()) return alert("Please paste the job description.");
    onGenerate({ resumeFile, jd, instructions });
  }

  const inputStyle = {
    background: "#1a1a24",
    border: "1px solid #2a2a3a",
    borderRadius: 10,
    color: "#e8e8f0",
    padding: "14px 16px",
    fontSize: 14,
    width: "100%",
    resize: "vertical",
    outline: "none",
    fontFamily: "inherit",
    lineHeight: 1.6,
  };

  const labelStyle = {
    display: "flex",
    alignItems: "center",
    gap: 8,
    fontSize: 13,
    fontWeight: 600,
    color: "#9090b0",
    marginBottom: 10,
    textTransform: "uppercase",
    letterSpacing: "0.06em",
  };

  return (
    <div style={{
      maxWidth: 860,
      margin: "0 auto",
      padding: "40px 24px",
    }}>
      {/* Hero */}
      <div style={{ textAlign: "center", marginBottom: 48 }}>
        <h1 style={{
          fontSize: 36,
          fontWeight: 800,
          background: "linear-gradient(135deg, #e8e8f0, #a855f7)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          marginBottom: 12,
        }}>
          Tailor your resume for any job
        </h1>
        <p style={{ color: "#6060808", fontSize: 15, color: "#7070a0" }}>
          Upload your resume, paste the JD, and get an ATS-optimized version in seconds.
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 28 }}>

        {/* Section 1: Resume Upload */}
        <div>
          <div style={labelStyle}>
            <span style={{ color: "#6c63ff", fontSize: 16 }}>①</span>
            Upload Resume
          </div>
          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            style={{
              border: `2px dashed ${dragOver ? "#6c63ff" : resumeFile ? "#22c55e" : "#2a2a3a"}`,
              borderRadius: 12,
              padding: "32px 24px",
              textAlign: "center",
              cursor: "pointer",
              background: dragOver ? "#16142a" : "#1a1a24",
              transition: "all 0.2s",
            }}
          >
            {resumeFile ? (
              <div>
                <div style={{ fontSize: 28, marginBottom: 8 }}>✅</div>
                <div style={{ color: "#22c55e", fontWeight: 600, fontSize: 15 }}>
                  {resumeFile.name}
                </div>
                <div style={{ color: "#6060808", color: "#6060a0", fontSize: 12, marginTop: 4 }}>
                  {(resumeFile.size / 1024).toFixed(1)} KB · Click to replace
                </div>
              </div>
            ) : (
              <div>
                <div style={{ fontSize: 32, marginBottom: 10 }}>📄</div>
                <div style={{ color: "#c0c0d8", fontWeight: 500, fontSize: 15 }}>
                  Drop your PDF here or click to browse
                </div>
                <div style={{ color: "#5050708", color: "#505070", fontSize: 12, marginTop: 6 }}>
                  PDF only · Max 10MB
                </div>
              </div>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            style={{ display: "none" }}
            onChange={(e) => handleFile(e.target.files[0])}
          />
        </div>

        {/* Section 2: Job Description */}
        <div>
          <div style={labelStyle}>
            <span style={{ color: "#a855f7", fontSize: 16 }}>②</span>
            Job Description
          </div>
          <textarea
            value={jd}
            onChange={(e) => setJd(e.target.value)}
            placeholder="Paste the full job description here (copy from LinkedIn, Naukri, company site etc.)..."
            rows={12}
            style={inputStyle}
            onFocus={(e) => e.target.style.borderColor = "#a855f7"}
            onBlur={(e) => e.target.style.borderColor = "#2a2a3a"}
          />
          <div style={{ marginTop: 6, fontSize: 12, color: "#505070" }}>
            {jd.length > 0 && `${jd.trim().split(/\s+/).length} words pasted`}
          </div>
        </div>

        {/* Section 3: Extra Instructions */}
        <div>
          <div style={labelStyle}>
            <span style={{ color: "#38bdf8", fontSize: 16 }}>③</span>
            Extra Instructions
            <span style={{
              fontSize: 10, color: "#404060",
              background: "#1e1e2e", padding: "2px 8px",
              borderRadius: 20, fontWeight: 400, letterSpacing: 0,
              textTransform: "none",
            }}>optional</span>
          </div>
          <textarea
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder={`Examples:\n• Don't mention the internship at Potential Power Solutions\n• Emphasize leadership and team management\n• Target a senior-level role\n• Focus on MLOps and deployment skills`}
            rows={5}
            style={{ ...inputStyle, resize: "none" }}
            onFocus={(e) => e.target.style.borderColor = "#38bdf8"}
            onBlur={(e) => e.target.style.borderColor = "#2a2a3a"}
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          style={{
            background: "linear-gradient(135deg, #6c63ff, #a855f7)",
            color: "#fff",
            border: "none",
            borderRadius: 12,
            padding: "16px 32px",
            fontSize: 16,
            fontWeight: 700,
            cursor: "pointer",
            letterSpacing: "0.02em",
            transition: "opacity 0.2s",
            alignSelf: "stretch",
          }}
          onMouseEnter={(e) => e.target.style.opacity = "0.9"}
          onMouseLeave={(e) => e.target.style.opacity = "1"}
        >
          ✨ Generate ATS-Optimized Resume
        </button>
      </form>
    </div>
  );
}
