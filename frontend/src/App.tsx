import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import JSZip from 'jszip';
import { AlertCircle, FileImage, FileText, Sparkles } from 'lucide-react';
import UploadZone from './components/UploadZone';
import ImageReorderList from './components/ImageReorderList';
import ConversionOptions from './components/ConversionOptions';
import DownloadResult from './components/DownloadResult';
import ThemeToggle from './components/ThemeToggle';
import { convertImagesToPdf, convertPdfToImages } from './lib/api';
import type { ImagePreview, Mode, Orientation, OutputFormat, PageSize, ThemeMode, UploadedItem } from './lib/types';

const IMAGE_ACCEPT = {
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/webp': ['.webp'],
};

const PDF_ACCEPT = {
  'application/pdf': ['.pdf'],
};

function fileToItem(file: File): UploadedItem {
  return {
    id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2)}`,
    file,
    preview: URL.createObjectURL(file),
  };
}

async function unzipPreview(blob: Blob): Promise<ImagePreview[]> {
  const zip = await JSZip.loadAsync(blob);
  const previews: ImagePreview[] = [];
  const entries = Object.values(zip.files).filter((entry) => !entry.dir).sort((a, b) => a.name.localeCompare(b.name));

  for (const entry of entries) {
    const fileBlob = await entry.async('blob');
    previews.push({ name: entry.name.split('/').pop() ?? entry.name, url: URL.createObjectURL(fileBlob) });
  }

  return previews;
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [mode, setMode] = useState<Mode>('images-to-pdf');
  const [images, setImages] = useState<UploadedItem[]>([]);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pageSize, setPageSize] = useState<PageSize>('fit');
  const [orientation, setOrientation] = useState<Orientation>('portrait');
  const [format, setFormat] = useState<OutputFormat>('png');
  const [dpi, setDpi] = useState(144);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadName, setDownloadName] = useState('');
  const [previewItems, setPreviewItems] = useState<ImagePreview[]>([]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    return () => {
      images.forEach((item) => URL.revokeObjectURL(item.preview));
      previewItems.forEach((item) => URL.revokeObjectURL(item.url));
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    };
  }, [downloadUrl, images, previewItems]);

  const canConvert = useMemo(() => {
    if (loading) return false;
    if (mode === 'images-to-pdf') return images.length > 0;
    return Boolean(pdfFile);
  }, [images.length, loading, mode, pdfFile]);

  function resetResult() {
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    previewItems.forEach((item) => URL.revokeObjectURL(item.url));
    setDownloadUrl(null);
    setDownloadName('');
    setPreviewItems([]);
    setProgress(0);
    setError(null);
  }

  function resetAll() {
    resetResult();
    images.forEach((item) => URL.revokeObjectURL(item.preview));
    setImages([]);
    setPdfFile(null);
  }

  function addImages(files: File[]) {
    resetResult();
    const nextItems = files.map(fileToItem);
    setImages((current) => [...current, ...nextItems]);
    setMode('images-to-pdf');
    setError(null);
  }

  function addPdf(files: File[]) {
    resetResult();
    const [file] = files;
    setPdfFile(file ?? null);
    setMode('pdf-to-images');
    setError(null);
  }

  async function handleConvert() {
    if (!canConvert) {
      setError(mode === 'images-to-pdf' ? 'Add at least one image to continue.' : 'Add a PDF file to continue.');
      return;
    }

    setLoading(true);
    setProgress(15);
    setError(null);

    try {
      if (mode === 'images-to-pdf') {
        setProgress(40);
        const blob = await convertImagesToPdf(images.map((item) => item.file), pageSize, orientation);
        setProgress(85);
        const url = URL.createObjectURL(blob);
        setDownloadUrl(url);
        setDownloadName('image-pdf-converter.pdf');
        setPreviewItems([]);
        setProgress(100);
      } else if (pdfFile) {
        setProgress(40);
        const blob = await convertPdfToImages(pdfFile, format, dpi);
        setProgress(80);
        const previews = await unzipPreview(blob);
        const url = URL.createObjectURL(blob);
        setDownloadUrl(url);
        setDownloadName('pdf-pages.zip');
        setPreviewItems(previews);
        setProgress(100);
      }
    } catch (conversionError) {
      const message = conversionError instanceof Error ? conversionError.message : 'Conversion failed. Please try again.';
      setError(message);
      setProgress(0);
    } finally {
      setLoading(false);
      window.setTimeout(() => setProgress((current) => (current === 100 ? 100 : 0)), 350);
    }
  }

  const title = mode === 'images-to-pdf' ? 'Convert images into a polished PDF' : 'Extract every PDF page as images';
  const description =
    mode === 'images-to-pdf'
      ? 'Reorder JPG, PNG, or WEBP files, pick the page layout, and export a single clean PDF.'
      : 'Upload a PDF, choose your output format and DPI, then preview the extracted pages before download.';

  return (
    <div className="min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.18),_transparent_36%),radial-gradient(circle_at_top_right,_rgba(15,23,42,0.14),_transparent_30%),linear-gradient(180deg,_#f8fafc_0%,_#eef6ff_100%)] text-slate-900 transition-colors duration-300 dark:bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.2),_transparent_36%),radial-gradient(circle_at_top_right,_rgba(15,23,42,0.32),_transparent_30%),linear-gradient(180deg,_#020617_0%,_#0f172a_100%)] dark:text-white">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 rounded-3xl border border-white/60 bg-white/70 p-5 shadow-soft backdrop-blur dark:border-slate-800 dark:bg-slate-950/70 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-cyan-500/10 px-3 py-1 text-sm font-medium text-cyan-700 dark:bg-cyan-400/10 dark:text-cyan-300">
              <Sparkles size={14} /> Image-PDF Converter
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">Fast file conversion, with a UI that feels finished.</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              Convert images into a PDF or split a PDF into image files with drag-and-drop uploads, live previews, reordering, and a responsive dark mode.
            </p>
          </div>
          <ThemeToggle value={theme} onToggle={() => setTheme(theme === 'dark' ? 'light' : 'dark')} />
        </header>

        <main className="grid flex-1 gap-6 py-6 lg:grid-cols-[1.3fr_0.7fr]">
          <section className="space-y-6">
            <div className="rounded-3xl border border-white/60 bg-white/75 p-6 shadow-soft backdrop-blur dark:border-slate-800 dark:bg-slate-950/70 md:p-8">
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="mb-2 inline-flex rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-white dark:bg-white dark:text-slate-900">Browser-based workflow</p>
                  <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">{title}</h2>
                  <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">{description}</p>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm md:min-w-72">
                  <button type="button" onClick={() => setMode('images-to-pdf')} className={`rounded-2xl border px-4 py-3 text-left transition ${mode === 'images-to-pdf' ? 'border-cyan-300 bg-cyan-50 text-cyan-900 dark:border-cyan-500/40 dark:bg-cyan-400/10 dark:text-cyan-100' : 'border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'}`}>
                    <FileImage className="mb-2" size={18} />
                    Images to PDF
                  </button>
                  <button type="button" onClick={() => setMode('pdf-to-images')} className={`rounded-2xl border px-4 py-3 text-left transition ${mode === 'pdf-to-images' ? 'border-cyan-300 bg-cyan-50 text-cyan-900 dark:border-cyan-500/40 dark:bg-cyan-400/10 dark:text-cyan-100' : 'border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'}`}>
                    <FileText className="mb-2" size={18} />
                    PDF to images
                  </button>
                </div>
              </div>

              <div className="mt-6">
                {mode === 'images-to-pdf' ? (
                  <UploadZone
                    title="Upload your images"
                    description="Arrange multiple JPG, PNG, or WEBP files in the exact order you want them to appear in the PDF."
                    accept={IMAGE_ACCEPT}
                    multiple
                    icon="images"
                    onFiles={addImages}
                  />
                ) : (
                  <UploadZone
                    title="Upload a PDF"
                    description="Pick a PDF, choose the image format and DPI, then preview the rendered pages before downloading."
                    accept={PDF_ACCEPT}
                    multiple={false}
                    icon="pdf"
                    onFiles={addPdf}
                  />
                )}
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="rounded-3xl border border-white/60 bg-white/75 p-5 shadow-soft backdrop-blur dark:border-slate-800 dark:bg-slate-950/70 md:p-6">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{mode === 'images-to-pdf' ? 'Image order' : 'Selected file'}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{mode === 'images-to-pdf' ? 'Drag to reorder the thumbnail cards.' : 'Only one PDF can be processed at a time.'}</p>
                  </div>
                  <div className="text-sm text-slate-500 dark:text-slate-400">{mode === 'images-to-pdf' ? `${images.length} files` : pdfFile ? '1 file' : '0 files'}</div>
                </div>

                <AnimatePresence mode="wait">
                  {mode === 'images-to-pdf' ? (
                    <motion.div key="images" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <ImageReorderList
                        items={images}
                        onReorder={(items) => setImages(items)}
                        onRemove={(id) => setImages((current) => current.filter((item) => item.id !== id))}
                      />
                      {images.length > 0 && (
                        <div className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                          Tip: the first image becomes page one, and the order you see here is the order that gets exported.
                        </div>
                      )}
                    </motion.div>
                  ) : (
                    <motion.div key="pdf" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      {pdfFile ? (
                        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950">
                          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-white dark:bg-white dark:text-slate-900">
                            <FileText size={24} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{pdfFile.name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{Math.round(pdfFile.size / 1024)} KB</p>
                          </div>
                          <button type="button" onClick={() => setPdfFile(null)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900">
                            Remove
                          </button>
                        </div>
                      ) : (
                        <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50/80 p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                          Upload a PDF to see a file card here before conversion.
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <ConversionOptions
                mode={mode}
                imageOptions={{ pageSize, orientation, onPageSizeChange: setPageSize, onOrientationChange: setOrientation }}
                pdfOptions={{ format, dpi, onFormatChange: setFormat, onDpiChange: setDpi }}
                onConvert={handleConvert}
                disabled={!canConvert}
                loading={loading}
              />
            </div>
          </section>

          <aside className="space-y-6">
            <div className="rounded-3xl border border-white/60 bg-white/75 p-5 shadow-soft backdrop-blur dark:border-slate-800 dark:bg-slate-950/70 md:p-6">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Progress</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Conversion status and response feedback.</p>
                </div>
                <div className="text-sm font-medium text-slate-500 dark:text-slate-400">{progress}%</div>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <motion.div
                  animate={{ width: `${progress}%` }}
                  transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                  className="h-full rounded-full bg-gradient-to-r from-cyan-500 via-sky-500 to-emerald-500"
                />
              </div>
              <div className="mt-4 min-h-12 text-sm text-slate-600 dark:text-slate-300">
                {loading ? 'Processing your files securely in the browser-backed API...' : error ? <span className="inline-flex items-start gap-2 text-rose-600 dark:text-rose-300"><AlertCircle size={18} />{error}</span> : 'Ready when you are.'}
              </div>
            </div>

            {downloadUrl ? (
              <DownloadResult mode={mode} downloadUrl={downloadUrl} downloadName={downloadName} previews={previewItems} onReset={resetAll} />
            ) : (
              <div className="rounded-3xl border border-dashed border-slate-200 bg-white/70 p-6 text-sm text-slate-500 shadow-soft backdrop-blur dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-slate-900 dark:text-slate-300">
                  <Sparkles size={22} />
                </div>
                <p className="font-medium text-slate-800 dark:text-slate-200">Your result will appear here.</p>
                <p className="mt-2 leading-6">After conversion, you’ll get a preview and a prominent download button with a clean reset action.</p>
              </div>
            )}
          </aside>
        </main>
      </div>
    </div>
  );
}
