import { ExternalLink, FileText, Pencil, Trash2, Calendar, User } from 'lucide-react';
import { LEVEL_BADGE_STYLES, TYPE_BADGE_STYLES } from '../data/sampleResources.js';

export default function ResourceCard({ resource, isAdmin, onSelect, onEdit, onDelete }) {
  const levelClass =
    LEVEL_BADGE_STYLES[resource.level] || 'bg-slate-50 text-slate-700 border-slate-200';
  const typeClass = TYPE_BADGE_STYLES[resource.type] || 'bg-slate-100 text-slate-700';

  return (
    <article
      onClick={() => onSelect(resource)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(resource);
        }
      }}
      className="group relative flex h-full cursor-pointer flex-col rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2B4C7E]/40 hover:shadow-[0_10px_28px_rgba(24,34,48,0.08)] focus:outline-none focus:ring-2 focus:ring-[#2B4C7E]/40"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${levelClass}`}
          >
            {resource.level}
          </span>
          <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-700">
            {resource.subject}
          </span>
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${typeClass}`}
          >
            {resource.type}
          </span>
        </div>

        {isAdmin && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              title="자료 수정"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(resource);
              }}
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-blue-50 hover:text-[#2B4C7E]"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              title="자료 삭제"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(resource);
              }}
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      <h3 className="mb-2 line-clamp-2 text-[17px] font-bold leading-snug tracking-tight text-[#182230] transition-colors group-hover:text-[#1F3F73]">
        {resource.title}
      </h3>

      <p className="mb-4 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">
        {resource.summary}
      </p>

      {resource.tags && resource.tags.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-1.5">
          {resource.tags.slice(0, 4).map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-slate-100/90 px-2 py-0.5 text-xs font-medium text-slate-600"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex items-center gap-1 truncate">
            <User className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate">{resource.author || '영재교육 담당교원'}</span>
          </span>
          {resource.year && (
            <span className="flex shrink-0 items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              {resource.year}
            </span>
          )}
        </div>

        <span className="ml-2 inline-flex shrink-0 items-center gap-1 font-semibold text-[#2B4C7E] opacity-90 transition-opacity group-hover:opacity-100">
          <FileText className="h-3.5 w-3.5" />
          상세 보기
          {resource.link && <ExternalLink className="h-3 w-3 opacity-60" />}
        </span>
      </div>
    </article>
  );
}
