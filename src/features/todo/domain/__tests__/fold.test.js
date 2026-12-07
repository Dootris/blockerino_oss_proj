// 버그: 투두 영역이 너무 커서 다른 게 들어갈 자리가 없음
// - 완료한 할 일과 밀린 할 일은 목록 아래 접힌 묶음으로 (splitVisibleTodos)
// - 아무것도 빠지지 않고 세 묶음 중 정확히 하나에 들어가야 한다
import { splitVisibleTodos, todosForDate } from "../todo";

const today = "2026-12-06";
const at = (d, h = 12) => new Date(2026, 11, d, h).getTime();

const todos = [
  { id: "a", text: "오늘 미완료", date: today, done: false, completedAt: null },
  { id: "b", text: "오늘 완료", date: today, done: true, completedAt: at(6) },
  { id: "c", text: "밀린 미완료", date: "2026-12-01", done: false, completedAt: null },
  { id: "d", text: "밀렸다가 오늘 완료", date: "2026-12-01", done: true, completedAt: at(6, 9) },
  { id: "e", text: "내일 예정", date: "2026-12-07", done: false, completedAt: null },
];

test("오늘 화면: 오늘 할 일 / 밀린 할 일 / 완료로 나뉜다", () => {
  const { current, overdue, done } = splitVisibleTodos(todosForDate(todos, today, today));
  expect(current.map((t) => t.id)).toEqual(["a"]);
  expect(overdue.map((t) => t.id)).toEqual(["c"]);
  expect(done.map((t) => t.id)).toEqual(["b", "d"]);
});

test("나눈 묶음을 합치면 보이는 목록과 개수가 같다 (빠지거나 겹치는 항목 없음)", () => {
  for (const dateKey of [today, "2026-12-05", "2026-12-07", "2026-12-01"]) {
    const visible = todosForDate(todos, dateKey, today);
    const { current, overdue, done } = splitVisibleTodos(visible);
    const ids = [...current, ...overdue, ...done].map((t) => t.id);
    expect(ids.sort()).toEqual(visible.map((t) => t.id).sort());
  }
});

test("미래 화면: 그 날 예정만 current", () => {
  const { current, overdue, done } = splitVisibleTodos(todosForDate(todos, "2026-12-07", today));
  expect(current.map((t) => t.id)).toEqual(["e"]);
  expect(overdue).toHaveLength(0);
  expect(done).toHaveLength(0);
});
