// src/shared/utils/date.js
// 로컬 시간 기준 날짜 키("YYYY-MM-DD") 유틸

const pad2 = (n) => String(n).padStart(2, "0");

// Date 또는 ms 타임스탬프 → 로컬 기준 "YYYY-MM-DD"
export function toDateKey(time) {
  const d = new Date(time);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}
