const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export type MatchType = 'contains' | 'startsWith' | 'exact';
export type ActionType = 'highlight' | 'tooltip';

export interface Rule {
  id: number;
  keyword: string;
  matchType: MatchType;
  actionType: ActionType;
  color?: string;
  tooltipText?: string;
  isEnabled: boolean;
  createdAt: string;
}

export interface RuleAction {
  actionType: ActionType;
  color?: string;
  tooltipText?: string;
}

export interface Segment {
  text: string;
  rules: RuleAction[];
}

export async function getRules(): Promise<Rule[]> {
  const res = await fetch(`${API_BASE}/rules`);
  if (!res.ok) throw new Error('Failed to fetch rules');
  return res.json();
}

export async function createRule(
  data: Pick<Rule, 'keyword' | 'matchType' | 'actionType' | 'color' | 'tooltipText'>
): Promise<Rule> {
  const res = await fetch(`${API_BASE}/rules`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to create rule');
  return res.json();
}

export async function toggleRule(id: number): Promise<Rule> {
  const res = await fetch(`${API_BASE}/rules/${id}/toggle`, { method: 'PATCH' });
  if (!res.ok) throw new Error('Failed to toggle rule');
  return res.json();
}

export async function deleteRule(id: number): Promise<void> {
  const res = await fetch(`${API_BASE}/rules/${id}`, { method: 'DELETE' });
  if (!res.ok && res.status !== 204) throw new Error('Failed to delete rule');
}

export async function processText(text: string): Promise<{ segments: Segment[] }> {
  const res = await fetch(`${API_BASE}/process`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) throw new Error('Failed to process text');
  return res.json();
}
