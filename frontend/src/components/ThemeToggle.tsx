import { MoonStar, SunMedium } from 'lucide-react';
import type { ThemeMode } from '../lib/types';

type Props = {
  value: ThemeMode;
  onToggle: () => void;
};

export default function ThemeToggle({ value, onToggle }: Props) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/70 px-4 py-2 text-sm font-medium text-slate-700 shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:shadow-md dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-100"
    >
      {value === 'dark' ? <SunMedium size={16} /> : <MoonStar size={16} />}
      {value === 'dark' ? 'Light mode' : 'Dark mode'}
    </button>
  );
}
