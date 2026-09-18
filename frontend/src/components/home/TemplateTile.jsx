import { FolderKanban } from 'lucide-react';
import { Icons } from '@/lib/utils';

export default function TemplateTile({ template, onClick }) {
  const Icon = Icons[template.icon] || FolderKanban;
  return (
    <button
      onClick={onClick}
      className="bg-panel text-left rounded-xl border border-border p-4 hover:shadow-medium transition-all group"
    >
      <div
        className="w-9 h-9 rounded-lg flex items-center justify-center mb-4"
        style={{ backgroundColor: `${template.color}55` }}
      >
        <Icon size={19} />
      </div>
      <h3 className="font-semibold text-sm group-hover:underline">{template.name}</h3>
      <p className="text-xs text-textSecondary mt-1 leading-relaxed">{template.description}</p>
    </button>
  );
}
