'use client';
import { useState } from 'react';
import { Rule, toggleRule, deleteRule } from '@/lib/api';

interface Props {
  rules: Rule[];
  onChanged: () => void;
}

const MATCH_LABEL: Record<string, string> = {
  contains: 'Contains',
  startsWith: 'Starts With',
  exact: 'Exact',
};

export default function RuleTable({ rules, onChanged }: Props) {
  const [error, setError] = useState('');

  if (!rules.length) {
    return (
      <p className="py-6 text-center text-sm text-gray-400">No rules yet. Add one below.</p>
    );
  }

  async function handleToggle(id: number) {
    try {
      await toggleRule(id);
      onChanged();
    } catch {
      setError('Failed to toggle rule');
    }
  }

  async function handleDelete(id: number) {
    try {
      await deleteRule(id);
      onChanged();
    } catch {
      setError('Failed to delete rule');
    }
  }

  return (
    <div className="overflow-x-auto">
      {error && <p className="mb-2 text-xs text-red-500">{error}</p>}
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-xs text-gray-500">
            <th className="pb-2 font-medium">Keyword</th>
            <th className="pb-2 font-medium">Match Type</th>
            <th className="pb-2 font-medium">Action</th>
            <th className="pb-2 font-medium">Color / Tag</th>
            <th className="pb-2 text-center font-medium">On</th>
            <th className="pb-2 text-center font-medium">Del</th>
          </tr>
        </thead>
        <tbody>
          {rules.map(rule => (
            <tr
              key={rule.id}
              className={`border-b last:border-0 transition-opacity ${!rule.isEnabled ? 'opacity-40' : ''}`}
            >
              <td className="py-2 font-semibold text-gray-800">{rule.keyword}</td>
              <td className="py-2 text-gray-600">{MATCH_LABEL[rule.matchType] ?? rule.matchType}</td>
              <td className="py-2 capitalize text-gray-600">{rule.actionType}</td>
              <td className="py-2">
                {rule.actionType === 'highlight' ? (
                  <span
                    className="inline-block h-5 w-8 rounded border border-gray-200"
                    style={{ backgroundColor: rule.color ?? '#ccc' }}
                  />
                ) : (
                  <span className="inline-block rounded bg-amber-500 px-2 py-0.5 text-xs font-semibold text-white">
                    {rule.tooltipText || 'TAG'}
                  </span>
                )}
              </td>
              <td className="py-2 text-center">
                <button
                  onClick={() => handleToggle(rule.id)}
                  title={rule.isEnabled ? 'Disable' : 'Enable'}
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${
                    rule.isEnabled ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-3 w-3 transform rounded-full bg-white shadow transition-transform ${
                      rule.isEnabled ? 'translate-x-5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </td>
              <td className="py-2 text-center">
                <button
                  onClick={() => handleDelete(rule.id)}
                  title="Delete rule"
                  className="text-xl leading-none text-gray-300 transition-colors hover:text-red-500"
                >
                  ×
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
