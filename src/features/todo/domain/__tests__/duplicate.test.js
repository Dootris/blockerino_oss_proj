// 버그: 이상한 투두가 엄청 많이 생김
// - 불러오기 effect가 같은 마운트에서 다시 돌면(개발 중 Fast Refresh는 effect를 deps와 상관없이 다시 실행)
//   [...stored, ...prev]로 합쳐서 목록이 매번 두 배가 되고, 그게 그대로 저장됐다
// - 예정일 마이그레이션 후 예전 미완료 투두가 전부 오늘 화면에 "n일 밀림"으로 끌려왔다
import { mergeLoadedTodos, normalizeTodos, splitVisibleTodos, todosForDate } from "../todo";

const today = "2026-12-06";
const idAt = (m, d) => String(new Date(2026, m - 1, d, 12).getTime());

const stored = [
  { id: idAt(11, 20), text: "예전 1", done: false },
  { id: idAt(11, 25), text: "예전 2", done: false },
  { id: idAt(12, 6), text: "오늘", done: false },
];

describe("불러오기 중복 방지", () => {
  test("불러오기가 여러 번 돌아도 개수가 늘지 않는다", () => {
    let state = [];
    let saved = stored;
    for (let i = 0; i < 5; i++) {
      state = mergeLoadedTodos(saved, state, today);
      saved = state;
    }
    expect(state).toHaveLength(3);
    expect(state.map((t) => t.text)).toEqual(["예전 1", "예전 2", "오늘"]);
  });

  test("불러오는 동안 추가한 항목은 뒤에 붙는다", () => {
    const added = { id: idAt(12, 6) + "1", text: "새로", category: "미분류", date: today, done: false, completedAt: null, rewarded: false };
    const merged = mergeLoadedTodos(stored, [added], today);
    expect(merged.map((t) => t.text)).toEqual(["예전 1", "예전 2", "오늘", "새로"]);
  });

  test("같은 id면 화면에 있는 값(최신)을 쓴다", () => {
    const loaded = normalizeTodos(stored, today);
    const edited = loaded.map((t) => (t.text === "오늘" ? { ...t, category: "공부" } : t));
    const merged = mergeLoadedTodos(stored, edited, today);
    expect(merged).toHaveLength(3);
    expect(merged[2].category).toBe("공부");
  });
});

describe("이미 쌓인 중복 정리", () => {
  test("normalizeTodos는 같은 id를 처음 것 하나만 남긴다", () => {
    const doubled = [...stored, ...stored, ...stored, ...stored];
    const result = normalizeTodos(doubled, today);
    expect(result).toHaveLength(3);
    expect(new Set(result.map((t) => t.id)).size).toBe(3);
  });
});

describe("밀린 할 일 분리", () => {
  test("오늘 화면: 오늘 예정과 밀린 할 일이 나뉜다", () => {
    const visible = todosForDate(normalizeTodos(stored, today), today, today);
    const { current, overdue } = splitVisibleTodos(visible);
    expect(current.map((t) => t.text)).toEqual(["오늘"]);
    expect(overdue.map((t) => t.text)).toEqual(["예전 1", "예전 2"]);
  });

  test("다른 날짜 화면에는 밀린 할 일이 없다", () => {
    const visible = todosForDate(normalizeTodos(stored, today), "2026-11-20", today);
    expect(splitVisibleTodos(visible).overdue).toHaveLength(0);
  });
});
