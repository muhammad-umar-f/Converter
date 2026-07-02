import { FileUp, ImagePlus, FileText } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import type { Accept } from 'react-dropzone';

type Props = {
  title: string;
  description: string;
  accept: Accept;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  icon?: 'images' | 'pdf';
  disabled?: boolean;
};

export default function UploadZone({ title, description, accept, multiple = true, onFiles, icon = 'images', disabled = false }: Props) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    multiple,
    accept,
    disabled,
    onDrop: (acceptedFiles) => onFiles(acceptedFiles),
  });

  return (
    <div
      {...getRootProps()}
      className={`group cursor-pointer rounded-3xl border-2 border-dashed p-6 transition-all duration-300 md:p-8 ${
        isDragActive
          ? 'border-cyan-500 bg-cyan-50/70 shadow-lg dark:border-cyan-400 dark:bg-cyan-500/10'
          : 'border-slate-200 bg-white/80 shadow-[0_20px_60px_rgba(15,23,42,0.08)] hover:border-cyan-300 hover:bg-white dark:border-slate-800 dark:bg-slate-950/60'
      } ${disabled ? 'pointer-events-none opacity-60' : ''}`}
    >
      <input {...getInputProps()} />
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-md dark:bg-white dark:text-slate-900">
          {icon === 'pdf' ? <FileText size={28} /> : isDragActive ? <FileUp size={28} /> : <ImagePlus size={28} />}
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white">{title}</h3>
          <p className="mx-auto max-w-md text-sm leading-6 text-slate-600 dark:text-slate-300">{description}</p>
        </div>
        <div className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
          Drag & drop files here, or click to browse
        </div>
      </div>
    </div>
  );
}
