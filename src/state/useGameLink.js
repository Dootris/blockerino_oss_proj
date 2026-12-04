// src/state/useGameLink.js
// 투두 쪽 값을 게임에서 읽기 위한 연결 지점 (jotai atom)
//
// ── 게임 쪽 사용 예시 ─────────────────────────────────────────
//   import { useGameLink } from "@/src/state/useGameLink";
//
//   function SomeGameComponent() {
//     const { currentStreak, bestStreak, isTodayAchieved, themeLevel, last7Days } = useGameLink();
//     // themeLevel로 지층(테마) 선택, isTodayAchieved로 오늘 보너스 여부 판단 등
//     return <Text>{`연속 ${currentStreak}일 · 지층 ${themeLevel}`}</Text>;
//   }
//
//   - 컴포넌트 밖(worklet 등)에서 쓰려면 값을 props나 useSharedValue로 넘겨서 사용
//   - 값은 투두를 체크/해제하면 바로 갱신된다
// ───────────────────────────────────────────────────────────────
//
// 값
//   currentStreak   number   현재 연속 달성일 (오늘 미달성이어도 어제까지 이어졌으면 유지)
//   bestStreak      number   최고 연속 달성일
//   isTodayAchieved boolean  오늘 투두를 1개 이상 완료했는지
//   themeLevel      number   연속 7일을 채울 때마다 +1 (끊겨도 깎이지 않음)
//   last7Days       { date: "YYYY-MM-DD", achieved: boolean }[]  6일 전 ~ 오늘
//   ※ 상점 보호권으로 지킨 날(protectedDaysAtom)도 전부 "달성"으로 계산된다
//
// TODO(#24): 보상 블럭 대기열은 #24에서 이 파일에 같이 둔다 (예: rewardQueueAtom)
import { atom, useAtomValue } from "jotai";
import { loadCompletionLog, loadProtectedDays, saveProtectedDays } from "@/src/infrastructure/todoStorage";
import { normalizeProtectedDays } from "@/src/features/shop/domain/items";
import { persistedAtom } from "./persistedAtom";
import {
  bestStreak,
  currentStreak,
  isTodayAchieved,
  last7Days,
  themeLevel,
} from "@/src/features/todo/domain/streak";
import { toDateKey } from "@/src/shared/utils/date";

// 날짜별 완료 개수 기록. 불러오기 전에는 null
// 처음 구독될 때(투두 화면이든 게임이든) 저장소에서 한 번 불러온다
export const completionLogAtom = atom(null);
completionLogAtom.onMount = (set) => {
  loadCompletionLog()
    .then((stored) => set((prev) => prev ?? stored))
    .catch((e) => console.warn("완료 기록 불러오기 실패", e));
};

// 보호권으로 달성 인정한 날 ["YYYY-MM-DD"] (completionLog와 따로 저장, 쓰면 바로 저장됨)
export const protectedDaysAtom = persistedAtom(
  loadProtectedDays,
  normalizeProtectedDays,
  saveProtectedDays,
  "보호된 날 목록"
);

// 게임에 넘기는 값 묶음 (읽기 전용)
export const gameLinkAtom = atom((get) => {
  const log = get(completionLogAtom) ?? {};
  const protectedDays = get(protectedDaysAtom) ?? [];
  const todayKey = toDateKey(Date.now());
  return {
    currentStreak: currentStreak(log, todayKey, protectedDays),
    bestStreak: bestStreak(log, protectedDays),
    isTodayAchieved: isTodayAchieved(log, todayKey, protectedDays),
    themeLevel: themeLevel(log, protectedDays),
    last7Days: last7Days(log, todayKey, protectedDays),
  };
});

export function useGameLink() {
  return useAtomValue(gameLinkAtom);
}
