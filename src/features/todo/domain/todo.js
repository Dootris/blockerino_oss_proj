// src/features/todo/domain/todo.js
// 화면/저장소 없이 동작하는 투두 순수 함수들
// - todo: { id: string, text: string, category: string, done: boolean, completedAt: number | null }
//   category: domain/category.js의 CATEGORIES 중 하나 (기본 "미분류")
//   completedAt: 완료 시각(ms). 체크 해제하면 null
// - completionLog: { "YYYY-MM-DD": 그 날 완료한 개수 } (투두 목록과 따로 저장, 삭제해도 유지)
// - 원본 배열/객체는 수정하지 않고 항상 새 값을 반환한다
// - 현재 시각은 인자(now, ms)로 받는다
import { toDateKey } from "../../../shared/utils/date";
import { DEFAULT_CATEGORY, normalizeCategory } from "./category";

// 새 할 일을 끝에 추가. text가 공백뿐이면 원본 그대로 반환
export function addTodo(todos, text, id) {
  const trimmed = text.trim();
  if (!trimmed) return todos;
  return [...todos, { id, text: trimmed, category: DEFAULT_CATEGORY, done: false, completedAt: null }];
}

// id가 같은 할 일의 done을 뒤집고 completedAt을 기록/해제
export function toggleTodo(todos, id, now) {
  return todos.map((t) =>
    t.id === id ? { ...t, done: !t.done, completedAt: t.done ? null : now } : t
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

// 예전 저장 데이터 마이그레이션
// - completedAt이 없으면 null
// - meta 필드는 category로 교체: 기존 데이터는 미분류
export function normalizeTodos(todos) {
  return todos.map((t) => {
    const { meta, ...rest } = t;
    return {
      ...rest,
      category: normalizeCategory(t.category),
      completedAt: t.completedAt === undefined ? null : t.completedAt,
    };
  });
}

// 토글 직전의 todo를 받아 completionLog를 갱신
// - 미완료 → 완료: 오늘(now) 날짜 +1
// - 완료 → 해제: 완료했던 날짜 -1 (체크/해제를 반복해도 순 증가 0)
export function updateCompletionLog(log, todoBeforeToggle, now) {
  if (!todoBeforeToggle.done) {
    const key = toDateKey(now);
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

// 할 일을 만든 시각(ms). id가 생성 시각(Date.now())이라 거기서 읽고, 아니면 null
export function createdAtOf(todo) {
  const n = Number(todo.id);
  return Number.isFinite(n) && n > 0 ? n : null;
}

// dateKey 날짜에 보이는 할 일과 그 날 기준 완료 상태
// - 그 날까지 만들어졌고, 아직 미완료이거나 그 날 이후에 완료한 할 일만 보임
// - 그 날보다 뒤에 완료한 할 일은 그 날 기준으로는 미완료로 보임
export function todosForDate(todos, dateKey) {
  return todos
    .filter((t) => {
      const created = createdAtOf(t);
      if (created != null && toDateKey(created) > dateKey) return false;
      if (t.done && t.completedAt != null && toDateKey(t.completedAt) < dateKey) return false;
      return true;
    })
    .map((t) => {
      if (!t.done || t.completedAt == null) return t;
      return toDateKey(t.completedAt) === dateKey ? t : { ...t, done: false };
    });
}
