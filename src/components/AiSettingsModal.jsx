import { useEffect, useState } from 'react';
import { X, KeyRound, ShieldCheck, ExternalLink, Trash2, CheckCircle2 } from 'lucide-react';
import { GEMINI_MODEL } from '../utils/gemini.js';

export default function AiSettingsModal({ isOpen, currentApiKey, onSave, onDelete, onClose }) {
  const [inputKey, setInputKey] = useState('');
  const [savedFeedback, setSavedFeedback] = useState('');

  useEffect(() => {
    if (!isOpen) return undefined;
    setInputKey(currentApiKey || '');
    setSavedFeedback('');
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentApiKey, onClose]);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    const trimmed = inputKey.trim();
    if (!trimmed) {
      setSavedFeedback('empty');
      return;
    }
    onSave(trimmed);
    setSavedFeedback('saved');
  };

  const handleDelete = () => {
    const confirmed = window.confirm('이 브라우저에 저장된 Gemini API 키를 삭제할까요?');
    if (!confirmed) return;
    onDelete();
    setInputKey('');
    setSavedFeedback('deleted');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-settings-title"
    >
      <div
        className="relative w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="설정 창 닫기"
          className="absolute top-5 right-5 rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-4 flex items-center gap-3 pr-8">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h2 id="ai-settings-title" className="text-lg font-bold text-[#182230]">
              AI 설정 (Gemini API 키)
            </h2>
            <p className="text-xs text-slate-500">사용 모델: {GEMINI_MODEL}</p>
          </div>
        </div>

        <div className="mb-4 flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-3.5 text-xs leading-relaxed text-emerald-900">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <div>
            입력하신 API 키는 서버나 GitHub에 절대 전송·저장되지 않으며, 지금 사용 중인{' '}
            <strong>내 브라우저(localStorage)에만 보관</strong>됩니다. (다른 컴퓨터에서는 다시 입력해
            주세요.)
          </div>
        </div>

        <div className="mb-5 rounded-2xl border border-slate-200 bg-[#F6F8FB] p-3.5 text-xs leading-relaxed text-slate-700">
          <p className="font-semibold text-slate-800">무료 API 키 발급 방법</p>
          <ol className="mt-1 list-decimal space-y-1 pl-4 text-slate-600">
            <li>Google AI Studio에 접속해 Google 계정으로 로그인합니다.</li>
            <li>
              <strong>Get API key → API 키 만들기</strong>를 눌러 키를 복사한 뒤 아래에 붙여넣습니다.
            </li>
          </ol>
          <a
            href="https://aistudio.google.com/app/apikey"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1 font-semibold text-[#2B4C7E] hover:underline"
          >
            Google AI Studio 바로가기 (aistudio.google.com)
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label htmlFor="gemini-api-key" className="mb-1.5 block text-sm font-semibold text-slate-800">
              Gemini API 키
            </label>
            <input
              id="gemini-api-key"
              type="password"
              value={inputKey}
              onChange={(e) => {
                setInputKey(e.target.value);
                if (savedFeedback) setSavedFeedback('');
              }}
              placeholder="AIza... 로 시작하는 API 키 붙여넣기"
              autoComplete="off"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:outline-none focus:ring-2 focus:ring-violet-600/20"
            />
          </div>

          {savedFeedback === 'saved' && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              이 브라우저에 Gemini API 키가 저장되었습니다.
            </div>
          )}
          {savedFeedback === 'deleted' && (
            <div className="rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-xs font-medium text-slate-700">
              저장된 API 키가 삭제되었습니다.
            </div>
          )}
          {savedFeedback === 'empty' && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              API 키를 입력한 뒤 저장 버튼을 눌러 주세요.
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <div>
              {currentApiKey && (
                <button
                  type="button"
                  onClick={handleDelete}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  저장된 키 삭제
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                닫기
              </button>
              <button
                type="submit"
                className="rounded-xl bg-violet-700 px-5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-violet-800"
              >
                브라우저에 저장
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
