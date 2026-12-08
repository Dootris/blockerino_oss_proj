// 달력 계산 (월요일 시작)
import { daySummary, monthGrid, monthLabel, rangeLabel, shiftMonth, weekDays, weekStart } from "../calendar";
import { normalizeTodos } from "../todo";

const today = "2026-12-07";
const at = (d, h = 12) => new Date(2026, 11, d, h).getTime();

describe("주", () => {
  test("월요일 시작", () => {
    expect(weekStart("2026-12-07")).toBe("2026-12-07"); // 월
    expect(weekStart("2026-12-13")).toBe("2026-12-07"); // 일
    expect(weekDays("2026-12-09")).toEqual([
      "2026-12-07",
      "2026-12-08",
      "2026-12-09",
      "2026-12-10",
      "2026-12-11",
      "2026-12-12",
      "2026-12-13",
    ]);
  });
});

describe("월 격자", () => {
  test("2026년 12월: 11/30(월)부터 6주, 그 달 날짜 31개", () => {
    const weeks = monthGrid(2026, 12);
    expect(weeks).toHaveLength(6);
    expect(weeks[0][0]).toEqual({ date: "2026-11-30", inMonth: false, day: 30 });
    expect(weeks[0][1]).toEqual({ date: "2026-12-01", inMonth: true, day: 1 });
    expect(weeks.flat().filter((d) => d.inMonth)).toHaveLength(31);
  });

  test("월요일로 시작하는 달은 앞 칸이 없다 (2027년 2월 1일 = 월)", () => {
    expect(monthGrid(2027, 2)[0][0].date).toBe("2027-02-01");
  });

  test("윤년 2월", () => {
    expect(monthGrid(2028, 2).flat().filter((d) => d.inMonth)).toHaveLength(29);
  });
});

describe("이동과 표시", () => {
  test("달 이동은 해를 넘긴다", () => {
    expect(shiftMonth({ year: 2026, month: 12 }, 1)).toEqual({ year: 2027, month: 1 });
    expect(shiftMonth({ year: 2026, month: 1 }, -1)).toEqual({ year: 2025, month: 12 });
  });

  test("표시 문구", () => {
    expect(monthLabel({ year: 2026, month: 12 })).toBe("2026년 12월");
    expect(rangeLabel("2026-12-01", "2026-12-07")).toBe("12.01 – 12.07");
    expect(rangeLabel(today, today)).toBe("12.07");
  });
});

describe("날짜 칸 요약", () => {
  const todos = normalizeTodos(
    [
      { id: "1", text: "a", date: today, done: false },
      { id: "2", text: "b", date: today, done: true, completedAt: at(7) },
      { id: "3", text: "c", date: "2026-12-05", done: true, completedAt: at(5) },
      { id: "4", text: "밀림", date: "2026-12-01", done: false },
    ],
    today
  );

  test("일부 완료 / 전부 완료 / 없음 (오늘 칸에 밀린 할 일은 세지 않음)", () => {
    expect(daySummary(todos, today, today)).toMatchObject({ total: 2, done: 1, state: "some" });
    expect(daySummary(todos, "2026-12-05", today)).toMatchObject({ total: 1, done: 1, state: "all" });
    expect(daySummary(todos, "2026-12-03", today)).toMatchObject({ total: 0, state: "none" });
    expect(daySummary(todos, "2026-12-01", today)).toMatchObject({ total: 1, done: 0, state: "open" });
  });
});
