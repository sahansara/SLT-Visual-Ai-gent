'use client';

interface Props {
  loading: boolean;
  disabled: boolean;
  onClick: () => void;
}

export default function RunButton({ loading, disabled, onClick }: Props) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className="w-full py-3.5 rounded-xl font-bold text-white text-sm tracking-wide transition-all
        bg-gradient-to-r from-[#0070B8] to-[#00A651]
        hover:from-[#005a94] hover:to-[#008c45] hover:shadow-lg hover:shadow-green-200
        disabled:from-slate-300 disabled:to-slate-300 disabled:shadow-none disabled:cursor-not-allowed
        active:scale-[0.99]"
    >
      {loading ? (
        <span className="flex items-center justify-center gap-2">
          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          Agent is thinking...
        </span>
      ) : (
        '🎗️ Run Agent'
      )}
    </button>
  );
}