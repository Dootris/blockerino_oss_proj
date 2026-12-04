// src/features/todo/domain/streak.js
// completionLog({ "YYYY-MM-DD": 완료 개수 })로 연속 달성일을 계산하는 순수 함수들
// - 달성한 날: 그 날 투두를 1개 이상 완료했거나, 보호권으로 지킨 날(protectedDays)
// - 오늘 아직 못 했어도 어제까지 이어져 있으면 연속 유지, 어제도 못 했으면 0
// - themeLevel: 연속 7일을 채울 때마다 +1 누적, 연속이 끊겨도 깎이지 않음 (보호된 날도 달성으로 셈)
// - 오늘 날짜(todayKey)는 인자로 받는다
// - protectedDays: ["YYYY-MM-DD"] (상점 보호권으로 달성 인정한 날, 생략하면 없음)
import { addDays, diffDays } from "../../../shared/utils/date";

export const ACHIEVE_MIN_COUNT = 1;
export const THEME_STEP_DAYS = 7;

export function isAchieved(log, key, protectedDays = []) {
  return (log[key] || 0) >= ACHIEVE_MIN_COUNT || protectedDays.includes(key);
}

export function isTodayAchieved(log, todayKey, protectedDays = []) {
  return isAchieved(log, todayKey, protectedDays);
}

// 현재 연속 달성일
export function currentStreak(log, todayKey, protectedDays = []) {
  let day = isAchieved(log, todayKey, protectedDays) ? todayKey : addDays(todayKey, -1);
  let count = 0;
  while (isAchieved(log, day, protectedDays)) {
    count++;
    day = addDays(day, -1);
  }
  return count;
}

// 달성한 날들을 연속 구간 길이 목록으로 (오래된 순)
function streakRuns(log, protectedDays) {
  const days = [...new Set([...Object.keys(log), ...protectedDays])]
    .filter((key) => isAchieved(log, key, protectedDays))
    .sort();
  const runs = [];
  let prev = null;
  for (const day of days) {
    if (prev !== null && diffDays(prev, day) === 1) {
      runs[runs.length - 1]++;
    } else {
      runs.push(1);
    }
    prev = day;
  }
  return runs;
}

// 지금까지의 최고 연속 달성일
export function bestStreak(log, protectedDays = []) {
  return Math.max(0, ...streakRuns(log, protectedDays));
}

// 최근 7일(6일 전 ~ 오늘) 달성 여부, 오래된 순
export function last7Days(log, todayKey, protectedDays = []) {
  const result = [];
  for (let i = 6; i >= 0; i--) {
    const date = addDays(todayKey, -i);
    result.push({ date, achieved: isAchieved(log, date, protectedDays) });
  }
  return result;
}

// 지층 단계: 각 연속 구간에서 7일을 채울 때마다 +1, 모든 구간 합산
export function themeLevel(log, protectedDays = []) {
  return streakRuns(log, protectedDays).reduce((sum, len) => sum + Math.floor(len / THEME_STEP_DAYS), 0);
}

// 지금까지 완료한 할 일 총 개수 (삭제한 투두 포함, 보호된 날은 개수에 안 들어감)
export function totalCompleted(log) {
  return Object.values(log).reduce((sum, n) => sum + (n > 0 ? n : 0), 0);
}
