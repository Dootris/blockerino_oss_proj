// src/features/todo/domain/todo.js
// 화면/저장소 없이 동작하는 투두 순수 함수들
// - todo: { id: string, text: string, category: string, date: "YYYY-MM-DD",
//           done: boolean, completedAt: number | null, rewarded: boolean,
//           memo: string, dueDate: "YYYY-MM-DD" | null, priority: "high" | "normal" | "low",
//           size: "S" | "M" | "L", estimatedMinutes: number | null }
//   확장 속성(memo ~ estimatedMinutes)과 기획 문서 이름 대응은 domain/fields.js
//   category: domain/category.js의 CATEGORIES 중 하나 (기본 "미분류")
//   date: 예정일. 이 날짜 화면에 보이고, 지나도 미완료면 오늘 화면에 "밀림"으로 같이 보인다
//   completedAt: 완료 시각(ms). 체크 해제하면 null
//   rewarded: 골드를 이미 받았는지 (shop/domain/wallet.js, 해제해도 유지)
// - completionLog: { "YYYY-MM-DD": 그 날 완료한 개수 } (투두 목록과 따로 저장, 삭제해도 유지)
// - 원본 배열/객체는 수정하지 않고 항상 새 값을 반환한다
// - 현재 시각(now, ms)이나 오늘 날짜(todayKey)는 인자로 받는다
import { addDays, diffDays, endOfDayMs, toDateKey } from "../../../shared/utils/date";
import { DEFAULT_CATEGORY, normalizeCategory } from "./category";
import { isDateKey, normalizeExtraFields } from "./fields";

// 예정일은 오늘부터 최대 365일 뒤까지 (캘린더에서 먼 날짜도 잡을 수 있게)
export const MAX_FUTURE_DAYS = 365;

const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

// 할 일을 만든 시각(ms). id가 생성 시각(Date.now())이라 거기서 읽고, 아니면 null
// ("1"처럼 시각으로 보기 어려운 작은 숫자는 null: 2001년 이후 ms 값만 인정)
const MIN_TIMESTAMP_MS = 1e12;
export function createdAtOf(todo) {
  const n = Number(todo.id);
  return Number.isFinite(n) && n >= MIN_TIMESTAMP_MS ? n : null;
}

// 새 할 일을 끝에 추가. text가 공백뿐이면 원본 그대로 반환
// date(예정일)를 안 주면 id(생성 시각)의 날짜
// fields: { category, memo, dueDate, priority, size, estimatedMinutes } (선택, 없으면 기본값)
export function addTodo(todos, text, id, date, fields = {}) {
  const trimmed = text.trim();
  if (!trimmed) return todos;
  const created = createdAtOf({ id });
  const due = date ?? (created != null ? toDateKey(created) : null);
  return [
    ...todos,
    {
      id,
      text: trimmed,
      category: normalizeCategory(fields.category ?? DEFAULT_CATEGORY),
      date: due,
      done: false,
      completedAt: null,
      rewarded: false,
      ...normalizeExtraFields(fields),
    },
  ];
}

// 할 일 추가·수정 입력값 검사. 문제가 없으면 null, 있으면 화면에 보여줄 문구
// draft: { text, date, dueDate }, original: 수정 중인 할 일 (추가면 null)
// - 제목은 필수
// - 예정일: 바꿀 때만 오늘 ~ 365일 뒤 (밀린 할 일·완료한 할 일의 지난 예정일은 그대로 두면 통과)
// - 마감일: 없거나, 예정일과 같거나 뒤
export function validateTodoDraft(draft, todayKey, original = null) {
  if (!draft.text || !draft.text.trim()) return "제목을 입력해 주세요";
  if (!isDateKey(draft.date)) return "예정일을 골라 주세요";
  const dateChanged = !original || original.date !== draft.date;
  if (dateChanged && !isSchedulableDate(draft.date, todayKey)) return "예정일은 오늘부터 1년 안에서 골라 주세요";
  if (draft.dueDate != null) {
    if (!isDateKey(draft.dueDate)) return "마감일을 다시 골라 주세요";
    if (draft.dueDate < draft.date) return "마감일은 예정일보다 앞설 수 없어요";
  }
  return null;
}

// 할 일 수정 (제목·메모·예정일·마감일·카테고리·우선순위·규모·예상 시간)
// - 입력이 잘못됐으면(validateTodoDraft) 원본 그대로
// - done / completedAt / rewarded / id는 patch에 있어도 무시한다 (날짜를 바꿔도 완료 기록은 그대로)
// - 완료한 할 일도 수정할 수 있다 (완료한 할 일은 완료한 날짜 화면에 보이므로 목록 위치는 그대로)
export function updateTodo(todos, id, patch, todayKey) {
  const target = todos.find((t) => t.id === id);
  if (!target) return todos;
  // eslint-disable-next-line no-unused-vars
  const { id: _id, done, completedAt, rewarded, ...rest } = patch;
  const merged = { ...target, ...rest };
  const draft = { text: merged.text, date: merged.date, dueDate: merged.dueDate ?? null };
  if (validateTodoDraft(draft, todayKey, target) != null) return todos;
  const next = {
    ...merged,
    text: merged.text.trim(),
    category: normalizeCategory(merged.category),
    ...normalizeExtraFields(merged),
  };
  return todos.map((t) => (t.id === id ? next : t));
}

