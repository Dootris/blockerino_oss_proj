// src/features/todo/domain/stats.js
// 완료 이벤트로 통계를 계산하는 순수 함수 (트래킹 탭·완료 보상 카드)
// - 완료 여부는 투두별 "마지막 이벤트"로 판단한다: 마지막이 complete면 그 이벤트의 dateKey에 1개
//   → 완료 → 취소 → 재완료해도 1개, 투두를 삭제해도 남는다
import { SIZES } from "./fields";
import { EventType } from "./events";

// 투두별 마지막 이벤트가 complete인 것들 (이벤트 배열 순서 = 일어난 순서)
export function finalCompletions(events) {
  const last = new Map();
  for (const e of events) last.set(e.todoId, e);
  return [...last.values()].filter((e) => e.type === EventType.COMPLETE);
}

// 완료 이벤트들의 규모별 개수 { S, M, L }
export function sizeCounts(completions) {
  const counts = Object.fromEntries(SIZES.map((s) => [s, 0]));
  for (const e of completions) if (counts[e.size] != null) counts[e.size]++;
  return counts;
}

// 그 날 완료한 할 일의 규모별 개수 (완료 보상 카드: 블록·티켓 규칙이 정해지면 이 값으로 계산)
export function sizeCountsOn(events, dateKey) {
  return sizeCounts(finalCompletions(events).filter((e) => e.dateKey === dateKey));
}
