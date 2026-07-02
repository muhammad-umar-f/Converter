import type { ChangeEvent } from 'react';
import type { Orientation, OutputFormat, PageSize } from '../lib/types';

type ImageOptionsProps = {
  pageSize: PageSize;
  orientation: Orientation;
  onPageSizeChange: (value: PageSize) => void;
  onOrientationChange: (value: Orientation) => void;
};

type PdfOptionsProps = {
  format: OutputFormat;
  dpi: number;
  onFormatChange: (value: OutputFormat) => void;
  onDpiChange: (value: number) => void;
};

type Props = {
  mode: 'images-to-pdf' | 'pdf-to-images';
  imageOptions: ImageOptionsProps;
  pdfOptions: PdfOptionsProps;
  onConvert: () => void;
  disabled?: boolean;
  loading?: boolean;
};

function OptionChip({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-4 py-2 text-sm font-medium transition ${active ? 'bg-slate-900 text-white shadow-md dark:bg-white dark:text-slate-900' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'}`}
    >
      {label}
    </button>
  );
}

export default function ConversionOptions({ mode, imageOptions, pdfOptions, onConvert, disabled = false, loading = false }: Props) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white/85 p-5 shadow-soft backdrop-blur dark:border-slate-800 dark:bg-slate-950/80 md:p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Conversion options</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">Tune the output before you start.</p>
        </div>
      </div>

      {mode === 'images-to-pdf' ? (
        <div className="space-y-5">
          <div>
            <p className="mb-3 text-sm font-medium text-slate-700 dark:text-slate-300">Page size</p>
            <div className="flex flex-wrap gap-2">
              <OptionChip active={imageOptions.pageSize === 'fit'} label="Fit to image" onClick={() => imageOptions.onPageSizeChange('fit')} />
              <OptionChip active={imageOptions.pageSize === 'a4'} label="A4" onClick={() => imageOptions.onPageSizeChange('a4')} />
              <OptionChip active={imageOptions.pageSize === 'letter'} label="Letter" onClick={() => imageOptions.onPageSizeChange('letter')} />
            </div>
          </div>
          <div>
            <p className="mb-3 text-sm font-medium text-slate-700 dark:text-slate-300">Orientation</p>
            <div className="flex flex-wrap gap-2">
              <OptionChip active={imageOptions.orientation === 'portrait'} label="Portrait" onClick={() => imageOptions.onOrientationChange('portrait')} />
              <OptionChip active={imageOptions.orientation === 'landscape'} label="Landscape" onClick={() => imageOptions.onOrientationChange('landscape')} />
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div>
            <p className="mb-3 text-sm font-medium text-slate-700 dark:text-slate-300">Image format</p>
            <div className="flex flex-wrap gap-2">
              <OptionChip active={pdfOptions.format === 'png'} label="PNG" onClick={() => pdfOptions.onFormatChange('png')} />
              <OptionChip active={pdfOptions.format === 'jpg'} label="JPG" onClick={() => pdfOptions.onFormatChange('jpg')} />
            </div>
          </div>
          <label className="block space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">DPI</p>
              <span className="text-sm text-slate-500 dark:text-slate-400">{pdfOptions.dpi}</span>
            </div>
            <input
              type="range"
              min={72}
              max={300}
              step={12}
              value={pdfOptions.dpi}
              onChange={(event: ChangeEvent<HTMLInputElement>) => pdfOptions.onDpiChange(Number(event.target.value))}
              className="h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-cyan-500 dark:bg-slate-800"
            />
          </label>
        </div>
      )}

      <button
        type="button"
        onClick={onConvert}
        disabled={disabled}
        className="mt-6 inline-flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-slate-900 to-cyan-600 px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50 dark:from-white dark:to-cyan-300 dark:text-slate-950"
      >
        {loading ? 'Converting…' : 'Convert now'}
      </button>
    </div>
  );
}
