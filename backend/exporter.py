import io
import os
from docx import Document
from docx.shared import Pt, RGBColor, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.oxml import OxmlElement


# Brand color matching Yash's resume style: dark red/maroon for headers
HEADER_COLOR = RGBColor(0x8B, 0x00, 0x00)   # dark red
TEXT_COLOR = RGBColor(0x00, 0x00, 0x00)       # black
LINK_COLOR = RGBColor(0x00, 0x00, 0xFF)       # blue


def add_horizontal_rule(paragraph):
    """Add a bottom border to a paragraph to simulate a horizontal rule."""
    p = paragraph._p
    pPr = p.get_or_add_pPr()
    pBdr = OxmlElement("w:pBdr")
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), "6")
    bottom.set(qn("w:space"), "1")
    bottom.set(qn("w:color"), "8B0000")
    pBdr.append(bottom)
    pPr.append(pBdr)


def set_paragraph_spacing(paragraph, before=0, after=0, line_spacing=None):
    pPr = paragraph._p.get_or_add_pPr()
    pSpacing = OxmlElement("w:spacing")
    pSpacing.set(qn("w:before"), str(before))
    pSpacing.set(qn("w:after"), str(after))
    if line_spacing:
        pSpacing.set(qn("w:line"), str(line_spacing))
        pSpacing.set(qn("w:lineRule"), "auto")
    pPr.append(pSpacing)


def add_section_header(doc, text):
    para = doc.add_paragraph()
    set_paragraph_spacing(para, before=120, after=40)
    run = para.add_run(text)
    run.bold = True
    run.font.size = Pt(11)
    run.font.color.rgb = HEADER_COLOR
    add_horizontal_rule(para)
    return para


def add_bold_normal_run(paragraph, bold_part: str, normal_part: str):
    """Add a run with bold prefix and normal continuation."""
    if bold_part:
        r1 = paragraph.add_run(bold_part)
        r1.bold = True
        r1.font.size = Pt(10)
    if normal_part:
        r2 = paragraph.add_run(normal_part)
        r2.bold = False
        r2.font.size = Pt(10)


