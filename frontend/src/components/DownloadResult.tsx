import { CheckCircle2, Download, RotateCcw } from 'lucide-react';
import { motion } from 'framer-motion';
import type { ImagePreview, Mode } from '../lib/types';

type Props = {
  mode: Mode;
  downloadUrl: string;
  downloadName: string;
  previews: ImagePreview[];
  onReset: () => void;
};

export default function DownloadResult({ mode, downloadUrl, downloadName, previews, onReset }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl border border-emerald-200 bg-emerald-50/70 p-5 shadow-soft dark:border-emerald-900/60 dark:bg-emerald-950/20 md:p-6"
    >
      <div className="mb-4 flex items-start gap-3">
        <div className="mt-0.5 rounded-2xl bg-emerald-500 p-2 text-white shadow-md">
          <CheckCircle2 size={20} />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Conversion complete</h3>
          <p className="text-sm text-slate-600 dark:text-slate-300">Your file is ready to download.</p>
        </div>
      </div>

      {previews.length > 0 ? (
        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {previews.map((preview) => (
            <div key={preview.url} className="overflow-hidden rounded-2xl border border-white/60 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
              <img src={preview.url} alt={preview.name} className="h-32 w-full object-cover" />
              <div className="truncate px-3 py-2 text-xs text-slate-500 dark:text-slate-400">{preview.name}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mb-5 rounded-2xl border border-white/70 bg-white p-4 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
          {mode === 'images-to-pdf' ? 'Preview of the generated PDF is ready for download.' : 'Preview thumbnails of the converted pages will appear here.'}
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <a
          href={downloadUrl}
          download={downloadName}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:shadow-lg dark:bg-white dark:text-slate-950"
        >
          <Download size={18} />
          Download
        </a>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-900"
        >
          <RotateCcw size={18} />
          Convert another file
        </button>
      </div>
    </motion.div>
  );
}
