import { useMemo, useState } from 'react';
import {
  BookMarked,
  Search,
  RotateCcw,
  PlusCircle,
  Layers,
  Sparkles,
  FileCheck2,
  X,
} from 'lucide-react';
import {
  SAMPLE_RESOURCES,
  SCHOOL_LEVELS,
  SUBJECT_AREAS,
  RESOURCE_TYPES,
} from './data/sampleResources.js';
import ResourceCard from './components/ResourceCard.jsx';
import ResourceModal from './components/ResourceModal.jsx';
import IdeaDraftForm from './components/IdeaDraftForm.jsx';

export default function App() {
  const [resources, setResources] = useState(SAMPLE_RESOURCES);
  const [activeTab, setActiveTab] = useState('browse');
  const [selectedLevel, setSelectedLevel] = useState('전체');
  const [selectedSubject, setSelectedSubject] = useState('전체');
  const [selectedType, setSelectedType] = useState('전체');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeResource, setActiveResource] = useState(null);

  const filteredResources = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase();
    return resources.filter((item) => {
      const matchLevel = selectedLevel === '전체' || item.level === selectedLevel;
      const matchSubject = selectedSubject === '전체' || item.subject === selectedSubject;
      const matchType = selectedType === '전체' || item.type === selectedType;
      const matchKeyword =
        !keyword ||
        item.title.toLowerCase().includes(keyword) ||
        item.summary.toLowerCase().includes(keyword) ||
        (item.author && item.author.toLowerCase().includes(keyword)) ||
        (item.subject && item.subject.toLowerCase().includes(keyword)) ||
        (item.tags && item.tags.some((tag) => tag.toLowerCase().includes(keyword)));
      return matchLevel && matchSubject && matchType && matchKeyword;
    });
  }, [resources, selectedLevel, selectedSubject, selectedType, searchQuery]);

  const draftCount = useMemo(
    () => resources.filter((item) => item.isDraft).length,
    [resources]
  );

  const hasActiveFilter =
    selectedLevel !== '전체' ||
    selectedSubject !== '전체' ||
    selectedType !== '전체' ||
    searchQuery.trim() !== '';

  const resetFilters = () => {
    setSelectedLevel('전체');
    setSelectedSubject('전체');
    setSelectedType('전체');
    setSearchQuery('');
  };

  const handleSaveDraft = (newDraft) => {
    setResources((prev) => [newDraft, ...prev]);
  };

  const handleDeleteDraft = (draftId) => {
    setResources((prev) => prev.filter((item) => item.id !== draftId));
  };

  return (
    <div className="min-h-screen bg-[#F6F8FB] text-[#182230]">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveTab('browse')}
            className="flex items-center gap-3 text-left"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2B4C7E] text-white shadow-sm">
              <BookMarked className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-[#182230] sm:text-lg">
                영재교육 자료모음 아카이브
              </h1>
              <p className="text-xs text-slate-500">
                담당교원을 위한 수업·탐구·연구 기록 저장소
              </p>
            </div>
          </button>

          <nav className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('browse')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all sm:text-sm ${
                activeTab === 'browse'
                  ? 'bg-white text-[#2B4C7E] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="h-4 w-4" />
              자료 탐색
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('write')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all sm:text-sm ${
                activeTab === 'write'
                  ? 'bg-[#2B4C7E] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <PlusCircle className="h-4 w-4" />
              아이디어·초고 작성
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {activeTab === 'browse' ? (
          <>
            <section className="mb-6 rounded-3xl border border-slate-200/80 bg-gradient-to-br from-[#203A63] via-[#2B4C7E] to-[#3A6096] p-6 text-white shadow-sm sm:p-8">
              <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                <div className="max-w-2xl">
                  <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-blue-50 backdrop-blur-xs">
                    <Sparkles className="h-3.5 w-3.5" />
                    샘플 데이터 체험 버전 (실제 DB 연동 전)
                  </span>
                  <h2 className="text-2xl font-bold tracking-tight sm:text-[28px]">
                    영재 수업 지도안부터 R&E·논문 요약까지 한곳에
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-blue-100 sm:text-[15px]">
                    학교급, 교과 영역, 자료 유형으로 필요한 교육·연구 자료를 빠르게 찾고,
                    새로운 수업 아이디어 초고를 바로 작성해 볼 수 있습니다.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                  <div className="rounded-2xl bg-white/12 px-3.5 py-2.5 text-center backdrop-blur-xs">
                    <div className="text-xl font-bold sm:text-2xl">{resources.length}</div>
                    <div className="text-[11px] text-blue-100">전체 자료</div>
                  </div>
                  <div className="rounded-2xl bg-white/12 px-3.5 py-2.5 text-center backdrop-blur-xs">
                    <div className="text-xl font-bold sm:text-2xl">
                      {SUBJECT_AREAS.length - 1}
                    </div>
                    <div className="text-[11px] text-blue-100">교과 영역</div>
                  </div>
                  <div className="rounded-2xl bg-white/12 px-3.5 py-2.5 text-center backdrop-blur-xs">
                    <div className="text-xl font-bold sm:text-2xl">{draftCount}</div>
                    <div className="text-[11px] text-blue-100">임시 초고</div>
                  </div>
                </div>
              </div>
            </section>

            <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-5">
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="제목, 요약, 태그, 교과, 작성자로 실시간 검색..."
                    className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2.5 pr-9 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#2B4C7E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2B4C7E]/15"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="검색어 지우기"
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center">
                  <select
                    aria-label="교과 영역 선택"
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2.5 text-sm font-medium text-slate-700 focus:border-[#2B4C7E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2B4C7E]/15"
                  >
                    {SUBJECT_AREAS.map((subject) => (
                      <option key={subject} value={subject}>
                        {subject === '전체' ? '교과 영역: 전체' : subject}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="자료 유형 선택"
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2.5 text-sm font-medium text-slate-700 focus:border-[#2B4C7E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2B4C7E]/15"
                  >
                    {RESOURCE_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type === '전체' ? '자료 유형: 전체' : type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-xs font-semibold text-slate-500">학교급</span>
                  {SCHOOL_LEVELS.map((level) => {
                    const active = selectedLevel === level;
                    return (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setSelectedLevel(level)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                          active
                            ? 'bg-[#2B4C7E] text-white shadow-xs'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
                        }`}
                      >
                        {level}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                    <FileCheck2 className="h-3.5 w-3.5 text-[#2B4C7E]" />
                    검색 결과 <strong className="text-[#2B4C7E]">{filteredResources.length}</strong>건
                  </span>
                  {hasActiveFilter && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#2B4C7E]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      초기화
                    </button>
                  )}
                </div>
              </div>
            </section>

            {filteredResources.length > 0 ? (
              <section className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
                {filteredResources.map((item) => (
                  <ResourceCard
                    key={item.id}
                    resource={item}
                    onSelect={setActiveResource}
                    onDeleteDraft={handleDeleteDraft}
                  />
                ))}
              </section>
            ) : (
              <section className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                <p className="text-base font-bold text-slate-800">
                  조건에 맞는 자료가 없습니다.
                </p>
                <p className="mt-1.5 text-sm text-slate-500">
                  검색어를 줄이거나 필터 조건을 초기화해 다시 찾아보세요.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-[#2B4C7E] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1F3A63]"
                >
                  <RotateCcw className="h-4 w-4" />
                  전체 자료 보기
                </button>
              </section>
            )}
          </>
        ) : (
          <IdeaDraftForm
            onSave={handleSaveDraft}
            onCancel={() => setActiveTab('browse')}
          />
        )}
      </main>

      <footer className="mt-12 border-t border-slate-200/80 bg-white/70 py-6 text-center text-xs text-slate-500">
        영재교육 담당교원을 위한 교육-연구 자료모음 아카이브 · 현재 샘플 데이터로 동작 중입니다.
      </footer>

      <ResourceModal
        resource={activeResource}
        onClose={() => setActiveResource(null)}
        onDeleteDraft={handleDeleteDraft}
      />
    </div>
  );
}
