// src/features/todo/domain/toggle.js
// 할 일 체크/해제 한 번에 바뀌는 값을 한꺼번에 계산 (순수 함수)
// - 골드: 기존 applyCompletionReward 그대로 호출 (규칙은 shop/domain/wallet.js, 화면에는 표시하지 않음)
// - 완료 표시: toggleTodo, 날짜별 완료 수: updateCompletionLog (연속 달성용, 기존 그대로)
// - 완료 이벤트: complete / uncomplete 한 건 추가 (domain/events.js)
// - 블록·티켓은 지급하지 않는다 (규칙 미정). 이벤트에 규모(size)만 남긴다
import { applyCompletionReward } from "../../shop/domain/wallet";
import { completionTimeFor, toggleTodo, updateCompletionLog } from "./todo";
import { EventType, appendEvent, makeCompletionEvent } from "./events";

// state: { todos, completionLog, earnLog, eventLog }
// viewDateKey: 체크한 화면의 날짜 (어제 화면이면 완료 시각은 어제 23:59:59)
// 반환: { todos, completionLog, earnLog, eventLog, completed, completedAt, reward } | null(없는 id)
export function applyToggle(state, id, viewDateKey, todayKey, now) {
  const { todos, completionLog, earnLog, eventLog } = state;
  const target = todos.find((t) => t.id === id);
  if (!target) return null;
  const completedAt = completionTimeFor(viewDateKey, todayKey, now);
  const rewarded = applyCompletionReward(todos, earnLog, id, completedAt, todayKey);
  const nextTodos = toggleTodo(rewarded.todos, id, completedAt);
  const after = nextTodos.find((t) => t.id === id);
  const completed = after.done === true;
  const event = makeCompletionEvent(
    completed ? EventType.COMPLETE : EventType.UNCOMPLETE,
    after,
    completed ? completedAt : now,
    eventLog.events.length
  );
  return {
    todos: nextTodos,
    completionLog: updateCompletionLog(completionLog, target, completedAt),
    earnLog: rewarded.earnLog,
    eventLog: appendEvent(eventLog, event),
    completed,
    completedAt,
    reward: rewarded.reward,
  };
}
