import { useEffect } from 'react';
import { X, ExternalLink, Calendar, User, Tag, BookOpen, Pencil, Trash2 } from 'lucide-react';
import { LEVEL_BADGE_STYLES, TYPE_BADGE_STYLES } from '../data/sampleResources.js';

export default function ResourceModal({ resource, isAdmin, onClose, onEdit, onDelete }) {
  useEffect(() => {
    if (!resource) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [resource, onClose]);

  if (!resource) return null;

  const levelClass =
    LEVEL_BADGE_STYLES[resource.level] || 'bg-slate-50 text-slate-700 border-slate-200';
  const typeClass = TYPE_BADGE_STYLES[resource.type] || 'bg-slate-100 text-slate-700';
  const hasValidLink = resource.link && resource.link.trim().length > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="resource-modal-title"
    >
      <div
        className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="상세 창 닫기"
          className="absolute top-5 right-5 rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-4 flex flex-wrap items-center gap-2 pr-10">
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${levelClass}`}
          >
            {resource.level}
          </span>
          <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700">
            {resource.subject}
          </span>
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${typeClass}`}
          >
            {resource.type}
          </span>
        </div>

        <h2
          id="resource-modal-title"
          className="mb-4 text-xl font-bold leading-snug tracking-tight text-[#182230] sm:text-2xl"
        >
          {resource.title}
        </h2>

        <div className="mb-6 flex flex-wrap gap-x-5 gap-y-2 border-y border-slate-100 py-3 text-sm text-slate-500">
          <span className="flex items-center gap-1.5">
            <User className="h-4 w-4 text-slate-400" />
            {resource.author || '영재교육 담당교원'}
          </span>
          <span className="flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-slate-400" />
            {resource.year || '2026'}년
          </span>
          <span className="flex items-center gap-1.5">
            <BookOpen className="h-4 w-4 text-slate-400" />
            {resource.subject} · {resource.type}
          </span>
        </div>

        <div className="mb-6">
          <h3 className="mb-2 text-sm font-bold text-slate-800">전체 요약 및 활용 안내</h3>
          <p className="whitespace-pre-line rounded-2xl bg-[#F6F8FB] p-4 text-[15px] leading-relaxed text-slate-700">
            {resource.summary}
          </p>
        </div>

        {resource.tags && resource.tags.length > 0 && (
          <div className="mb-7">
            <h3 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-slate-800">
              <Tag className="h-4 w-4 text-slate-400" />
              관련 태그
            </h3>
            <div className="flex flex-wrap gap-2">
              {resource.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              닫기
            </button>

            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEdit(resource);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-semibold text-[#2B4C7E] transition-colors hover:bg-blue-100"
                >
                  <Pencil className="h-4 w-4" />
                  수정
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDelete(resource);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                >
                  <Trash2 className="h-4 w-4" />
                  삭제
                </button>
              </>
            )}
          </div>

          {hasValidLink ? (
            <a
              href={resource.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2B4C7E] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1F3A63]"
            >
              <ExternalLink className="h-4 w-4" />
              외부 파일 / Google Drive 열기
            </a>
          ) : (
            <span className="inline-flex items-center justify-center rounded-xl bg-slate-100 px-4 py-2.5 text-xs font-medium text-slate-500">
              연결된 외부 링크가 없습니다
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
