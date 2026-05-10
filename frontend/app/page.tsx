'use client';
import { useCallback, useEffect, useState } from 'react';
import { getRules, Rule } from '@/lib/api';
import RuleManager from '@/components/RuleManager';
import TextProcessor from '@/components/TextProcessor';

export default function Home() {
  const [rules, setRules] = useState<Rule[]>([]);

  const fetchRules = useCallback(async () => {
    try {
      const data = await getRules();
      setRules(data);
    } catch {
      // backend not running yet — silently skip
    }
  }, []);

  useEffect(() => {
    fetchRules();
  }, [fetchRules]);

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Rule-Based Content Filter</h1>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
        <RuleManager rules={rules} onChanged={fetchRules} />
        <TextProcessor />
      </div>
    </main>
  );
}
