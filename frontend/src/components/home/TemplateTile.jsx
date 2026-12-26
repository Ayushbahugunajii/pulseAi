import { FolderKanban, Lock } from "lucide-react";
import { Icons } from "@/lib/utils";

export default function TemplateTile({ template, isLocked, onClick }) {
  const Icon = Icons[template.icon] || FolderKanban;
  return (
    <button
      type="button"
      onClick={onClick}
      className="bg-panel text-left rounded-[14px] border border-border p-4 shadow-soft hover:shadow-medium hig-transition group relative overflow-hidden cursor-pointer flex flex-col justify-between min-h-[148px]"
    >
      <div className="flex items-center justify-between mb-3 w-full">
        <div className="w-10 h-10 rounded-[10px] bg-accentTint text-accent flex items-center justify-center shrink-0">
          <Icon size={20} />
        </div>
        {isLocked && (
          <span className="inline-flex items-center gap-1 bg-accentTint px-2.5 py-1 rounded-full text-[12px] leading-[16px] font-semibold text-accent">
            <Lock size={11} />
            Pro
          </span>
        )}
      </div>
      <div>
        <h3 className="text-[17px] leading-[22px] font-semibold text-textPrimary group-hover:text-accent hig-transition">
          {template.name}
        </h3>
        <p className="text-[13px] leading-[18px] text-textSecondary mt-1">
          {template.description}
        </p>
      </div>
    </button>
  );
}
