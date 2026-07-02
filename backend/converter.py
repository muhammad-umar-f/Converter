from __future__ import annotations

import io
import os
import zipfile
from dataclasses import dataclass
from pathlib import Path
from typing import Iterable

import fitz
from PIL import Image, UnidentifiedImageError

MAX_IMAGES = 20
MAX_FILE_SIZE = 20 * 1024 * 1024
DEFAULT_DPI = 144
IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
PAGE_SIZES = {
    "a4": (595.28, 841.89),
    "letter": (612.0, 792.0),
}


@dataclass(frozen=True)
class ConversionImage:
    filename: str
    path: Path


class ConverterError(ValueError):
    pass


def _ensure_image(image_path: Path) -> Image.Image:
    try:
        with Image.open(image_path) as image:
            image.load()
            return image.copy()
    except UnidentifiedImageError as exc:
        raise ConverterError(f"Unsupported or corrupted image file: {image_path.name}") from exc


def _page_dimensions(page_size: str, orientation: str, image_size: tuple[int, int] | None = None) -> tuple[float, float]:
    page_size = page_size.lower()
    orientation = orientation.lower()
    if page_size == "fit":
        if image_size is None:
            raise ConverterError("Fit-to-image requires an image size.")
        width_px, height_px = image_size
        width = max(width_px, 1) * 0.75
        height = max(height_px, 1) * 0.75
    else:
        if page_size not in PAGE_SIZES:
            raise ConverterError("Unsupported page size.")
        width, height = PAGE_SIZES[page_size]

    if orientation == "landscape" and height > width:
        width, height = height, width
    elif orientation == "portrait" and width > height:
        width, height = height, width
    return width, height


def images_to_pdf(image_paths: Iterable[Path], output_path: Path, page_size: str, orientation: str) -> Path:
    document = fitz.open()
    for image_path in image_paths:
        image = _ensure_image(image_path)
        page_width, page_height = _page_dimensions(page_size, orientation, image.size)
        page = document.new_page(width=page_width, height=page_height)
        page_rect = page.rect
        margin = min(page_rect.width, page_rect.height) * 0.05
        target_rect = fitz.Rect(
            margin,
            margin,
            page_rect.width - margin,
            page_rect.height - margin,
        )
        image_buffer = io.BytesIO()
        image_mode = "RGB" if image.mode not in {"RGB", "L"} else image.mode
        if image_mode != image.mode:
            image = image.convert(image_mode)
        image.save(image_buffer, format="PNG")
        page.insert_image(target_rect, stream=image_buffer.getvalue(), keep_proportion=True)
    document.save(str(output_path))
    document.close()
    return output_path


def pdf_to_images(pdf_path: Path, output_zip_path: Path, output_format: str, dpi: int) -> Path:
    output_format = output_format.lower()
    if output_format not in {"png", "jpg", "jpeg"}:
        raise ConverterError("Unsupported output format. Choose PNG or JPG.")

    try:
        document = fitz.open(str(pdf_path))
    except fitz.FileDataError as exc:
        raise ConverterError("The uploaded PDF could not be opened. It may be corrupted.") from exc

    with zipfile.ZipFile(output_zip_path, "w", compression=zipfile.ZIP_DEFLATED) as zip_file:
        for page_index in range(len(document)):
            page = document.load_page(page_index)
            pixmap = page.get_pixmap(dpi=dpi, alpha=False)
            image_bytes = pixmap.tobytes("png")
            rendered = Image.open(io.BytesIO(image_bytes))
            if output_format in {"jpg", "jpeg"}:
                rendered = rendered.convert("RGB")
                file_name = f"page-{page_index + 1:03d}.jpg"
                buffer = io.BytesIO()
                rendered.save(buffer, format="JPEG", quality=92, optimize=True)
                zip_file.writestr(file_name, buffer.getvalue())
            else:
                file_name = f"page-{page_index + 1:03d}.png"
                buffer = io.BytesIO()
                rendered.save(buffer, format="PNG")
                zip_file.writestr(file_name, buffer.getvalue())

    document.close()
    return output_zip_path
