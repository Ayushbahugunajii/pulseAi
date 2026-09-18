import { Activity } from 'lucide-react';
import { cx } from '@/lib/utils';

export default function Stat({ label, value, detail, danger }) {
  return (
    <div className="bg-panel rounded-xl border border-border p-4">
      <div className="flex justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-textSecondary">{label}</span>
        <Activity size={16} className="text-success" />
      </div>
      <div className="text-2xl font-bold mt-2">{value}</div>
      <div className={cx('text-xs mt-1', danger ? 'text-danger' : 'text-textSecondary')}>{detail}</div>
    </div>
  );
}
