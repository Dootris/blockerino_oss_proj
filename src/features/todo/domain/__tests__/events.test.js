// 완료 이벤트: 시드, 체크/해제 기록, 정리
import { EventType, normalizeEventLog, seedCompletionEvents } from "../events";
import { applyToggle } from "../toggle";
import { addTodo, normalizeTodos } from "../todo";

const today = "2026-12-07";
const at = (d, h = 12) => new Date(2026, 11, d, h).getTime();

describe("최초 시드", () => {
  test("지금 완료된 투두만 complete 이벤트로, 완료 시각 순", () => {
    const todos = normalizeTodos(
      [
        { id: "1", text: "a", category: "운동", date: "2026-12-03", done: true, completedAt: at(5), size: "L" },
        { id: "2", text: "b", date: "2026-12-03", done: false, completedAt: null },
        { id: "3", text: "c", date: "2026-12-01", done: true, completedAt: at(2) },
        { id: "4", text: "완료 시각 없음", date: "2026-12-01", done: true, completedAt: null },
      ],
      today
    );
    const events = seedCompletionEvents(todos);
    expect(events.map((e) => e.todoId)).toEqual(["3", "1"]);
    expect(events[1]).toMatchObject({
      type: EventType.COMPLETE,
      at: at(5),
      dateKey: "2026-12-05",
      category: "운동",
      size: "L",
      scheduledDate: "2026-12-03",
    });
    expect(new Set(events.map((e) => e.id)).size).toBe(2);
  });

  test("완료한 투두가 없으면 빈 배열", () => {
    expect(seedCompletionEvents([])).toEqual([]);
  });
});

describe("체크/해제 (applyToggle)", () => {
  const id = String(at(7, 8));
  const base = () => ({
    todos: addTodo([], "운동하기", id, today, { size: "S", category: "운동" }),
    completionLog: {},
    earnLog: {},
    eventLog: { events: [], since: "2026-12-01" },
  });

  test("완료 → 취소 → 재완료: 이벤트 3건, 완료 기록 1, 골드는 처음 한 번만", () => {
    let s = base();
    s = applyToggle(s, id, today, today, at(7, 10));
    expect(s.completed).toBe(true);
    expect(s.earnLog).toEqual({ [today]: 10 });
    s = applyToggle(s, id, today, today, at(7, 11));
    expect(s.completed).toBe(false);
    s = applyToggle(s, id, today, today, at(7, 12));
    expect(s.eventLog.events.map((e) => e.type)).toEqual(["complete", "uncomplete", "complete"]);
    expect(s.completionLog).toEqual({ [today]: 1 });
    expect(s.earnLog).toEqual({ [today]: 10 });
    expect(s.eventLog.since).toBe("2026-12-01");
  });

  test("이벤트에 그 순간의 카테고리·규모·예정일을 남긴다", () => {
    const s = applyToggle(base(), id, today, today, at(7, 10));
    expect(s.eventLog.events[0]).toMatchObject({ todoId: id, category: "운동", size: "S", scheduledDate: today, dateKey: today });
  });

  test("어제 화면에서 체크하면 어제 23:59:59로 기록", () => {
    const s0 = base();
    s0.todos = addTodo([], "어제 일", String(at(6, 8)), "2026-12-06");
    const s = applyToggle(s0, String(at(6, 8)), "2026-12-06", today, at(7, 9));
    expect(s.eventLog.events[0].dateKey).toBe("2026-12-06");
    expect(s.completionLog).toEqual({ "2026-12-06": 1 });
  });

  test("원본 상태는 바뀌지 않고, 없는 id면 null", () => {
    const s0 = base();
    applyToggle(s0, id, today, today, at(7, 10));
    expect(s0.eventLog.events).toHaveLength(0);
    expect(s0.todos[0].done).toBe(false);
    expect(applyToggle(s0, "없음", today, today, at(7, 10))).toBeNull();
  });
});

describe("저장 값 정리", () => {
  test("깨진 이벤트는 건너뛰고 빠진 값은 채운다", () => {
    const log = normalizeEventLog({
      events: [
        { type: "complete", todoId: "1", at: at(3) },
        { type: "??", todoId: "2", at: at(3) },
        null,
        { type: "uncomplete", todoId: "1", at: "x" },
      ],
      since: "2026-12-01",
    });
    expect(log.since).toBe("2026-12-01");
    expect(log.events).toHaveLength(1);
    expect(log.events[0]).toMatchObject({ dateKey: "2026-12-03", category: "미분류", size: "M", scheduledDate: null });
  });

  test("값이 없으면 빈 기록", () => {
    expect(normalizeEventLog(null)).toEqual({ events: [], since: null });
    expect(normalizeEventLog({ events: "x", since: 3 })).toEqual({ events: [], since: null });
  });
});