// 밀린 할 일(예정일이 지난 미완료)을 모두 오늘로 옮김. 완료 기록은 건드리지 않는다
export function moveOverdueToToday(todos, todayKey) {
  if (!todos.some((t) => !t.done && t.date != null && t.date < todayKey)) return todos;
  return todos.map((t) => (!t.done && t.date != null && t.date < todayKey ? { ...t, date: todayKey } : t));
}

// id가 같은 할 일의 done을 뒤집고 completedAt을 기록/해제
// completedAt: 완료로 바뀔 때 기록할 시각(ms)
export function toggleTodo(todos, id, completedAt) {
  return todos.map((t) =>
    t.id === id ? { ...t, done: !t.done, completedAt: t.done ? null : completedAt } : t
  );
}

// id가 같은 할 일을 제거
export function removeTodo(todos, id) {
  return todos.filter((t) => t.id !== id);
}

// 완료된 할 일 개수
export function countDone(todos) {
  return todos.filter((t) => t.done).length;
}

// id가 같은 할 일의 카테고리를 바꿈 (목록 밖 값이면 미분류)
export function setTodoCategory(todos, id, category) {
  const next = normalizeCategory(category);
  return todos.map((t) => (t.id === id ? { ...t, category: next } : t));
}

// 예정일로 고를 수 있는 날짜인지: 오늘 ~ 오늘+365일
export function isSchedulableDate(dateKey, todayKey) {
  const d = diffDays(todayKey, dateKey);
  return d >= 0 && d <= MAX_FUTURE_DAYS;
}

// 예정일로 고를 수 있는 마지막 날짜
export function lastSchedulableDate(todayKey) {
  return addDays(todayKey, MAX_FUTURE_DAYS);
}

// 할 일의 예정일을 옮김. 완료된 할 일이거나 고를 수 없는 날짜면 원본 그대로
export function moveTodoDate(todos, id, dateKey, todayKey) {
  if (!isSchedulableDate(dateKey, todayKey)) return todos;
  return todos.map((t) => (t.id === id && !t.done ? { ...t, date: dateKey } : t));
}

// 날짜 변경 선택기를 열 때 처음 고를 날짜: 내일 (예정일이 이미 미래면 그 날)
// (오늘 투두를 오늘로 열면 "이동"이 처음부터 비활성이라 날짜 변경이 안 되는 것처럼 보였다)
export function initialPickDate(todo, todayKey) {
  return todo.date && todo.date > todayKey ? todo.date : addDays(todayKey, 1);
}

// 보고 있는 날짜의 종류: "today" | "future" | "yesterday" | "past"
export function dateViewMode(dateKey, todayKey) {
  const d = diffDays(todayKey, dateKey);
  if (d === 0) return "today";
  if (d > 0) return "future";
  if (d === -1) return "yesterday";
  return "past";
}

// 날짜 종류별로 할 수 있는 일
// - 오늘: 전부
// - 미래: 체크만 불가 (추가·삭제·날짜 변경·카테고리)
// - 어제: 체크·해제만 (자정을 넘겨 못 한 체크 구제)
// - 그 이전: 보기 전용
const PERMISSIONS = {
  today: { canCheck: true, canAdd: true, canRemove: true, canMove: true, canEditCategory: true },
  future: { canCheck: false, canAdd: true, canRemove: true, canMove: true, canEditCategory: true },
  yesterday: { canCheck: true, canAdd: false, canRemove: false, canMove: false, canEditCategory: false },
  past: { canCheck: false, canAdd: false, canRemove: false, canMove: false, canEditCategory: false },
};

export function viewPermissions(mode) {
  return PERMISSIONS[mode] ?? PERMISSIONS.past;
}

// 미완료 할 일의 예정일 상태 (완료됐거나 예정일이 없으면 null)
// - { kind: "today", days: 0, label: "오늘" }
// - { kind: "future", days: n, label: "D-n" }
// - { kind: "overdue", days: n, label: "n일 밀림" }
export function dueInfo(todo, todayKey) {
  if (todo.done || !todo.date) return null;
  const d = diffDays(todayKey, todo.date);
  if (d === 0) return { kind: "today", days: 0, label: "오늘" };
  if (d > 0) return { kind: "future", days: d, label: `D-${d}` };
  return { kind: "overdue", days: -d, label: `${-d}일 밀림` };
}

