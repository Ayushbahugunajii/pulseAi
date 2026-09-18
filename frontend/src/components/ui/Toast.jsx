import { Check, X } from 'lucide-react';

export default function Toast({ text, onClose }) {
  return (
    <div className="fixed bottom-5 right-5 z-50 bg-textPrimary text-white rounded-lg shadow-large px-4 py-3 flex items-center gap-3 text-sm">
      <Check size={16} className="text-accent" />
      {text}
      <button onClick={onClose}>
        <X size={14} />
      </button>
    </div>
  );
}
