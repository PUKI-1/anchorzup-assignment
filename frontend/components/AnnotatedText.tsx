'use client';
import { Segment } from '@/lib/api';

interface Props {
  segments: Segment[];
}

export default function AnnotatedText({ segments }: Props) {
  return (
    <p className="leading-relaxed text-gray-800 whitespace-pre-wrap">
      {segments.map((seg, i) => {
        if (!seg.rules.length) {
          return <span key={i}>{seg.text}</span>;
        }

        const highlight = seg.rules.find(r => r.actionType === 'highlight');
        const tooltips = seg.rules.filter(r => r.actionType === 'tooltip');
        const tooltipLabel = tooltips.map(t => t.tooltipText).filter(Boolean).join(' · ');

        const inner = highlight ? (
          <mark
            style={{ backgroundColor: highlight.color ?? '#fbbf24', borderRadius: '2px', padding: '0 1px' }}
          >
            {seg.text}
          </mark>
        ) : (
          <span>{seg.text}</span>
        );

        if (tooltipLabel) {
          return (
            <span key={i} className="relative group inline-block">
              <span className="underline decoration-dotted cursor-help">{inner}</span>
              <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 whitespace-nowrap rounded bg-amber-500 px-2 py-0.5 text-xs font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 z-10">
                {tooltipLabel}
              </span>
            </span>
          );
        }

        return <span key={i}>{inner}</span>;
      })}
    </p>
  );
}
