export type Mode = 'images-to-pdf' | 'pdf-to-images';
export type OutputFormat = 'png' | 'jpg';
export type PageSize = 'fit' | 'a4' | 'letter';
export type Orientation = 'portrait' | 'landscape';

export type UploadedItem = {
  id: string;
  file: File;
  preview: string;
};

export type ImagePreview = {
  name: string;
  url: string;
};

export type ThemeMode = 'light' | 'dark';
