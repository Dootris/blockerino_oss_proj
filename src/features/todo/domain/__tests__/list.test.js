// 목록: 정렬, 마감 표시, 필터, 할 일별 권한
import { TaskFilter, dayProgress, dayTodos, deadlineInfo, filteredTodos, homeDateOf, sortTodos, todoAccess } from "../list";
import { normalizeTodos } from "../todo";

const today = "2026-12-07";
const at = (d, h = 12) => new Date(2026, 11, d, h).getTime();
const make = (list) => normalizeTodos(list, today);

describe("정렬", () => {
  test("미완료 → 우선순위 → 마감 빠른 순(없음은 뒤) → 만든 순", () => {
    const todos = make([
      { id: String(at(1)), text: "완료", date: today, done: true, completedAt: at(7), priority: "high" },
      { id: String(at(2)), text: "보통 마감없음", date: today, done: false },
      { id: String(at(3)), text: "보통 마감 9일", date: today, done: false, dueDate: "2026-12-09" },
      { id: String(at(4)), text: "높음", date: today, done: false, priority: "high" },
      { id: String(at(1, 1)), text: "보통 마감없음 먼저 만듦", date: today, done: false },
      { id: String(at(5)), text: "낮음", date: today, done: false, priority: "low", dueDate: "2026-12-08" },
    ]);
    expect(sortTodos(todos).map((t) => t.text)).toEqual([
      "높음",
      "보통 마감 9일",
      "보통 마감없음 먼저 만듦",
      "보통 마감없음",
      "낮음",
      "완료",
    ]);
  });
});

describe("마감 표시", () => {
  const t = (dueDate, done = false) => ({ dueDate, done });
  test("D-n / 오늘 마감 / 마감 지남 / 없음", () => {
    expect(deadlineInfo(t("2026-12-10"), today).label).toBe("D-3");
    expect(deadlineInfo(t(today), today).label).toBe("오늘 마감");
    expect(deadlineInfo(t("2026-12-06"), today).kind).toBe("overdue");
    expect(deadlineInfo(t(null), today)).toBeNull();
    expect(deadlineInfo(t("2026-12-06", true), today)).toBeNull();
  });
});

describe("필터", () => {
  const todos = make([
    { id: "1", text: "밀림", date: "2026-12-03", done: false },
    { id: "2", text: "오늘", date: today, done: false },
    { id: "3", text: "오늘 완료", date: "2026-12-05", done: true, completedAt: at(7, 9) },
    { id: "4", text: "모레", date: "2026-12-09", done: false },
    { id: "5", text: "내일", date: "2026-12-08", done: false },
    { id: "6", text: "예전 완료", date: "2026-12-01", done: true, completedAt: at(2) },
  ]);

  test("오늘: 그 날 목록과 밀린 할 일을 나눔", () => {
    const { list, overdue } = dayTodos(todos, today, today);
    expect(list.map((t) => t.text)).toEqual(["오늘", "오늘 완료"]);
    expect(overdue.map((t) => t.text)).toEqual(["밀림"]);
  });

  test("예정: 미래 미완료를 예정일 순", () => {
    expect(filteredTodos(todos, TaskFilter.UPCOMING, today).map((t) => t.text)).toEqual(["내일", "모레"]);
  });

  test("완료: 최근 완료 순", () => {
    expect(filteredTodos(todos, TaskFilter.DONE, today).map((t) => t.text)).toEqual(["오늘 완료", "예전 완료"]);
  });

  test("전체: 전부", () => {
    expect(filteredTodos(todos, TaskFilter.ALL, today)).toHaveLength(6);
  });

  test("진행도는 밀린 할 일을 빼고 센다", () => {
    expect(dayProgress(todos, today, today)).toEqual({ done: 1, total: 2 });
  });
});

describe("할 일별 권한 (오늘 필터 밖)", () => {
  test("완료한 날 / 밀리면 오늘 / 나머지는 예정일 기준", () => {
    expect(homeDateOf({ done: true, completedAt: at(5), date: "2026-12-01" }, today)).toBe("2026-12-05");
    expect(homeDateOf({ done: false, date: "2026-12-01" }, today)).toBe(today);
    expect(homeDateOf({ done: false, date: "2026-12-20" }, today)).toBe("2026-12-20");
  });

  test("그제 완료는 보기 전용, 어제 완료는 체크만, 미래는 체크 불가", () => {
    expect(todoAccess({ done: true, completedAt: at(5) }, today).perms.canCheck).toBe(false);
    const y = todoAccess({ done: true, completedAt: at(6) }, today);
    expect(y.viewDate).toBe("2026-12-06");
    expect(y.perms).toMatchObject({ canCheck: true, canRemove: false });
    expect(todoAccess({ done: false, date: "2026-12-20" }, today).perms).toMatchObject({ canCheck: false, canRemove: true });
  });
});
