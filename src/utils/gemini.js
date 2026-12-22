export const GEMINI_API_KEY_STORAGE_KEY = 'gifted_archive_gemini_api_key';
export const GEMINI_MODEL = 'gemini-3.5-flash-lite';

export function getSavedGeminiApiKey() {
  try {
    return window.localStorage.getItem(GEMINI_API_KEY_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function saveGeminiApiKey(apiKey) {
  try {
    const trimmed = (apiKey || '').trim();
    if (trimmed) {
      window.localStorage.setItem(GEMINI_API_KEY_STORAGE_KEY, trimmed);
    } else {
      window.localStorage.removeItem(GEMINI_API_KEY_STORAGE_KEY);
    }
    return trimmed;
  } catch {
    throw new Error('브라우저 저장소(localStorage)에 API 키를 저장할 수 없습니다.');
  }
}

export function clearGeminiApiKey() {
  try {
    window.localStorage.removeItem(GEMINI_API_KEY_STORAGE_KEY);
  } catch {
    // 무시
  }
}

function getFriendlyKoreanError(status, detailMessage = '') {
  const lowerDetail = detailMessage.toLowerCase();

  if (
    status === 401 ||
    status === 403 ||
    lowerDetail.includes('api key not valid') ||
    lowerDetail.includes('invalid api key')
  ) {
    return 'Gemini API 키가 올바르지 않거나 권한이 없습니다. 상단 [AI 설정(API 키)]에서 Google AI Studio 키를 다시 확인해 주세요.';
  }

  if (status === 429 || lowerDetail.includes('quota') || lowerDetail.includes('rate limit')) {
    return '무료 호출 한도를 잠시 초과했습니다. 1분 정도 기다린 뒤 다시 시도해 주세요.';
  }

  if (status === 404 || lowerDetail.includes('not found')) {
    return '요청한 AI 모델을 찾을 수 없습니다. 잠시 후 다시 시도하거나 API 키 설정을 확인해 주세요.';
  }

  if (status === 400) {
    return '요청 내용이 올바르지 않습니다. 핵심 주제나 API 키를 확인한 뒤 다시 시도해 주세요.';
  }

  if (status >= 500) {
    return 'Google AI 서버가 일시적으로 혼잡합니다. 잠시 후 다시 시도해 주세요.';
  }

  return 'AI 초안을 생성하지 못했습니다. 인터넷 연결과 API 키 설정을 확인한 뒤 다시 시도해 주세요.';
}

export async function generateGiftedLessonDraft({ apiKey, level, subject, topic, type }) {
  const cleanKey = (apiKey || '').trim();
  if (!cleanKey) {
    throw new Error(
      '저장된 Gemini API 키가 없습니다. 먼저 [AI 설정(API 키)] 버튼을 눌러 무료 API 키를 입력해 주세요.'
    );
  }

  const cleanTopic = (topic || '').trim();
  if (!cleanTopic) {
    throw new Error('핵심 주제 또는 키워드를 입력한 뒤 [AI 초안 생성] 버튼을 눌러 주세요.');
  }

  const prompt = `당신은 대한민국 초·중·고 영재교육 담당교원을 돕는 교육과정 설계 전문가입니다.
아래 조건에 맞춰 영재학생을 위한 실제 수업·연구 활용 초안을 한국어로 작성해 주세요.

- 학교급: ${level}
- 교과 영역: ${subject}
- 자료 유형: ${type}
- 핵심 주제/키워드: ${cleanTopic}

반드시 아래 3개 항목의 번호와 소제목을 그대로 사용해 구조화된 깔끔한 한국어 텍스트로 작성하세요(불필요한 인사말, 마크다운 별표 남발 없이 바로 읽기 좋게 작성).

1. 영재학생용 핵심 탐구 질문 (3개)
- (질문 1)
- (질문 2)
- (질문 3)

2. 차시별/단계별 탐구 활동 흐름
- (1단계~4단계 또는 1차시~4차시 흐름을 구체적으로 제시)

3. 산출물 아이디어 및 평가 관점
- (추천 산출물 2가지 이상)
- (관찰·루브릭 평가 관점 2가지 이상)`;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(
    cleanKey
  )}`;

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          temperature: 0.7,
        },
      }),
    });
  } catch {
    throw new Error(
      '인터넷 연결이 불안정해 AI 서버에 닿지 못했습니다. 네트워크 상태를 확인한 뒤 다시 시도해 주세요.'
    );
  }

  if (!response.ok) {
    let serverMessage = '';
    try {
      const errorBody = await response.json();
      serverMessage = errorBody?.error?.message || '';
    } catch {
      serverMessage = '';
    }
    throw new Error(getFriendlyKoreanError(response.status, serverMessage));
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error('AI 응답을 읽는 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.');
  }

  const generatedText =
    data?.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || '')
      .join('\n')
      .trim() || '';

  if (!generatedText) {
    throw new Error(
      'AI가 내용을 생성하지 못했습니다. 주제를 조금 더 구체적으로 입력한 뒤 다시 시도해 주세요.'
    );
  }

  return generatedText;
}
