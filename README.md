# Image-PDF Converter

A polished full-stack web app for converting images to a PDF and extracting PDF pages into images.

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, React Dropzone, Framer Motion, Lucide React
- Backend: Flask, PyMuPDF, Pillow, Flask-CORS

## Features

- Images to PDF with drag-and-drop upload, thumbnail previews, and reorderable cards
- PDF to images with PNG/JPG output, DPI control, and ZIP download
- Responsive layout with light/dark theme support
- Friendly validation messages and loading states

## Project Structure

- `backend/` - Flask API and conversion logic
- `frontend/` - React application

## Setup

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

If you want the frontend to talk to a deployed backend, set `VITE_API_BASE_URL` in a `.env` file.

## API Endpoints

- `POST /api/images-to-pdf` - Upload multiple images and return a PDF
- `POST /api/pdf-to-images` - Upload one PDF and return a ZIP of page images

## Screenshots

Add screenshots of the light mode, dark mode, and result screens here after running the app locally.

## Notes

- Each file is limited to 20 MB.
- Image uploads are capped at 20 files per conversion.
- Temporary files are cleaned up after each response.
