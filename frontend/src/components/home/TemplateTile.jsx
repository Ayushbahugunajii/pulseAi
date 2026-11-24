import { FolderKanban, Lock } from "lucide-react";
import { Icons } from "@/lib/utils";

export default function TemplateTile({ template, isLocked, onClick }) {
  const Icon = Icons[template.icon] || FolderKanban;
  return (
    <button
      onClick={onClick}
      className="bg-panel text-left rounded-xl border border-border p-4 hover:shadow-medium transition-all group relative overflow-hidden"
    >
      <div className="flex items-center justify-between mb-4">
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: `${template.color}55` }}
        >
          <Icon size={19} />
        </div>
        {isLocked && (
          <span className="flex items-center gap-1 bg-nested border border-border px-2 py-0.5 rounded-full text-[10px] font-semibold text-textSecondary">
            <Lock size={10} />
            PRO
          </span>
        )}
      </div>
      <h3 className="font-semibold text-sm group-hover:underline">
        {template.name}
      </h3>
      <p className="text-xs text-textSecondary mt-1 leading-relaxed">
        {template.description}
      </p>
    </button>
  );
}
