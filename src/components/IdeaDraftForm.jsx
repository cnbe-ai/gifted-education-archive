import { useEffect, useState } from 'react';
import {
  CloudUpload,
  Save,
  ArrowLeft,
  Loader2,
  Sparkles,
  KeyRound,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import {
  SCHOOL_LEVELS,
  SUBJECT_AREAS,
  RESOURCE_TYPES,
} from '../data/sampleResources.js';
import { generateGiftedLessonDraft } from '../utils/gemini.js';

const levelOptions = SCHOOL_LEVELS.filter((item) => item !== '전체');
const subjectOptions = SUBJECT_AREAS.filter((item) => item !== '전체');
const typeOptions = RESOURCE_TYPES.filter((item) => item !== '전체');

export default function IdeaDraftForm({
  editingResource,
  geminiApiKey,
  onOpenAiSettings,
  onSave,
  onCancel,
  isSubmitting,
}) {
  const isEditing = Boolean(editingResource);

  const [title, setTitle] = useState('');
  const [level, setLevel] = useState('중등');
  const [subject, setSubject] = useState('과학');
  const [type, setType] = useState('수업 지도안');
  const [author, setAuthor] = useState('');
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [summary, setSummary] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [link, setLink] = useState('');
  const [error, setError] = useState('');

  const [aiTopic, setAiTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiSuccess, setAiSuccess] = useState('');

  useEffect(() => {
    if (editingResource) {
      setTitle(editingResource.title || '');
      setLevel(editingResource.level || '중등');
      setSubject(editingResource.subject || '과학');
      setType(editingResource.type || '수업 지도안');
      setAuthor(editingResource.author || '');
      setYear(editingResource.year || String(new Date().getFullYear()));
      setSummary(editingResource.summary || '');
      setTagInput(Array.isArray(editingResource.tags) ? editingResource.tags.join(', ') : '');
      setLink(editingResource.link || '');
    } else {
      setTitle('');
      setLevel('중등');
      setSubject('과학');
      setType('수업 지도안');
      setAuthor('');
      setYear(String(new Date().getFullYear()));
      setSummary('');
      setTagInput('');
      setLink('');
    }
    setAiTopic('');
    setAiError('');
    setAiSuccess('');
    setError('');
  }, [editingResource]);

  const handleGenerateAiDraft = async () => {
    setAiError('');
    setAiSuccess('');

    if (!geminiApiKey) {
      setAiError(
        '아직 Gemini API 키가 등록되지 않았습니다. 오른쪽 [AI 설정(API 키)] 버튼을 눌러 키를 먼저 저장해 주세요.'
      );
      return;
    }

    const topicText = aiTopic.trim() || title.trim();
    if (!topicText) {
      setAiError('핵심 주제 또는 키워드를 입력한 뒤 [AI 초안 생성] 버튼을 눌러 주세요.');
      return;
    }

    setIsGenerating(true);
    try {
      const generated = await generateGiftedLessonDraft({
        apiKey: geminiApiKey,
        level,
        subject,
        topic: topicText,
        type,
      });

      setSummary(generated);
      if (!title.trim()) {
        setTitle(`${topicText} (${level} ${subject} ${type})`);
      }
      if (!tagInput.trim()) {
        const keywords = topicText
          .split(/[\s,]+/)
          .map((w) => w.trim())
          .filter((w) => w.length >= 2)
          .slice(0, 3);
        const autoTags = Array.from(new Set([...keywords, subject, 'AI초안']));
        setTagInput(autoTags.join(', '));
      }
      setAiSuccess('AI 초안이 아래 요약 칸에 채워졌습니다. 자유롭게 다듬은 뒤 [아카이브에 저장]을 눌러 주세요.');
    } catch (err) {
      setAiError(err.message || 'AI 초안을 생성하지 못했습니다. 잠시 후 다시 시도해 주세요.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmit = async (event) => {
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

    const payload = {
      title: title.trim(),
      level,
      subject,
      type,
      author: author.trim() || '영재교육 담당교원',
      year: year.trim() || String(new Date().getFullYear()),
      summary: summary.trim(),
      tags: parsedTags,
      link: link.trim(),
    };

    try {
      setError('');
      await onSave(payload, editingResource?.id || null);
    } catch (err) {
      setError(err.message || '저장 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.');
    }
  };

  return (
    <section className="mx-auto max-w-3xl">
      <button
        type="button"
        onClick={onCancel}
        disabled={isSubmitting}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-[#2B4C7E] disabled:opacity-50"
      >
        <ArrowLeft className="h-4 w-4" />
        자료 탐색 목록으로 돌아가기
      </button>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#182230] sm:text-2xl">
              {isEditing ? '영재교육 자료 수정' : '수업·연구 아이디어 및 초고 작성'}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              {isEditing
                ? '수정된 내용은 Firestore에 저장되어 방문자 화면에도 즉시 반영됩니다.'
                : 'AI로 초안을 빠르게 생성하고 다듬은 뒤, 버튼 한 번으로 Firestore에 저장하세요.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAiSettings}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-3.5 py-2 text-xs font-semibold text-violet-800 transition-colors hover:bg-violet-100"
          >
            <KeyRound className="h-3.5 w-3.5" />
            AI 설정 (API 키)
            <span
              className={`ml-0.5 h-2 w-2 rounded-full ${
                geminiApiKey ? 'bg-emerald-500' : 'bg-amber-400'
              }`}
              title={geminiApiKey ? 'API 키 저장됨' : 'API 키 미설정'}
            />
          </button>
        </div>

        <div className="mb-6 rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 via-white to-indigo-50/70 p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-violet-900">
              <Sparkles className="h-4 w-4 text-violet-600" />
              Gemini AI 탐구 주제·수업 초안 생성기
            </div>
            <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-[11px] font-semibold text-violet-700">
              {level} · {subject} · {type}
            </span>
          </div>

          <p className="mb-3 text-xs leading-relaxed text-slate-600">
            아래 학교급·교과·유형 선택값과 핵심 주제를 바탕으로 ① 핵심 탐구 질문(3개) ②
            차시별/단계별 탐구 흐름 ③ 산출물 아이디어 및 평가 관점을 자동으로 작성해 드립니다.
          </p>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <input
              type="text"
              value={aiTopic}
              onChange={(e) => {
                setAiTopic(e.target.value);
                if (aiError) setAiError('');
              }}
              placeholder="핵심 주제·키워드 입력 (예: 교실 미세먼지 예측, 보로노이 시설 배치)"
              className="flex-1 rounded-xl border border-violet-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:outline-none focus:ring-2 focus:ring-violet-600/20"
            />
            <button
              type="button"
              onClick={handleGenerateAiDraft}
              disabled={isGenerating}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-violet-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  AI 초안 생성 중...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  AI 초안 생성
                </>
              )}
            </button>
          </div>

          {aiError && (
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs leading-relaxed font-medium text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
              <span>{aiError}</span>
            </div>
          )}

          {aiSuccess && (
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs leading-relaxed font-medium text-emerald-800">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>{aiSuccess}</span>
            </div>
          )}
        </div>

        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50/80 p-4 text-sm text-sky-900">
          <CloudUpload className="mt-0.5 h-5 w-5 shrink-0 text-sky-600" />
          <div className="leading-relaxed">
            <strong className="font-semibold">관리자 전용 · 실시간 클라우드 저장</strong>
            <p className="mt-0.5 text-sky-800/95">
              파일을 직접 올리는 대신 Google Drive·노션·학술지 등 외부 링크를 연결하므로,
              무료(Spark) 요금제에서도 부담 없이 운영할 수 있습니다.
            </p>
          </div>
        </div>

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
              요약 및 활용 안내 <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="draft-summary"
              rows={9}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="대상 학년, 핵심 탐구 질문, 활동 흐름, 기대 산출물 등을 직접 작성하거나 위 [AI 초안 생성]으로 채워 보세요."
              className="w-full resize-y rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-[#2B4C7E] focus:outline-none focus:ring-2 focus:ring-[#2B4C7E]/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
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
              <label htmlFor="draft-year" className="mb-1.5 block text-sm font-semibold text-slate-800">
                연도
              </label>
              <input
                id="draft-year"
                type="text"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="2026"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2B4C7E] focus:outline-none focus:ring-2 focus:ring-[#2B4C7E]/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onCancel}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2B4C7E] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1F3A63] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  저장 중...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  {isEditing ? '수정 내용 저장' : '아카이브에 저장'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
