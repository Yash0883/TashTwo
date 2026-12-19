import os
import json
import re
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))


def build_tailor_prompt(resume_text: str, jd_text: str, instructions: str = "") -> str:
    extra = f"\n\nADDITIONAL USER INSTRUCTIONS:\n{instructions.strip()}" if instructions.strip() else ""

    return f"""You are an expert ATS resume optimizer and career coach. Your job is to aggressively tailor a resume to match a specific job description so it passes ATS screening and gets shortlisted.

RULES:
1. Analyze the JD thoroughly — extract every required skill, tool, technology, keyword, and action verb.
2. Map these against the resume. For anything MISSING from the resume that the JD requires, ADD IT naturally into the most relevant experience bullet points or skills section.
3. Rewrite existing bullet points to use JD terminology and action verbs wherever possible.
4. If the JD mentions tools/technologies the candidate hasn't used, still add them to the most contextually relevant bullets (e.g., if JD needs CI/CD and Jenkins, add it to a deployment bullet point).
5. Preserve ALL existing content — do not remove any real experience. Only enhance and reframe.
6. Keep bullets factual-sounding and natural. Do NOT keyword stuff — integrate smoothly.
7. Update the professional summary to directly mirror the JD's role title and key requirements.
8. Add any missing technical skills from the JD to the Technical Skills section under the most relevant category.
9. The goal is MAXIMUM ATS score — every major JD keyword must appear somewhere in the resume.
10. Preserve the exact structure and section names of the original resume.{extra}

ORIGINAL RESUME:
{resume_text}

JOB DESCRIPTION:
{jd_text}

OUTPUT FORMAT — Return a valid JSON object exactly like this (no markdown, no code blocks, just raw JSON):
{{
  "name": "Full name from resume",
  "tagline": "Updated tagline matching JD role",
  "contact": "Contact line as-is from resume",
  "summary": "Rewritten professional summary (3-4 sentences, dense with JD keywords)",
  "skills": {{
    "Programming": "comma separated skills",
    "Machine Learning & Deep Learning": "comma separated skills",
    "Generative AI & LLMs": "comma separated skills",
    "Frameworks & Backend": "comma separated skills",
    "Infrastructure & Deployment": "comma separated skills",
    "Databases & Integrations": "comma separated skills"
  }},
  "experience": [
    {{
      "title": "Job Title",
      "company": "Company Name",
      "duration": "Date Range",
      "bullets": [
        "bullet point 1",
        "bullet point 2"
      ]
    }}
  ],
  "projects": [
    {{
      "name": "Project Name",
      "description": "Updated project description with JD keywords woven in"
    }}
  ],
  "education": [
    {{
      "institution": "Institution Name",
      "degree": "Degree",
      "location": "Location"
    }}
  ],
  "certifications": [
    "Certification name with verify link if present"
  ],
  "changes_summary": "A brief plain-English summary of what was changed and what keywords were added"
}}"""


def build_revise_prompt(previous_output: str, feedback: str) -> str:
    return f"""You are an expert ATS resume optimizer. The user has reviewed the tailored resume and provided feedback for revision.

PREVIOUS TAILORED RESUME (JSON):
{previous_output}

USER FEEDBACK:
{feedback}

Apply the feedback carefully. Keep all ATS optimizations intact unless the feedback specifically asks to change them.

Return the SAME JSON structure with the requested changes applied. No markdown, no code blocks, just raw JSON."""


def tailor_resume(resume_text: str, jd_text: str, instructions: str = "") -> dict:
    model = genai.GenerativeModel("gemini-3.8-flash")
    prompt = build_tailor_prompt(resume_text, jd_text, instructions)

    response = model.generate_content(
        prompt,
        generation_config=genai.types.GenerationConfig(
            temperature=0.4,
            max_output_tokens=8192,
        ),
    )

    raw = response.text.strip()
    return parse_json_response(raw)


def revise_resume(previous_json: str, feedback: str) -> dict:
    model = genai.GenerativeModel("gemini-3.8-flash")
    prompt = build_revise_prompt(previous_json, feedback)

    response = model.generate_content(
        prompt,
        generation_config=genai.types.GenerationConfig(
            temperature=0.3,
            max_output_tokens=8192,
        ),
    )

    raw = response.text.strip()
    return parse_json_response(raw)


def parse_json_response(raw: str) -> dict:
    # Strip markdown code blocks if Gemini wraps it
    cleaned = re.sub(r"^```(?:json)?\s*", "", raw)
    cleaned = re.sub(r"\s*```$", "", cleaned).strip()

    try:
        return json.loads(cleaned)
    except json.JSONDecodeError as e:
        # Try to extract JSON object from response
        match = re.search(r"\{.*\}", cleaned, re.DOTALL)
        if match:
            try:
                return json.loads(match.group())
            except Exception:
                pass
        raise ValueError(f"Gemini returned invalid JSON: {str(e)}\nRaw response: {raw[:500]}")
