'use client';
import { useState } from 'react';
import AgentHeader from './components/AgentHeader';
import PromptInput from './components/PromptInput';
import FileUpload from './components/FileUpload';
import RunButton from './components/RunButton';
import AgentOutput from './components/AgentOutput';

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [submittedPrompt, setSubmittedPrompt] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);

  const runAgent = async () => {
    setLoading(true);
    setResponse('');
    setSubmittedPrompt(prompt);
    const formData = new FormData();
    formData.append('userCommand', prompt);
    if (file) formData.append('file', file);
    try {
      const res = await fetch('/api/agent', { method: 'POST', body: formData });
      const data = await res.json();
      setResponse(data.answer || data.error);
    } catch {
      setResponse('Error communicating with the server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,300&display=swap');
        body { font-family: 'DM Sans', sans-serif; }
        .display { font-family: 'Syne', sans-serif; }
        @keyframes shimmer {
          0%   { background-position: 0% 50%; }
          100% { background-position: 200% 50%; }
        }
        .btn-glow {
          background: linear-gradient(90deg, #0070B8, #00A651, #00C1DE, #0070B8);
          background-size: 300% auto;
          animation: shimmer 3s linear infinite;
          box-shadow: 0 0 24px rgba(0,166,81,0.3), 0 4px 15px rgba(0,112,184,0.3);
        }
        .btn-glow:hover { animation-duration: 1s; box-shadow: 0 0 36px rgba(0,166,81,0.5), 0 4px 20px rgba(0,112,184,0.4); }
        @keyframes live-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(0.85); }
        }
        .live-dot { animation: live-pulse 1.8s ease-in-out infinite; }
        /* Custom dark scrollbar */
        .dark-scroll::-webkit-scrollbar { width: 4px; }
        .dark-scroll::-webkit-scrollbar-track { background: transparent; }
        .dark-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 999px; }
        .dark-scroll::-webkit-scrollbar-thumb:hover { background: rgba(0,166,81,0.4); }
        * { scrollbar-width: thin; scrollbar-color: rgba(255,255,255,0.08) transparent; }
        @media print {
          body * { visibility: hidden; }
          #output-sheet, #output-sheet * { visibility: visible; }
          #output-sheet { position: fixed; inset: 0; background: white; padding: 40px; color: black; }
        }
      `}</style>

      <main className="min-h-screen bg-[#080D18] text-white overflow-x-hidden">
        {/* Grid bg */}
        <div className="fixed inset-0 pointer-events-none"
          style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.025) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.025) 1px,transparent 1px)', backgroundSize: '48px 48px' }} />
        {/* Ambient */}
        <div className="fixed top-[-100px] left-[-100px] w-[500px] h-[500px] bg-[#0070B8]/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="fixed bottom-[-100px] right-[-100px] w-[500px] h-[500px] bg-[#00A651]/8 rounded-full blur-[120px] pointer-events-none" />

        <div className="relative flex flex-col min-h-screen">

          {/* NAV */}
          <header className="sticky top-0 z-20 flex items-center justify-between px-5 sm:px-8 h-16 border-b border-white/[0.06] bg-[#080D18]/80 backdrop-blur-md">
            <div className="flex items-center gap-2 z-10">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#0070B8] to-[#00A651] flex items-center justify-center text-base font-bold">👾</div>
              <span className="display font-bold text-inherit ">SLT<span className="text-[#00A651]">mobitel</span> <span className="font-light text-white/40 text-xl py-3">AI Agent</span></span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 rounded-full border border-[#00A651]/30 bg-[#00A651]/10">
              <span className="live-dot w-1.5 h-1.5 rounded-full bg-[#00A651]" />
              <span className="text-xs text-[#00A651] font-semibold">LIVE</span>
            </div>
          </header>

          {/* body stacks on mobile, side-by-side on lg */}
          <div className="flex flex-col lg:flex-row flex-1">

            {/* left Input Panel */}
            <aside className="w-full lg:w-[400px] xl:w-[440px] shrink-0 lg:sticky lg:top-14 lg:h-[calc(100vh-3.5rem)] lg:overflow-y-auto dark-scroll border-b lg:border-b-0 lg:border-r border-white/[0.06] flex flex-col p-6 sm:p-8 gap-6">

              {/* Hero */}
              <div>
                <span className="inline-block text-[10px] font-bold tracking-[0.2em] text-[#00C1DE] uppercase mb-4 px-2.5 py-1 rounded-3xl border border-[#00C1DE]/20 bg-[#00C1DE]/5">
                  Visual Intelligence
                </span>
                <h1 className="display text-3xl sm:text-[2.6rem] font-inherit leading-[1.1] mb-3">
                  Ask<br />
                  <span style={{ background: 'linear-gradient(90deg,#0070B8,#00C1DE,#00A651)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    Discover.
                  </span>
                </h1>
                <p className="text-white/35 text-sm leading-relaxed">Scrape the web, read documents, analyze images all in one place.</p>
              </div>

              {/* Capability chips */}
              <div className="flex flex-wrap gap-2">
                {[['🌐','Web Scraping'],['📂','PDF Analysis'],['📸','Image Vision']].map(([icon,label]) => (
                  <span key={label} className="text-xs flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/[0.08] text-white/50">
                    <span>{icon}</span>{label}
                  </span>
                ))}
              </div>

              {/* Prompt */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-white/30 uppercase tracking-widest">Prompt</label>
                <PromptInput value={prompt} onChange={setPrompt} disabled={loading} dark />
              </div>

              {/* File */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-white/30 uppercase tracking-widest">Attach File</label>
                <FileUpload file={file} onFileChange={setFile} disabled={loading} dark />
              </div>

              {/* Run */}
              <button
                onClick={runAgent}
                disabled={loading || !prompt}
                className="w-full py-3.5 rounded-xl font-bold text-sm tracking-wide text-white transition-all
                  btn-glow disabled:animation-none disabled:bg-none disabled:bg-white/8
                  disabled:text-white/25 disabled:cursor-not-allowed disabled:shadow-none
                  hover:scale-[1.01] active:scale-[0.98]"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    Thinking...
                  </span>
                ) : '🎗️  Run Agent'}
              </button>

              {/* Quick prompts */}
              <div className="space-y-2">
                <p className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Quick start</p>
                <div className="flex flex-col gap-1.5">
                  {['Go to topjobs.lk and list top 10 jobs', 'Summarize the uploaded PDF', 'Describe what\'s in this image'].map(q => (
                    <button key={q} onClick={() => setPrompt(q)}
                      className="text-left text-xs px-3 py-2 rounded-lg bg-white/[0.03] border border-white/[0.07]
                        text-white/40 hover:text-white/80 hover:border-white/20 hover:bg-white/[0.06] transition-all">
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            </aside>

            {/* ── RIGHT: Output Panel ── */}
            <section className="flex-1 p-6 sm:p-8 lg:p-10 flex flex-col">
              {!response && !loading ? (
                <EmptyState />
              ) : (
                <AgentOutput response={response} loading={loading} promptText={submittedPrompt} dark />
              )}
            </section>
          </div>

          {/* Footer */}
          <footer className="px-6 sm:px-8 py-3 border-t border-white/[0.05] flex flex-col sm:flex-row items-center justify-between gap-1 text-[11px] text-white/20">
            <span>© {new Date().getFullYear()} SLT Mobitel (Pvt) Ltd. All rights reserved.</span>
            <span>Powered by Groq · Llama 4 · Puppeteer</span>
          </footer>
        </div>
      </main>
    </>
  );
}

function EmptyState() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center gap-5 py-16 min-h-[320px]">
      <div className="relative">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#0070B8]/20 to-[#00A651]/20 border border-white/10 flex items-center justify-center text-4xl">👾</div>
        <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#00A651] border-2 border-[#080D18] flex items-center justify-center text-[10px]">✓</div>
      </div>
      <div>
        <p className="display font-bold text-white/25 text-2xl mb-1">Ready for your command</p>
        <p className="text-white/20 text-sm max-w-xs mx-auto">Results will appear here once you run the agent.</p>
      </div>
    </div>
  );
}