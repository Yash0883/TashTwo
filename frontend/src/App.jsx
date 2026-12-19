import { useState } from "react";
import InputPanel from "./components/InputPanel";
import PreviewPanel from "./components/PreviewPanel";
import "./index.css";

const API = "http://localhost:8000";

export default function App() {
  const [step, setStep] = useState("input"); // "input" | "loading" | "preview"
  const [sessionId, setSessionId] = useState(null);
  const [resumeData, setResumeData] = useState(null);
  const [error, setError] = useState(null);
  const [loadingMsg, setLoadingMsg] = useState("");

  async function handleGenerate({ resumeFile, jd, instructions }) {
    setError(null);
    setStep("loading");
    setLoadingMsg("Analyzing your resume and job description...");

    const form = new FormData();
    form.append("resume", resumeFile);
    form.append("jd", jd);
    form.append("instructions", instructions);

    try {
      setLoadingMsg("Gemini is tailoring your resume for ATS...");
      const res = await fetch(`${API}/tailor`, { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Something went wrong.");
      setSessionId(data.session_id);
      setResumeData(data.resume_data);
      setStep("preview");
    } catch (e) {
      setError(e.message);
      setStep("input");
    }
  }

  async function handleRevise(feedback) {
    setError(null);
    setStep("loading");
    setLoadingMsg("Applying your feedback...");

    const form = new FormData();
    form.append("session_id", sessionId);
    form.append("feedback", feedback);

    try {
      const res = await fetch(`${API}/revise`, { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Revision failed.");
      setSessionId(data.session_id);
      setResumeData(data.resume_data);
      setStep("preview");
    } catch (e) {
      setError(e.message);
      setStep("preview");
    }
  }

  async function handleExport(format) {
    const form = new FormData();
    form.append("session_id", sessionId);
    form.append("format", format);

    try {
      const res = await fetch(`${API}/export`, { method: "POST", body: form });
      if (!res.ok) throw new Error("Export failed.");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = format === "pdf" ? "tailored_resume.pdf" : "tailored_resume.docx";
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e.message);
    }
  }

  function handleStartOver() {
    setStep("input");
    setSessionId(null);
    setResumeData(null);
    setError(null);
  }

  return (
    <div style={{ minHeight: "100vh", background: "#0f0f13" }}>
      {/* Header */}
      <header style={{
        borderBottom: "1px solid #1e1e2e",
        padding: "18px 32px",
        display: "flex",
        alignItems: "center",
        gap: "12px",
        background: "#12121a",
      }}>
        <div style={{
          width: 32, height: 32,
          background: "linear-gradient(135deg, #6c63ff, #a855f7)",
          borderRadius: 8,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontWeight: 700, fontSize: 14, color: "#fff",
        }}>RF</div>
        <span style={{ fontWeight: 700, fontSize: 18, color: "#e8e8f0" }}>ResumeForge</span>
        <span style={{
          marginLeft: 8, fontSize: 11, color: "#6c63ff",
          background: "#1a1830", padding: "2px 8px", borderRadius: 20,
          border: "1px solid #2d2b50",
        }}>ATS Optimizer</span>
      </header>

      {/* Loading State */}
      {step === "loading" && (
        <div style={{
          display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center",
          minHeight: "calc(100vh - 65px)", gap: 24,
        }}>
          <div style={{ position: "relative", width: 64, height: 64 }}>
            <div style={{
              width: 64, height: 64, borderRadius: "50%",
              border: "3px solid #1e1e2e",
              borderTop: "3px solid #6c63ff",
              animation: "spin 0.8s linear infinite",
            }} />
          </div>
          <p style={{ color: "#9090b0", fontSize: 15 }}>{loadingMsg}</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      )}

      {/* Error Banner */}
      {error && (
        <div style={{
          margin: "16px 32px 0",
          padding: "12px 16px",
          background: "#2a1515",
          border: "1px solid #5a2020",
          borderRadius: 8,
          color: "#ff7070",
          fontSize: 14,
        }}>
          ⚠ {error}
        </div>
      )}

      {step === "input" && (
        <InputPanel onGenerate={handleGenerate} />
      )}

      {step === "preview" && resumeData && (
        <PreviewPanel
          resumeData={resumeData}
          onRevise={handleRevise}
          onExport={handleExport}
          onStartOver={handleStartOver}
        />
      )}
    </div>
  );
}
