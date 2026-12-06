// 버그: 투두 날짜 변경이 안 됨
// - 선택기가 오늘 투두를 오늘로 열어서 "이동"이 처음부터 비활성(pickDate === todo.date)이었다
// - 옮기는 데 성공해도 지금 화면에서 말없이 사라졌다 (토스트로 알려줌)
import { addTodo, initialPickDate, isSchedulableDate, moveTodoDate, todosForDate } from "../todo";
import { formatMonthDay } from "../../../../shared/utils/date";

const today = "2026-12-06";
const todo = (date) => ({ id: "1765000000000", text: "a", date, done: false, completedAt: null });

describe("선택기 처음 날짜", () => {
  test("오늘 투두는 내일로 열린다 (이동 버튼이 바로 활성)", () => {
    const t = todo(today);
    expect(initialPickDate(t, today)).toBe("2026-12-07");
    expect(initialPickDate(t, today)).not.toBe(t.date);
  });

  test("밀린 투두도 내일로 열린다", () => {
    expect(initialPickDate(todo("2026-11-20"), today)).toBe("2026-12-07");
  });

  test("예정일이 미래면 그 날로 열린다", () => {
    expect(initialPickDate(todo("2026-12-10"), today)).toBe("2026-12-10");
  });

  test("처음 날짜는 항상 고를 수 있는 날짜", () => {
    for (const date of [today, "2026-11-01", "2026-12-07", "2027-01-05"]) {
      expect(isSchedulableDate(initialPickDate(todo(date), today), today)).toBe(true);
    }
  });
});

describe("선택기에서 바로 이동", () => {
  test("오늘 투두를 처음 날짜로 옮기면 예정일이 바뀌고 오늘 화면에서 빠진다", () => {
    const todos = addTodo([], "책 읽기", "1765000000000", today);
    const pick = initialPickDate(todos[0], today);
    const moved = moveTodoDate(todos, todos[0].id, pick, today);
    expect(moved[0].date).toBe("2026-12-07");
    expect(todosForDate(moved, today, today)).toHaveLength(0);
    expect(todosForDate(moved, "2026-12-07", today)).toHaveLength(1);
  });
});

test("토스트 날짜 문구", () => {
  expect(`${formatMonthDay("2026-12-08")}로 옮겼어요`).toBe("12월 8일로 옮겼어요");
});
