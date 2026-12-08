// src/features/todo/domain/list.js
// 할 일 목록 보기용 순수 함수: 정렬, 마감 표시, 필터(오늘 / 예정 / 완료 / 전체), 할 일별 권한
import { diffDays, toDateKey } from "../../../shared/utils/date";
import { createdAtOf, dateViewMode, splitVisibleTodos, todosForDate, viewPermissions } from "./todo";
import { Priority } from "./fields";

export const TaskFilter = { TODAY: "today", UPCOMING: "upcoming", DONE: "done", ALL: "all" };
export const TASK_FILTERS = [
  { key: TaskFilter.TODAY, label: "오늘" },
  { key: TaskFilter.UPCOMING, label: "예정" },
  { key: TaskFilter.DONE, label: "완료" },
  { key: TaskFilter.ALL, label: "전체" },
];

const PRIORITY_RANK = { [Priority.HIGH]: 0, [Priority.NORMAL]: 1, [Priority.LOW]: 2 };

function createdOrder(t) {
  return createdAtOf(t) ?? Number.MAX_SAFE_INTEGER;
}

// 정렬: 미완료 먼저 → 우선순위 높은 순 → 마감 빠른 순(마감 없음은 뒤) → 만든 순
export function sortTodos(todos) {
  return [...todos].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    const p = (PRIORITY_RANK[a.priority] ?? 1) - (PRIORITY_RANK[b.priority] ?? 1);
    if (p !== 0) return p;
    if (a.dueDate !== b.dueDate) {
      if (a.dueDate == null) return 1;
      if (b.dueDate == null) return -1;
      return a.dueDate < b.dueDate ? -1 : 1;
    }
    return createdOrder(a) - createdOrder(b);
  });
}

// 마감 표시 (완료했거나 마감일이 없으면 null)
// { kind: "future", label: "D-n" } | { kind: "today", label: "오늘 마감" } | { kind: "overdue", label: "마감 지남" }
export function deadlineInfo(todo, todayKey) {
  if (todo.done || !todo.dueDate) return null;
  const d = diffDays(todayKey, todo.dueDate);
  if (d > 0) return { kind: "future", days: d, label: `D-${d}` };
  if (d === 0) return { kind: "today", days: 0, label: "오늘 마감" };
  return { kind: "overdue", days: -d, label: "마감 지남" };
}

// 할 일이 "속한" 날짜: 완료했으면 완료한 날, 밀린 미완료면 오늘, 그 외에는 예정일
// (오늘 필터 밖의 목록에서 이 날짜로 권한을 정한다: 그제 완료한 것은 보기 전용 등)
export function homeDateOf(todo, todayKey) {
  if (todo.done) return todo.completedAt != null ? toDateKey(todo.completedAt) : todo.date ?? todayKey;
  if (todo.date == null || todo.date < todayKey) return todayKey;
  return todo.date;
}

// 할 일 하나에 대한 권한 (viewPermissions와 같은 모양) + 체크할 때 쓸 화면 날짜
export function todoAccess(todo, todayKey) {
  const viewDate = homeDateOf(todo, todayKey);
  return { viewDate, perms: viewPermissions(dateViewMode(viewDate, todayKey)) };
}

// 오늘 필터: 보고 있는 날짜(dateKey)의 목록. 밀린 할 일은 따로 (오늘 화면에만 있음)
// 반환: { list: 정렬된 그 날 할 일(미완료 → 완료), overdue: 정렬된 밀린 할 일 }
export function dayTodos(todos, dateKey, todayKey) {
  const { current, overdue, done } = splitVisibleTodos(todosForDate(todos, dateKey, todayKey));
  return { list: [...sortTodos(current), ...sortTodos(done)], overdue: sortTodos(overdue) };
}

// 예정 / 완료 / 전체 필터 목록
// - 예정: 미래 날짜의 미완료, 예정일 순 (같은 날은 sortTodos)
// - 완료: 완료한 할 일, 최근 완료 순
// - 전체: 지금 있는 할 일 전부 (sortTodos)
export function filteredTodos(todos, filter, todayKey) {
  if (filter === TaskFilter.UPCOMING) {
    return sortTodos(todos.filter((t) => !t.done && t.date != null && t.date > todayKey)).sort((a, b) =>
      a.date === b.date ? 0 : a.date < b.date ? -1 : 1
    );
  }
  if (filter === TaskFilter.DONE) {
    return todos.filter((t) => t.done).sort((a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0));
  }
  return sortTodos(todos);
}

// 그 날 진행도: 그 날 목록(밀린 할 일 제외) 중 완료 수 / 전체 수
export function dayProgress(todos, dateKey, todayKey) {
  const visible = todosForDate(todos, dateKey, todayKey).filter((t) => !t.overdue);
  return { done: visible.filter((t) => t.done).length, total: visible.length };
}
