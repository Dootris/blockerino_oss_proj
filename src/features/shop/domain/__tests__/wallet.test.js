import {
  DAILY_GOLD_CAP,
  GOLD_PER_TODO,
  MIN_TODO_AGE_MS,
  RewardStatus,
  applyCompletionReward,
  balanceOf,
  normalizeEarnLog,
  normalizeSpendLog,
  rewardForCompletion,
  rewardMessage,
  totalEarned,
  totalSpent,
} from "../wallet";
import { normalizeTodos, toggleTodo } from "../../../todo/domain/todo";
import { endOfDayMs } from "../../../../shared/utils/date";

const today = "2026-12-05";
const now = new Date(2026, 11, 5, 15, 0).getTime();
const HOUR = 60 * 60 * 1000;
// 1시간 전에 만든 미완료 투두
const todo = (id, extra = {}) => ({
  id: String(now - HOUR - Number(id)),
  text: `t${id}`,
  date: today,
  done: false,
  completedAt: null,
  rewarded: false,
  ...extra,
});

describe("적립 규칙", () => {
  test("오늘 처음 완료하면 +10G, rewarded 표시", () => {
    const t = todo(1);
    const r = applyCompletionReward([t], {}, t.id, now, today);
    expect(r.reward).toEqual({ status: RewardStatus.GRANTED, amount: GOLD_PER_TODO });
    expect(r.earnLog).toEqual({ [today]: 10 });
    expect(r.todos[0].rewarded).toBe(true);
    expect(rewardMessage(r.reward)).toBe("+10G");
  });

  test("체크·해제를 반복해도 한 번만 지급 (해제해도 골드는 유지)", () => {
    const t = todo(1);
    let todos = [t];
    let earnLog = {};
    for (let i = 0; i < 3; i++) {
      // 체크
      const r = applyCompletionReward(todos, earnLog, t.id, now, today);
      todos = toggleTodo(r.todos, t.id, now);
      earnLog = r.earnLog;
      // 해제
      expect(rewardForCompletion(todos[0], earnLog, now, today).status).toBe(RewardStatus.UNCHECK);
      todos = toggleTodo(todos, t.id, now);
    }
    expect(earnLog).toEqual({ [today]: 10 });
    expect(todos[0].rewarded).toBe(true);
    expect(rewardForCompletion(todos[0], earnLog, now, today).status).toBe(RewardStatus.ALREADY);
  });

  test("하루 5개(50G)까지만", () => {
    let todos = [1, 2, 3, 4, 5, 6].map((i) => todo(i));
    let earnLog = { "2026-12-04": 50 };
    const statuses = [];
    for (const t of [...todos]) {
      const r = applyCompletionReward(todos, earnLog, t.id, now, today);
      todos = toggleTodo(r.todos, t.id, now);
      earnLog = r.earnLog;
      statuses.push(r.reward.status);
    }
    expect(statuses.filter((s) => s === RewardStatus.GRANTED)).toHaveLength(5);
    expect(statuses[5]).toBe(RewardStatus.DAILY_LIMIT);
    expect(earnLog[today]).toBe(DAILY_GOLD_CAP);
    // 6번째는 rewarded가 남지 않음 → 내일 다시 체크하면 받을 수 있음
    expect(todos[5].rewarded).toBe(false);
  });

  test("만든 지 5분 안에 완료하면 미지급, rewarded 안 남음 → 나중에 재체크하면 지급", () => {
    const created = now - 60 * 1000; // 1분 전 생성
    const t = todo(1, { id: String(created) });
    const fast = applyCompletionReward([t], {}, t.id, now, today);
    expect(fast.reward.status).toBe(RewardStatus.TOO_FAST);
    expect(fast.todos[0].rewarded).toBe(false);
    expect(fast.earnLog).toEqual({});

    const later = created + MIN_TODO_AGE_MS;
    const slow = applyCompletionReward(fast.todos, fast.earnLog, t.id, later, today);
    expect(slow.reward.status).toBe(RewardStatus.GRANTED);
  });

  test("어제 날짜로 완료(자정 구제)는 미지급", () => {
    const t = todo(1, { date: "2026-12-04", id: String(now - 30 * HOUR) });
    const r = applyCompletionReward([t], {}, t.id, endOfDayMs("2026-12-04"), today);
    expect(r.reward.status).toBe(RewardStatus.NOT_TODAY);
    expect(r.earnLog).toEqual({});
  });
});

describe("잔액", () => {
  test("잔액 = 번 골드 - 쓴 골드", () => {
    const earnLog = { "2026-12-04": 50, [today]: 20 };
    const spendLog = [{ itemId: "streak_shield", price: 30, at: now }];
    expect(totalEarned(earnLog)).toBe(70);
    expect(totalSpent(spendLog)).toBe(30);
    expect(balanceOf(earnLog, spendLog)).toBe(40);
    expect(balanceOf({}, [])).toBe(0);
  });

  test("깨진 저장값 정리", () => {
    expect(normalizeEarnLog(null)).toEqual({});
    expect(normalizeEarnLog([1])).toEqual({});
    expect(normalizeEarnLog({ a: 10, b: "x", c: -5 })).toEqual({ a: 10 });
    expect(normalizeSpendLog({})).toEqual([]);
    expect(normalizeSpendLog([{ itemId: "x", price: 5, at: 1 }, null, { price: 3 }])).toHaveLength(1);
  });
});

describe("마이그레이션 (rewarded)", () => {
  test("rewarded가 없던 기존 투두는 false", () => {
    const [t] = normalizeTodos([{ id: String(now), text: "a", done: true, completedAt: now }]);
    expect(t.rewarded).toBe(false);
  });
});
