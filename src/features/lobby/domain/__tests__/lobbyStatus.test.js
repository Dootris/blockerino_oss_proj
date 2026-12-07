import { badgeLabel, countRemainingTodos, formatCount, formatDepth } from "../lobbyStatus";

const today = "2026-12-07";
const at = (d, h = 12) => new Date(2026, 11, d, h).getTime();
const todo = (id, date, done = false, completedAt = null) => ({ id, text: id, date, done, completedAt });

describe("남은 할 일", () => {
  test("오늘 미완료 + 밀린 미완료만 센다", () => {
    const todos = [
      todo("a", today),
      todo("b", today, true, at(7)),
      todo("c", "2026-12-05"), // 밀림
      todo("d", "2026-12-08"), // 내일
      todo("e", "2026-12-05", true, at(5)), // 지난 완료
    ];
    expect(countRemainingTodos(todos, today)).toBe(2);
  });

  test("비었거나 잘못된 값이면 0", () => {
    expect(countRemainingTodos([], today)).toBe(0);
    expect(countRemainingTodos(null, today)).toBe(0);
  });

  test("같은 id는 한 번만 센다 (To-do 화면과 같은 정리)", () => {
    expect(countRemainingTodos([todo("a", today), todo("a", today)], today)).toBe(1);
  });
});

describe("표시 형식", () => {
  test("깊이: 없으면 -", () => {
    expect(formatDepth(null)).toBe("-");
    expect(formatDepth(undefined)).toBe("-");
    expect(formatDepth(350.7)).toBe("350m");
  });

  test("개수: 불러오기 전이면 -", () => {
    expect(formatCount(null)).toBe("-");
    expect(formatCount(0)).toBe("0");
  });

  test("배지: 0·null이면 숨김, 99 초과는 99+", () => {
    expect(badgeLabel(0)).toBeNull();
    expect(badgeLabel(null)).toBeNull();
    expect(badgeLabel(3)).toBe("3");
    expect(badgeLabel(120)).toBe("99+");
  });
});
