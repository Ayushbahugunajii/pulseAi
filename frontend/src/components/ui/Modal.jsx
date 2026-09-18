import { X } from 'lucide-react';
import { cx } from '@/lib/utils';

export default function Modal({ title, children, onClose, width = 'max-w-lg' }) {
  return (
    <div
      className="fixed inset-0 z-50 bg-textPrimary/40 flex items-center justify-center p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className={cx('bg-panel rounded-xl shadow-large w-full animate-modal-in', width)}>
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <h2 className="font-bold text-lg">{title}</h2>
          <button onClick={onClose} className="p-1.5 rounded hover:bg-nested">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
