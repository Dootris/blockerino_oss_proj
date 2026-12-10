// src/features/lobby/domain/lobbyStatus.js
// 로비 상태바·배지에 보이는 값 계산 (순수 함수)
// - 오늘 날짜(todayKey)는 인자로 받는다
// - 값이 아직 없으면(null) 화면에는 "-"
import { normalizeTodos, todosForDate } from "../../todo/domain/todo";

export const EMPTY_VALUE = "-";

// 저장된 투두 배열 → 오늘 남은 할 일 개수
// To-do 화면의 오늘 목록과 같은 기준: 오늘 예정인 미완료 + 예정일이 지난 미완료(밀림)
export function countRemainingTodos(storedTodos, todayKey) {
  if (!Array.isArray(storedTodos)) return 0;
  const todos = normalizeTodos(storedTodos, todayKey);
  return todosForDate(todos, todayKey, todayKey).filter((t) => !t.done).length;
}

// 누적 채굴 깊이 표시 (저장된 깊이가 아직 없으므로 지금은 항상 "-")
export function formatDepth(maxDepth) {
  return Number.isFinite(maxDepth) ? `${Math.floor(maxDepth)}m` : EMPTY_VALUE;
}

// 남은 할 일 숫자 표시 (불러오기 전에는 "-")
export function formatCount(count) {
  return Number.isFinite(count) ? String(count) : EMPTY_VALUE;
}

// 개수 배지 글자: 0이거나 아직 모르면 숨긴다(null), 99 넘으면 "99+" (로비 사이드바를 없앤 뒤로는 쓰는 곳 없음, 나중에 배지용으로 남겨 둠)
export function badgeLabel(count) {
  if (!Number.isFinite(count) || count <= 0) return null;
  return count > 99 ? "99+" : String(count);
}
