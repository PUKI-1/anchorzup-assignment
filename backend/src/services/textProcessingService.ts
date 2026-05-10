import { Rule } from './rulesService';

export interface RuleAction {
  actionType: 'highlight' | 'tooltip';
  color?: string;
  tooltipText?: string;
}

export interface Segment {
  text: string;
  rules: RuleAction[];
}

interface Span {
  start: number;
  end: number;
  action: RuleAction;
}

const WORD_REGEX = /\b\w+\b/g;

function findSpans(text: string, rule: Rule): Span[] {
  const spans: Span[] = [];
  const keyword = rule.keyword.toLowerCase();
  const lowerText = text.toLowerCase();
  const action: RuleAction = {
    actionType: rule.actionType,
    ...(rule.actionType === 'highlight' ? { color: rule.color } : { tooltipText: rule.tooltipText }),
  };

  if (rule.matchType === 'contains') {
    let idx = 0;
    while ((idx = lowerText.indexOf(keyword, idx)) !== -1) {
      spans.push({ start: idx, end: idx + keyword.length, action });
      idx += keyword.length;
    }
    return spans;
  }

  const wordRegex = new RegExp(WORD_REGEX.source, 'g');
  let match: RegExpExecArray | null;
  while ((match = wordRegex.exec(lowerText)) !== null) {
    const word = match[0];
    const start = match.index;
    const end = start + word.length;
    if (rule.matchType === 'exact' && word === keyword) {
      spans.push({ start, end, action });
    } else if (rule.matchType === 'startsWith' && word.startsWith(keyword)) {
      spans.push({ start, end, action });
    }
  }
  return spans;
}

export function processText(text: string, rules: Rule[]): Segment[] {
  if (!text) return [];

  const allSpans: Span[] = [];
  for (const rule of rules) {
    allSpans.push(...findSpans(text, rule));
  }

  if (!allSpans.length) {
    return [{ text, rules: [] }];
  }

  const boundaries = new Set<number>([0, text.length]);
  for (const span of allSpans) {
    boundaries.add(span.start);
    boundaries.add(span.end);
  }
  const sorted = Array.from(boundaries).sort((a, b) => a - b);

  const segments: Segment[] = [];
  for (let i = 0; i < sorted.length - 1; i++) {
    const start = sorted[i];
    const end = sorted[i + 1];
    const matchedRules = allSpans
      .filter(s => s.start <= start && s.end >= end)
      .map(s => s.action);
    segments.push({ text: text.slice(start, end), rules: matchedRules });
  }

  return segments;
}
