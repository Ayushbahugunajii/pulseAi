import { useState } from 'react';
import { cx } from '@/lib/utils';

export default function Toggle({ label, detail }) {
  const [on, setOn] = useState(true);
  return (
    <div className="flex items-center justify-between py-3 border-b last:border-0 border-border">
      <div>
        <div className="text-sm font-semibold">{label}</div>
        <div className="text-xs text-textSecondary mt-0.5">{detail}</div>
      </div>
      <button
        onClick={() => setOn(!on)}
        className={cx('w-10 h-6 rounded-full p-1 transition-colors', on ? 'bg-success' : 'bg-nested')}
      >
        <span className={cx('block w-4 h-4 bg-panel rounded-full transition-transform', on && 'translate-x-4')} />
      </button>
    </div>
  );
}
