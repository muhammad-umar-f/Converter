import type { Orientation, OutputFormat, PageSize } from './types';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

async function parseError(response: Response): Promise<string> {
  try {
    const payload = await response.json();
    return payload.error ?? 'Something went wrong during conversion.';
  } catch {
    return 'Something went wrong during conversion.';
  }
}

export async function convertImagesToPdf(files: File[], pageSize: PageSize, orientation: Orientation): Promise<Blob> {
  const formData = new FormData();
  files.forEach((file) => formData.append('files', file));
  formData.append('page_size', pageSize);
  formData.append('orientation', orientation);

  const response = await fetch(`${API_BASE}/api/images-to-pdf`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return response.blob();
}

export async function convertPdfToImages(file: File, format: OutputFormat, dpi: number): Promise<Blob> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('format', format);
  formData.append('dpi', String(dpi));

  const response = await fetch(`${API_BASE}/api/pdf-to-images`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return response.blob();
}
