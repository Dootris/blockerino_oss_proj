// src/features/todo/domain/calendar.js
// 달력 계산 순수 함수 (캘린더 탭·날짜 선택기 공통). 주는 월요일 시작
// - 날짜는 로컬 날짜 키 "YYYY-MM-DD", 계산은 shared/utils/date.js (UTC 자정 기준)
import { addDays, weekdayOf } from "../../../shared/utils/date";
import { todosForDate } from "./todo";

export const WEEKDAY_LABELS = ["월", "화", "수", "목", "금", "토", "일"];

const pad2 = (n) => String(n).padStart(2, "0");

// 날짜 키 → { year, month(1~12) }
export function monthOf(key) {
  const [y, m] = key.split("-").map(Number);
  return { year: y, month: m };
}

export function monthKey(year, month) {
  return `${year}-${pad2(month)}-01`;
}

// 달 이동 (n이 음수면 이전 달)
export function shiftMonth({ year, month }, n) {
  const index = year * 12 + (month - 1) + n;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
}

export function daysInMonth(year, month) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

// 그 날이 속한 주의 월요일
export function weekStart(key) {
  return addDays(key, -((weekdayOf(key) + 6) % 7));
}

// 그 날이 속한 주의 7일 (월 ~ 일)
export function weekDays(key) {
  const start = weekStart(key);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

// 월 달력 격자: 주(7칸) 배열. 앞뒤 달 날짜로 빈칸을 채운다 (inMonth: 그 달 날짜인지)
// 항상 6주(42칸): 달마다 높이가 바뀌지 않게
export function monthGrid(year, month) {
  const start = weekStart(monthKey(year, month));
  const weeks = [];
  for (let w = 0; w < 6; w++) {
    const days = [];
    for (let d = 0; d < 7; d++) {
      const date = addDays(start, w * 7 + d);
      const { year: y, month: m } = monthOf(date);
      days.push({ date, inMonth: y === year && m === month, day: Number(date.slice(8)) });
    }
    weeks.push(days);
  }
  return weeks;
}

// "2026년 12월"
export function monthLabel({ year, month }) {
  return `${year}년 ${month}월`;
}

// "12.01 – 12.07"
export function rangeLabel(startKey, endKey) {
  const f = (k) => `${k.slice(5, 7)}.${k.slice(8)}`;
  return startKey === endKey ? f(startKey) : `${f(startKey)} – ${f(endKey)}`;
}

// 날짜 칸 요약: 오른쪽 목록과 같은 기준 (todosForDate, 밀린 할 일 제외)
// - 미완료는 예정일 칸, 완료한 할 일은 완료한 날 칸
// 반환: { total, done, state: "none" | "all" | "some" | "open" }
//   none: 할 일 없음 / all: 전부 완료 / some: 일부 완료 / open: 하나도 완료 안 함
export function daySummary(todos, dateKey, todayKey) {
  const list = todosForDate(todos, dateKey, todayKey).filter((t) => !t.overdue);
  const done = list.filter((t) => t.done).length;
  const total = list.length;
  let state = "open";
  if (total === 0) state = "none";
  else if (done === total) state = "all";
  else if (done > 0) state = "some";
  return { total, done, state, list };
}
