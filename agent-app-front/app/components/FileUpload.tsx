'use client';

interface Props {
  file: File | null;
  onFileChange: (f: File | null) => void;
  disabled: boolean;
  dark?: boolean;
}

export default function FileUpload({ file, onFileChange, disabled, dark }: Props) {
  const base = dark
    ? 'border-white/[0.08] bg-white/[0.03] hover:border-[#0070B8]/50 hover:bg-[#0070B8]/5 text-white/40'
    : 'border-slate-200 bg-white/60 hover:border-[#0070B8] hover:bg-blue-50 text-slate-600';
  const active = dark ? 'border-[#00A651]/50 bg-[#00A651]/8 text-white/70' : 'border-[#00A651] bg-green-50 text-slate-700';

  return (
    <label className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 border-dashed cursor-pointer transition-all
      ${file ? active : base} ${disabled ? 'opacity-40 pointer-events-none' : ''}`}
    >
      <span className="text-lg shrink-0">{file ? '📎' : '☁️'}</span>
      <span className="text-sm truncate flex-1">{file ? file.name : 'Click to attach image or PDF'}</span>
      <input type="file" accept="image/*,application/pdf" className="hidden"
        onChange={(e) => onFileChange(e.target.files?.[0] ?? null)} />
      {file && (
        <button type="button" onClick={(e) => { e.preventDefault(); onFileChange(null); }}
          className="text-xs text-red-400 hover:text-red-300 font-bold shrink-0 transition">
          ✕
        </button>
      )}
    </label>
  );
}