// src/features/todo/domain/category.js
// 투두 카테고리 관련 순수 함수 (React, AsyncStorage, 네트워크 없음)

export const CATEGORIES = ["공부", "과제", "운동", "일상", "AI", "미분류"];
export const DEFAULT_CATEGORY = "미분류";

// 목록 안의 값이면 그대로, 아니면 미분류
export function normalizeCategory(value) {
  return CATEGORIES.includes(value) ? value : DEFAULT_CATEGORY;
}

// 태그를 누를 때마다 다음 카테고리로 순환
export function nextCategory(category) {
  const i = CATEGORIES.indexOf(category);
  return CATEGORIES[(i + 1) % CATEGORIES.length];
}

// 키워드 기반 분류 (API 키가 없거나 호출이 실패했을 때 사용)
// 앞에 있는 카테고리부터 검사한다 (예: "과제 제출"은 공부보다 과제가 먼저)
const KEYWORDS = [
  ["AI", ["ai", "인공지능", "머신러닝", "딥러닝", "llm", "gpt", "claude", "gemini", "프롬프트", "챗봇"]],
  ["과제", ["과제", "숙제", "레포트", "리포트", "보고서", "제출", "프로젝트", "발표", "실습", "팀플"]],
  ["운동", ["운동", "헬스", "러닝", "달리기", "조깅", "산책", "걷기", "요가", "스트레칭", "수영", "축구", "농구", "자전거", "홈트", "필라테스", "등산"]],
  ["공부", ["공부", "복습", "예습", "개념", "강의", "시험", "기말", "중간고사", "암기", "문제", "독서", "책", "단어", "인강", "정리"]],
  ["일상", ["청소", "빨래", "설거지", "장보기", "요리", "약속", "병원", "은행", "택배", "쇼핑", "미용실", "식사", "밥", "약", "전화", "정리정돈"]],
];

export function classifyByKeyword(text) {
  const lower = text.toLowerCase();
  for (const [category, words] of KEYWORDS) {
    if (words.some((w) => lower.includes(w))) return category;
  }
  return DEFAULT_CATEGORY;
}

// 카테고리별 개수와 비율 (개수가 있는 것만, CATEGORIES 순서)
export function categoryRatios(todos) {
  if (todos.length === 0) return [];
  const counts = {};
  for (const t of todos) {
    const c = normalizeCategory(t.category);
    counts[c] = (counts[c] || 0) + 1;
  }
  return CATEGORIES.filter((c) => counts[c]).map((category) => ({
    category,
    count: counts[category],
    ratio: counts[category] / todos.length,
  }));
}
