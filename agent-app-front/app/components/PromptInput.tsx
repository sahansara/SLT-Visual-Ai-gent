'use client';

interface Props {
  value: string;
  onChange: (v: string) => void;
  disabled: boolean;
  dark?: boolean;
}

export default function PromptInput({ value, onChange, disabled, dark }: Props) {
  return (
    <textarea
      rows={4}
      disabled={disabled}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="e.g. Go to topjobs.lk and summarize the top 10 latest jobs..."
      className={`w-full px-4 py-3 rounded-xl text-sm resize-none focus:outline-none transition-all
        ${dark
          ? 'bg-white/[0.04] border border-white/[0.08] text-white placeholder:text-white/20 focus:border-[#00A651]/50 focus:bg-white/[0.06]'
          : 'bg-white border border-slate-200 text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-[#00A651] focus:border-transparent'
        } disabled:opacity-40`}
    />
  );
}