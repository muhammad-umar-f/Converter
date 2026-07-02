import { GripVertical, Trash2 } from 'lucide-react';
import { Reorder, motion } from 'framer-motion';
import type { UploadedItem } from '../lib/types';

type Props = {
  items: UploadedItem[];
  onReorder: (items: UploadedItem[]) => void;
  onRemove: (id: string) => void;
};

export default function ImageReorderList({ items, onReorder, onRemove }: Props) {
  if (!items.length) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50/80 p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
        No images uploaded yet. Add files to arrange the order before converting.
      </div>
    );
  }

  return (
    <Reorder.Group axis="y" values={items} onReorder={onReorder} className="space-y-3">
      {items.map((item) => (
        <Reorder.Item
          key={item.id}
          value={item}
          whileDrag={{ scale: 1.02 }}
          className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-950"
        >
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
            <img src={item.preview} alt={item.file.name} className="h-full w-full object-cover" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{item.file.name}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{Math.round(item.file.size / 1024)} KB</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="cursor-grab rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              <GripVertical size={18} />
            </span>
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => onRemove(item.id)}
              className="rounded-xl border border-rose-200 bg-rose-50 p-2 text-rose-600 transition hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-900/20 dark:text-rose-300"
              aria-label={`Remove ${item.file.name}`}
            >
              <Trash2 size={18} />
            </motion.button>
          </div>
        </Reorder.Item>
      ))}
    </Reorder.Group>
  );
}
