from __future__ import annotations

import os
import tempfile
from pathlib import Path
from uuid import uuid4

from flask import Flask, jsonify, request, send_file
from flask_cors import CORS
from werkzeug.exceptions import RequestEntityTooLarge
from werkzeug.utils import secure_filename

try:
    from .converter import MAX_FILE_SIZE, MAX_IMAGES, ConverterError, images_to_pdf, pdf_to_images
except ImportError:
    from converter import MAX_FILE_SIZE, MAX_IMAGES, ConverterError, images_to_pdf, pdf_to_images

BASE_DIR = Path(__file__).resolve().parent
TEMP_DIR = BASE_DIR / "temp"
TEMP_DIR.mkdir(exist_ok=True)

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 120 * 1024 * 1024
CORS(app, resources={r"/api/*": {"origins": "*"}})


def json_error(message: str, status_code: int = 400):
    response = jsonify({"error": message})
    response.status_code = status_code
    return response


@app.errorhandler(RequestEntityTooLarge)
def handle_too_large(_: RequestEntityTooLarge):
    return json_error("The uploaded payload is too large. Keep each file under 20 MB.", 413)


@app.errorhandler(ConverterError)
def handle_converter_error(error: ConverterError):
    return json_error(str(error), 400)


@app.errorhandler(ValueError)
def handle_value_error(error: ValueError):
    return json_error(str(error), 400)


@app.get("/api/health")
def health():
    return {"status": "ok"}


def _save_upload(upload) -> Path:
    safe_name = secure_filename(upload.filename or "file") or "file"
    target_path = TEMP_DIR / f"{uuid4().hex}-{safe_name}"
    upload.save(target_path)
    if target_path.stat().st_size > MAX_FILE_SIZE:
        target_path.unlink(missing_ok=True)
        raise ValueError(f"{safe_name} exceeds the 20 MB file size limit.")
    return target_path


@app.post("/api/images-to-pdf")
def images_to_pdf_route():
    uploads = request.files.getlist("files")
    if not uploads:
        return json_error("Please upload at least one image.")
    if len(uploads) > MAX_IMAGES:
        return json_error(f"You can upload at most {MAX_IMAGES} images at a time.")

    page_size = (request.form.get("page_size") or "fit").lower()
    orientation = (request.form.get("orientation") or "portrait").lower()
    if page_size not in {"fit", "a4", "letter"}:
        return json_error("Choose a valid page size.")
    if orientation not in {"portrait", "landscape"}:
        return json_error("Choose a valid orientation.")

    saved_files: list[Path] = []
    try:
        for upload in uploads:
            if not upload.filename:
                continue
            suffix = Path(upload.filename).suffix.lower()
            if suffix not in {".jpg", ".jpeg", ".png", ".webp"}:
                raise ValueError("Only JPG, PNG, and WEBP files are supported.")
            saved_files.append(_save_upload(upload))

        if not saved_files:
            return json_error("No valid image files were provided.")

        output_path = TEMP_DIR / f"images-to-pdf-{uuid4().hex}.pdf"
        images_to_pdf(saved_files, output_path, page_size, orientation)

        response = send_file(
            output_path,
            as_attachment=True,
            download_name="image-pdf-converter.pdf",
            mimetype="application/pdf",
        )
        def cleanup() -> None:
            for path in saved_files:
                path.unlink(missing_ok=True)
            output_path.unlink(missing_ok=True)

        response.call_on_close(cleanup)
        return response
    except Exception:
        for path in saved_files:
            path.unlink(missing_ok=True)
        raise


@app.post("/api/pdf-to-images")
def pdf_to_images_route():
    upload = request.files.get("file")
    if upload is None or not upload.filename:
        return json_error("Please upload a PDF file.")
    if Path(upload.filename).suffix.lower() != ".pdf":
        return json_error("Only PDF files are supported.")

    output_format = (request.form.get("format") or "png").lower()
    try:
        dpi = int(request.form.get("dpi") or 144)
    except ValueError:
        return json_error("DPI must be a number.")
    dpi = max(72, min(dpi, 300))

    saved_pdf = _save_upload(upload)
    output_zip = TEMP_DIR / f"pdf-to-images-{uuid4().hex}.zip"
    try:
        pdf_to_images(saved_pdf, output_zip, output_format, dpi)

        response = send_file(
            output_zip,
            as_attachment=True,
            download_name="pdf-pages.zip",
            mimetype="application/zip",
        )
        def cleanup() -> None:
            saved_pdf.unlink(missing_ok=True)
            output_zip.unlink(missing_ok=True)

        response.call_on_close(cleanup)
        return response
    except Exception:
        saved_pdf.unlink(missing_ok=True)
        output_zip.unlink(missing_ok=True)
        raise


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
