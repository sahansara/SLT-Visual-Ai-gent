'use client';
import { ParsedResponse, clean } from '../lib/parseResponse';

interface Props {
  data: ParsedResponse;
  promptText: string;
  dark?: boolean;
}

export default function ExportBar({ data, promptText, dark }: Props) {
  const handlePDF = () => window.print();

  const handleExcel = async () => {
    const XLSX = (await import('xlsx')) as typeof import('xlsx');
    const ts = new Date().toLocaleString('en-LK');
    const header = [['Visual AI Agent — Export'], [`Generated: ${ts}`], [`Query: ${promptText}`], []];
    const rows = data.type === 'list'
      ? [...header, ['#', 'Position / Title', 'Company / Detail'], ...data.items.map(i => [i.index, clean(i.title), clean(i.detail)])]
      : [...header, ['Response'], [data.raw]];
    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws['!cols'] = data.type === 'list' ? [{ wch: 5 }, { wch: 45 }, { wch: 45 }] : [{ wch: 80 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Agent Results');
    XLSX.writeFile(wb, `agent-results-${Date.now()}.xlsx`);
  };

  const btn = dark
    ? 'bg-white/[0.05] border-white/[0.1] text-white/50 hover:text-white hover:bg-white/[0.1] hover:border-white/20'
    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50';

  return (
    <div className="flex items-center gap-2 justify-end mt-3 print:hidden">
      <button onClick={handleExcel} className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition ${btn}`}>
        <span>📋</span> Export Excel
      </button>
      <button onClick={handlePDF} className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition ${btn}`}>
        <span>📂</span> Export PDF
      </button>
    </div>
  );
}