// 보고 있는 날짜 화면에서 체크할 때 기록할 완료 시각
// - 어제 화면: 어제 23:59:59(로컬) → completionLog도 어제 날짜에 +1
// - 그 외(오늘): 지금 시각(now)
export function completionTimeFor(dateKey, todayKey, now) {
  return dateViewMode(dateKey, todayKey) === "yesterday" ? endOfDayMs(dateKey) : now;
}

// 예전 저장 데이터 마이그레이션
// - completedAt이 없으면 null
// - meta 필드는 category로 교체: 기존 데이터는 미분류
// - date(예정일)가 없으면 만든 날짜(id), 그것도 없으면 완료한 날짜, 그것도 없으면 fallbackDate
// - rewarded가 없으면 false
// - 확장 속성(memo, dueDate, priority, size, estimatedMinutes)이 없으면 기본값 ("", null, "normal", "M", null)
// - 같은 id가 여러 개면 처음 것 하나만 남김 (예전 불러오기 버그로 쌓인 중복 정리)
export function normalizeTodos(todos, fallbackDate = null) {
  const seen = new Set();
  const unique = todos.filter((t) => {
    if (seen.has(t.id)) return false;
    seen.add(t.id);
    return true;
  });
  return unique.map((t) => {
    const { meta, ...rest } = t;
    const completedAt = t.completedAt === undefined ? null : t.completedAt;
    let date = typeof t.date === "string" && DATE_KEY_RE.test(t.date) ? t.date : null;
    if (date == null) {
      const created = createdAtOf(t);
      if (created != null) date = toDateKey(created);
      else if (completedAt != null) date = toDateKey(completedAt);
      else date = fallbackDate;
    }
    return {
      ...rest,
      category: normalizeCategory(t.category),
      date,
      completedAt,
      rewarded: t.rewarded === true,
      ...normalizeExtraFields(t),
    };
  });
}

// 저장소에서 불러온 목록(stored)과 화면에 이미 있는 목록(current)을 합침
// - 불러오는 동안 추가한 항목은 뒤에 이어 붙임
// - 같은 id는 하나만: 화면에 있는 값(더 최신)을 쓰고 순서는 저장된 순서
// - 같은 목록으로 여러 번 불러와도 결과가 같다 (불러오기 effect가 다시 돌아도 복제되지 않음)
export function mergeLoadedTodos(stored, current, fallbackDate = null) {
  const currentById = new Map(current.map((t) => [t.id, t]));
  const storedIds = new Set(stored.map((t) => t.id));
  const merged = [...stored.map((t) => currentById.get(t.id) ?? t), ...current.filter((t) => !storedIds.has(t.id))];
  return normalizeTodos(merged, fallbackDate);
}

// 보고 있는 날짜 화면의 목록을 나눔 (todosForDate 결과를 받음)
// - current: 그 날 예정인 미완료 / overdue: 예정일이 지난 미완료 (오늘 화면에만 있음)
// - done: 그 날 완료한 할 일
export function splitVisibleTodos(visible) {
  return {
    current: visible.filter((t) => !t.overdue && !t.done),
    overdue: visible.filter((t) => t.overdue),
    done: visible.filter((t) => t.done),
  };
}

// 토글 직전의 todo를 받아 completionLog를 갱신
// - 미완료 → 완료: completedAt(이번에 기록할 완료 시각)의 날짜 +1
// - 완료 → 해제: 완료했던 날짜 -1 (체크/해제를 반복해도 순 증가 0)
export function updateCompletionLog(log, todoBeforeToggle, completedAt) {
  if (!todoBeforeToggle.done) {
    const key = toDateKey(completedAt);
    return { ...log, [key]: (log[key] || 0) + 1 };
  }
  if (todoBeforeToggle.completedAt == null) return log;
  const key = toDateKey(todoBeforeToggle.completedAt);
  const next = { ...log };
  const count = (next[key] || 0) - 1;
  if (count > 0) next[key] = count;
  else delete next[key];
  return next;
}

// dateKey 날짜 화면에 보이는 할 일
// - 완료한 할 일: 완료한 날짜 화면에만
// - 미완료 할 일: 예정일 화면에. 예정일이 지났으면 오늘 화면에도 overdue: true로 같이
export function todosForDate(todos, dateKey, todayKey) {
  const result = [];
  for (const t of todos) {
    if (t.done) {
      if (t.completedAt != null && toDateKey(t.completedAt) === dateKey) result.push(t);
      continue;
    }
    if (t.date === dateKey) {
      result.push(t);
    } else if (dateKey === todayKey && t.date != null && t.date < todayKey) {
      result.push({ ...t, overdue: true });
    }
  }
  return result;
}
