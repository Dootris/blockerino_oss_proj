// 트래킹 통계: 마지막 이벤트 기준 완료 수, 기간, since 이전 처리, 달성률
import { EventType, makeCompletionEvent } from "../events";
import {
  Period,
  chartDays,
  finalCompletions,
  periodLabel,
  periodRange,
  periodSummary,
  shiftPeriod,
  sizeCountsOn,
} from "../stats";
import { normalizeTodos } from "../todo";

const at = (d, h = 12) => new Date(2026, 11, d, h).getTime();
const todo = (id, extra = {}) => ({ id, text: id, category: "공부", size: "M", date: "2026-12-07", ...extra });
const done = (t, d, h) => makeCompletionEvent(EventType.COMPLETE, t, at(d, h));
const undo = (t, d, h) => makeCompletionEvent(EventType.UNCOMPLETE, t, at(d, h));

describe("마지막 이벤트 기준 완료", () => {
  test("완료 → 취소 → 재완료는 1개, 취소로 끝나면 0개", () => {
    const a = todo("a");
    const b = todo("b");
    const events = [done(a, 7, 9), undo(a, 7, 10), done(a, 7, 11), done(b, 7, 9), undo(b, 7, 10)];
    const finals = finalCompletions(events);
    expect(finals.map((e) => e.todoId)).toEqual(["a"]);
    expect(finals[0].at).toBe(at(7, 11));
  });

  test("재완료한 날로 센다", () => {
    const a = todo("a");
    const finals = finalCompletions([done(a, 5), undo(a, 6), done(a, 7)]);
    expect(finals[0].dateKey).toBe("2026-12-07");
  });

  test("오늘 완료 규모별 개수", () => {
    const events = [done(todo("a", { size: "S" }), 7), done(todo("b", { size: "L" }), 7), done(todo("c", { size: "L" }), 6)];
    expect(sizeCountsOn(events, "2026-12-07")).toEqual({ S: 1, M: 0, L: 1 });
  });
});

describe("기간", () => {
  test("주간은 월~일, 월간은 1일~말일", () => {
    expect(periodRange(Period.WEEK, "2026-12-09")).toEqual({ start: "2026-12-07", end: "2026-12-13" });
    expect(periodRange(Period.MONTH, "2026-02-14")).toEqual({ start: "2026-02-01", end: "2026-02-28" });
    expect(periodRange(Period.DAY, "2026-12-09")).toEqual({ start: "2026-12-09", end: "2026-12-09" });
  });

  test("이동과 표시", () => {
    expect(shiftPeriod(Period.MONTH, "2026-12-09", 1)).toBe("2027-01-01");
    expect(shiftPeriod(Period.WEEK, "2026-12-09", -1)).toBe("2026-12-02");
    expect(periodLabel(Period.WEEK, "2026-12-09")).toBe("12.07 – 12.13");
    expect(periodLabel(Period.MONTH, "2026-12-09")).toBe("2026년 12월");
  });

  test("그래프 날짜: 일간은 최근 7일, 월간은 그 달 전체", () => {
    expect(chartDays(Period.DAY, "2026-12-07")).toHaveLength(7);
    expect(chartDays(Period.DAY, "2026-12-07").at(-1)).toBe("2026-12-07");
    expect(chartDays(Period.MONTH, "2026-12-07")).toHaveLength(31);
  });
});

describe("기간 요약", () => {
  const a = todo("a", { category: "운동", size: "S" });
  const b = todo("b", { category: "공부", size: "L" });

  test("삭제한 투두의 완료도 남는다 (이벤트 기준)", () => {
    const events = [done(a, 7), done(b, 8)];
    const s = periodSummary({ todos: [], events, since: "2026-12-01", completionLog: {} }, Period.WEEK, "2026-12-07");
    expect(s.completed).toBe(2);
    expect(s.categories).toEqual([
      { category: "공부", count: 1 },
      { category: "운동", count: 1 },
    ]);
    expect(s.sizes).toEqual({ S: 1, M: 0, L: 1 });
    expect(s.daily.find((d) => d.date === "2026-12-08").count).toBe(1);
  });

  test("기록 시작일 이전 날짜는 완료 기록(log) 개수, 이후는 이벤트", () => {
    const events = [done(a, 7)];
    const completionLog = { "2026-12-01": 3, "2026-12-07": 1 };
    const s = periodSummary({ todos: [], events, since: "2026-12-05", completionLog }, Period.MONTH, "2026-12-07");
    expect(s.completed).toBe(4);
    expect(s.daily.find((d) => d.date === "2026-12-01")).toMatchObject({ count: 3, fromLog: true });
    expect(s.partialHistory).toBe(true);
    expect(s.categories).toEqual([{ category: "운동", count: 1 }]);
  });

  test("시작일 이후 기간이면 안내 없음", () => {
    const s = periodSummary({ todos: [], events: [], since: "2026-12-05", completionLog: {} }, Period.WEEK, "2026-12-14");
    expect(s.partialHistory).toBe(false);
  });

  test("달성률: 예정일이 기간 안인 지금 있는 투두 중 완료 비율, 계획이 없으면 null", () => {
    const todos = normalizeTodos(
      [
        { id: "1", text: "a", date: "2026-12-07", done: true, completedAt: at(7) },
        { id: "2", text: "b", date: "2026-12-08", done: false },
        { id: "3", text: "c", date: "2026-12-20", done: false },
      ],
      "2026-12-07"
    );
    const s = periodSummary({ todos, events: [], since: null, completionLog: {} }, Period.WEEK, "2026-12-07");
    expect(s).toMatchObject({ planned: 2, plannedDone: 1, rate: 0.5 });
    expect(periodSummary({ todos: [], events: [], since: null, completionLog: {} }, Period.DAY, "2026-12-07").rate).toBeNull();
  });

  test("데이터가 없으면 전부 0", () => {
    const s = periodSummary({ todos: [], events: [], since: null, completionLog: {} }, Period.MONTH, "2026-12-07");
    expect(s.completed).toBe(0);
    expect(s.categories).toEqual([]);
    expect(s.daily.every((d) => d.count === 0)).toBe(true);
  });
});
