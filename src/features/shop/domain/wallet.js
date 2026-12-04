// src/features/shop/domain/wallet.js
// 상점 화폐(골드) 적립·잔액 순수 함수 (React, AsyncStorage 없음)
//
// 기록 구조 (쓰는 주체를 나눈다)
// - earnLog:  { "YYYY-MM-DD": 그 날 번 골드 }        → 투두 화면이 씀
// - spendLog: [{ itemId, price, at }]               → 상점이 씀
// - 잔액 = 총 번 골드 - 총 쓴 골드 (저장하지 않고 항상 계산)
//
// 적립 규칙
// - 투두를 "오늘 날짜로" 처음 완료하면 +10골드 (투두당 최초 1회, todo.rewarded로 표시)
// - 하루 최대 5개(50골드)까지만
// - 만든 지 5분 안에 완료하면 지급하지 않음. 이때 rewarded를 남기지 않아서 해제 후 나중에 다시 체크하면 받을 수 있음
// - 체크를 해제해도 이미 받은 골드는 그대로 (rewarded가 남아 있어서 다시 체크해도 또 받지 않음)
// - 현재 시각·오늘 날짜는 인자로 받는다
import { toDateKey } from "../../../shared/utils/date";
import { createdAtOf } from "../../todo/domain/todo";

export const GOLD_PER_TODO = 10;
export const DAILY_REWARD_LIMIT = 5;
export const DAILY_GOLD_CAP = GOLD_PER_TODO * DAILY_REWARD_LIMIT;
export const MIN_TODO_AGE_MS = 5 * 60 * 1000;

export const RewardStatus = {
  GRANTED: "granted", // 지급
  UNCHECK: "uncheck", // 체크 해제 (지급·회수 없음)
  ALREADY: "already", // 이미 받은 투두
  NOT_TODAY: "not_today", // 오늘이 아닌 날짜로 완료 (어제 구제 체크)
  TOO_FAST: "too_fast", // 만든 지 5분 안에 완료
  DAILY_LIMIT: "daily_limit", // 오늘 50골드를 이미 받음
};

// 화면에 잠깐 띄울 짧은 문구 (지급이면 "+10G")
export function rewardMessage(reward) {
  switch (reward.status) {
    case RewardStatus.GRANTED:
      return `+${reward.amount}G`;
    case RewardStatus.ALREADY:
      return "이미 골드를 받은 할 일이에요";
    case RewardStatus.NOT_TODAY:
      return "어제 완료 · 연속 달성만 반영 (골드 X)";
    case RewardStatus.TOO_FAST:
      return "만든 지 5분 안에 완료 · 골드 X";
    case RewardStatus.DAILY_LIMIT:
      return `오늘 골드 한도(${DAILY_GOLD_CAP}G) 도달`;
    default:
      return null;
  }
}

// 그 날 번 골드
export function earnedOn(earnLog, dateKey) {
  const n = earnLog[dateKey];
  return typeof n === "number" && n > 0 ? n : 0;
}

// 토글 직전의 todo로 이번 체크의 보상을 판정
// completedAt: 이번에 기록할 완료 시각(ms), todayKey: 오늘 날짜
export function rewardForCompletion(todoBeforeToggle, earnLog, completedAt, todayKey) {
  const none = (status) => ({ status, amount: 0 });
  if (todoBeforeToggle.done) return none(RewardStatus.UNCHECK);
  if (todoBeforeToggle.rewarded) return none(RewardStatus.ALREADY);
  if (toDateKey(completedAt) !== todayKey) return none(RewardStatus.NOT_TODAY);
  const created = createdAtOf(todoBeforeToggle);
  if (created != null && completedAt - created < MIN_TODO_AGE_MS) return none(RewardStatus.TOO_FAST);
  if (earnedOn(earnLog, todayKey) + GOLD_PER_TODO > DAILY_GOLD_CAP) return none(RewardStatus.DAILY_LIMIT);
  return { status: RewardStatus.GRANTED, amount: GOLD_PER_TODO };
}

// 체크 직전에 호출: 보상을 판정하고, 지급이면 todo.rewarded = true + earnLog 오늘 날짜에 적립
// 반환: { todos, earnLog, reward } (토글은 호출한 쪽에서 따로 한다)
export function applyCompletionReward(todos, earnLog, id, completedAt, todayKey) {
  const target = todos.find((t) => t.id === id);
  if (!target) return { todos, earnLog, reward: { status: RewardStatus.UNCHECK, amount: 0 } };
  const reward = rewardForCompletion(target, earnLog, completedAt, todayKey);
  if (reward.status !== RewardStatus.GRANTED) return { todos, earnLog, reward };
  return {
    todos: todos.map((t) => (t.id === id ? { ...t, rewarded: true } : t)),
    earnLog: { ...earnLog, [todayKey]: earnedOn(earnLog, todayKey) + reward.amount },
    reward,
  };
}

// 지금까지 번 골드
export function totalEarned(earnLog) {
  return Object.values(earnLog).reduce((sum, n) => sum + (typeof n === "number" && n > 0 ? n : 0), 0);
}

// 지금까지 쓴 골드
export function totalSpent(spendLog) {
  return spendLog.reduce((sum, e) => sum + (typeof e?.price === "number" && e.price > 0 ? e.price : 0), 0);
}

// 잔액 (저장하지 않고 계산)
export function balanceOf(earnLog, spendLog) {
  return totalEarned(earnLog) - totalSpent(spendLog);
}

// 저장소에서 읽은 값 정리: 객체가 아니면 빈 기록, 숫자가 아닌 값은 버림
export function normalizeEarnLog(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const out = {};
  for (const [key, n] of Object.entries(value)) {
    if (typeof n === "number" && n > 0) out[key] = n;
  }
  return out;
}

export function normalizeSpendLog(value) {
  if (!Array.isArray(value)) return [];
  return value.filter((e) => e && typeof e.itemId === "string" && typeof e.price === "number");
}
