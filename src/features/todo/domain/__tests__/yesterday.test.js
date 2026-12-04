import { completionTimeFor, dateViewMode, todosForDate, toggleTodo, updateCompletionLog, viewPermissions } from "../todo";
import { currentStreak } from "../streak";
import { endOfDayMs, toDateKey } from "../../../../shared/utils/date";

const today = "2026-12-05";
const yesterday = "2026-12-04";
const now = new Date(2026, 11, 5, 0, 10).getTime(); // 자정 10분 뒤

describe("어제 화면 (자정 구제)", () => {
  test("어제만 체크 가능, 그 이전은 보기 전용", () => {
    expect(dateViewMode(yesterday, today)).toBe("yesterday");
    expect(viewPermissions("yesterday")).toEqual({
      canCheck: true,
      canAdd: false,
      canRemove: false,
      canMove: false,
      canEditCategory: false,
    });
    expect(dateViewMode("2026-12-03", today)).toBe("past");
    expect(viewPermissions("past").canCheck).toBe(false);
  });

  test("어제 23:59:59(로컬)", () => {
    const end = endOfDayMs(yesterday);
    expect(toDateKey(end)).toBe(yesterday);
    expect(toDateKey(end + 1000)).toBe(today);
    expect(new Date(end).getHours()).toBe(23);
    expect(new Date(end).getSeconds()).toBe(59);
  });

  test("어제 화면 체크 → completedAt은 어제 23:59:59, 오늘 화면은 지금", () => {
    expect(completionTimeFor(yesterday, today, now)).toBe(endOfDayMs(yesterday));
    expect(completionTimeFor(today, today, now)).toBe(now);
  });

  test("어제 체크하면 completionLog 어제 +1, 연속 달성 이어짐, 해제하면 원래대로", () => {
    const todo = { id: "1", text: "a", date: yesterday, done: false, completedAt: null };
    let log = { "2026-12-03": 1 };
    expect(currentStreak(log, today)).toBe(0);

    const at = completionTimeFor(yesterday, today, now);
    log = updateCompletionLog(log, todo, at);
    let todos = toggleTodo([todo], "1", at);
    expect(log).toEqual({ "2026-12-03": 1, [yesterday]: 1 });
    expect(currentStreak(log, today)).toBe(2);
    // 완료한 날짜(어제) 화면에 완료로 보이고, 오늘 화면에는 안 보임
    expect(todosForDate(todos, yesterday, today)[0].done).toBe(true);
    expect(todosForDate(todos, today, today)).toEqual([]);

    log = updateCompletionLog(log, todos[0], now);
    todos = toggleTodo(todos, "1", now);
    expect(log).toEqual({ "2026-12-03": 1 });
    expect(todos[0].completedAt).toBeNull();
  });
});
