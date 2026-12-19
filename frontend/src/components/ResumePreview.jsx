/**
 * ResumePreview — renders a styled HTML preview of the tailored resume
 * matching the original Yash Kumar resume visual style:
 * dark red section headers with underline, bold keywords, clean layout.
 */
export default function ResumePreview({ data }) {
  if (!data) return null;

  const s = {
    page: {
      background: "#ffffff",
      color: "#111111",
      fontFamily: "Calibri, 'Segoe UI', Arial, sans-serif",
      fontSize: 14,
      lineHeight: 1.5,
      maxWidth: 820,
      margin: "0 auto",
      padding: "48px 60px",
      boxShadow: "0 4px 40px rgba(0,0,0,0.5)",
      borderRadius: 4,
    },
    name: {
      textAlign: "center",
      fontSize: 28,
      fontWeight: 800,
      color: "#111",
      marginBottom: 4,
      letterSpacing: "0.02em",
    },
    tagline: {
      textAlign: "center",
      fontSize: 13,
      color: "#333",
      marginBottom: 4,
    },
    contact: {
      textAlign: "center",
      fontSize: 12,
      color: "#444",
      marginBottom: 24,
    },
    sectionHeader: {
      fontSize: 13,
      fontWeight: 700,
      color: "#8B0000",
      textTransform: "uppercase",
      letterSpacing: "0.08em",
      borderBottom: "1.5px solid #8B0000",
      paddingBottom: 3,
      marginTop: 20,
      marginBottom: 10,
    },
    skillRow: {
      fontSize: 13,
      marginBottom: 5,
      lineHeight: 1.5,
    },
    expTitle: {
      fontWeight: 700,
      fontSize: 13.5,
      color: "#111",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "baseline",
      marginTop: 14,
    },
    expCompany: {
      fontStyle: "italic",
      fontSize: 13,
      color: "#333",
      marginBottom: 6,
    },
    bullet: {
      display: "flex",
      gap: 8,
      marginBottom: 5,
      fontSize: 13,
      lineHeight: 1.55,
    },
    bulletDot: {
      flexShrink: 0,
      marginTop: 2,
      color: "#333",
    },
    projectBullet: {
      display: "flex",
      gap: 8,
      marginBottom: 7,
      fontSize: 13,
      lineHeight: 1.55,
    },
    eduRow: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "baseline",
      marginTop: 10,
    },
    certItem: {
      fontWeight: 700,
      fontSize: 13,
      marginBottom: 5,
    },
  };

  return (
    <div style={s.page}>
      {/* Header */}
      <div style={s.name}>{data.name}</div>
      <div style={s.tagline}>{data.tagline}</div>
      <div style={s.contact}>{data.contact}</div>

      {/* Summary */}
      <div style={s.sectionHeader}>Professional Summary</div>
      <p style={{ fontSize: 13, lineHeight: 1.6, color: "#222" }}>{data.summary}</p>

      {/* Skills */}
      {data.skills && Object.keys(data.skills).length > 0 && (
        <>
          <div style={s.sectionHeader}>Technical Skills</div>
          {Object.entries(data.skills).map(([cat, val]) =>
            val ? (
              <div key={cat} style={s.skillRow}>
                <strong>{cat}:</strong> {val}
              </div>
            ) : null
          )}
        </>
      )}

      {/* Experience */}
      {data.experience && data.experience.length > 0 && (
        <>
          <div style={s.sectionHeader}>Professional Experience</div>
          {data.experience.map((exp, i) => (
            <div key={i}>
              <div style={s.expTitle}>
                <span>{exp.title}</span>
                <span style={{ fontWeight: 400, fontSize: 12.5, color: "#444" }}>{exp.duration}</span>
              </div>
              <div style={s.expCompany}>{exp.company}</div>
              {exp.bullets?.map((b, j) => (
                <div key={j} style={s.bullet}>
                  <span style={s.bulletDot}>•</span>
                  <span dangerouslySetInnerHTML={{ __html: boldKeywords(b) }} />
                </div>
              ))}
            </div>
          ))}
        </>
      )}

      {/* Projects */}
      {data.projects && data.projects.length > 0 && (
        <>
          <div style={s.sectionHeader}>Personal Projects</div>
          {data.projects.map((p, i) => (
            <div key={i} style={s.projectBullet}>
              <span style={s.bulletDot}>•</span>
              <span>
                <strong>{p.name}:</strong>{" "}
                <span dangerouslySetInnerHTML={{ __html: boldKeywords(p.description) }} />
              </span>
            </div>
          ))}
        </>
      )}

      {/* Education */}
      {data.education && data.education.length > 0 && (
        <>
          <div style={s.sectionHeader}>Education</div>
          {data.education.map((edu, i) => (
            <div key={i}>
              <div style={s.eduRow}>
                <strong style={{ fontSize: 13 }}>{edu.institution}</strong>
                <span style={{ fontSize: 12, color: "#555" }}>{edu.location}</span>
              </div>
              <div style={{ fontStyle: "italic", fontSize: 12.5, color: "#444", marginBottom: 6 }}>
                {edu.degree}
              </div>
            </div>
          ))}
        </>
      )}

      {/* Certifications */}
      {data.certifications && data.certifications.length > 0 && (
        <>
          <div style={s.sectionHeader}>Certifications</div>
          {data.certifications.map((cert, i) => (
            <div key={i} style={s.certItem}>{cert}</div>
          ))}
        </>
      )}
    </div>
  );
}

/**
 * Lightly bold any text wrapped in **...** markers (Gemini sometimes adds them)
 */
function boldKeywords(text) {
  if (!text) return "";
  return text.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
}
