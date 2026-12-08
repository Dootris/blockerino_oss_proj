// src/features/todo/domain/stats.js
// 완료 이벤트로 통계를 계산하는 순수 함수 (트래킹 탭·완료 보상 카드)
// - 완료 여부는 투두별 "마지막 이벤트"로 판단한다: 마지막이 complete면 그 이벤트의 dateKey에 1개
//   → 완료 → 취소 → 재완료해도 1개, 투두를 삭제해도 남는다
//
// 트래킹 집계 정책
// | 지표       | 정의 |
// | 완료 수    | 투두별 마지막 이벤트가 complete인 것을 그 dateKey로 센다.
// |            | 단, 이벤트 기록 시작일(since) 이전 날짜는 TODO_COMPLETION_LOG 개수를 쓴다 (그 전 이벤트는 일부만 있음)
// | 계획 수    | 지금 존재하는 투두 중 예정일이 기간 안인 것
// | 달성률     | 계획 수 중 지금 완료 상태인 수 ÷ 계획 수 (계획 0이면 null → "-")
// | 카테고리별 | 완료 이벤트에 기록된(완료 당시) 카테고리. since 이전은 시드된 것만 있음
// | 규모별     | 완료 이벤트의 size S/M/L (보상 계산 대기)
// 알려진 한계: 계획 수·달성률은 현재 예정일 기준이라 날짜를 옮기거나 삭제하면 과거 달성률이 바뀐다
import { addDays, diffDays, formatShortDateLabel } from "../../../shared/utils/date";
import { CATEGORIES } from "./category";
import { SIZES } from "./fields";
import { EventType } from "./events";
import { daysInMonth, monthLabel, monthOf, rangeLabel, shiftMonth, weekStart } from "./calendar";

export const Period = { DAY: "day", WEEK: "week", MONTH: "month" };
export const PERIODS = [
  { key: Period.DAY, label: "일간" },
  { key: Period.WEEK, label: "주간" },
  { key: Period.MONTH, label: "월간" },
];

// 기간 범위 { start, end } (포함)
export function periodRange(mode, anchorKey) {
  if (mode === Period.WEEK) {
    const start = weekStart(anchorKey);
    return { start, end: addDays(start, 6) };
  }
  if (mode === Period.MONTH) {
    const { year, month } = monthOf(anchorKey);
    const start = `${anchorKey.slice(0, 7)}-01`;
    return { start, end: addDays(start, daysInMonth(year, month) - 1) };
  }
  return { start: anchorKey, end: anchorKey };
}

// 기간 이동 (dir: -1 | 1). 월간은 그 달 1일로
export function shiftPeriod(mode, anchorKey, dir) {
  if (mode === Period.WEEK) return addDays(anchorKey, 7 * dir);
  if (mode === Period.MONTH) {
    const m = shiftMonth(monthOf(anchorKey), dir);
    return `${m.year}-${String(m.month).padStart(2, "0")}-01`;
  }
  return addDays(anchorKey, dir);
}

export function periodLabel(mode, anchorKey) {
  if (mode === Period.MONTH) return monthLabel(monthOf(anchorKey));
  if (mode === Period.WEEK) {
    const { start, end } = periodRange(mode, anchorKey);
    return rangeLabel(start, end);
  }
  return formatShortDateLabel(anchorKey);
}

// 막대그래프에 그릴 날짜들: 일간은 그 날까지 최근 7일, 주간·월간은 기간 전체
export function chartDays(mode, anchorKey) {
  const { start, end } = mode === Period.DAY ? { start: addDays(anchorKey, -6), end: anchorKey } : periodRange(mode, anchorKey);
  const n = diffDays(start, end) + 1;
  return Array.from({ length: n }, (_, i) => addDays(start, i));
}

// 날짜별 완료 수. since 이전 날짜는 completionLog 개수, 그 뒤는 이벤트(마지막 이벤트 기준)
export function dailyCompletions(completions, completionLog, since, days) {
  const byDate = {};
  for (const e of completions) byDate[e.dateKey] = (byDate[e.dateKey] || 0) + 1;
  return days.map((date) => {
    if (since != null && date < since) {
      const n = completionLog?.[date];
      return { date, count: typeof n === "number" && n > 0 ? n : 0, fromLog: true };
    }
    return { date, count: byDate[date] || 0, fromLog: false };
  });
}

// 카테고리별 완료 수 (CATEGORIES 순서, 0개는 빼고)
export function categoryCounts(completions) {
  const counts = {};
  for (const e of completions) counts[e.category] = (counts[e.category] || 0) + 1;
  return CATEGORIES.filter((c) => counts[c]).map((category) => ({ category, count: counts[category] }));
}

// 기간 요약 (트래킹 탭이 그리는 값 전부)
// data: { todos, events, since, completionLog }
export function periodSummary(data, mode, anchorKey) {
  const { todos, events, since, completionLog } = data;
  const { start, end } = periodRange(mode, anchorKey);
  const finals = finalCompletions(events);
  const inRange = finals.filter((e) => e.dateKey >= start && e.dateKey <= end);
  // 기간 안 날짜 (주간·월간은 그래프 날짜와 같고, 일간은 그 날 하루)
  const rangeDays = mode === Period.DAY ? [anchorKey] : chartDays(mode, anchorKey);
  const completed = dailyCompletions(finals, completionLog, since, rangeDays).reduce((sum, d) => sum + d.count, 0);
  const planned = todos.filter((t) => t.date != null && t.date >= start && t.date <= end);
  const plannedDone = planned.filter((t) => t.done).length;
  return {
    start,
    end,
    completed,
    planned: planned.length,
    plannedDone,
    rate: planned.length > 0 ? plannedDone / planned.length : null,
    daily: dailyCompletions(finals, completionLog, since, chartDays(mode, anchorKey)),
    categories: categoryCounts(inRange),
    sizes: sizeCounts(inRange),
    // 기간이 이벤트 기록 시작일보다 앞이면 카테고리·규모는 일부만 있다
    partialHistory: since != null && start < since,
    since,
  };
}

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
