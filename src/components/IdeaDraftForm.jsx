import { useState } from 'react';
import { Info, PlusCircle, CheckCircle2, ArrowLeft } from 'lucide-react';
import {
  SCHOOL_LEVELS,
  SUBJECT_AREAS,
  RESOURCE_TYPES,
} from '../data/sampleResources.js';

const levelOptions = SCHOOL_LEVELS.filter((item) => item !== '전체');
const subjectOptions = SUBJECT_AREAS.filter((item) => item !== '전체');
const typeOptions = RESOURCE_TYPES.filter((item) => item !== '전체');

export default function IdeaDraftForm({ onSave, onCancel }) {
  const [title, setTitle] = useState('');
  const [level, setLevel] = useState('중등');
  const [subject, setSubject] = useState('과학');
  const [type, setType] = useState('수업 지도안');
  const [author, setAuthor] = useState('');
  const [summary, setSummary] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [link, setLink] = useState('');
  const [error, setError] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!title.trim()) {
      setError('자료 제목을 입력해 주세요.');
      return;
    }
    if (!summary.trim()) {
      setError('수업·연구 요약 내용을 입력해 주세요.');
      return;
    }

    const parsedTags = tagInput
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);

    const newDraft = {
      id: `draft-${Date.now()}`,
      title: title.trim(),
      level,
      subject,
      type,
      author: author.trim() || '나 (임시 작성)',
      summary: summary.trim(),
      tags: parsedTags.length > 0 ? parsedTags : ['아이디어초고'],
      link: link.trim(),
      year: String(new Date().getFullYear()),
      isDraft: true,
    };

    onSave(newDraft);
    setError('');
    setSavedNotice(true);
    setTitle('');
    setAuthor('');
    setSummary('');
    setTagInput('');
    setLink('');
  };

  return (
    <section className="mx-auto max-w-3xl">
      <button
        type="button"
        onClick={onCancel}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-[#2B4C7E]"
      >
        <ArrowLeft className="h-4 w-4" />
        자료 탐색 목록으로 돌아가기
      </button>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6">
          <h2 className="text-xl font-bold tracking-tight text-[#182230] sm:text-2xl">
            수업·연구 아이디어 및 초고 작성
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            떠오르는 영재 수업 아이디어나 탐구 주제 초고를 작성해 아카이브 목록에 바로 추가해
            보세요.
          </p>
        </div>

        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-sm text-amber-900">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div className="leading-relaxed">
            <strong className="font-semibold">임시 저장 체험 모드 안내</strong>
            <p className="mt-0.5 text-amber-800/95">
              현재 버전은 데이터베이스 연결 없이 화면 동작을 체험하는 단계입니다. 작성하신
              초고는 <strong>브라우저 메모리에만 임시 저장</strong>되며, 페이지를 새로고침하면
              초기화됩니다.
            </p>
          </div>
        </div>

        {savedNotice && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
              <span>
                임시 초고가 자료 목록에 추가되었습니다. 계속 작성하거나 목록에서 확인해 보세요.
              </span>
            </div>
            <button
              type="button"
              onClick={onCancel}
              className="shrink-0 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
            >
              목록에서 보기
            </button>
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="draft-title" className="mb-1.5 block text-sm font-semibold text-slate-800">
              자료 제목 <span className="text-rose-500">*</span>
            </label>
            <input
              id="draft-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예: 학교 급식 잔반 데이터 분석을 통한 탄소중립 탐구 프로젝트"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2B4C7E] focus:outline-none focus:ring-2 focus:ring-[#2B4C7E]/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="draft-level" className="mb-1.5 block text-sm font-semibold text-slate-800">
                학교급
              </label>
              <select
                id="draft-level"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#2B4C7E] focus:outline-none focus:ring-2 focus:ring-[#2B4C7E]/20"
              >
                {levelOptions.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="draft-subject"
                className="mb-1.5 block text-sm font-semibold text-slate-800"
              >
                교과 영역
              </label>
              <select
                id="draft-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#2B4C7E] focus:outline-none focus:ring-2 focus:ring-[#2B4C7E]/20"
              >
                {subjectOptions.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="draft-type" className="mb-1.5 block text-sm font-semibold text-slate-800">
                자료 유형
              </label>
              <select
                id="draft-type"
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#2B4C7E] focus:outline-none focus:ring-2 focus:ring-[#2B4C7E]/20"
              >
                {typeOptions.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="draft-summary"
              className="mb-1.5 block text-sm font-semibold text-slate-800"
            >
              요약 및 아이디어 메모 <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="draft-summary"
              rows={5}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="대상 학년, 핵심 탐구 질문, 활동 흐름, 기대 산출물 등을 자유롭게 적어 주세요."
              className="w-full resize-y rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-[#2B4C7E] focus:outline-none focus:ring-2 focus:ring-[#2B4C7E]/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="draft-tags"
                className="mb-1.5 block text-sm font-semibold text-slate-800"
              >
                태그 <span className="font-normal text-slate-400">(쉼표로 구분)</span>
              </label>
              <input
                id="draft-tags"
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                placeholder="예: 데이터탐구, 탄소중립, 융합수업"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2B4C7E] focus:outline-none focus:ring-2 focus:ring-[#2B4C7E]/20"
              />
            </div>

            <div>
              <label
                htmlFor="draft-author"
                className="mb-1.5 block text-sm font-semibold text-slate-800"
              >
                작성자 / 소속 <span className="font-normal text-slate-400">(선택)</span>
              </label>
              <input
                id="draft-author"
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="예: 홍길동 (영재학급)"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2B4C7E] focus:outline-none focus:ring-2 focus:ring-[#2B4C7E]/20"
              />
            </div>
          </div>

          <div>
            <label htmlFor="draft-link" className="mb-1.5 block text-sm font-semibold text-slate-800">
              외부 파일 / Google Drive 링크{' '}
              <span className="font-normal text-slate-400">(선택)</span>
            </label>
            <input
              id="draft-link"
              type="url"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="https://drive.google.com/..."
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2B4C7E] focus:outline-none focus:ring-2 focus:ring-[#2B4C7E]/20"
            />
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              취소
            </button>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2B4C7E] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1F3A63]"
            >
              <PlusCircle className="h-4 w-4" />
              임시 초고 저장하기
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