def build_docx(resume_data: dict) -> bytes:
    doc = Document()

    # Page margins
    for section in doc.sections:
        section.top_margin = Inches(0.6)
        section.bottom_margin = Inches(0.6)
        section.left_margin = Inches(0.75)
        section.right_margin = Inches(0.75)

    # Default font
    style = doc.styles["Normal"]
    style.font.name = "Calibri"
    style.font.size = Pt(10)

    # ── NAME (centered, large) ──
    name_para = doc.add_paragraph()
    name_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_paragraph_spacing(name_para, before=0, after=20)
    name_run = name_para.add_run(resume_data.get("name", ""))
    name_run.bold = True
    name_run.font.size = Pt(20)
    name_run.font.color.rgb = TEXT_COLOR

    # ── TAGLINE (centered) ──
    tagline_para = doc.add_paragraph()
    tagline_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_paragraph_spacing(tagline_para, before=0, after=20)
    tagline_run = tagline_para.add_run(resume_data.get("tagline", ""))
    tagline_run.font.size = Pt(10)
    tagline_run.font.color.rgb = TEXT_COLOR

    # ── CONTACT (centered) ──
    contact_para = doc.add_paragraph()
    contact_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_paragraph_spacing(contact_para, before=0, after=60)
    contact_run = contact_para.add_run(resume_data.get("contact", ""))
    contact_run.font.size = Pt(10)

    # ── PROFESSIONAL SUMMARY ──
    add_section_header(doc, "PROFESSIONAL SUMMARY")
    summary_para = doc.add_paragraph()
    set_paragraph_spacing(summary_para, before=40, after=40)
    summary_run = summary_para.add_run(resume_data.get("summary", ""))
    summary_run.font.size = Pt(10)

    # ── TECHNICAL SKILLS ──
    add_section_header(doc, "TECHNICAL SKILLS")
    skills = resume_data.get("skills", {})
    for category, skill_list in skills.items():
        if not skill_list:
            continue
        skill_para = doc.add_paragraph()
        set_paragraph_spacing(skill_para, before=20, after=20)
        bold_run = skill_para.add_run(f"{category}: ")
        bold_run.bold = True
        bold_run.font.size = Pt(10)
        normal_run = skill_para.add_run(skill_list)
        normal_run.font.size = Pt(10)

    # ── PROFESSIONAL EXPERIENCE ──
    add_section_header(doc, "PROFESSIONAL EXPERIENCE")
    for exp in resume_data.get("experience", []):
        # Job title + date on same line
        exp_para = doc.add_paragraph()
        set_paragraph_spacing(exp_para, before=60, after=0)
        title_run = exp_para.add_run(exp.get("title", ""))
        title_run.bold = True
        title_run.font.size = Pt(10)

        # Right-align duration using tab
        exp_para.paragraph_format.tab_stops  # access tab stops
        duration_run = exp_para.add_run(f"\t{exp.get('duration', '')}")
        duration_run.font.size = Pt(10)
        exp_para.alignment = WD_ALIGN_PARAGRAPH.LEFT

        # Company name (italic)
        company_para = doc.add_paragraph()
        set_paragraph_spacing(company_para, before=0, after=20)
        company_run = company_para.add_run(exp.get("company", ""))
        company_run.italic = True
        company_run.font.size = Pt(10)

        # Bullets
        for bullet in exp.get("bullets", []):
            bullet_para = doc.add_paragraph(style="List Bullet")
            set_paragraph_spacing(bullet_para, before=20, after=20)
            # Detect bold keywords (wrapped in ** or first phrase before colon)
            bullet_run = bullet_para.add_run(bullet)
            bullet_run.font.size = Pt(10)

    # ── PERSONAL PROJECTS ──
    add_section_header(doc, "PERSONAL PROJECTS")
    for project in resume_data.get("projects", []):
        proj_para = doc.add_paragraph(style="List Bullet")
        set_paragraph_spacing(proj_para, before=20, after=20)
        name_run = proj_para.add_run(f"{project.get('name', '')}: ")
        name_run.bold = True
        name_run.font.size = Pt(10)
        desc_run = proj_para.add_run(project.get("description", ""))
        desc_run.font.size = Pt(10)

    # ── EDUCATION ──
    add_section_header(doc, "EDUCATION")
    for edu in resume_data.get("education", []):
        edu_para = doc.add_paragraph()
        set_paragraph_spacing(edu_para, before=40, after=0)
        inst_run = edu_para.add_run(edu.get("institution", ""))
        inst_run.bold = True
        inst_run.font.size = Pt(10)
        if edu.get("location"):
            loc_run = edu_para.add_run(f"\t{edu.get('location', '')}")
            loc_run.font.size = Pt(10)

        degree_para = doc.add_paragraph()
        set_paragraph_spacing(degree_para, before=0, after=20)
        deg_run = degree_para.add_run(edu.get("degree", ""))
        deg_run.italic = True
        deg_run.font.size = Pt(10)

    # ── CERTIFICATIONS ──
    add_section_header(doc, "CERTIFICATIONS")
    for cert in resume_data.get("certifications", []):
        cert_para = doc.add_paragraph()
        set_paragraph_spacing(cert_para, before=20, after=20)
        cert_run = cert_para.add_run(cert)
        cert_run.bold = True
        cert_run.font.size = Pt(10)

    # Save to bytes
    buffer = io.BytesIO()
    doc.save(buffer)
    buffer.seek(0)
    return buffer.read()


def build_pdf_from_docx(docx_bytes: bytes) -> bytes:
    """
    Convert DOCX bytes to PDF.
    Uses docx2pdf on macOS (requires Microsoft Word installed),
    falls back to reportlab plain text PDF if Word is not available.
    """
    import tempfile
    import subprocess

    # Write docx to temp file
    with tempfile.NamedTemporaryFile(suffix=".docx", delete=False) as tmp_docx:
        tmp_docx.write(docx_bytes)
        tmp_docx_path = tmp_docx.name

    tmp_pdf_path = tmp_docx_path.replace(".docx", ".pdf")

    # Try docx2pdf first (uses Word on Mac)
    try:
        from docx2pdf import convert
        convert(tmp_docx_path, tmp_pdf_path)
        with open(tmp_pdf_path, "rb") as f:
            pdf_bytes = f.read()
        os.unlink(tmp_docx_path)
        os.unlink(tmp_pdf_path)
        return pdf_bytes
    except Exception:
        pass

    # Fallback: try LibreOffice
    try:
        result = subprocess.run(
            ["soffice", "--headless", "--convert-to", "pdf", "--outdir",
             os.path.dirname(tmp_docx_path), tmp_docx_path],
            capture_output=True, timeout=30
        )
        if result.returncode == 0 and os.path.exists(tmp_pdf_path):
            with open(tmp_pdf_path, "rb") as f:
                pdf_bytes = f.read()
            os.unlink(tmp_docx_path)
            os.unlink(tmp_pdf_path)
            return pdf_bytes
    except Exception:
        pass

    # Last fallback: reportlab plain PDF
    os.unlink(tmp_docx_path)
    return None  # Signal to caller that PDF conversion failed
