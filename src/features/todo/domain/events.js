// src/features/todo/domain/events.js
// 완료 이벤트 기록 (순수 함수)
// - 체크/해제할 때마다 한 건씩 추가만 한다 (append-only). 투두를 삭제하거나 날짜를 바꿔도 지우지 않는다
// - 이벤트: { id, type: "complete" | "uncomplete", todoId, at(ms), dateKey(at의 로컬 날짜),
//            category, size, scheduledDate } — category·size·scheduledDate는 그 순간의 값
// - eventLog(저장 단위): { events: Event[], since: "YYYY-MM-DD" | null }
//   since: 이벤트 기록을 시작한 날 (TODO_EVENTS_SINCE). 그 전 날짜는 이벤트가 빠져 있을 수 있어서
//   트래킹이 완료 수를 TODO_COMPLETION_LOG로 센다 (domain/stats.js)
import { toDateKey } from "../../../shared/utils/date";
import { normalizeCategory } from "./category";
import { isDateKey, normalizeSize } from "./fields";

export const EventType = { COMPLETE: "complete", UNCOMPLETE: "uncomplete" };

// 이벤트 한 건 만들기. todo는 이벤트 시점의 값, seq는 같은 시각 이벤트를 구분하는 번호
export function makeCompletionEvent(type, todo, at, seq = 0) {
  return {
    id: `${type}-${todo.id}-${at}-${seq}`,
    type,
    todoId: todo.id,
    at,
    dateKey: toDateKey(at),
    category: normalizeCategory(todo.category),
    size: normalizeSize(todo.size),
    scheduledDate: isDateKey(todo.date) ? todo.date : null,
  };
}

// 최초 1회 시드: 지금 완료 상태인 투두로 complete 이벤트 (completedAt 순)
// 이미 삭제된 투두의 예전 완료는 복원할 수 없다 → since 이전 날짜는 TODO_COMPLETION_LOG로 센다
export function seedCompletionEvents(todos) {
  return todos
    .filter((t) => t.done && typeof t.completedAt === "number" && Number.isFinite(t.completedAt))
    .sort((a, b) => a.completedAt - b.completedAt)
    .map((t, i) => makeCompletionEvent(EventType.COMPLETE, t, t.completedAt, i));
}

function isValidEvent(e) {
  return (
    e != null &&
    typeof e === "object" &&
    (e.type === EventType.COMPLETE || e.type === EventType.UNCOMPLETE) &&
    typeof e.todoId === "string" &&
    typeof e.at === "number" &&
    Number.isFinite(e.at)
  );
}

// 저장소에서 읽은 값 정리. 깨진 이벤트는 건너뛰고(지우지는 않음: 저장은 정리된 배열 + 새 이벤트로만 한다)
// raw: { events, since } (events가 배열이 아니면 빈 기록)
export function normalizeEventLog(raw) {
  const events = Array.isArray(raw?.events)
    ? raw.events.filter(isValidEvent).map((e) => ({
        ...e,
        id: typeof e.id === "string" ? e.id : `${e.type}-${e.todoId}-${e.at}`,
        dateKey: isDateKey(e.dateKey) ? e.dateKey : toDateKey(e.at),
        category: normalizeCategory(e.category),
        size: normalizeSize(e.size),
        scheduledDate: isDateKey(e.scheduledDate) ? e.scheduledDate : null,
      }))
    : [];
  return { events, since: isDateKey(raw?.since) ? raw.since : null };
}

// 이벤트 추가 (원본은 그대로)
export function appendEvent(eventLog, event) {
  return { ...eventLog, events: [...eventLog.events, event] };
}
