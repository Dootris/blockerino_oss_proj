// src/state/useWallet.js
// 골드 기록 공유 상태 (jotai atom, useGameLink.js와 같은 방식)
// - 처음 구독될 때(onMount) 저장소에서 한 번 불러오고, 불러오기 전에는 null
// - 쓰기 atom에 값을 넣으면 상태 갱신 + 저장까지 한다
// - 불러오기 전에 들어온 쓰기는 무시한다 (저장된 값을 빈 값으로 덮어쓰지 않도록)
//
// 사용 예
//   const { balance, loaded } = useWallet();
//   const [earnLog, setEarnLog] = useAtom(earnLogAtom);
import { atom, useAtomValue } from "jotai";
import { loadEarnLog, loadSpendLog, saveEarnLog, saveSpendLog } from "@/src/infrastructure/shopStorage";
import { balanceOf, normalizeEarnLog, normalizeSpendLog } from "@/src/features/shop/domain/wallet";

// 저장소와 연결된 atom 만들기
// load: () => Promise<raw>, normalize: raw => value, save: value => Promise
export function persistedAtom(load, normalize, save, label) {
  const baseAtom = atom(null);
  baseAtom.onMount = (set) => {
    load()
      .then((raw) => set((prev) => prev ?? normalize(raw)))
      .catch((e) => {
        console.warn(`${label} 불러오기 실패`, e);
        set((prev) => prev ?? normalize(null));
      });
  };
  return atom(
    (get) => get(baseAtom),
    (get, set, update) => {
      const prev = get(baseAtom);
      if (prev === null) {
        console.warn(`${label}: 불러오기 전 쓰기는 무시`);
        return;
      }
      const next = typeof update === "function" ? update(prev) : update;
      set(baseAtom, next);
      save(next).catch((e) => console.warn(`${label} 저장 실패`, e));
    }
  );
}

// 번 기록 { "YYYY-MM-DD": 골드 } (투두가 씀)
export const earnLogAtom = persistedAtom(loadEarnLog, normalizeEarnLog, saveEarnLog, "골드 적립 기록");

// 쓴 기록 [{ itemId, price, at }] (상점이 씀)
export const spendLogAtom = persistedAtom(loadSpendLog, normalizeSpendLog, saveSpendLog, "골드 사용 기록");

// 잔액. 둘 다 불러오기 전에는 null
export const balanceAtom = atom((get) => {
  const earn = get(earnLogAtom);
  const spend = get(spendLogAtom);
  if (earn == null || spend == null) return null;
  return balanceOf(earn, spend);
});

export function useWallet() {
  const balance = useAtomValue(balanceAtom);
  return { balance, loaded: balance !== null };
}
