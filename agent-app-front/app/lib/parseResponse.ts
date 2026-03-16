export interface ParsedItem {
  index: number;
  title: string;
  detail: string;
}

export interface ParsedResponse {
  type: 'list' | 'text';
  intro: string;
  items: ParsedItem[];
  raw: string;
}

// Detects numbered list items like "1. **Title** - detail" or "1. Title - detail"
const LIST_REGEX = /^\d+\.\s+\*{0,2}(.+?)\*{0,2}\s*[-–]\s*(.+)$/;

export function parseResponse(raw: string): ParsedResponse {
  const lines = raw.split('\n').map(l => l.trim()).filter(Boolean);
  const items: ParsedItem[] = [];
  const introLines: string[] = [];

  for (const line of lines) {
    const match = line.match(LIST_REGEX);
    if (match) {
      items.push({ index: items.length + 1, title: match[1].trim(), detail: match[2].trim() });
    } else if (items.length === 0) {
      introLines.push(line);
    }
  }

  return {
    type: items.length >= 2 ? 'list' : 'text',
    intro: introLines.join(' '),
    items,
    raw,
  };
}

// Strip markdown bold/italic
export function clean(text: string) {
  return text.replace(/\*{1,2}([^*]+)\*{1,2}/g, '$1').trim();
}