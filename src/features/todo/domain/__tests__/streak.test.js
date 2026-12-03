import {
  bestStreak,
  currentStreak,
  isTodayAchieved,
  last7Days,
  themeLevel,
  totalCompleted,
} from "../streak";
import { todosForDate, toggleTodo, updateCompletionLog } from "../todo";
import { addDays, diffDays, formatDateLabel, toDateKey } from "../../../../shared/utils/date";

// lastKey까지 days일 연속으로 달성한 기록
function streakLog(lastKey, days) {
  const log = {};
  for (let i = 0; i < days; i++) log[addDays(lastKey, -i)] = 1;
  return log;
}

describe("date utils", () => {
  test("로컬 기준 YYYY-MM-DD 키", () => {
    expect(toDateKey(new Date(2026, 11, 3, 0, 0, 1))).toBe("2026-12-03");
    expect(toDateKey(new Date(2026, 11, 2, 23, 59, 59))).toBe("2026-12-02");
  });

  test("일 단위 차이와 이동 (월/연도 경계, 서머타임 시기 포함)", () => {
    expect(diffDays("2026-12-31", "2027-01-01")).toBe(1);
    expect(diffDays("2026-03-07", "2026-03-09")).toBe(2); // 미국 서머타임 시작 주
    expect(diffDays("2026-10-24", "2026-10-26")).toBe(2); // 유럽 서머타임 종료 주
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });
});

describe("streak", () => {
  const today = "2026-12-03";

  test("오늘까지 3일 연속", () => {
    const log = streakLog(today, 3);
    expect(currentStreak(log, today)).toBe(3);
    expect(isTodayAchieved(log, today)).toBe(true);
  });

  test("오늘 미달성이어도 어제까지 이어져 있으면 유지", () => {
    const log = streakLog("2026-12-02", 4);
    expect(isTodayAchieved(log, today)).toBe(false);
    expect(currentStreak(log, today)).toBe(4);
  });

  test("어제도 못 했으면 0", () => {
    const log = streakLog("2026-12-01", 5);
    expect(currentStreak(log, today)).toBe(0);
    expect(bestStreak(log)).toBe(5);
  });

  test("하루 건너뛰면 끊김", () => {
    const log = { "2026-11-29": 1, "2026-11-30": 2, "2026-12-02": 1, "2026-12-03": 1 };
    expect(currentStreak(log, today)).toBe(2);
    expect(bestStreak(log)).toBe(2);
  });

  test("완료 개수 0인 날은 달성 아님", () => {
    const log = { "2026-12-02": 0, "2026-12-03": 1 };
    expect(currentStreak(log, today)).toBe(1);
  });

  test("자정 직후: 어제 23:59 완료, 오늘 00:01 확인", () => {
    const yesterdayLate = new Date(2026, 11, 2, 23, 59).getTime();
    const justAfterMidnight = new Date(2026, 11, 3, 0, 1).getTime();
    const todo = { id: "1", text: "a", done: false, completedAt: null };
    const log = updateCompletionLog({}, todo, yesterdayLate);
    expect(log).toEqual({ "2026-12-02": 1 });

    const nowKey = toDateKey(justAfterMidnight);
    expect(isTodayAchieved(log, nowKey)).toBe(false);
    expect(currentStreak(log, nowKey)).toBe(1);
  });

  test("최근 7일 스트립", () => {
    const log = { "2026-11-27": 1, "2026-12-01": 1, "2026-12-03": 1 };
    expect(last7Days(log, today)).toEqual([
      { date: "2026-11-27", achieved: true },
      { date: "2026-11-28", achieved: false },
      { date: "2026-11-29", achieved: false },
      { date: "2026-11-30", achieved: false },
      { date: "2026-12-01", achieved: true },
      { date: "2026-12-02", achieved: false },
      { date: "2026-12-03", achieved: true },
    ]);
  });

  test("themeLevel: 7일마다 +1, 끊겨도 깎이지 않고 누적", () => {
    expect(themeLevel(streakLog(today, 6))).toBe(0);
    expect(themeLevel(streakLog(today, 7))).toBe(1);
    expect(themeLevel(streakLog(today, 13))).toBe(1);
    expect(themeLevel(streakLog(today, 14))).toBe(2);

    // 7일 달성 후 끊기고 다시 3일 → 1 유지
    const log = { ...streakLog("2026-11-20", 7), ...streakLog(today, 3) };
    expect(currentStreak(log, today)).toBe(3);
    expect(themeLevel(log)).toBe(1);
  });
});

describe("completionLog 중복 방지", () => {
  test("같은 투두 체크/해제 반복해도 순 증가 1", () => {
    const now = new Date(2026, 11, 3, 10, 0).getTime();
    let todos = [{ id: "1", text: "a", done: false, completedAt: null }];
    let log = {};
    for (let i = 0; i < 3; i++) {
      // 체크
      log = updateCompletionLog(log, todos[0], now);
      todos = toggleTodo(todos, "1", now);
      // 해제
      log = updateCompletionLog(log, todos[0], now);
      todos = toggleTodo(todos, "1", now);
    }
    log = updateCompletionLog(log, todos[0], now);
    todos = toggleTodo(todos, "1", now);

    expect(log).toEqual({ "2026-12-03": 1 });
    expect(todos[0]).toMatchObject({ done: true, completedAt: now });
  });

  test("해제하면 completedAt null, 기록 키 제거", () => {
    const now = new Date(2026, 11, 3, 10, 0).getTime();
    const done = { id: "1", text: "a", done: true, completedAt: now };
    expect(toggleTodo([done], "1", now)[0].completedAt).toBeNull();
    expect(updateCompletionLog({ "2026-12-03": 1 }, done, now)).toEqual({});
  });
});

describe("todosForDate", () => {
  const at = (d, h = 12) => new Date(2026, 11, d, h).getTime();
  const todos = [
    { id: String(at(1)), text: "1일 생성, 2일 완료", done: true, completedAt: at(2) },
    { id: String(at(2)), text: "2일 생성, 미완료", done: false, completedAt: null },
    { id: String(at(3)), text: "3일 생성, 3일 완료", done: true, completedAt: at(3) },
  ];
  const texts = (list) => list.map((t) => `${t.text}:${t.done}`);

  test("지난 날짜는 그 날 기준 현황", () => {
    expect(texts(todosForDate(todos, "2026-12-01"))).toEqual(["1일 생성, 2일 완료:false"]);
    expect(texts(todosForDate(todos, "2026-12-02"))).toEqual([
      "1일 생성, 2일 완료:true",
      "2일 생성, 미완료:false",
    ]);
  });

  test("오늘은 미완료 + 오늘 완료한 것만", () => {
    expect(texts(todosForDate(todos, "2026-12-03"))).toEqual([
      "2일 생성, 미완료:false",
      "3일 생성, 3일 완료:true",
    ]);
  });

  test("날짜 라벨", () => {
    expect(formatDateLabel("2026-12-03")).toBe("12월 3일 (목)");
  });
});

describe("totalCompleted", () => {
  test("날짜별 개수 합계", () => {
    expect(totalCompleted({})).toBe(0);
    expect(totalCompleted({ "2026-12-01": 2, "2026-12-03": 3 })).toBe(5);
  });
});
