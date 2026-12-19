import pdfplumber
import io
from typing import Optional


def extract_text_from_pdf(file_bytes: bytes) -> dict:
    """
    Extract structured text from a PDF resume.
    Returns a dict with raw text and detected sections.
    """
    full_text = ""
    pages_text = []

    with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text(x_tolerance=2, y_tolerance=2)
            if page_text:
                pages_text.append(page_text)
                full_text += page_text + "\n"

    sections = detect_sections(full_text)

    return {
        "raw_text": full_text.strip(),
        "sections": sections,
        "page_count": len(pages_text),
    }


def detect_sections(text: str) -> dict:
    """
    Detect common resume sections from raw text.
    """
    import re

    section_keywords = [
        "PROFESSIONAL SUMMARY",
        "SUMMARY",
        "TECHNICAL SKILLS",
        "SKILLS",
        "PROFESSIONAL EXPERIENCE",
        "EXPERIENCE",
        "WORK EXPERIENCE",
        "PERSONAL PROJECTS",
        "PROJECTS",
        "EDUCATION",
        "CERTIFICATIONS",
        "ACHIEVEMENTS",
        "AWARDS",
    ]

    lines = text.split("\n")
    sections = {}
    current_section = "HEADER"
    current_content = []

    for line in lines:
        stripped = line.strip()
        if not stripped:
            current_content.append("")
            continue

        matched_section = None
        for kw in section_keywords:
            if re.match(rf"^{re.escape(kw)}$", stripped.upper()):
                matched_section = kw
                break

        if matched_section:
            if current_content:
                sections[current_section] = "\n".join(current_content).strip()
            current_section = matched_section
            current_content = []
        else:
            current_content.append(stripped)

    if current_content:
        sections[current_section] = "\n".join(current_content).strip()

    return sections
