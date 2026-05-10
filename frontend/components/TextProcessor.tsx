'use client';
import { useState } from 'react';
import { processText, Segment } from '@/lib/api';
import AnnotatedText from './AnnotatedText';

export default function TextProcessor() {
  const [text, setText]         = useState('');
  const [segments, setSegments] = useState<Segment[] | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError]       = useState('');

  async function handleProcess() {
    if (!text.trim()) return;
    setProcessing(true);
    setError('');
    try {
      const result = await processText(text);
      setSegments(result.segments);
    } catch {
      setError('Failed to process text — is the backend running?');
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="flex flex-col gap-4 rounded-xl border bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-gray-800">Text Processing</h2>

      <textarea
        value={text}
        onChange={e => setText(e.target.value)}
        rows={5}
        placeholder="Enter text to process…"
        className="w-full resize-y rounded border border-gray-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      <button
        onClick={handleProcess}
        disabled={processing || !text.trim()}
        className="self-center rounded bg-blue-600 px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
      >
        {processing ? 'Processing…' : 'Process Text'}
      </button>

      {error && <p className="text-sm text-red-500">{error}</p>}

      {segments !== null && (
        <div>
          <p className="mb-2 text-sm font-medium text-gray-700">Processed Output:</p>
          <div className="min-h-[80px] rounded border border-gray-200 bg-gray-50 p-3">
            {segments.length === 0 ? (
              <p className="text-sm text-gray-400">No text to display.</p>
            ) : (
              <AnnotatedText segments={segments} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
