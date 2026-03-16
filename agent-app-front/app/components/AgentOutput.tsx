'use client';
import { parseResponse, clean } from '../lib/parseResponse';
import ExportBar from './ExportBar';

interface Props {
  response: string;
  loading: boolean;
  promptText: string;
  dark?: boolean;
}

export default function AgentOutput({ response, loading, promptText, dark }: Props) {
  if (!response && !loading) return null;

  const isError = /failed|could not|error communicating/i.test(response);
  const parsed = response ? parseResponse(response) : null;
  const ts = new Date().toLocaleString('en-LK', { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <div className="w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div id="output-sheet" className={`rounded-2xl overflow-hidden border
        ${dark ? 'border-white/[0.08] bg-white/[0.03]' : 'border-slate-200 bg-white shadow-sm'}
        ${isError ? (dark ? 'border-red-500/20' : 'border-red-200') : ''}`}
      >
        {/* Sheet header */}
        <div className="h-[3px] bg-gradient-to-r from-[#0070B8] via-[#00C1DE] to-[#00A651]" />
        <div className={`px-5 py-3 flex flex-wrap items-center justify-between gap-2
          ${dark ? 'bg-white/[0.04] border-b border-white/[0.06]' : 'bg-slate-50 border-b border-slate-100'}`}
        >
          <div className="flex items-center gap-3">
            <span className={`text-xs font-black tracking-widest uppercase ${dark ? 'text-white/60' : 'text-slate-500'}`}>
              Agent Output
            </span>
            {!isError && (
              <span className={`text-xs px-2 py-0.5 rounded-full font-semibold
                ${dark ? 'bg-[#00A651]/15 text-[#00A651]' : 'bg-green-100 text-green-700'}`}>
                ✓ Success
              </span>
            )}
          </div>
          <span className={`text-xs ${dark ? 'text-white/25' : 'text-slate-400'}`}>{ts}</span>
        </div>

        {/* Query ref */}
        <div className={`px-5 py-2 border-b ${dark ? 'border-white/[0.05] bg-white/[0.02]' : 'border-slate-50 bg-slate-50/50'}`}>
          <span className={`text-[10px] font-bold uppercase tracking-widest ${dark ? 'text-white/25' : 'text-slate-400'}`}>Query: </span>
          <span className={`text-xs italic ${dark ? 'text-white/40' : 'text-slate-500'}`}>{promptText}</span>
        </div>

        {/* Body */}
        <div className="p-5">
          {isError ? (
            <div className="flex items-start gap-3">
              <span className="text-xl">⚠️</span>
              <p className={`text-sm ${dark ? 'text-red-400' : 'text-red-600'}`}>{response}</p>
            </div>
          ) : parsed?.type === 'list' ? (
            <ListSheet parsed={parsed} dark={dark} />
          ) : (
            <TextSheet text={response} dark={dark} />
          )}
        </div>
      </div>

      {!isError && parsed && <ExportBar data={parsed} promptText={promptText} dark={dark} />}
    </div>
  );
}

function ListSheet({ parsed, dark }: { parsed: ReturnType<typeof parseResponse>; dark?: boolean }) {
  return (
    <div>
      {parsed.intro && (
        <p className={`text-sm mb-4 italic leading-relaxed ${dark ? 'text-white/40' : 'text-slate-500'}`}>{parsed.intro}</p>
      )}
      <div className="overflow-x-auto rounded-xl border border-white/[0.07]">
        <table className="w-full text-sm min-w-[400px]">
          <thead>
            <tr className={`border-b ${dark ? 'bg-white/[0.04] border-white/[0.07]' : 'bg-slate-50 border-slate-200'}`}>
              <th className={`text-left px-4 py-2.5 text-[10px] font-bold uppercase tracking-widest w-12 ${dark ? 'text-white/30' : 'text-slate-400'}`}>#</th>
              <th className={`text-left px-4 py-2.5 text-[10px] font-bold uppercase tracking-widest ${dark ? 'text-white/30' : 'text-slate-400'}`}>Position / Title</th>
              <th className={`text-left px-4 py-2.5 text-[10px] font-bold uppercase tracking-widest ${dark ? 'text-white/30' : 'text-slate-400'}`}>Company / Detail</th>
            </tr>
          </thead>
          <tbody>
            {parsed.items.map((item, i) => (
              <tr key={item.index}
                className={`border-b transition
                  ${dark
                    ? `border-white/[0.04] hover:bg-white/[0.04] ${i % 2 === 0 ? '' : 'bg-white/[0.02]'}`
                    : `border-slate-50 hover:bg-blue-50/40 ${i % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}`
                  }`}
              >
                <td className="px-4 py-3 text-center">
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full text-white text-[10px] font-bold"
                    style={{ background: 'linear-gradient(135deg,#0070B8,#00A651)' }}>
                    {item.index}
                  </span>
                </td>
                <td className={`px-4 py-3 font-semibold ${dark ? 'text-white/85' : 'text-slate-800'}`}>{clean(item.title)}</td>
                <td className={`px-4 py-3 ${dark ? 'text-white/45' : 'text-slate-500'}`}>{clean(item.detail)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className={`mt-3 flex items-center justify-between text-xs ${dark ? 'text-white/25' : 'text-slate-400'}`}>
        <span>{parsed.items.length} results</span>
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00A651]" />Groq LLM
        </span>
      </div>
    </div>
  );
}

function TextSheet({ text, dark }: { text: string; dark?: boolean }) {
  const paras = text.split('\n').filter(l => l.trim());
  return (
    <div className="space-y-3">
      {paras.map((para, i) => {
        const isBullet = /^[-•*]\s/.test(para);
        const cleaned = para.replace(/^[-•*]\s+/, '').replace(/\*{1,2}([^*]+)\*{1,2}/g, '$1');
        return isBullet ? (
          <div key={i} className="flex gap-3 items-start">
            <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#00A651] shrink-0" />
            <p className={`text-sm leading-relaxed ${dark ? 'text-white/70' : 'text-slate-700'}`}>{cleaned}</p>
          </div>
        ) : (
          <p key={i} className={`text-sm leading-relaxed ${dark ? 'text-white/70' : 'text-slate-700'}`}>{cleaned}</p>
        );
      })}
    </div>
  );
}