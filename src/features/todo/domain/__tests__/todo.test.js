import {
  MAX_FUTURE_DAYS,
  addTodo,
  dateViewMode,
  dueInfo,
  isSchedulableDate,
  moveTodoDate,
  normalizeTodos,
  todosForDate,
  viewPermissions,
} from "../todo";

const today = "2026-12-05";
const at = (d, h = 12) => new Date(2026, 11, d, h).getTime();

describe("예정일 추가", () => {
  test("고른 날짜가 date가 된다", () => {
    const todos = addTodo([], "  책 읽기 ", String(at(5)), "2026-12-08");
    expect(todos[0]).toMatchObject({ text: "책 읽기", date: "2026-12-08", done: false });
  });

  test("date를 안 주면 만든 날짜", () => {
    expect(addTodo([], "a", String(at(5))).at(0).date).toBe("2026-12-05");
  });

  test("오늘 ~ 365일 뒤까지만 고를 수 있다", () => {
    expect(isSchedulableDate("2026-12-04", today)).toBe(false);
    expect(isSchedulableDate(today, today)).toBe(true);
    expect(isSchedulableDate("2027-12-05", today)).toBe(true); // +365
    expect(isSchedulableDate("2027-12-06", today)).toBe(false); // +366
    expect(MAX_FUTURE_DAYS).toBe(365);
  });
});

describe("날짜 변경", () => {
  const todos = [
    { id: "1", text: "a", date: "2026-12-03", done: false, completedAt: null },
    { id: "2", text: "b", date: today, done: true, completedAt: at(5) },
  ];

  test("미완료 투두는 오늘~미래로 옮길 수 있다", () => {
    expect(moveTodoDate(todos, "1", "2026-12-10", today)[0].date).toBe("2026-12-10");
    expect(moveTodoDate(todos, "1", today, today)[0].date).toBe(today);
  });

  test("과거나 365일 넘는 날짜로는 못 옮긴다", () => {
    expect(moveTodoDate(todos, "1", "2026-12-04", today)).toBe(todos);
    expect(moveTodoDate(todos, "1", "2027-12-06", today)).toBe(todos);
  });

  test("완료된 투두는 옮길 수 없다", () => {
    expect(moveTodoDate(todos, "2", "2026-12-10", today)[1].date).toBe(today);
  });
});

describe("todosForDate (예정일 기준)", () => {
  const todos = [
    { id: "1", text: "3일 예정, 미완료", date: "2026-12-03", done: false, completedAt: null },
    { id: "2", text: "3일 예정, 4일 완료", date: "2026-12-03", done: true, completedAt: at(4) },
    { id: "3", text: "오늘 예정", date: today, done: false, completedAt: null },
    { id: "4", text: "8일 예정", date: "2026-12-08", done: false, completedAt: null },
    { id: "5", text: "8일 예정, 오늘 완료", date: "2026-12-08", done: true, completedAt: at(5) },
  ];
  const ids = (list) => list.map((t) => t.id);

  test("예정일 화면에는 그 날 예정인 미완료 투두", () => {
    expect(ids(todosForDate(todos, "2026-12-03", today))).toEqual(["1"]);
    expect(ids(todosForDate(todos, "2026-12-08", today))).toEqual(["4"]);
  });

  test("완료된 투두는 완료한 날짜 화면에", () => {
    expect(ids(todosForDate(todos, "2026-12-04", today))).toEqual(["2"]);
  });

  test("오늘 화면: 오늘 예정 + 밀린 미완료 + 오늘 완료", () => {
    const list = todosForDate(todos, today, today);
    expect(ids(list)).toEqual(["1", "3", "5"]);
    expect(list[0].overdue).toBe(true);
    expect(list[1].overdue).toBeUndefined();
  });
});

describe("dueInfo 메타 줄", () => {
  const t = (date, done = false) => ({ id: "1", date, done });

  test("오늘 / D-n / n일 밀림", () => {
    expect(dueInfo(t(today), today)).toMatchObject({ kind: "today", label: "오늘" });
    expect(dueInfo(t("2026-12-08"), today)).toMatchObject({ kind: "future", label: "D-3" });
    expect(dueInfo(t("2026-12-02"), today)).toMatchObject({ kind: "overdue", label: "3일 밀림" });
  });

  test("완료된 투두는 표시 없음", () => {
    expect(dueInfo(t(today, true), today)).toBeNull();
  });
});

describe("날짜 화면 권한", () => {
  test("오늘은 전부, 미래는 체크만 불가, 과거는 보기 전용", () => {
    expect(dateViewMode(today, today)).toBe("today");
    expect(dateViewMode("2026-12-06", today)).toBe("future");
    expect(dateViewMode("2026-12-01", today)).toBe("past");

    expect(viewPermissions("today")).toMatchObject({ canCheck: true, canAdd: true, canMove: true });
    expect(viewPermissions("future")).toMatchObject({ canCheck: false, canAdd: true, canRemove: true, canMove: true });
    expect(viewPermissions("past")).toMatchObject({ canCheck: false, canAdd: false, canRemove: false, canMove: false });
  });
});

describe("normalizeTodos 마이그레이션 (date)", () => {
  test("date가 없으면 만든 날짜(id)", () => {
    const [t] = normalizeTodos([{ id: String(at(2)), text: "a", done: false }], today);
    expect(t).toMatchObject({ date: "2026-12-02", completedAt: null, category: "미분류" });
  });

  test("id가 시각이 아니면 완료 날짜, 그것도 없으면 fallback", () => {
    const [a, b] = normalizeTodos(
      [
        { id: "abc", text: "a", done: true, completedAt: at(3) },
        { id: "xyz", text: "b", done: false },
      ],
      today
    );
    expect(a.date).toBe("2026-12-03");
    expect(b.date).toBe(today);
  });

  test("이미 있는 date는 유지", () => {
    const [t] = normalizeTodos([{ id: String(at(2)), text: "a", date: "2026-12-20", done: false }], today);
    expect(t.date).toBe("2026-12-20");
  });
});
