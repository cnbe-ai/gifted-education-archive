import { useEffect, useMemo, useState } from 'react';
import {
  BookMarked,
  Search,
  RotateCcw,
  PlusCircle,
  Layers,
  ShieldCheck,
  FileCheck2,
  X,
  LogIn,
  LogOut,
  Database,
  Loader2,
  AlertCircle,
  CheckCircle2,
  KeyRound,
} from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, googleProvider, isAdminUser } from './firebase.js';
import {
  SAMPLE_RESOURCES,
  SCHOOL_LEVELS,
  SUBJECT_AREAS,
  RESOURCE_TYPES,
} from './data/sampleResources.js';
import ResourceCard from './components/ResourceCard.jsx';
import ResourceModal from './components/ResourceModal.jsx';
import IdeaDraftForm from './components/IdeaDraftForm.jsx';
import AiSettingsModal from './components/AiSettingsModal.jsx';
import {
  getSavedGeminiApiKey,
  saveGeminiApiKey,
  clearGeminiApiKey,
} from './utils/gemini.js';

export default function App() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  const [resources, setResources] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dbError, setDbError] = useState('');

  const [activeTab, setActiveTab] = useState('browse');
  const [editingResource, setEditingResource] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);
  const [toast, setToast] = useState('');

  const [selectedLevel, setSelectedLevel] = useState('전체');
  const [selectedSubject, setSelectedSubject] = useState('전체');
  const [selectedType, setSelectedType] = useState('전체');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeResource, setActiveResource] = useState(null);

  const [geminiApiKey, setGeminiApiKey] = useState(() => getSavedGeminiApiKey());
  const [isAiSettingsOpen, setIsAiSettingsOpen] = useState(false);

  const isAdmin = isAdminUser(user);

  const handleSaveGeminiKey = (newKey) => {
    const saved = saveGeminiApiKey(newKey);
    setGeminiApiKey(saved);
    showToast('Gemini API 키가 이 브라우저에 저장되었습니다.');
  };

  const handleDeleteGeminiKey = () => {
    clearGeminiApiKey();
    setGeminiApiKey('');
    showToast('저장된 Gemini API 키가 삭제되었습니다.');
  };

  const showToast = (message) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? '' : prev));
    }, 3200);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const resourcesQuery = query(
      collection(db, 'resources'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      resourcesQuery,
      (snapshot) => {
        const rows = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));
        setResources(rows);
        setDbError('');
        setIsLoading(false);
      },
      (error) => {
        console.error('Firestore load error:', error);
        if (error.code === 'permission-denied') {
          setDbError(
            'Firestore 읽기 권한이 아직 열리지 않았습니다. 안내해 드린 보안 규칙을 Firebase 콘솔의 Firestore [규칙(Rules)] 탭에 붙여넣고 게시해 주세요.'
          );
        } else {
          setDbError('자료를 불러오는 중 문제가 발생했습니다. 잠시 후 새로고침해 주세요.');
        }
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const filteredResources = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase();
    return resources.filter((item) => {
      const matchLevel = selectedLevel === '전체' || item.level === selectedLevel;
      const matchSubject = selectedSubject === '전체' || item.subject === selectedSubject;
      const matchType = selectedType === '전체' || item.type === selectedType;
      const matchKeyword =
        !keyword ||
        (item.title && item.title.toLowerCase().includes(keyword)) ||
        (item.summary && item.summary.toLowerCase().includes(keyword)) ||
        (item.author && item.author.toLowerCase().includes(keyword)) ||
        (item.subject && item.subject.toLowerCase().includes(keyword)) ||
        (Array.isArray(item.tags) &&
          item.tags.some((tag) => tag.toLowerCase().includes(keyword)));
      return matchLevel && matchSubject && matchType && matchKeyword;
    });
  }, [resources, selectedLevel, selectedSubject, selectedType, searchQuery]);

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

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Google 로그인되었습니다.');
    } catch (error) {
      if (error.code !== 'auth/popup-closed-by-user') {
        console.error('Login error:', error);
        alert(
          '로그인 창을 여는 중 문제가 발생했습니다. Firebase 콘솔의 [승인된 도메인]에 현재 사이트 주소가 추가되어 있는지 확인해 주세요.'
        );
      }
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setActiveTab('browse');
      setEditingResource(null);
      showToast('로그아웃되었습니다.');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handleOpenCreate = () => {
    setEditingResource(null);
    setActiveTab('write');
  };

  const handleOpenEdit = (resource) => {
    setEditingResource(resource);
    setActiveTab('write');
  };

  const handleSaveResource = async (payload, resourceId) => {
    if (!isAdmin) {
      throw new Error('관리자 계정으로 로그인한 경우에만 저장할 수 있습니다.');
    }

    setIsSubmitting(true);
    try {
      if (resourceId) {
        await updateDoc(doc(db, 'resources', resourceId), {
          ...payload,
          updatedAt: serverTimestamp(),
        });
        showToast('자료가 수정되었습니다.');
      } else {
        await addDoc(collection(db, 'resources'), {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          createdBy: user.email,
        });
        showToast('새 자료가 등록되었습니다.');
      }
      setEditingResource(null);
      setActiveTab('browse');
    } catch (error) {
      console.error('Save error:', error);
      if (error.code === 'permission-denied') {
        throw new Error(
          '쓰기 권한이 거부되었습니다. Firestore [규칙(Rules)] 탭에 관리자 보안 규칙이 게시되어 있는지 확인해 주세요.'
        );
      }
      throw new Error('저장 중 오류가 발생했습니다. 네트워크 상태를 확인하고 다시 시도해 주세요.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteResource = async (resource) => {
    if (!isAdmin) return;
    const confirmed = window.confirm(`"${resource.title}" 자료를 정말 삭제할까요?`);
    if (!confirmed) return;

    try {
      await deleteDoc(doc(db, 'resources', resource.id));
      if (activeResource?.id === resource.id) {
        setActiveResource(null);
      }
      showToast('자료가 삭제되었습니다.');
    } catch (error) {
      console.error('Delete error:', error);
      alert('삭제 권한이 없거나 네트워크 오류가 발생했습니다. Firestore 보안 규칙을 확인해 주세요.');
    }
  };

  const handleSeedSamples = async () => {
    if (!isAdmin || isSeeding) return;
    const confirmed = window.confirm(
      `기본 영재교육 샘플 자료 ${SAMPLE_RESOURCES.length}건을 Firestore에 등록할까요?\n(이미 등록된 샘플은 덮어쓰며 중복 생성되지 않습니다.)`
    );
    if (!confirmed) return;

    setIsSeeding(true);
    try {
      const batch = writeBatch(db);
      SAMPLE_RESOURCES.forEach((item, index) => {
        const ref = doc(db, 'resources', item.id);
        batch.set(ref, {
          title: item.title,
          level: item.level,
          subject: item.subject,
          type: item.type,
          summary: item.summary,
          tags: item.tags,
          link: item.link,
          year: item.year,
          author: item.author,
          createdAt: new Date(Date.now() - index * 60000),
          updatedAt: serverTimestamp(),
          createdBy: user.email,
        });
      });
      await batch.commit();
      showToast(`샘플 자료 ${SAMPLE_RESOURCES.length}건이 Firestore에 등록되었습니다.`);
    } catch (error) {
      console.error('Seed error:', error);
      alert('샘플 등록에 실패했습니다. Firestore [규칙(Rules)] 탭의 보안 규칙을 확인해 주세요.');
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8FB] text-[#182230]">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={() => {
              setEditingResource(null);
              setActiveTab('browse');
            }}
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

          <div className="flex flex-wrap items-center gap-2">
            {isAdmin && (
              <nav className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setEditingResource(null);
                    setActiveTab('browse');
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
                    activeTab === 'browse'
                      ? 'bg-white text-[#2B4C7E] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Layers className="h-4 w-4" />
                  목록
                </button>
                <button
                  type="button"
                  onClick={handleOpenCreate}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
                    activeTab === 'write'
                      ? 'bg-[#2B4C7E] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <PlusCircle className="h-4 w-4" />
                  새 자료 등록
                </button>
              </nav>
            )}

            {authReady && (
              user ? (
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5">
                  <span className="hidden items-center gap-1 text-xs font-medium text-slate-700 sm:inline-flex">
                    {isAdmin && <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />}
                    {isAdmin ? '관리자' : '열람 모드'} · {user.email}
                  </span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-200"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    로그아웃
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleLogin}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:border-[#2B4C7E]/40 hover:text-[#2B4C7E] sm:text-sm"
                >
                  <LogIn className="h-4 w-4" />
                  관리자 로그인
                </button>
              )
            )}
          </div>
        </div>
      </header>

      {toast && (
        <div className="fixed right-4 bottom-5 z-50 flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {activeTab === 'browse' ? (
          <>
            <section className="mb-6 rounded-3xl border border-slate-200/80 bg-gradient-to-br from-[#203A63] via-[#2B4C7E] to-[#3A6096] p-6 text-white shadow-sm sm:p-8">
              <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                <div className="max-w-2xl">
                  <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-blue-50 backdrop-blur-xs">
                    <Database className="h-3.5 w-3.5" />
                    {isAdmin
                      ? '관리자 모드 · 자료 등록/수정/삭제 가능'
                      : 'Firebase 실시간 클라우드 아카이브'}
                  </span>
                  <h2 className="text-2xl font-bold tracking-tight sm:text-[28px]">
                    영재 수업 지도안부터 R&E·논문 요약까지 한곳에
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-blue-100 sm:text-[15px]">
                    누구나 로그인 없이 공개된 영재교육 자료를 검색·열람할 수 있으며, 등록된
                    관리자 교원만 자료를 새로 올리고 관리합니다.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                  <div className="rounded-2xl bg-white/12 px-4 py-2.5 text-center backdrop-blur-xs">
                    <div className="text-xl font-bold sm:text-2xl">{resources.length}</div>
                    <div className="text-[11px] text-blue-100">공개 자료</div>
                  </div>
                  <div className="rounded-2xl bg-white/12 px-4 py-2.5 text-center backdrop-blur-xs">
                    <div className="text-xl font-bold sm:text-2xl">
                      {SUBJECT_AREAS.length - 1}
                    </div>
                    <div className="text-[11px] text-blue-100">교과 영역</div>
                  </div>
                </div>
              </div>
            </section>

            {isAdmin && (
              <section className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-sm text-emerald-900">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" />
                  <span>
                    <strong>{user.email}</strong> 관리자 권한이 활성화되어 있습니다.
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAiSettingsOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-violet-300 bg-white px-3 py-1.5 text-xs font-semibold text-violet-800 transition-colors hover:bg-violet-50"
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    AI 설정 (API 키)
                    <span
                      className={`h-2 w-2 rounded-full ${
                        geminiApiKey ? 'bg-emerald-500' : 'bg-amber-400'
                      }`}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={handleSeedSamples}
                    disabled={isSeeding}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 disabled:opacity-60"
                  >
                    {isSeeding ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Database className="h-3.5 w-3.5" />
                    )}
                    샘플 자료 10건 초기 등록
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenCreate}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#2B4C7E] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1F3A63]"
                  >
                    <PlusCircle className="h-3.5 w-3.5" />
                    새 자료 등록
                  </button>
                </div>
              </section>
            )}

            {user && !isAdmin && (
              <section className="mb-5 flex items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-sm text-amber-900">
                <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
                <span>
                  현재 <strong>{user.email}</strong> 계정은 열람 전용입니다. 자료 작성·수정·삭제는
                  등록된 관리자 계정으로 로그인했을 때만 표시됩니다.
                </span>
              </section>
            )}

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

            {dbError ? (
              <section className="rounded-3xl border border-rose-200 bg-rose-50 px-6 py-12 text-center">
                <AlertCircle className="mx-auto mb-3 h-8 w-8 text-rose-500" />
                <p className="text-base font-bold text-rose-900">데이터베이스 연결 확인이 필요합니다</p>
                <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-rose-800">
                  {dbError}
                </p>
              </section>
            ) : isLoading ? (
              <section className="flex flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center">
                <Loader2 className="mb-3 h-7 w-7 animate-spin text-[#2B4C7E]" />
                <p className="text-sm font-medium text-slate-600">
                  영재교육 자료를 불러오는 중입니다...
                </p>
              </section>
            ) : filteredResources.length > 0 ? (
              <section className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
                {filteredResources.map((item) => (
                  <ResourceCard
                    key={item.id}
                    resource={item}
                    isAdmin={isAdmin}
                    onSelect={setActiveResource}
                    onEdit={handleOpenEdit}
                    onDelete={handleDeleteResource}
                  />
                ))}
              </section>
            ) : resources.length === 0 ? (
              <section className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                <Database className="mx-auto mb-3 h-8 w-8 text-slate-400" />
                <p className="text-base font-bold text-slate-800">
                  아직 등록된 영재교육 자료가 없습니다.
                </p>
                <p className="mt-1.5 text-sm text-slate-500">
                  {isAdmin
                    ? '아래 버튼으로 기본 샘플 자료 10건을 한 번에 등록하거나 새 자료를 작성해 보세요.'
                    : '관리자 교원이 자료를 등록하면 이곳에 실시간으로 표시됩니다.'}
                </p>
                {isAdmin && (
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleSeedSamples}
                      disabled={isSeeding}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#2B4C7E] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1F3A63] disabled:opacity-70"
                    >
                      {isSeeding ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Database className="h-4 w-4" />
                      )}
                      샘플 자료 10건 초기 등록
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenCreate}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      <PlusCircle className="h-4 w-4" />
                      새 자료 직접 작성
                    </button>
                  </div>
                )}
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
            editingResource={editingResource}
            geminiApiKey={geminiApiKey}
            onOpenAiSettings={() => setIsAiSettingsOpen(true)}
            onSave={handleSaveResource}
            onCancel={() => {
              setEditingResource(null);
              setActiveTab('browse');
            }}
            isSubmitting={isSubmitting}
          />
        )}
      </main>

      <footer className="mt-12 border-t border-slate-200/80 bg-white/70 py-6 text-center text-xs text-slate-500">
        영재교육 담당교원을 위한 교육-연구 자료모음 아카이브 · Firebase Firestore 실시간 연동
      </footer>

      <ResourceModal
        resource={activeResource}
        isAdmin={isAdmin}
        onClose={() => setActiveResource(null)}
        onEdit={handleOpenEdit}
        onDelete={handleDeleteResource}
      />

      {isAdmin && (
        <AiSettingsModal
          isOpen={isAiSettingsOpen}
          currentApiKey={geminiApiKey}
          onSave={handleSaveGeminiKey}
          onDelete={handleDeleteGeminiKey}
          onClose={() => setIsAiSettingsOpen(false)}
        />
      )}
    </div>
  );
}
