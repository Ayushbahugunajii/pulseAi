import { useState } from 'react';
import { X, Plus } from 'lucide-react';
import { cx } from '@/lib/utils';
import Button from '@/components/ui/Button';

function Rule({ trigger, action, active, setActive }) {
  return (
    <div className="border border-border rounded-lg p-3">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[10px] font-bold uppercase tracking-wide text-textSecondary">IF / THEN</span>
        <button
          onClick={() => setActive(!active)}
          className={cx('w-9 h-5 rounded-full p-0.5 transition-colors', active ? 'bg-success' : 'bg-nested')}
        >
          <span className={cx('block w-4 h-4 rounded-full bg-panel transition-transform', active && 'translate-x-4')} />
        </button>
      </div>
      <div className="text-sm">
        <b>If</b> {trigger}
      </div>
      <div className="text-sm mt-1">
        <b>Then</b> {action}
      </div>
      <span className="inline-block text-[10px] bg-accent/40 rounded px-1.5 py-0.5 mt-3">Cross-board</span>
    </div>
  );
}

export default function AutomationPanel({ onClose }) {
  const [active, setActive] = useState(true);
  const [newRule, setNewRule] = useState(false);

  return (
    <div className="fixed inset-0 z-40 bg-textPrimary/20 overlay-x-auto " onClick={onClose} >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="absolute top-0 right-0 h-full w-full max-w-md bg-panel shadow-large animate-slide-in"
      >
        <div className="p-5 border-b border-border flex items-center justify-between">
          <div>
            <h2 className="font-bold text-lg">Automation</h2>
            <p className="text-xs text-textSecondary mt-1">Let routine work take care of itself.</p>
          </div>
          <button onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <div className="p-5 space-y-3">
          <Rule trigger="Card moved to Done" action="Mark checklist complete" active={active} setActive={setActive} />
          <Rule trigger="Due date is approaching" action="Notify assignee" active={true} setActive={() => {}} />
          <button
            onClick={() => setNewRule(!newRule)}
            className="w-full border border-dashed border-textSecondary/40 rounded-lg p-3 text-sm font-semibold hover:bg-nested"
          >
            <Plus size={15} className="inline mr-2" />
            New rule
          </button>
          {newRule && (
            <div className="bg-panelAlt p-3 rounded-lg space-y-2">
              <select className="w-full h-9 border border-border rounded bg-panel px-2 text-sm">
                <option>When a card moves</option>
                <option>When due date approaches</option>
              </select>
              <select className="w-full h-9 border border-border rounded bg-panel px-2 text-sm">
                <option>Notify assignee</option>
                <option>Move card to list</option>
              </select>
              <Button className="w-full">Save rule</Button>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
