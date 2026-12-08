// src/features/todo/domain/fields.js
// 할 일 확장 속성(메모·마감일·우선순위·규모·예상 시간)의 값 목록과 정리 함수 (순수 함수)
//
// 필드 이름 대응 (코드 이름 ← 기획 문서 이름)
//   text ← title, memo ← description, category ← categoryId, date ← scheduledDate,
//   dueDate ← dueDate, priority ← priority, size ← size, done ← completed, completedAt ← completedAt
//   estimatedMinutes: 기획에 없음 (선택 입력)

export const Priority = { HIGH: "high", NORMAL: "normal", LOW: "low" };
export const PRIORITIES = [Priority.HIGH, Priority.NORMAL, Priority.LOW];
export const PRIORITY_LABELS = { high: "높음", normal: "보통", low: "낮음" };
export const DEFAULT_PRIORITY = Priority.NORMAL;

// 작업 규모. 블록·티켓 보상 규칙은 아직 정해지지 않아서 태그와 완료 기록에만 쓴다
export const SIZES = ["S", "M", "L"];
export const DEFAULT_SIZE = "M";

export const MAX_ESTIMATED_MINUTES = 24 * 60;
export const MEMO_MAX_LENGTH = 500;

const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isDateKey(value) {
  return typeof value === "string" && DATE_KEY_RE.test(value);
}

export function normalizePriority(value) {
  return PRIORITIES.includes(value) ? value : DEFAULT_PRIORITY;
}

export function normalizeSize(value) {
  return SIZES.includes(value) ? value : DEFAULT_SIZE;
}

// 1 ~ 1440분 정수만, 아니면 null (입력 안 함)
export function normalizeEstimatedMinutes(value) {
  const n = typeof value === "string" && value.trim() !== "" ? Number(value) : value;
  if (typeof n !== "number" || !Number.isFinite(n)) return null;
  const rounded = Math.round(n);
  return rounded >= 1 && rounded <= MAX_ESTIMATED_MINUTES ? rounded : null;
}

export function normalizeMemo(value) {
  return typeof value === "string" ? value.slice(0, MEMO_MAX_LENGTH) : "";
}

export function normalizeDueDate(value) {
  return isDateKey(value) ? value : null;
}

// 확장 속성만 정리해서 돌려줌 (없거나 잘못된 값은 기본값)
export function normalizeExtraFields(t = {}) {
  return {
    memo: normalizeMemo(t.memo),
    dueDate: normalizeDueDate(t.dueDate),
    priority: normalizePriority(t.priority),
    size: normalizeSize(t.size),
    estimatedMinutes: normalizeEstimatedMinutes(t.estimatedMinutes),
  };
}
