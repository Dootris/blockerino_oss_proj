// src/shared/utils/date.js
// 로컬 시간 기준 날짜 키("YYYY-MM-DD") 유틸
// - 날짜 차이/이동은 키를 UTC 자정으로 바꿔서 계산한다.
//   UTC에는 서머타임이 없어서 하루가 항상 24시간이므로 23/25시간짜리 날에도 어긋나지 않는다.

const DAY_MS = 24 * 60 * 60 * 1000;
const pad2 = (n) => String(n).padStart(2, "0");

// Date 또는 ms 타임스탬프 → 로컬 기준 "YYYY-MM-DD"
export function toDateKey(time) {
  const d = new Date(time);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

// "YYYY-MM-DD" → 그 날짜의 UTC 자정(ms). 계산용 내부 값
function keyToUtc(key) {
  const [y, m, d] = key.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

function utcToKey(ms) {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
}

// 두 날짜 키의 일 단위 차이 (to - from). 같은 날이면 0, 다음 날이면 1
export function diffDays(fromKey, toKey) {
  return Math.round((keyToUtc(toKey) - keyToUtc(fromKey)) / DAY_MS);
}

// 날짜 키에서 n일 이동한 날짜 키 (n이 음수면 과거)
export function addDays(key, n) {
  return utcToKey(keyToUtc(key) + n * DAY_MS);
}

// 날짜 키 → 그 날 로컬 23:59:59.000의 ms (어제 투두를 체크할 때 완료 시각으로 씀)
export function endOfDayMs(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d, 23, 59, 59, 0).getTime();
}

// 날짜 키의 요일 (0=일 ~ 6=토)
export function weekdayOf(key) {
  return new Date(keyToUtc(key)).getUTCDay();
}

const WEEKDAYS_KO = ["일", "월", "화", "수", "목", "금", "토"];

// 날짜 키 → "12월 3일" (요일 없음)
export function formatMonthDay(key) {
  const [, m, d] = key.split("-").map(Number);
  return `${m}월 ${d}일`;
}

// 날짜 키 → "12월 3일 (목)"
export function formatDateLabel(key) {
  const [, m, d] = key.split("-").map(Number);
  return `${m}월 ${d}일 (${WEEKDAYS_KO[weekdayOf(key)]})`;
}

// 날짜 키 → "12.07 (월)" (로비 상태바)
export function formatShortDateLabel(key) {
  const [, m, d] = key.split("-").map(Number);
  return `${pad2(m)}.${pad2(d)} (${WEEKDAYS_KO[weekdayOf(key)]})`;
}
