'use client';
import { Rule } from '@/lib/api';
import RuleTable from './RuleTable';
import RuleForm from './RuleForm';

interface Props {
  rules: Rule[];
  onChanged: () => void;
}

export default function RuleManager({ rules, onChanged }: Props) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-gray-800">Rule Management</h2>
      <RuleTable rules={rules} onChanged={onChanged} />
      <RuleForm onRuleCreated={onChanged} />
    </div>
  );
}
