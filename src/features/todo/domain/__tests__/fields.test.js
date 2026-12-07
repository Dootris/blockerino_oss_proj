// 할 일 확장 속성: 마이그레이션 기본값, 수정, 입력 검사, 밀린 할 일 옮기기
import { addTodo, moveOverdueToToday, normalizeTodos, updateTodo, validateTodoDraft } from "../todo";
import { normalizeEstimatedMinutes, normalizeExtraFields } from "../fields";

const today = "2026-12-07";
const at = (d, h = 12) => new Date(2026, 11, d, h).getTime();

describe("마이그레이션 (확장 속성)", () => {
  test("예전 투두는 기본값으로 채우고 기존 값은 그대로", () => {
    const old = [{ id: String(at(1)), text: "a", category: "공부", date: "2026-12-01", done: true, completedAt: at(2), rewarded: true }];
    const [t] = normalizeTodos(old, today);
    expect(t).toMatchObject({
      text: "a",
      category: "공부",
      date: "2026-12-01",
      done: true,
      completedAt: at(2),
      rewarded: true,
      memo: "",
      dueDate: null,
      priority: "normal",
      size: "M",
      estimatedMinutes: null,
    });
  });

  test("잘못된 값은 기본값, 올바른 값은 유지", () => {
    expect(normalizeExtraFields({ memo: 3, dueDate: "12/9", priority: "urgent", size: "XL", estimatedMinutes: -5 })).toEqual({
      memo: "",
      dueDate: null,
      priority: "normal",
      size: "M",
      estimatedMinutes: null,
    });
    expect(normalizeExtraFields({ memo: "m", dueDate: "2026-12-09", priority: "high", size: "L", estimatedMinutes: "30" })).toEqual({
      memo: "m",
      dueDate: "2026-12-09",
      priority: "high",
      size: "L",
      estimatedMinutes: 30,
    });
  });

  test("예상 시간은 1~1440분 정수", () => {
    expect(normalizeEstimatedMinutes(0)).toBeNull();
    expect(normalizeEstimatedMinutes(1441)).toBeNull();
    expect(normalizeEstimatedMinutes(12.6)).toBe(13);
    expect(normalizeEstimatedMinutes("")).toBeNull();
  });

  test("두 번 정리해도 같다", () => {
    const once = normalizeTodos([{ id: "1", text: "a", done: false }], today);
    expect(normalizeTodos(once, today)).toEqual(once);
  });
});

describe("추가 (확장 속성)", () => {
  test("속성을 같이 넣을 수 있고, 안 넣으면 기본값", () => {
    const [a, b] = addTodo(addTodo([], "a", "1", today, { size: "S", priority: "high", category: "운동" }), "b", "2", today);
    expect(a).toMatchObject({ size: "S", priority: "high", category: "운동", memo: "" });
    expect(b).toMatchObject({ size: "M", priority: "normal", category: "미분류", dueDate: null });
  });
});

describe("입력 검사", () => {
  test("제목은 필수", () => {
    expect(validateTodoDraft({ text: "  ", date: today, dueDate: null }, today)).not.toBeNull();
  });

  test("마감일은 예정일보다 앞설 수 없다", () => {
    expect(validateTodoDraft({ text: "a", date: "2026-12-10", dueDate: "2026-12-09" }, today)).not.toBeNull();
    expect(validateTodoDraft({ text: "a", date: "2026-12-10", dueDate: "2026-12-10" }, today)).toBeNull();
    expect(validateTodoDraft({ text: "a", date: "2026-12-10", dueDate: null }, today)).toBeNull();
  });

  test("새 예정일은 오늘 ~ 365일", () => {
    expect(validateTodoDraft({ text: "a", date: "2026-12-06", dueDate: null }, today)).not.toBeNull();
    expect(validateTodoDraft({ text: "a", date: "2027-12-08", dueDate: null }, today)).not.toBeNull();
  });

  test("지난 예정일은 바꾸지 않으면 통과 (밀린 할 일 수정)", () => {
    const original = { id: "1", text: "a", date: "2026-12-01" };
    expect(validateTodoDraft({ text: "b", date: "2026-12-01", dueDate: null }, today, original)).toBeNull();
  });
});

describe("수정", () => {
  const done = {
    id: String(at(1)),
    text: "끝낸 일",
    category: "공부",
    date: today,
    done: true,
    completedAt: at(7, 9),
    rewarded: true,
    memo: "",
    dueDate: null,
    priority: "normal",
    size: "M",
    estimatedMinutes: null,
  };

  test("예정일·마감일을 바꿔도 완료 상태·완료 시각·골드 표시는 그대로", () => {
    const [t] = updateTodo([done], done.id, { date: "2026-12-20", dueDate: "2026-12-25", done: false, completedAt: null, rewarded: false }, today);
    expect(t).toMatchObject({ date: "2026-12-20", dueDate: "2026-12-25", done: true, completedAt: at(7, 9), rewarded: true });
  });

  test("속성 수정", () => {
    const [t] = updateTodo([done], done.id, { text: "  새 제목 ", memo: "메모", priority: "high", size: "L", estimatedMinutes: 45, category: "운동" }, today);
    expect(t).toMatchObject({ text: "새 제목", memo: "메모", priority: "high", size: "L", estimatedMinutes: 45, category: "운동" });
  });

  test("잘못된 입력이면 원본 그대로", () => {
    const todos = [done];
    expect(updateTodo(todos, done.id, { dueDate: "2026-12-01" }, today)).toBe(todos);
    expect(updateTodo(todos, done.id, { text: "" }, today)).toBe(todos);
    expect(updateTodo(todos, "없음", { text: "x" }, today)).toBe(todos);
  });
});

describe("밀린 할 일 모두 오늘로", () => {
  test("지난 미완료만 오늘로, 완료한 것과 미래는 그대로", () => {
    const todos = [
      { id: "1", date: "2026-12-01", done: false },
      { id: "2", date: "2026-12-02", done: true, completedAt: at(2) },
      { id: "3", date: "2026-12-09", done: false },
      { id: "4", date: "2026-12-05", done: false },
    ];
    expect(moveOverdueToToday(todos, today).map((t) => t.date)).toEqual([today, "2026-12-02", "2026-12-09", today]);
  });

  test("밀린 할 일이 없으면 원본 그대로", () => {
    const todos = [{ id: "1", date: today, done: false }];
    expect(moveOverdueToToday(todos, today)).toBe(todos);
  });
});
