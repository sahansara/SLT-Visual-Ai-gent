export default function AgentHeader() {
  return (
    <div className="flex items-center gap-4 mb-8">
      {/* SLT Mobitel logo-style badge */}
      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0070B8] to-[#00A651] flex items-center justify-center shadow-lg shadow-blue-200">
        <span className="text-white text-xl">👾</span>
      </div>
      <div>
        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Visual AI Agent</h1>
        <p className="text-xs text-slate-400 font-medium mt-0.5">Powered by SLT Mobitel · Groq LLM</p>
      </div>
      {/* Live indicator */}
      <div className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-100 border border-green-200">
        <span className="w-2 h-2 rounded-full bg-[#00A651] animate-pulse" />
        <span className="text-xs font-semibold text-[#00A651]">Live</span>
      </div>
    </div>
  );
}