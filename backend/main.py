import os
import json
import uuid
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from dotenv import load_dotenv

from parser import extract_text_from_pdf
from gemini import tailor_resume, revise_resume
from exporter import build_docx, build_pdf_from_docx

load_dotenv()

app = FastAPI(title="ResumeForge API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory session store (fine for local use)
sessions: dict = {}


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/tailor")
async def tailor_endpoint(
    resume: UploadFile = File(...),
    jd: str = Form(...),
    instructions: str = Form(default=""),
):
    # Validate file type
    if not resume.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    # Read and parse resume
    file_bytes = await resume.read()
    try:
        parsed = extract_text_from_pdf(file_bytes)
    except Exception as e:
        raise HTTPException(status_code=422, detail=f"Could not read PDF: {str(e)}")

    resume_text = parsed["raw_text"]
    if not resume_text.strip():
        raise HTTPException(status_code=422, detail="PDF appears to be empty or image-based (no extractable text).")

    # Call Gemini
    try:
        result = tailor_resume(resume_text, jd, instructions)
    except ValueError as e:
        raise HTTPException(status_code=500, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gemini API error: {str(e)}")

    # Store session
    session_id = str(uuid.uuid4())
    sessions[session_id] = {
        "resume_data": result,
        "resume_json_str": json.dumps(result),
    }

    return {
        "session_id": session_id,
        "resume_data": result,
    }


@app.post("/revise")
async def revise_endpoint(
    session_id: str = Form(...),
    feedback: str = Form(...),
):
    if session_id not in sessions:
        raise HTTPException(status_code=404, detail="Session not found. Please re-upload your resume.")

    previous_json_str = sessions[session_id]["resume_json_str"]

    try:
        result = revise_resume(previous_json_str, feedback)
    except ValueError as e:
        raise HTTPException(status_code=500, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gemini API error: {str(e)}")

    # Update session
    sessions[session_id] = {
        "resume_data": result,
        "resume_json_str": json.dumps(result),
    }

    return {
        "session_id": session_id,
        "resume_data": result,
    }


@app.post("/export")
async def export_endpoint(
    session_id: str = Form(...),
    format: str = Form(default="docx"),  # "docx" or "pdf"
):
    if session_id not in sessions:
        raise HTTPException(status_code=404, detail="Session not found.")

    resume_data = sessions[session_id]["resume_data"]

    docx_bytes = build_docx(resume_data)

    if format == "pdf":
        pdf_bytes = build_pdf_from_docx(docx_bytes)
        if pdf_bytes:
            return Response(
                content=pdf_bytes,
                media_type="application/pdf",
                headers={"Content-Disposition": "attachment; filename=tailored_resume.pdf"},
            )
        else:
            # Fallback: return DOCX if PDF conversion failed
            return Response(
                content=docx_bytes,
                media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                headers={
                    "Content-Disposition": "attachment; filename=tailored_resume.docx",
                    "X-Fallback": "PDF conversion unavailable, returning DOCX",
                },
            )

    return Response(
        content=docx_bytes,
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={"Content-Disposition": "attachment; filename=tailored_resume.docx"},
    )
