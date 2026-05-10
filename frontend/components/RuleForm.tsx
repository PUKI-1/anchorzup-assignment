'use client';
import { useState } from 'react';
import { createRule, MatchType, ActionType } from '@/lib/api';

const PRESET_COLORS = [
  { name: 'Red',    hex: '#ef4444' },
  { name: 'Blue',   hex: '#3b82f6' },
  { name: 'Green',  hex: '#22c55e' },
  { name: 'Yellow', hex: '#fbbf24' },
  { name: 'Orange', hex: '#f97316' },
  { name: 'Purple', hex: '#a855f7' },
];

interface Props {
  onRuleCreated: () => void;
}

export default function RuleForm({ onRuleCreated }: Props) {
  const [keyword, setKeyword]       = useState('');
  const [matchType, setMatchType]   = useState<MatchType>('contains');
  const [actionType, setActionType] = useState<ActionType>('highlight');
  const [color, setColor]           = useState(PRESET_COLORS[0].hex);
  const [tooltipText, setTooltipText] = useState('');
  const [saving, setSaving]         = useState(false);
  const [error, setError]           = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!keyword.trim()) { setError('Keyword is required'); return; }
    if (actionType === 'tooltip' && !tooltipText.trim()) {
      setError('Tooltip label is required');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await createRule({
        keyword: keyword.trim(),
        matchType,
        actionType,
        color: actionType === 'highlight' ? color : undefined,
        tooltipText: actionType === 'tooltip' ? tooltipText.trim() : undefined,
      });
      setKeyword('');
      setTooltipText('');
      setColor(PRESET_COLORS[0].hex);
      onRuleCreated();
    } catch {
      setError('Failed to save rule — is the backend running?');
    } finally {
      setSaving(false);
    }
  }

  const inputCls =
    'w-full rounded border border-gray-300 px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';

  return (
    <form onSubmit={handleSubmit} className="space-y-3 border-t pt-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">+ Add New Rule</p>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">Keyword</label>
          <input
            id="rule-form-keyword"
            type="text"
            value={keyword}
            onChange={e => setKeyword(e.target.value)}
            className={inputCls}
            placeholder="e.g. urgent"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">Match Type</label>
          <select
            value={matchType}
            onChange={e => setMatchType(e.target.value as MatchType)}
            className={inputCls}
          >
            <option value="contains">Contains</option>
            <option value="startsWith">Starts With</option>
            <option value="exact">Exact Match</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">Action</label>
          <select
            value={actionType}
            onChange={e => setActionType(e.target.value as ActionType)}
            className={inputCls}
          >
            <option value="highlight">Highlight</option>
            <option value="tooltip">Tooltip</option>
          </select>
        </div>

        <div>
          {actionType === 'highlight' ? (
            <>
              <label className="mb-1 block text-xs font-medium text-gray-600">Color</label>
              <div className="flex flex-wrap items-center gap-1.5">
                {PRESET_COLORS.map(c => (
                  <button
                    key={c.hex}
                    type="button"
                    title={c.name}
                    onClick={() => setColor(c.hex)}
                    style={{ backgroundColor: c.hex }}
                    className={`h-6 w-6 rounded border-2 transition-transform ${
                      color === c.hex ? 'scale-110 border-gray-700' : 'border-transparent'
                    }`}
                  />
                ))}
                <input
                  type="color"
                  value={color}
                  onChange={e => setColor(e.target.value)}
                  title="Custom color"
                  className="h-6 w-6 cursor-pointer rounded border border-gray-300"
                />
              </div>
            </>
          ) : (
            <>
              <label className="mb-1 block text-xs font-medium text-gray-600">Tooltip Label</label>
              <input
                type="text"
                value={tooltipText}
                onChange={e => setTooltipText(e.target.value)}
                className={inputCls}
                placeholder="e.g. IMPORTANT"
              />
            </>
          )}
        </div>
      </div>

      {error && <p className="text-xs text-red-500">{error}</p>}

      <button
        type="submit"
        disabled={saving}
        className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
      >
        {saving ? 'Saving…' : 'Save Rule'}
      </button>
    </form>
  );
}
